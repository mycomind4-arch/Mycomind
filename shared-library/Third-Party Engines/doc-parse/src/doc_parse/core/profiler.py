from __future__ import annotations

import math
from pathlib import Path

from doc_parse.enums import PageKind
from doc_parse.schemas.provider import DocumentProfile, PageProfile


class DocumentProfiler:
    def profile(self, path: Path, mime_type: str, size_bytes: int) -> DocumentProfile:
        extension = path.suffix.lower()
        if extension == ".pdf":
            return self._pdf(path, mime_type, size_bytes)
        if extension in {".jpg", ".jpeg", ".png"}:
            return self._image(path, mime_type, size_bytes)
        if extension == ".docx":
            return self._docx(path, mime_type, size_bytes)
        if extension == ".xlsx":
            return self._xlsx(path, mime_type, size_bytes)
        if extension == ".pptx":
            return self._pptx(path, mime_type, size_bytes)
        text = path.read_text(encoding="utf-8", errors="replace") if extension in {".txt", ".md", ".csv"} else ""
        return DocumentProfile(
            filename=path.name,
            extension=extension,
            mime_type=mime_type,
            size_bytes=size_bytes,
            page_count=1,
            native_text_coverage=1.0 if text.strip() else 0.0,
            pages=[PageProfile(page_number=1, native_text_length=len(text), kind=PageKind.DIGITAL)],
        )

    def _pdf(self, path: Path, mime_type: str, size_bytes: int) -> DocumentProfile:
        from pypdf import PdfReader

        reader = PdfReader(str(path))
        pages: list[PageProfile] = []
        text_pages = 0
        scanned_pages = 0
        total_images = 0
        total_text = 0
        table_signals = 0
        formula_signals = 0
        for number, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            clean_length = len(text.strip())
            image_count = len(getattr(page, "images", []))
            total_images += image_count
            total_text += clean_length
            table_probability = self._table_probability(text)
            formula_probability = self._formula_probability(text)
            table_signals += int(table_probability > 0.5)
            formula_signals += int(formula_probability > 0.5)
            if clean_length >= 80:
                text_pages += 1
                kind = PageKind.HYBRID if image_count else PageKind.DIGITAL
            elif image_count:
                scanned_pages += 1
                kind = PageKind.SCANNED
            else:
                kind = PageKind.EMPTY
            if table_probability > 0.7:
                kind = PageKind.TABLE_HEAVY
            if formula_probability > 0.7:
                kind = PageKind.FORMULA_HEAVY
            pages.append(
                PageProfile(
                    page_number=number,
                    kind=kind,
                    native_text_length=clean_length,
                    image_count=image_count,
                    table_probability=table_probability,
                    formula_probability=formula_probability,
                    layout_complexity=min(1.0, image_count * 0.15 + table_probability * 0.5 + formula_probability * 0.4),
                )
            )
        page_count = len(pages)
        native_coverage = text_pages / page_count if page_count else 0.0
        scanned_ratio = scanned_pages / page_count if page_count else 0.0
        average_text = total_text / max(page_count, 1)
        return DocumentProfile(
            filename=path.name,
            extension=path.suffix.lower(),
            mime_type=mime_type,
            size_bytes=size_bytes,
            page_count=page_count,
            native_text_coverage=native_coverage,
            scanned_page_ratio=scanned_ratio,
            image_coverage=min(1.0, total_images / max(page_count, 1) / 3),
            table_probability=table_signals / max(page_count, 1),
            formula_probability=formula_signals / max(page_count, 1),
            cross_page_table_probability=self._cross_page_probability(pages),
            layout_complexity=min(1.0, sum(page.layout_complexity for page in pages) / max(page_count, 1)),
            domain=self._domain_hint(path.name, average_text, formula_signals),
            pages=pages,
            metadata={"average_native_text_length": average_text, "total_images": total_images},
        )

    def _image(self, path: Path, mime_type: str, size_bytes: int) -> DocumentProfile:
        from PIL import Image, ImageStat

        with Image.open(path) as image:
            grayscale = image.convert("L")
            width, height = image.size
            stats = ImageStat.Stat(grayscale)
            contrast = stats.stddev[0] if stats.stddev else 0
            megapixels = width * height / 1_000_000
        low_quality = min(1.0, (1.0 if min(width, height) < 700 else 0.0) * 0.6 + (1.0 if contrast < 25 else 0.0) * 0.4)
        page = PageProfile(
            page_number=1,
            kind=PageKind.IMAGE,
            image_count=1,
            low_quality_probability=low_quality,
            layout_complexity=0.5,
            metadata={"width": width, "height": height, "megapixels": megapixels, "contrast": contrast},
        )
        return DocumentProfile(
            filename=path.name,
            extension=path.suffix.lower(),
            mime_type=mime_type,
            size_bytes=size_bytes,
            page_count=1,
            scanned_page_ratio=1.0,
            image_coverage=1.0,
            low_quality_probability=low_quality,
            pages=[page],
        )

    def _docx(self, path: Path, mime_type: str, size_bytes: int) -> DocumentProfile:
        from docx import Document

        document = Document(str(path))
        text_length = sum(len(paragraph.text) for paragraph in document.paragraphs)
        tables = len(document.tables)
        return DocumentProfile(
            filename=path.name,
            extension=path.suffix.lower(),
            mime_type=mime_type,
            size_bytes=size_bytes,
            page_count=1,
            native_text_coverage=1.0 if text_length else 0.2,
            table_probability=min(1.0, tables / 5),
            layout_complexity=min(1.0, tables / 10),
            pages=[PageProfile(page_number=1, native_text_length=text_length, table_probability=min(1.0, tables / 5))],
            metadata={"paragraph_count": len(document.paragraphs), "table_count": tables},
        )

    def _xlsx(self, path: Path, mime_type: str, size_bytes: int) -> DocumentProfile:
        from openpyxl import load_workbook

        workbook = load_workbook(path, read_only=True, data_only=False)
        pages = []
        total_cells = 0
        formula_cells = 0
        for number, sheet in enumerate(workbook.worksheets, start=1):
            populated = 0
            formulas = 0
            for row in sheet.iter_rows():
                for cell in row:
                    if cell.value is not None:
                        populated += 1
                        if isinstance(cell.value, str) and cell.value.startswith("="):
                            formulas += 1
            total_cells += populated
            formula_cells += formulas
            pages.append(
                PageProfile(
                    page_number=number,
                    kind=PageKind.TABLE_HEAVY,
                    native_text_length=populated,
                    table_probability=1.0,
                    formula_probability=formulas / max(populated, 1),
                    metadata={"sheet_name": sheet.title},
                )
            )
        return DocumentProfile(
            filename=path.name,
            extension=path.suffix.lower(),
            mime_type=mime_type,
            size_bytes=size_bytes,
            page_count=len(pages),
            native_text_coverage=1.0,
            table_probability=1.0,
            formula_probability=formula_cells / max(total_cells, 1),
            pages=pages,
            metadata={"sheet_names": workbook.sheetnames, "populated_cells": total_cells},
        )

    def _pptx(self, path: Path, mime_type: str, size_bytes: int) -> DocumentProfile:
        from pptx import Presentation

        presentation = Presentation(str(path))
        pages = []
        for number, slide in enumerate(presentation.slides, start=1):
            text_length = sum(len(shape.text) for shape in slide.shapes if getattr(shape, "has_text_frame", False))
            image_count = sum(1 for shape in slide.shapes if str(getattr(shape, "shape_type", "")) == "PICTURE (13)")
            table_count = sum(1 for shape in slide.shapes if getattr(shape, "has_table", False))
            pages.append(
                PageProfile(
                    page_number=number,
                    kind=PageKind.HYBRID if image_count else PageKind.DIGITAL,
                    native_text_length=text_length,
                    image_count=image_count,
                    table_probability=min(1.0, table_count / 2),
                    layout_complexity=min(1.0, len(slide.shapes) / 20),
                )
            )
        return DocumentProfile(
            filename=path.name,
            extension=path.suffix.lower(),
            mime_type=mime_type,
            size_bytes=size_bytes,
            page_count=len(pages),
            native_text_coverage=1.0,
            image_coverage=sum(page.image_count for page in pages) / max(len(pages), 1),
            table_probability=sum(page.table_probability for page in pages) / max(len(pages), 1),
            layout_complexity=sum(page.layout_complexity for page in pages) / max(len(pages), 1),
            pages=pages,
        )

    @staticmethod
    def _table_probability(text: str) -> float:
        if not text:
            return 0.0
        lines = [line for line in text.splitlines() if line.strip()]
        aligned = sum(1 for line in lines if line.count("  ") >= 2 or "\t" in line or line.count("|") >= 2)
        numeric = sum(1 for line in lines if sum(character.isdigit() for character in line) >= 4)
        return min(1.0, aligned / max(len(lines), 1) * 2 + numeric / max(len(lines), 1) * 0.5)

    @staticmethod
    def _formula_probability(text: str) -> float:
        if not text:
            return 0.0
        symbols = sum(text.count(symbol) for symbol in ("=", "∑", "∫", "√", "±", "≤", "≥", "^"))
        latex = sum(text.count(token) for token in ("\\frac", "\\begin", "\\alpha", "\\beta"))
        return min(1.0, (symbols + latex * 3) / max(len(text) / 200, 1))

    @staticmethod
    def _cross_page_probability(pages: list[PageProfile]) -> float:
        if len(pages) < 2:
            return 0.0
        adjacent = 0
        for left, right in zip(pages, pages[1:]):
            if left.table_probability > 0.6 and right.table_probability > 0.6:
                adjacent += 1
        return adjacent / (len(pages) - 1)

    @staticmethod
    def _domain_hint(filename: str, average_text: float, formula_signals: int) -> str | None:
        lowered = filename.lower()
        if any(token in lowered for token in ("paper", "journal", "thesis", "research")) or formula_signals > 2:
            return "scientific"
        if any(token in lowered for token in ("invoice", "receipt", "statement")):
            return "financial"
        if any(token in lowered for token in ("contract", "agreement", "legal")):
            return "legal"
        if math.isclose(average_text, 0.0):
            return None
        return "general"
