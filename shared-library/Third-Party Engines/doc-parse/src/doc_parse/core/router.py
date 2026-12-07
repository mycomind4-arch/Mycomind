from __future__ import annotations

from dataclasses import dataclass

from doc_parse.config import Settings
from doc_parse.enums import PageKind, ParseMode
from doc_parse.providers.registry import ProviderRegistry
from doc_parse.schemas.provider import (
    DocumentProfile,
    PageProfile,
    PageRoute,
    RouteCandidate,
    RoutePlan,
)


@dataclass(frozen=True)
class RouterConstraints:
    local_only: bool
    gpu_allowed: bool
    allowed_providers: set[str] | None
    disabled_providers: set[str]


class MasterRouter:
    def __init__(self, registry: ProviderRegistry, settings: Settings) -> None:
        self.registry = registry
        self.settings = settings

    def route(
        self,
        profile: DocumentProfile,
        mode: ParseMode,
        *,
        local_only: bool | None = None,
        gpu_allowed: bool = True,
        allowed_providers: list[str] | None = None,
        disabled_providers: list[str] | None = None,
    ) -> RoutePlan:
        constraints = RouterConstraints(
            local_only=self.settings.local_only if local_only is None else local_only,
            gpu_allowed=gpu_allowed,
            allowed_providers=set(allowed_providers) if allowed_providers else None,
            disabled_providers=set(disabled_providers or []),
        )
        providers = self._eligible(profile.extension, constraints)
        document_candidates = sorted(
            (self._score(provider.provider_id, profile, None, mode) for provider in providers),
            key=lambda candidate: candidate.score,
            reverse=True,
        )
        page_routes = []
        for page in profile.pages:
            candidates = sorted(
                (self._score(provider.provider_id, profile, page, mode) for provider in providers),
                key=lambda candidate: candidate.score,
                reverse=True,
            )
            page_routes.append(PageRoute(page_number=page.page_number, candidates=candidates))
        return RoutePlan(
            document_candidates=document_candidates,
            page_routes=page_routes,
            mode=mode,
            constraints={
                "local_only": constraints.local_only,
                "gpu_allowed": constraints.gpu_allowed,
                "allowed_providers": sorted(constraints.allowed_providers) if constraints.allowed_providers else None,
                "disabled_providers": sorted(constraints.disabled_providers),
            },
        )

    def _eligible(self, extension: str, constraints: RouterConstraints):
        providers = []
        for provider in self.registry.available():
            capabilities = provider.capabilities()
            if extension not in capabilities.formats:
                continue
            if constraints.local_only and not capabilities.offline:
                continue
            if not constraints.gpu_allowed and not capabilities.supports_cpu:
                continue
            if constraints.allowed_providers is not None and provider.provider_id not in constraints.allowed_providers:
                continue
            if provider.provider_id in constraints.disabled_providers:
                continue
            providers.append(provider)
        return providers

    def _score(
        self,
        provider_id: str,
        profile: DocumentProfile,
        page: PageProfile | None,
        mode: ParseMode,
    ) -> RouteCandidate:
        provider = self.registry.get(provider_id)
        assert provider is not None
        capabilities = provider.capabilities()
        reasons: list[str] = []
        score = 0.20

        scanned = page.kind in {PageKind.SCANNED, PageKind.IMAGE, PageKind.HANDWRITTEN} if page else profile.scanned_page_ratio > 0.2
        table_probability = page.table_probability if page else profile.table_probability
        formula_probability = page.formula_probability if page else profile.formula_probability
        handwriting_probability = page.handwriting_probability if page else profile.handwriting_probability
        complexity = page.layout_complexity if page else profile.layout_complexity
        low_quality = page.low_quality_probability if page else profile.low_quality_probability

        if provider_id == "native":
            score += 0.55 * profile.native_text_coverage
            reasons.append("native extraction preserves source structure and avoids OCR")
            if scanned:
                score -= 0.45
        if capabilities.supports_ocr and scanned:
            score += 0.45
            reasons.append("OCR required for scanned or image content")
        if capabilities.supports_tables and table_probability > 0.3:
            score += 0.18 * table_probability
            reasons.append("table-aware parser")
        if capabilities.supports_formulas and formula_probability > 0.2:
            score += 0.18 * formula_probability
            reasons.append("formula-aware parser")
        if capabilities.supports_handwriting and handwriting_probability > 0.1:
            score += 0.30
            reasons.append("handwriting-capable parser")
        if capabilities.supports_cross_page and profile.cross_page_table_probability > 0.2:
            score += 0.25
            reasons.append("cross-page reconstruction")
        if capabilities.supports_coordinates:
            score += 0.05
        if capabilities.supports_reading_order:
            score += 0.05
        if complexity > 0.6 and provider_id in {"docling", "marker", "mineru", "ocrflux", "olmocr"}:
            score += 0.12
            reasons.append("complex-layout specialization")
        if low_quality > 0.4 and provider_id in {"olmocr", "paddleocr", "tesseract"}:
            score += 0.14
            reasons.append("low-quality image fallback")

        if profile.extension in {".docx", ".xlsx", ".pptx"} and provider_id == "native":
            score += 0.35
            reasons.append("native Office structure")
        if profile.domain == "scientific":
            if provider_id in {"mineru", "marker"}:
                score += 0.25
                reasons.append("scientific-document specialization")
            if provider_id == "docling":
                score += 0.12
        if profile.extension in {".jpg", ".jpeg", ".png"} and provider_id == "tesseract":
            score += 0.10

        if mode == ParseMode.FAST:
            if provider_id == "native":
                score += 0.30
            if capabilities.supports_gpu:
                score -= 0.10
        elif mode == ParseMode.ACCURATE:
            if capabilities.supports_coordinates:
                score += 0.08
            if provider_id in {"docling", "paddleocr", "mineru", "marker"}:
                score += 0.08
        elif mode == ParseMode.MAXIMUM:
            if capabilities.supports_ocr or capabilities.supports_coordinates:
                score += 0.10
        elif mode == ParseMode.SCIENTIFIC:
            if provider_id in {"mineru", "marker", "docling"}:
                score += 0.25
        elif mode == ParseMode.CPU and capabilities.supports_gpu:
            score -= 0.12
        elif mode == ParseMode.AGENT and capabilities.supports_coordinates:
            score += 0.12

        historical_penalty = float(profile.metadata.get("provider_penalties", {}).get(provider_id, 0.0))
        score -= historical_penalty
        return RouteCandidate(provider_id=provider_id, score=max(0.0, min(score, 1.0)), reasons=reasons)
