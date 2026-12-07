from doc_parse.config import Settings
from doc_parse.core.router import MasterRouter
from doc_parse.enums import PageKind, ParseMode
from doc_parse.providers.base import ParserProvider
from doc_parse.providers.native import NativeProvider
from doc_parse.providers.registry import ProviderRegistry
from doc_parse.schemas.provider import (
    DocumentProfile,
    PageProfile,
    ParseRequest,
    ProviderCapabilities,
    ProviderHealth,
)


class OCRProvider(ParserProvider):
    provider_id = "fake_ocr"

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="Fake OCR",
            formats={".pdf", ".png"},
            supports_ocr=True,
            supports_tables=True,
            supports_coordinates=True,
        )

    def health(self) -> ProviderHealth:
        return ProviderHealth(provider_id=self.provider_id, available=True)

    def parse(self, request: ParseRequest):
        raise NotImplementedError


def test_router_prefers_native_for_digital_pdf(tmp_path) -> None:
    registry = ProviderRegistry()
    registry.register(NativeProvider())
    registry.register(OCRProvider())
    router = MasterRouter(registry, Settings(storage_path=tmp_path / "s", work_path=tmp_path / "w"))
    profile = DocumentProfile(
        filename="digital.pdf",
        extension=".pdf",
        mime_type="application/pdf",
        size_bytes=100,
        page_count=1,
        native_text_coverage=1.0,
        pages=[PageProfile(page_number=1, kind=PageKind.DIGITAL, native_text_length=1000)],
    )
    plan = router.route(profile, ParseMode.BALANCED)
    assert plan.document_candidates[0].provider_id == "native"


def test_router_prefers_ocr_for_scan(tmp_path) -> None:
    registry = ProviderRegistry()
    registry.register(NativeProvider())
    registry.register(OCRProvider())
    router = MasterRouter(registry, Settings(storage_path=tmp_path / "s", work_path=tmp_path / "w"))
    profile = DocumentProfile(
        filename="scan.pdf",
        extension=".pdf",
        mime_type="application/pdf",
        size_bytes=100,
        page_count=1,
        scanned_page_ratio=1.0,
        pages=[PageProfile(page_number=1, kind=PageKind.SCANNED, image_count=1)],
    )
    plan = router.route(profile, ParseMode.BALANCED)
    assert plan.document_candidates[0].provider_id == "fake_ocr"
