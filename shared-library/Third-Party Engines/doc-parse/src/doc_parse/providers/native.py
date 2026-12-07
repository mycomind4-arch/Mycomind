from __future__ import annotations

import csv
import mimetypes
from pathlib import Path
from typing import Any

from doc_parse.enums import BlockType
from doc_parse.providers.base import TimedProvider, make_document
from doc_parse.schemas.dpir import Asset, Block, Page, Provenance
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities


class NativeProvider(TimedProvider):
    provider_id = "native"

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="Native structured extraction",
            formats={".pdf", ".docx", ".xlsx", ".pptx", ".txt", ".md", ".csv", ".jpg", ".jpeg", ".png"},
            supports_native_text=True,
            supports_tables=True,
            supports_formulas=True,
            supports_coordinates=False,
            supports_reading_order=True,
            supports_page_ranges=True,
            license_id="Apache-2.0 compatible dependency set",
            notes=["Does not OCR image-only content"],
        )

    def _parse(self, request: ParseRequest):
        document, run = make_document(request, self.provider_id, "1")
        suffix = request.input_path.suffix.lower()
        warnings: list[str] = []
        if suffix == ".pdf":
            self._parse_pdf(request, document, run)
        elif suffix == ".docx":
            self._parse_docx(request.input_path, document, run)
        elif suffix == ".xlsx":
            self._parse_xlsx(request.input_path, document, run)
        elif suffix == ".pptx":
            self._parse_pptx(request.input_path, document, run)
        elif suffix in {".txt", ".md", ".csv"}:
            self._parse_text(request.input_path, document, run, suffix)
        elif suffix in {".jpg", ".jpeg", ".png"}:
            self._parse_image(request.input_path, document, run)
            warnings.append("Image content requires an OCR-capable provider")
        else:
            raise ValueError(f"Unsupported native format: {suffix}")
        return document, warnings, []

    @staticmethod
    def _prov(run, page_number: int) -> Provenance:
        return Provenance(
            parse_run_id=run.parse_run_id,
            provider="native",
            provider_version=run.provider_version,
            source_page=page_number,
        )

    def _parse_pdf(self, request: ParseRequest, document, run) -> None:
        from pypdf import PdfReader

        reader = PdfReader(str(request.input_path))
        selected = set(request.page_numbers or range(1, len(reader.pages) + 1))
        document.title = str(reader.metadata.title) if reader.metadata and reader.metadata.title else None
        for index, pdf_page in enumerate(reader.pages, start=1):
            if index not in selected:
                continue
            text = pdf_page.extract_text() or ""
            page = Page(
                page_number=index,
                width=float(pdf_page.mediabox.width),
                height=float(pdf_page.mediabox.height),
                metadata={"native_image_count": len(getattr(pdf_page, "images", []))},
            )
            if text.strip():
                page.blocks.append(
                    Block(
                        type=BlockType.PARAGRAPH,
                        text=text.strip(),
                        markdown=text.strip(),
                        confidence=1.0,
                        reading_order=0,
                        provenance=self._prov(run, index),
                    )
                )
            document.pages.append(page)

    def _parse_docx(self, path: Path, document, run) -> None:
        from docx import Document

        doc = Document(str(path))
        page = Page(page_number=1, metadata={"logical_unit": "document"})
        order = 0
        for paragraph in doc.paragraphs:
            text = paragraph.text.strip()
            if not text:
                continue
            style_name = paragraph.style.name if paragraph.style else ""
            block_type = BlockType.HEADING if style_name.lower().startswith("heading") else BlockType.PARAGRAPH
            level = None
            if block_type == BlockType.HEADING:
                digits = "".join(character for character in style_name if character.isdigit())
                level = int(digits) if digits else 2
            page.blocks.append(
                Block(
                    type=block_type,
                    text=text,
                    level=level,
                    reading_order=order,
                    confidence=1.0,
                    metadata={"style": style_name},
                    provenance=self._prov(run, 1),
                )
            )
            order += 1
        for table_index, table in enumerate(doc.tables, start=1):
            rows = [[cell.text.strip() for cell in row.cells] for row in table.rows]
            markdown = self._rows_to_markdown(rows)
            page.blocks.append(
                Block(
                    type=BlockType.TABLE,
                    text="\n".join(" | ".join(row) for row in rows),
                    markdown=markdown,
                    reading_order=order,
                    confidence=1.0,
                    metadata={"table_index": table_index, "rows": rows},
                    provenance=self._prov(run, 1),
                )
            )
            order += 1
        document.pages.append(page)

    def _parse_xlsx(self, path: Path, document, run) -> None:
        from openpyxl import load_workbook

        workbook = load_workbook(path, data_only=False, read_only=True)
        for sheet_index, sheet in enumerate(workbook.worksheets, start=1):
            rows: list[list[str]] = []
            for row in sheet.iter_rows():
                values = ["" if cell.value is None else str(cell.value) for cell in row]
                if any(value for value in values):
                    rows.append(values)
            page = Page(page_number=sheet_index, metadata={"sheet_name": sheet.title, "logical_unit": "sheet"})
            if rows:
                page.blocks.append(
                    Block(
                        type=BlockType.SPREADSHEET_RANGE,
                        text="\n".join("\t".join(row) for row in rows),
                        markdown=self._rows_to_markdown(rows),
                        reading_order=0,
                        confidence=1.0,
                        metadata={
                            "sheet_name": sheet.title,
                            "rows": rows,
                            "max_row": sheet.max_row,
                            "max_column": sheet.max_column,
                        },
                        provenance=self._prov(run, sheet_index),
                    )
                )
            document.pages.append(page)
        document.metadata["workbook_sheets"] = workbook.sheetnames

    def _parse_pptx(self, path: Path, document, run) -> None:
        from pptx import Presentation

        presentation = Presentation(str(path))
        for slide_number, slide in enumerate(presentation.slides, start=1):
            page = Page(
                page_number=slide_number,
                width=float(presentation.slide_width),
                height=float(presentation.slide_height),
                metadata={"logical_unit": "slide"},
            )
            blocks: list[tuple[int, int, Block]] = []
            for shape in slide.shapes:
                top = int(getattr(shape, "top", 0))
                left = int(getattr(shape, "left", 0))
                if getattr(shape, "has_text_frame", False):
                    text = shape.text.strip()
                    if text:
                        block_type = BlockType.TITLE if getattr(shape, "is_placeholder", False) and top < presentation.slide_height / 3 else BlockType.PARAGRAPH
                        blocks.append(
                            (
                                top,
                                left,
                                Block(
                                    type=block_type,
                                    text=text,
                                    confidence=1.0,
                                    metadata={"shape_name": shape.name},
                                    provenance=self._prov(run, slide_number),
                                ),
                            )
                        )
                if getattr(shape, "has_table", False):
                    rows = [[cell.text.strip() for cell in row.cells] for row in shape.table.rows]
                    blocks.append(
                        (
                            top,
                            left,
                            Block(
                                type=BlockType.TABLE,
                                text="\n".join(" | ".join(row) for row in rows),
                                markdown=self._rows_to_markdown(rows),
                                confidence=1.0,
                                metadata={"rows": rows, "shape_name": shape.name},
                                provenance=self._prov(run, slide_number),
                            ),
                        )
                    )
            for order, (_, _, block) in enumerate(sorted(blocks, key=lambda value: (value[0], value[1]))):
                block.reading_order = order
                page.blocks.append(block)
            try:
                notes_text = slide.notes_slide.notes_text_frame.text.strip()
            except (AttributeError, ValueError):
                notes_text = ""
            if notes_text:
                page.blocks.append(
                    Block(
                        type=BlockType.SLIDE_NOTE,
                        text=notes_text,
                        reading_order=len(page.blocks),
                        confidence=1.0,
                        provenance=self._prov(run, slide_number),
                    )
                )
            document.pages.append(page)

    def _parse_text(self, path: Path, document, run, suffix: str) -> None:
        text = path.read_text(encoding="utf-8", errors="replace")
        page = Page(page_number=1)
        if suffix == ".csv":
            rows = list(csv.reader(text.splitlines()))
            page.blocks.append(
                Block(
                    type=BlockType.TABLE,
                    text=text,
                    markdown=self._rows_to_markdown(rows),
                    confidence=1.0,
                    metadata={"rows": rows},
                    provenance=self._prov(run, 1),
                )
            )
        else:
            page.blocks.append(
                Block(
                    type=BlockType.PARAGRAPH,
                    text=text,
                    markdown=text if suffix == ".md" else None,
                    confidence=1.0,
                    provenance=self._prov(run, 1),
                )
            )
        document.pages.append(page)

    def _parse_image(self, path: Path, document, run) -> None:
        from PIL import Image

        with Image.open(path) as image:
            width, height = image.size
        mime_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        document.pages.append(Page(page_number=1, width=width, height=height))
        document.assets.append(
            Asset(kind="source_image", uri=str(path), mime_type=mime_type, page_number=1)
        )

    @staticmethod
    def _rows_to_markdown(rows: list[list[Any]]) -> str:
        if not rows:
            return ""
        width = max(len(row) for row in rows)
        normalized = [row + [""] * (width - len(row)) for row in rows]
        escaped = [[str(cell).replace("|", "\\|").replace("\n", " ") for cell in row] for row in normalized]
        header = escaped[0]
        body = escaped[1:]
        lines = ["| " + " | ".join(header) + " |", "| " + " | ".join(["---"] * width) + " |"]
        lines.extend("| " + " | ".join(row) + " |" for row in body)
        return "\n".join(lines)
