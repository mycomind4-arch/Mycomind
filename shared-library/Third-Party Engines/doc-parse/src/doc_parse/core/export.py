from __future__ import annotations

import html
import json
from pathlib import Path
from typing import Any

from doc_parse.enums import BlockType
from doc_parse.schemas.dpir import DPIRDocument


def document_to_markdown(document: DPIRDocument) -> str:
    lines: list[str] = []
    if document.title:
        lines.append(f"# {document.title}\n")
    for page in sorted(document.pages, key=lambda item: item.page_number):
        lines.append(f"<!-- page: {page.page_number} -->")
        for block in sorted(page.blocks, key=lambda item: item.reading_order or 0):
            if block.markdown:
                lines.append(block.markdown)
                continue
            if block.type == BlockType.TITLE:
                lines.append(f"# {block.text}")
            elif block.type == BlockType.HEADING:
                lines.append(f"{'#' * min(max(block.level or 2, 2), 6)} {block.text}")
            elif block.type == BlockType.LIST_ITEM:
                lines.append(f"- {block.text}")
            elif block.type == BlockType.CODE:
                lines.append(f"```\n{block.text}\n```")
            else:
                lines.append(block.text)
        lines.append("")
    return "\n\n".join(line for line in lines if line is not None).strip() + "\n"


def document_to_html(document: DPIRDocument) -> str:
    body = []
    for page in sorted(document.pages, key=lambda item: item.page_number):
        body.append(f'<section data-page="{page.page_number}">')
        for block in sorted(page.blocks, key=lambda item: item.reading_order or 0):
            if block.html:
                body.append(block.html)
            elif block.type == BlockType.TITLE:
                body.append(f"<h1>{html.escape(block.text)}</h1>")
            elif block.type == BlockType.HEADING:
                level = min(max(block.level or 2, 2), 6)
                body.append(f"<h{level}>{html.escape(block.text)}</h{level}>")
            elif block.type == BlockType.CODE:
                body.append(f"<pre><code>{html.escape(block.text)}</code></pre>")
            else:
                body.append(f"<p>{html.escape(block.text)}</p>")
        body.append("</section>")
    return "<!doctype html><html><head><meta charset='utf-8'><title>doc-parse output</title></head><body>" + "".join(body) + "</body></html>"


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
