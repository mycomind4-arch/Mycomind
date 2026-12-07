from __future__ import annotations

from importlib.metadata import PackageNotFoundError, version
from typing import Any

from doc_parse.enums import BlockType
from doc_parse.exceptions import ProviderExecutionError
from doc_parse.providers.base import TimedProvider, make_document, markdown_to_pages
from doc_parse.providers.http import HttpMultipartProvider
from doc_parse.schemas.dpir import BBox, Block, Page, Provenance
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities, ProviderHealth


class DoclingProvider(TimedProvider):
    provider_id = "docling"
    package_name = "docling"

    def __init__(self, base_url: str | None = None) -> None:
        self.base_url = base_url

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="Docling",
            formats={".pdf", ".docx", ".xlsx", ".pptx", ".html", ".md", ".png", ".jpg", ".jpeg"},
            supports_ocr=True,
            supports_native_text=True,
            supports_tables=True,
            supports_formulas=True,
            supports_coordinates=True,
            supports_reading_order=True,
            supports_cpu=True,
            supports_gpu=True,
            offline=self.base_url is None,
            license_id="MIT",
        )

    def health(self) -> ProviderHealth:
        if self.base_url:
            return self._http().health()
        try:
            return ProviderHealth(provider_id=self.provider_id, available=True, version=version("docling"))
        except PackageNotFoundError:
            return ProviderHealth(
                provider_id=self.provider_id,
                available=False,
                detail="Install doc-parse[docling] or configure DOC_PARSE_DOCLING_URL",
            )

    def _http(self) -> HttpMultipartProvider:
        assert self.base_url
        return HttpMultipartProvider(
            provider_id=self.provider_id,
            display_name="Docling Serve",
            base_url=self.base_url,
            capabilities=self.capabilities(),
        )

    def _parse(self, request: ParseRequest):
        if self.base_url:
            result = self._http().parse(request)
            return result.document, result.warnings, result.raw_artifacts
        try:
            from docling.document_converter import DocumentConverter

            converter = DocumentConverter()
            conversion = converter.convert(str(request.input_path))
            docling_document = conversion.document
            document, run = make_document(request, self.provider_id, version("docling"))
            payload = docling_document.export_to_dict()
            if not self._normalize_payload(payload, document, run):
                markdown = docling_document.export_to_markdown()
                document.pages = markdown_to_pages(markdown, run, self.provider_id)
            return document, [], []
        except Exception as exc:
            raise ProviderExecutionError(f"Docling failed: {exc}") from exc

    def _normalize_payload(self, payload: dict[str, Any], document, run) -> bool:
        pages: dict[int, Page] = {}
        records: list[tuple[str, BlockType]] = []
        for key, block_type in (
            ("texts", BlockType.PARAGRAPH),
            ("tables", BlockType.TABLE),
            ("pictures", BlockType.FIGURE),
            ("key_value_items", BlockType.FORM_FIELD),
        ):
            for item in payload.get(key, []) or []:
                records.append((item, block_type))
        order_by_page: dict[int, int] = {}
        for item, default_type in records:
            if not isinstance(item, dict):
                continue
            text = str(item.get("text") or item.get("orig") or item.get("caption") or "").strip()
            label = str(item.get("label") or "").lower()
            block_type = self._map_label(label, default_type)
            if block_type == BlockType.TABLE and not text:
                data = item.get("data") or {}
                text = str(data.get("table_cells") or "")
            provenance_items = item.get("prov") or [{}]
            provenance = provenance_items[0] if provenance_items else {}
            page_number = int(provenance.get("page_no") or 1)
            page = pages.setdefault(page_number, Page(page_number=page_number))
            bbox = self._bbox(provenance.get("bbox"))
            order = order_by_page.get(page_number, 0)
            page.blocks.append(
                Block(
                    type=block_type,
                    text=text,
                    bbox=bbox,
                    confidence=item.get("confidence"),
                    reading_order=order,
                    metadata={"docling_label": label, "raw_self_ref": item.get("self_ref")},
                    provenance=Provenance(
                        parse_run_id=run.parse_run_id,
                        provider=self.provider_id,
                        provider_version=run.provider_version,
                        source_page=page_number,
                        source_bbox=bbox,
                    ),
                )
            )
            order_by_page[page_number] = order + 1
        if not pages:
            return False
        document.pages = [pages[number] for number in sorted(pages)]
        return True

    @staticmethod
    def _map_label(label: str, default: BlockType) -> BlockType:
        if "title" in label:
            return BlockType.TITLE
        if "section" in label or "heading" in label:
            return BlockType.HEADING
        if "formula" in label:
            return BlockType.FORMULA
        if "code" in label:
            return BlockType.CODE
        if "caption" in label:
            return BlockType.CAPTION
        if "list" in label:
            return BlockType.LIST_ITEM
        if "table" in label:
            return BlockType.TABLE
        if "picture" in label or "figure" in label:
            return BlockType.FIGURE
        return default

    @staticmethod
    def _bbox(raw: Any) -> BBox | None:
        if not isinstance(raw, dict):
            return None
        try:
            return BBox(
                x0=float(raw.get("l", raw.get("x0", 0))),
                y0=float(raw.get("t", raw.get("y0", 0))),
                x1=float(raw.get("r", raw.get("x1", 0))),
                y1=float(raw.get("b", raw.get("y1", 0))),
                coordinate_space="provider",
            )
        except (TypeError, ValueError):
            return None
