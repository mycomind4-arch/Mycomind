from __future__ import annotations

import logging
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable

from doc_parse.config import Settings, get_settings
from doc_parse.core.export import document_to_html, document_to_markdown, write_json
from doc_parse.core.profiler import DocumentProfiler
from doc_parse.core.quality import QualityEvaluator
from doc_parse.core.rag import RAGChunk, RAGCompiler, chunks_to_jsonl
from doc_parse.core.router import MasterRouter
from doc_parse.core.security import scan_prompt_injection, validate_file
from doc_parse.enums import PageKind, ParseMode
from doc_parse.exceptions import ProviderExecutionError, ProviderUnavailableError, SecurityValidationError
from doc_parse.providers.registry import ProviderRegistry, build_registry
from doc_parse.schemas.dpir import DPIRDocument, Page, QualityReport
from doc_parse.schemas.provider import DocumentProfile, ParseRequest, RoutePlan

logger = logging.getLogger(__name__)

ProgressCallback = Callable[[float, str], None]


@dataclass
class PipelineResult:
    document: DPIRDocument
    profile: DocumentProfile
    route: RoutePlan
    chunks: list[RAGChunk]
    output_dir: Path
    outputs: dict[str, str]
    provider_errors: dict[str, str]

    @property
    def quality_score(self) -> float:
        return self.document.quality.overall_score if self.document.quality else 0.0

    def summary(self) -> dict[str, Any]:
        return {
            "document_id": self.document.document_id,
            "profile": self.profile.model_dump(mode="json"),
            "route": self.route.model_dump(mode="json"),
            "quality_score": self.quality_score,
            "outputs": self.outputs,
            "provider_errors": self.provider_errors,
        }


class DocumentPipeline:
    def __init__(
        self,
        settings: Settings | None = None,
        registry: ProviderRegistry | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.registry = registry or build_registry(self.settings)
        self.profiler = DocumentProfiler()
        self.router = MasterRouter(self.registry, self.settings)
        self.quality = QualityEvaluator(self.settings)

    def parse(
        self,
        input_path: Path | str,
        *,
        document_id: str | None = None,
        output_dir: Path | str | None = None,
        mode: ParseMode | str | None = None,
        options: dict[str, Any] | None = None,
        progress: ProgressCallback | None = None,
    ) -> PipelineResult:
        path = Path(input_path)
        options = dict(options or {})
        selected_mode = ParseMode(mode or options.get("mode") or self.settings.default_mode)
        validated = validate_file(path, self.settings)
        document_id = document_id or f"doc_{validated.sha256[:20]}"
        destination = Path(output_dir or self.settings.work_path / document_id).resolve()
        destination.mkdir(parents=True, exist_ok=True)
        self._progress(progress, 0.05, "validated")

        profile = self.profiler.profile(validated.path, validated.mime_type, validated.size_bytes)
        if profile.page_count > self.settings.max_pages:
            raise SecurityValidationError(
                f"Document has {profile.page_count} pages, exceeding the configured limit of {self.settings.max_pages}"
            )
        profile.domain = options.get("domain") or profile.domain
        self._progress(progress, 0.15, "profiled")

        route = self.router.route(
            profile,
            selected_mode,
            local_only=options.get("local_only"),
            gpu_allowed=options.get("gpu_allowed", True),
            allowed_providers=options.get("allowed_providers"),
            disabled_providers=options.get("disabled_providers"),
        )
        if not route.document_candidates:
            raise ProviderUnavailableError(
                f"No available parser supports {profile.extension}. Check provider health and configuration."
            )
        self._progress(progress, 0.22, "routed")

        errors: dict[str, str] = {}
        candidates: list[tuple[DPIRDocument, QualityReport, str]] = []
        max_document_candidates = {
            ParseMode.FAST: 1,
            ParseMode.BALANCED: 2,
            ParseMode.ACCURATE: 3,
            ParseMode.MAXIMUM: 4,
        }.get(selected_mode, 2)

        for index, candidate in enumerate(route.document_candidates[:max_document_candidates]):
            try:
                result = self._run_provider(
                    candidate.provider_id,
                    validated.path,
                    validated.filename,
                    validated.mime_type,
                    document_id,
                    destination,
                    selected_mode,
                    options,
                    page_numbers=None,
                )
                report = self.quality.evaluate(result)
                result.quality = report
                candidates.append((result, report, candidate.provider_id))
                self._progress(progress, 0.30 + index * 0.10, f"parsed:{candidate.provider_id}")
                if report.accepted and selected_mode in {ParseMode.FAST, ParseMode.BALANCED, ParseMode.PRIVATE, ParseMode.CPU}:
                    break
            except Exception as exc:
                errors[candidate.provider_id] = str(exc)
                logger.exception(
                    "provider failed",
                    extra={"document_id": document_id, "provider": candidate.provider_id},
                )

        if not candidates:
            raise ProviderExecutionError(f"All providers failed: {errors}")
        document, report, primary_provider = max(candidates, key=lambda item: item[1].overall_score)

        document, repaired_pages = self._repair_pages(
            document=document,
            profile=profile,
            route=route,
            path=validated.path,
            filename=validated.filename,
            mime_type=validated.mime_type,
            output_dir=destination,
            mode=selected_mode,
            options=options,
            primary_provider=primary_provider,
            errors=errors,
            progress=progress,
        )
        report = self.quality.evaluate(document)
        report.repaired_pages = repaired_pages
        document.quality = report
        self._progress(progress, 0.72, "quality-checked")

        document.metadata["router"] = route.model_dump(mode="json")
        document.metadata["document_profile"] = profile.model_dump(mode="json")
        document.metadata["provider_errors"] = errors
        document.metadata["security_findings"] = scan_prompt_injection(document.plain_text())
        document.metadata["untrusted_document_content"] = True

        compiler = RAGCompiler(
            target_tokens=int(options.get("target_chunk_tokens") or self.settings.target_chunk_tokens),
            overlap_tokens=int(options.get("chunk_overlap_tokens") or self.settings.chunk_overlap_tokens),
        )
        chunks = compiler.compile(document)
        self._progress(progress, 0.82, "rag-compiled")

        outputs = self._write_outputs(document, profile, route, chunks, destination, errors, options)
        self._progress(progress, 1.0, "completed")
        return PipelineResult(
            document=document,
            profile=profile,
            route=route,
            chunks=chunks,
            output_dir=destination,
            outputs=outputs,
            provider_errors=errors,
        )

    def _repair_pages(
        self,
        *,
        document: DPIRDocument,
        profile: DocumentProfile,
        route: RoutePlan,
        path: Path,
        filename: str,
        mime_type: str,
        output_dir: Path,
        mode: ParseMode,
        options: dict[str, Any],
        primary_provider: str,
        errors: dict[str, str],
        progress: ProgressCallback | None,
    ) -> tuple[DPIRDocument, list[int]]:
        if mode == ParseMode.FAST:
            return document, []
        report = document.quality or self.quality.evaluate(document)
        repaired: list[int] = []
        profile_by_page = {page.page_number: page for page in profile.pages}
        route_by_page = {route_item.page_number: route_item for route_item in route.page_routes}
        candidate_pages = [
            page_number
            for page_number, score in report.page_scores.items()
            if score < self.settings.repair_score_threshold
            or profile_by_page.get(page_number, None)
            and profile_by_page[page_number].kind in {PageKind.SCANNED, PageKind.IMAGE, PageKind.HANDWRITTEN}
        ]
        for position, page_number in enumerate(candidate_pages[:50]):
            page_route = route_by_page.get(page_number)
            if not page_route:
                continue
            current_page = document.get_page(page_number)
            current_score = report.page_scores.get(page_number, 0.0)
            for candidate in page_route.candidates[:3]:
                if candidate.provider_id == primary_provider:
                    continue
                try:
                    candidate_document = self._run_provider(
                        candidate.provider_id,
                        path,
                        filename,
                        mime_type,
                        document.document_id,
                        output_dir / f"repair-page-{page_number}",
                        mode,
                        {**options, "force_ocr": True},
                        page_numbers=[page_number],
                    )
                    candidate_report = self.quality.evaluate(candidate_document)
                    candidate_page = candidate_document.get_page(page_number)
                    if candidate_page is None and len(candidate_document.pages) == 1:
                        candidate_page = candidate_document.pages[0].model_copy(update={"page_number": page_number})
                    candidate_score = (
                        candidate_report.page_scores.get(candidate_page.page_number, 0.0) if candidate_page else 0.0
                    )
                    if candidate_page and candidate_score > current_score + 0.04:
                        self._replace_page(document, candidate_page)
                        document.parse_runs.extend(candidate_document.parse_runs)
                        repaired.append(page_number)
                        break
                except Exception as exc:
                    errors[f"{candidate.provider_id}:page:{page_number}"] = str(exc)
            self._progress(
                progress,
                0.55 + (position + 1) / max(len(candidate_pages), 1) * 0.15,
                f"repair-page:{page_number}",
            )
        return document, repaired

    def _run_provider(
        self,
        provider_id: str,
        path: Path,
        filename: str,
        mime_type: str,
        document_id: str,
        output_dir: Path,
        mode: ParseMode,
        options: dict[str, Any],
        page_numbers: list[int] | None,
    ) -> DPIRDocument:
        provider = self.registry.get(provider_id)
        if provider is None or not provider.health().available:
            raise ProviderUnavailableError(f"Provider is unavailable: {provider_id}")
        request = ParseRequest(
            document_id=document_id,
            input_path=path,
            filename=filename,
            mime_type=mime_type,
            mode=mode,
            page_numbers=page_numbers,
            output_dir=output_dir,
            options={**options, "gpu_allowed": options.get("gpu_allowed", True)},
        )
        return provider.parse(request).document

    @staticmethod
    def _replace_page(document: DPIRDocument, replacement: Page) -> None:
        for index, page in enumerate(document.pages):
            if page.page_number == replacement.page_number:
                document.pages[index] = replacement
                break
        else:
            document.pages.append(replacement)
            document.pages.sort(key=lambda page: page.page_number)

    def _write_outputs(
        self,
        document: DPIRDocument,
        profile: DocumentProfile,
        route: RoutePlan,
        chunks: list[RAGChunk],
        output_dir: Path,
        errors: dict[str, str],
        options: dict[str, Any],
    ) -> dict[str, str]:
        requested = set(options.get("outputs") or ["dpir", "markdown", "rag_chunks", "quality", "manifest"])
        outputs: dict[str, str] = {}
        if "dpir" in requested:
            path = output_dir / "document.dpir.json"
            path.write_text(document.model_dump_json(indent=2), encoding="utf-8")
            outputs["dpir"] = str(path)
        if "markdown" in requested:
            path = output_dir / "document.md"
            path.write_text(document_to_markdown(document), encoding="utf-8")
            outputs["markdown"] = str(path)
        if "html" in requested:
            path = output_dir / "document.html"
            path.write_text(document_to_html(document), encoding="utf-8")
            outputs["html"] = str(path)
        if "rag_chunks" in requested:
            path = output_dir / "chunks.jsonl"
            path.write_text(chunks_to_jsonl(chunks), encoding="utf-8")
            outputs["rag_chunks"] = str(path)
        if "quality" in requested and document.quality:
            path = output_dir / "quality.json"
            path.write_text(document.quality.model_dump_json(indent=2), encoding="utf-8")
            outputs["quality"] = str(path)
        manifest = {
            "doc_parse_version": "0.1.0",
            "document_id": document.document_id,
            "source": document.source.model_dump(mode="json"),
            "profile": profile.model_dump(mode="json"),
            "route": route.model_dump(mode="json"),
            "parse_runs": [run.model_dump(mode="json") for run in document.parse_runs],
            "quality": document.quality.model_dump(mode="json") if document.quality else None,
            "provider_errors": errors,
            "outputs": outputs,
        }
        manifest_path = output_dir / "manifest.json"
        write_json(manifest_path, manifest)
        outputs["manifest"] = str(manifest_path)
        return outputs

    @staticmethod
    def _progress(callback: ProgressCallback | None, value: float, stage: str) -> None:
        if callback:
            callback(max(0.0, min(value, 1.0)), stage)
