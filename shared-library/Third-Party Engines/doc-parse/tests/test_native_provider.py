from pathlib import Path

from doc_parse.enums import ParseMode
from doc_parse.providers.native import NativeProvider
from doc_parse.schemas.provider import ParseRequest


def request(path: Path, output: Path) -> ParseRequest:
    return ParseRequest(
        document_id="doc_test",
        input_path=path,
        filename=path.name,
        mime_type="application/octet-stream",
        mode=ParseMode.BALANCED,
        output_dir=output,
    )


def test_markdown_extraction(tmp_path: Path) -> None:
    source = tmp_path / "sample.md"
    source.write_text("# Title\n\nParagraph", encoding="utf-8")
    result = NativeProvider().parse(request(source, tmp_path / "out"))
    assert result.document.page_count == 1
    assert "Paragraph" in result.document.plain_text()


def test_docx_table_extraction(tmp_path: Path) -> None:
    from docx import Document

    source = tmp_path / "sample.docx"
    document = Document()
    document.add_heading("Report", level=1)
    document.add_paragraph("Summary")
    table = document.add_table(rows=2, cols=2)
    table.cell(0, 0).text = "Name"
    table.cell(0, 1).text = "Value"
    table.cell(1, 0).text = "Revenue"
    table.cell(1, 1).text = "100"
    document.save(source)

    result = NativeProvider().parse(request(source, tmp_path / "out"))
    assert "Revenue" in result.document.plain_text()
    assert any(block.metadata.get("rows") for block in result.document.all_blocks())


def test_xlsx_preserves_formulas(tmp_path: Path) -> None:
    from openpyxl import Workbook

    source = tmp_path / "sample.xlsx"
    workbook = Workbook()
    sheet = workbook.active
    sheet.append(["A", "B", "Total"])
    sheet.append([1, 2, "=A2+B2"])
    workbook.save(source)

    result = NativeProvider().parse(request(source, tmp_path / "out"))
    assert "=A2+B2" in result.document.plain_text()
    assert result.document.pages[0].metadata["sheet_name"] == "Sheet"


def test_pptx_slide_extraction(tmp_path: Path) -> None:
    from pptx import Presentation

    source = tmp_path / "sample.pptx"
    presentation = Presentation()
    slide = presentation.slides.add_slide(presentation.slide_layouts[1])
    slide.shapes.title.text = "Quarterly Review"
    slide.placeholders[1].text = "Revenue grew"
    presentation.save(source)

    result = NativeProvider().parse(request(source, tmp_path / "out"))
    assert "Quarterly Review" in result.document.plain_text()
