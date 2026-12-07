from __future__ import annotations

from abc import ABC, abstractmethod
from importlib.metadata import PackageNotFoundError, version
from pathlib import Path
from datetime import UTC, datetime
from time import perf_counter
from typing import Any

from doc_parse.schemas.dpir import (
    Block,
    DPIRDocument,
    Page,
    ParseRun,
    Provenance,
    SourceInfo,
)
from doc_parse.schemas.provider import (
    ParseRequest,
    ProviderCapabilities,
    ProviderHealth,
    ProviderResult,
)


class ParserProvider(ABC):
    provider_id: str
    package_name: str | None = None

    @abstractmethod
    def capabilities(self) -> ProviderCapabilities:
        raise NotImplementedError

    def health(self) -> ProviderHealth:
        if self.package_name is None:
            return ProviderHealth(provider_id=self.provider_id, available=True)
        try:
            installed_version = version(self.package_name)
            return ProviderHealth(
                provider_id=self.provider_id,
                available=True,
                version=installed_version,
            )
        except PackageNotFoundError:
            return ProviderHealth(
                provider_id=self.provider_id,
                available=False,
                detail=f"Python package '{self.package_name}' is not installed",
            )

    @abstractmethod
    def parse(self, request: ParseRequest) -> ProviderResult:
        raise NotImplementedError

    def supports(self, extension: str) -> bool:
        return extension.lower() in self.capabilities().formats


class TimedProvider(ParserProvider):
    def parse(self, request: ParseRequest) -> ProviderResult:
        started = perf_counter()
        document, warnings, artifacts = self._parse(request)
        elapsed_ms = int((perf_counter() - started) * 1000)
        if document.parse_runs:
            run = document.parse_runs[-1]
            run.completed_at = datetime.now(UTC)
            run.duration_ms = elapsed_ms
            run.warnings.extend(warnings)
        return ProviderResult(
            provider_id=self.provider_id,
            document=document,
            elapsed_ms=elapsed_ms,
            warnings=warnings,
            raw_artifacts=artifacts,
        )

    @abstractmethod
    def _parse(self, request: ParseRequest) -> tuple[DPIRDocument, list[str], list[str]]:
        raise NotImplementedError


def make_document(
    request: ParseRequest,
    provider: str,
    provider_version: str | None = None,
) -> tuple[DPIRDocument, ParseRun]:
    import hashlib

    data = request.input_path.read_bytes()
    run = ParseRun(provider=provider, provider_version=provider_version)
    document = DPIRDocument(
        document_id=request.document_id,
        source=SourceInfo(
            filename=request.filename,
            mime_type=request.mime_type,
            sha256=hashlib.sha256(data).hexdigest(),
            size_bytes=len(data),
            storage_uri=str(request.input_path),
        ),
        parse_runs=[run],
    )
    return document, run


def markdown_to_pages(
    markdown: str,
    run: ParseRun,
    provider: str,
    page_number: int = 1,
) -> list[Page]:
    """Convert Markdown into a conservative DPIR hierarchy.

    This parser intentionally avoids guessing complex structure. Provider-specific
    adapters should emit richer blocks when coordinates or tables are available.
    """
    pages: list[Page] = []
    current_page = Page(page_number=page_number)
    reading_order = 0
    paragraph: list[str] = []

    def flush_paragraph() -> None:
        nonlocal reading_order
        if not paragraph:
            return
        text = "\n".join(paragraph).strip()
        paragraph.clear()
        if not text:
            return
        current_page.blocks.append(
            Block(
                text=text,
                markdown=text,
                reading_order=reading_order,
                confidence=None,
                provenance=Provenance(
                    parse_run_id=run.parse_run_id,
                    provider=provider,
                    provider_version=run.provider_version,
                    source_page=current_page.page_number,
                ),
            )
        )
        reading_order += 1

    for line in markdown.splitlines():
        stripped = line.strip()
        if stripped.startswith("<!-- page:") and stripped.endswith("-->"):
            flush_paragraph()
            pages.append(current_page)
            try:
                parsed_page = int(stripped.removeprefix("<!-- page:").removesuffix("-->").strip())
            except ValueError:
                parsed_page = current_page.page_number + 1
            current_page = Page(page_number=parsed_page)
            reading_order = 0
            continue
        if not stripped:
            flush_paragraph()
            continue
        if stripped.startswith("#"):
            flush_paragraph()
            level = len(stripped) - len(stripped.lstrip("#"))
            text = stripped[level:].strip()
            from doc_parse.enums import BlockType

            current_page.blocks.append(
                Block(
                    type=BlockType.TITLE if level == 1 else BlockType.HEADING,
                    text=text,
                    markdown=stripped,
                    level=level,
                    reading_order=reading_order,
                    provenance=Provenance(
                        parse_run_id=run.parse_run_id,
                        provider=provider,
                        provider_version=run.provider_version,
                        source_page=current_page.page_number,
                    ),
                )
            )
            reading_order += 1
        else:
            paragraph.append(line)
    flush_paragraph()
    if current_page.blocks or not pages:
        pages.append(current_page)
    return pages


def first_existing_file(directory: Path, patterns: tuple[str, ...]) -> Path | None:
    for pattern in patterns:
        matches = sorted(directory.rglob(pattern))
        if matches:
            return matches[0]
    return None
