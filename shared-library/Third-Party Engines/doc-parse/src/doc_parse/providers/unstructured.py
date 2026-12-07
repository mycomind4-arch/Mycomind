from __future__ import annotations

from importlib.metadata import PackageNotFoundError, version
from typing import Any

from doc_parse.enums import BlockType
from doc_parse.exceptions import ProviderExecutionError
from doc_parse.providers.base import TimedProvider, make_document
from doc_parse.providers.http import HttpMultipartProvider
from doc_parse.schemas.dpir import BBox, Block, Page, Provenance
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities, ProviderHealth


class UnstructuredProvider(TimedProvider):
    provider_id = "unstructured"
    package_name = "unstructured"

    def __init__(self, base_url: str | None = None) -> None:
        self.base_url = base_url

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="Unstructured",
            formats={".pdf", ".docx", ".pptx", ".xlsx", ".png", ".jpg", ".jpeg", ".html", ".txt", ".md", ".csv"},
            supports_ocr=True,
            supports_native_text=True,
            supports_tables=True,
            supports_coordinates=True,
            supports_reading_order=True,
            supports_cpu=True,
            supports_gpu=False,
            offline=self.base_url is None,
            license_id="Apache-2.0",
        )

    def health(self) -> ProviderHealth:
        if self.base_url:
            return self._http().health()
        try:
            return ProviderHealth(provider_id=self.provider_id, available=True, version=version("unstructured"))
        except PackageNotFoundError:
            return ProviderHealth(
                provider_id=self.provider_id,
                available=False,
                detail="Install doc-parse[unstructured] or configure DOC_PARSE_UNSTRUCTURED_URL",
            )

    def _http(self) -> HttpMultipartProvider:
        assert self.base_url
        return HttpMultipartProvider(
            provider_id=self.provider_id,
            display_name="Unstructured API",
            base_url=self.base_url,
            capabilities=self.capabilities(),
            endpoint="/general/v0/general",
        )

    def _parse(self, request: ParseRequest):
        if self.base_url:
            result = self._http().parse(request)
            return result.document, result.warnings, result.raw_artifacts
        try:
            from unstructured.partition.auto import partition

            strategy = request.options.get("unstructured_strategy") or (
                "ocr_only" if request.options.get("force_ocr") else "auto"
            )
            elements = partition(filename=str(request.input_path), strategy=strategy)
            document, run = make_document(request, self.provider_id, version("unstructured"))
            pages: dict[int, Page] = {}
            order: dict[int, int] = {}
            selected = set(request.page_numbers or [])
            for element in elements:
                metadata = element.metadata.to_dict() if hasattr(element.metadata, "to_dict") else {}
                page_number = int(metadata.get("page_number") or 1)
                if selected and page_number not in selected:
                    continue
                page = pages.setdefault(page_number, Page(page_number=page_number))
                bbox = self._coordinates(metadata.get("coordinates"))
                category = str(getattr(element, "category", element.__class__.__name__))
                block_type = self._map_category(category)
                text = str(element).strip()
                page.blocks.append(
                    Block(
                        type=block_type,
                        text=text,
                        html=metadata.get("text_as_html"),
                        bbox=bbox,
                        confidence=metadata.get("detection_class_prob"),
                        reading_order=order.get(page_number, 0),
                        metadata={"unstructured_category": category, **metadata},
                        provenance=Provenance(
                            parse_run_id=run.parse_run_id,
                            provider=self.provider_id,
                            provider_version=run.provider_version,
                            source_page=page_number,
                            source_bbox=bbox,
                        ),
                    )
                )
                order[page_number] = order.get(page_number, 0) + 1
            document.pages = [pages[number] for number in sorted(pages)]
            return document, [], []
        except Exception as exc:
            raise ProviderExecutionError(f"Unstructured failed: {exc}") from exc

    @staticmethod
    def _map_category(category: str) -> BlockType:
        normalized = category.lower()
        if "title" in normalized:
            return BlockType.TITLE
        if "header" in normalized:
            return BlockType.HEADER
        if "footer" in normalized:
            return BlockType.FOOTER
        if "list" in normalized:
            return BlockType.LIST_ITEM
        if "table" in normalized:
            return BlockType.TABLE
        if "image" in normalized or "figure" in normalized:
            return BlockType.FIGURE
        if "formula" in normalized:
            return BlockType.FORMULA
        return BlockType.PARAGRAPH

    @staticmethod
    def _coordinates(raw: Any) -> BBox | None:
        if not isinstance(raw, dict):
            return None
        points = raw.get("points")
        if not points:
            return None
        try:
            xs = [float(point[0]) for point in points]
            ys = [float(point[1]) for point in points]
            return BBox(x0=min(xs), y0=min(ys), x1=max(xs), y1=max(ys), coordinate_space="provider")
        except (TypeError, ValueError, IndexError):
            return None
