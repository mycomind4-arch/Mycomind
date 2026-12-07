from pathlib import Path

from docx import Document
from openpyxl import Workbook
from pptx import Presentation


root = Path("samples")
root.mkdir(exist_ok=True)

(root / "sample.md").write_text(
    "# Quarterly Report\n\nRevenue increased by 18 percent.\n",
    encoding="utf-8",
)

docx = Document()
docx.add_heading("Quarterly Report", 1)
docx.add_paragraph("Revenue increased by 18 percent.")
table = docx.add_table(rows=2, cols=2)
table.cell(0, 0).text = "Metric"
table.cell(0, 1).text = "Value"
table.cell(1, 0).text = "Revenue growth"
table.cell(1, 1).text = "18%"
docx.save(root / "sample.docx")

workbook = Workbook()
sheet = workbook.active
sheet.title = "Results"
sheet.append(["Metric", "Q1", "Q2", "Change"])
sheet.append(["Revenue", 100, 118, "=C2/B2-1"])
workbook.save(root / "sample.xlsx")

presentation = Presentation()
slide = presentation.slides.add_slide(presentation.slide_layouts[1])
slide.shapes.title.text = "Quarterly Report"
slide.placeholders[1].text = "Revenue increased by 18 percent."
presentation.save(root / "sample.pptx")

print(f"Created samples in {root.resolve()}")
