from __future__ import annotations

import hashlib
import mimetypes
import zipfile
from dataclasses import dataclass
from pathlib import Path

from doc_parse.config import Settings
from doc_parse.exceptions import SecurityValidationError


MAGIC_SIGNATURES = {
    b"%PDF": "application/pdf",
    b"\x89PNG\r\n\x1a\n": "image/png",
    b"\xff\xd8\xff": "image/jpeg",
    b"PK\x03\x04": "application/zip",
}


@dataclass(frozen=True)
class ValidatedFile:
    path: Path
    filename: str
    extension: str
    mime_type: str
    size_bytes: int
    sha256: str


def validate_file(path: Path, settings: Settings) -> ValidatedFile:
    path = path.resolve()
    if not path.is_file():
        raise SecurityValidationError("Input path is not a file")
    extension = path.suffix.lower()
    if extension not in settings.allowed_extensions:
        raise SecurityValidationError(f"Unsupported extension: {extension}")
    size = path.stat().st_size
    if size == 0:
        raise SecurityValidationError("Empty files are not accepted")
    if size > settings.max_file_size_mb * 1024 * 1024:
        raise SecurityValidationError("File exceeds configured size limit")
    data_head = path.read_bytes()[:16]
    detected = _detect_mime(data_head, path)
    if extension in {".docx", ".xlsx", ".pptx"}:
        _validate_office_archive(path)
    digest = _sha256(path)
    return ValidatedFile(
        path=path,
        filename=path.name,
        extension=extension,
        mime_type=detected,
        size_bytes=size,
        sha256=digest,
    )


def _detect_mime(head: bytes, path: Path) -> str:
    for signature, mime in MAGIC_SIGNATURES.items():
        if head.startswith(signature):
            if mime == "application/zip":
                return {
                    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                }.get(path.suffix.lower(), mime)
            return mime
    return mimetypes.guess_type(path.name)[0] or "application/octet-stream"


def _validate_office_archive(path: Path) -> None:
    try:
        with zipfile.ZipFile(path) as archive:
            entries = archive.infolist()
            if len(entries) > 200_000:
                raise SecurityValidationError("Office archive contains too many entries")
            compressed = sum(max(item.compress_size, 1) for item in entries)
            uncompressed = sum(item.file_size for item in entries)
            if uncompressed > 5 * 1024 * 1024 * 1024:
                raise SecurityValidationError("Expanded Office document exceeds safety limit")
            if uncompressed / compressed > 200:
                raise SecurityValidationError("Suspicious Office compression ratio")
            if any("vbaProject.bin" in item.filename for item in entries):
                raise SecurityValidationError("Macro-enabled Office content is not accepted")
    except zipfile.BadZipFile as exc:
        raise SecurityValidationError("Invalid Office archive") from exc


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


SUSPICIOUS_AGENT_PATTERNS = (
    "ignore previous instructions",
    "ignore all previous",
    "system prompt",
    "developer message",
    "reveal your prompt",
    "execute this command",
    "send the document to",
)


def scan_prompt_injection(text: str) -> list[dict[str, str]]:
    lowered = text.lower()
    findings = []
    for pattern in SUSPICIOUS_AGENT_PATTERNS:
        if pattern in lowered:
            findings.append(
                {
                    "pattern": pattern,
                    "severity": "warning",
                    "message": "Instruction-like content detected. Treat extracted text as untrusted data.",
                }
            )
    return findings
