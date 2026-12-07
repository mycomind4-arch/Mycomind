from __future__ import annotations

import json
import os
import shlex
import shutil
import subprocess
from pathlib import Path

from doc_parse.exceptions import ProviderExecutionError
from doc_parse.providers.base import TimedProvider, first_existing_file, make_document, markdown_to_pages
from doc_parse.schemas.dpir import DPIRDocument
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities, ProviderHealth


class ConfigurableCLIProvider(TimedProvider):
    provider_id = "cli"
    display_name = "CLI provider"
    license_id = "UNKNOWN"
    supported_formats: set[str] = {".pdf", ".png", ".jpg", ".jpeg"}
    default_executable: str | None = None
    default_command: str | None = None
    supports_formulas = True
    supports_tables = True
    supports_handwriting = False
    supports_cross_page = False

    def __init__(self, command_template: str | None = None) -> None:
        self.command_template = command_template or self.default_command

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name=self.display_name,
            formats=self.supported_formats,
            supports_ocr=True,
            supports_native_text=True,
            supports_tables=self.supports_tables,
            supports_formulas=self.supports_formulas,
            supports_handwriting=self.supports_handwriting,
            supports_coordinates=False,
            supports_reading_order=True,
            supports_cross_page=self.supports_cross_page,
            supports_cpu=True,
            supports_gpu=True,
            offline=True,
            license_id=self.license_id,
            notes=["Runs in an isolated process using a configurable command template"],
        )

    def health(self) -> ProviderHealth:
        if not self.command_template:
            return ProviderHealth(
                provider_id=self.provider_id,
                available=False,
                detail=f"Set DOC_PARSE_{self.provider_id.upper()}_COMMAND",
            )
        command = shlex.split(self.command_template)[0]
        executable = command if os.path.isabs(command) else shutil.which(command)
        return ProviderHealth(
            provider_id=self.provider_id,
            available=executable is not None,
            detail=None if executable else f"Executable not found: {command}",
        )

    def _parse(self, request: ParseRequest):
        if not self.command_template:
            raise ProviderExecutionError(f"No command configured for {self.provider_id}")
        output_dir = request.output_dir / self.provider_id
        output_dir.mkdir(parents=True, exist_ok=True)
        output_file = output_dir / "result.md"
        pages = ",".join(str(page) for page in request.page_numbers or [])
        mapping = {
            "input": str(request.input_path),
            "output_dir": str(output_dir),
            "output_file": str(output_file),
            "pages": pages,
        }
        try:
            command = self.command_template.format_map(mapping)
        except KeyError as exc:
            raise ProviderExecutionError(f"Invalid command placeholder: {exc}") from exc
        try:
            completed = subprocess.run(
                shlex.split(command),
                check=True,
                capture_output=True,
                text=True,
                timeout=int(request.options.get("provider_timeout_seconds", 1800)),
                env={**os.environ, "DOC_PARSE_INPUT": str(request.input_path), "DOC_PARSE_OUTPUT_DIR": str(output_dir)},
            )
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as exc:
            stderr = getattr(exc, "stderr", "")
            raise ProviderExecutionError(f"{self.provider_id} command failed: {stderr or exc}") from exc

        document, run = make_document(request, self.provider_id)
        dpir_file = first_existing_file(output_dir, ("*.dpir.json",))
        if dpir_file:
            parsed = DPIRDocument.model_validate_json(dpir_file.read_text(encoding="utf-8"))
            return parsed, [], [str(dpir_file)]
        markdown_file = first_existing_file(output_dir, ("*.md", "*.markdown"))
        if markdown_file:
            markdown = markdown_file.read_text(encoding="utf-8", errors="replace")
            document.pages = markdown_to_pages(markdown, run, self.provider_id)
            return document, [], [str(markdown_file)]
        json_file = first_existing_file(output_dir, ("*.json", "*.jsonl"))
        if json_file:
            payload = json_file.read_text(encoding="utf-8", errors="replace")
            document.pages = markdown_to_pages(f"```json\n{payload}\n```", run, self.provider_id)
            document.metadata["raw_provider_json"] = json.loads(payload) if json_file.suffix == ".json" else payload
            return document, [], [str(json_file)]
        stdout = completed.stdout.strip()
        if not stdout:
            raise ProviderExecutionError(f"{self.provider_id} produced no supported output")
        document.pages = markdown_to_pages(stdout, run, self.provider_id)
        return document, ["Provider output was read from stdout"], []


class MarkerProvider(ConfigurableCLIProvider):
    provider_id = "marker"
    display_name = "Marker"
    license_id = "GPL-3.0-or-later code; verify model terms"
    supported_formats = {".pdf", ".png", ".jpg", ".jpeg", ".docx", ".pptx", ".xlsx"}
    default_executable = "marker_single"
    default_command = "marker_single {input} --output_dir {output_dir}"


class MinerUProvider(ConfigurableCLIProvider):
    provider_id = "mineru"
    display_name = "MinerU"
    license_id = "Custom Apache-based license; verify installed version"
    supported_formats = {".pdf", ".png", ".jpg", ".jpeg", ".docx", ".pptx", ".xlsx"}
    default_executable = "mineru"
    default_command = "mineru -p {input} -o {output_dir}"


class OCRFluxProvider(ConfigurableCLIProvider):
    provider_id = "ocrflux"
    display_name = "OCRFlux"
    license_id = "Apache-2.0"
    supports_cross_page = True
    default_command = None


class OlmOCRProvider(ConfigurableCLIProvider):
    provider_id = "olmocr"
    display_name = "olmOCR"
    license_id = "Apache-2.0"
    supports_handwriting = True
    default_command = None
