from __future__ import annotations

import shutil
from importlib.metadata import PackageNotFoundError, version

from doc_parse.enums import BlockType
from doc_parse.exceptions import ProviderExecutionError
from doc_parse.providers.base import TimedProvider, make_document
from doc_parse.schemas.dpir import BBox, Block, Page, Provenance
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities, ProviderHealth


class TesseractProvider(TimedProvider):
    provider_id = "tesseract"
    package_name = "pytesseract"

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="Tesseract OCR",
            formats={".png", ".jpg", ".jpeg", ".tif", ".tiff"},
            languages={"*"},
            supports_ocr=True,
            supports_native_text=False,
            supports_coordinates=True,
            supports_reading_order=True,
            supports_cpu=True,
            supports_gpu=False,
            offline=True,
            license_id="Apache-2.0",
            notes=["Requires the system tesseract binary"],
        )

    def health(self) -> ProviderHealth:
        if shutil.which("tesseract") is None:
            return ProviderHealth(
                provider_id=self.provider_id,
                available=False,
                detail="System tesseract binary not found",
            )
        try:
            installed = version("pytesseract")
        except PackageNotFoundError:
            return ProviderHealth(
                provider_id=self.provider_id,
                available=False,
                detail="Install doc-parse[tesseract]",
            )
        return ProviderHealth(provider_id=self.provider_id, available=True, version=installed)

    def _parse(self, request: ParseRequest):
        try:
            import pytesseract
            from PIL import Image
            from pytesseract import Output

            image = Image.open(request.input_path)
            data = pytesseract.image_to_data(
                image,
                output_type=Output.DICT,
                lang=request.options.get("tesseract_lang", "eng"),
            )
            document, run = make_document(request, self.provider_id, version("pytesseract"))
            page = Page(page_number=1, width=image.width, height=image.height)
            lines: dict[tuple[int, int, int], list[int]] = {}
            for index, text in enumerate(data["text"]):
                if not str(text).strip():
                    continue
                key = (
                    int(data["block_num"][index]),
                    int(data["par_num"][index]),
                    int(data["line_num"][index]),
                )
                lines.setdefault(key, []).append(index)
            for order, indices in enumerate(lines.values()):
                text = " ".join(str(data["text"][index]).strip() for index in indices)
                left = min(int(data["left"][index]) for index in indices)
                top = min(int(data["top"][index]) for index in indices)
                right = max(int(data["left"][index]) + int(data["width"][index]) for index in indices)
                bottom = max(int(data["top"][index]) + int(data["height"][index]) for index in indices)
                confidences = [float(data["conf"][index]) for index in indices if float(data["conf"][index]) >= 0]
                confidence = sum(confidences) / len(confidences) / 100 if confidences else None
                bbox = BBox(x0=left, y0=top, x1=right, y1=bottom, coordinate_space="pixels")
                page.blocks.append(
                    Block(
                        type=BlockType.PARAGRAPH,
                        text=text,
                        bbox=bbox,
                        confidence=confidence,
                        reading_order=order,
                        provenance=Provenance(
                            parse_run_id=run.parse_run_id,
                            provider=self.provider_id,
                            provider_version=run.provider_version,
                            source_page=1,
                            source_bbox=bbox,
                        ),
                    )
                )
            document.pages.append(page)
            return document, [], []
        except Exception as exc:
            raise ProviderExecutionError(f"Tesseract failed: {exc}") from exc
