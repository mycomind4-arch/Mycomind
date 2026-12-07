from __future__ import annotations

from collections.abc import Iterable

from doc_parse.config import Settings, get_settings
from doc_parse.providers.base import ParserProvider


class ProviderRegistry:
    def __init__(self) -> None:
        self._providers: dict[str, ParserProvider] = {}

    def register(self, provider: ParserProvider) -> None:
        self._providers[provider.provider_id] = provider

    def get(self, provider_id: str) -> ParserProvider | None:
        return self._providers.get(provider_id)

    def all(self) -> list[ParserProvider]:
        return list(self._providers.values())

    def available(self) -> list[ParserProvider]:
        return [provider for provider in self.all() if provider.health().available]

    def ids(self) -> list[str]:
        return sorted(self._providers)

    def extend(self, providers: Iterable[ParserProvider]) -> None:
        for provider in providers:
            self.register(provider)


def build_registry(settings: Settings | None = None) -> ProviderRegistry:
    settings = settings or get_settings()
    from doc_parse.providers.cli import MarkerProvider, MinerUProvider, OCRFluxProvider, OlmOCRProvider
    from doc_parse.providers.docling import DoclingProvider
    from doc_parse.providers.native import NativeProvider
    from doc_parse.providers.paddleocr import PaddleOCRProvider
    from doc_parse.providers.tesseract import TesseractProvider
    from doc_parse.providers.unstructured import UnstructuredProvider

    registry = ProviderRegistry()
    if settings.provider_native_enabled:
        registry.register(NativeProvider())
    if settings.provider_docling_enabled:
        registry.register(DoclingProvider(base_url=settings.docling_url))
    if settings.provider_unstructured_enabled:
        registry.register(UnstructuredProvider(base_url=settings.unstructured_url))
    if settings.provider_paddleocr_enabled:
        registry.register(PaddleOCRProvider())
    if settings.provider_tesseract_enabled:
        registry.register(TesseractProvider())
    if settings.provider_marker_enabled:
        registry.register(MarkerProvider(settings.marker_command))
    if settings.provider_mineru_enabled:
        registry.register(MinerUProvider(settings.mineru_command))
    if settings.provider_ocrflux_enabled:
        registry.register(OCRFluxProvider(settings.ocrflux_command))
    if settings.provider_olmocr_enabled:
        registry.register(OlmOCRProvider(settings.olmocr_command))
    return registry
