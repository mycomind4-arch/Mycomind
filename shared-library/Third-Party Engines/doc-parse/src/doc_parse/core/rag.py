from __future__ import annotations

import json
from dataclasses import dataclass, field
from typing import Any
from uuid import uuid4

from pydantic import BaseModel, Field

from doc_parse.enums import BlockType
from doc_parse.schemas.dpir import Block, DPIRDocument


class Citation(BaseModel):
    page_number: int
    block_ids: list[str]
    bbox: dict[str, float | str] | None = None
    image_uri: str | None = None


class RAGChunk(BaseModel):
    chunk_id: str = Field(default_factory=lambda: f"chunk_{uuid4().hex[:20]}")
    document_id: str
    text: str
    chunk_type: str
    section_path: list[str] = Field(default_factory=list)
    page_numbers: list[int]
    block_ids: list[str]
    token_count_estimate: int
    confidence: float | None = None
    citation: Citation
    metadata: dict[str, Any] = Field(default_factory=dict)


@dataclass
class _ChunkBuffer:
    blocks: list[Block] = field(default_factory=list)
    texts: list[str] = field(default_factory=list)
    pages: set[int] = field(default_factory=set)
    section_path: list[str] = field(default_factory=list)
    token_count: int = 0


class RAGCompiler:
    def __init__(self, target_tokens: int = 500, overlap_tokens: int = 60) -> None:
        self.target_tokens = target_tokens
        self.overlap_tokens = overlap_tokens

    def compile(self, document: DPIRDocument) -> list[RAGChunk]:
        chunks: list[RAGChunk] = []
        section_path: list[str] = []
        buffer = _ChunkBuffer()

        def flush(chunk_type: str = "text") -> None:
            nonlocal buffer
            if not buffer.texts:
                return
            chunks.append(self._build_chunk(document, buffer, chunk_type))
            overlap_blocks = self._overlap_blocks(buffer.blocks)
            buffer = _ChunkBuffer(
                blocks=overlap_blocks,
                texts=[block.text for block in overlap_blocks if block.text.strip()],
                pages={block.provenance.source_page or 1 for block in overlap_blocks},
                section_path=list(section_path),
                token_count=sum(self._estimate_tokens(block.text) for block in overlap_blocks),
            )

        for page in sorted(document.pages, key=lambda item: item.page_number):
            for block in sorted(page.blocks, key=lambda item: item.reading_order or 0):
                if block.type in {BlockType.TITLE, BlockType.HEADING}:
                    flush()
                    level = block.level or (1 if block.type == BlockType.TITLE else 2)
                    section_path = section_path[: max(0, level - 1)] + [block.text.strip()]
                    continue
                if block.type in {BlockType.TABLE, BlockType.SPREADSHEET_RANGE}:
                    flush()
                    table_buffer = _ChunkBuffer(
                        blocks=[block],
                        texts=[block.markdown or block.text],
                        pages={page.page_number},
                        section_path=list(section_path),
                        token_count=self._estimate_tokens(block.markdown or block.text),
                    )
                    chunks.append(self._build_chunk(document, table_buffer, "table"))
                    continue
                text = block.markdown or block.text
                if not text.strip():
                    continue
                tokens = self._estimate_tokens(text)
                if buffer.texts and buffer.token_count + tokens > self.target_tokens:
                    flush()
                buffer.blocks.append(block)
                buffer.texts.append(text)
                buffer.pages.add(page.page_number)
                buffer.section_path = list(section_path)
                buffer.token_count += tokens
        flush()
        return chunks

    def _build_chunk(self, document: DPIRDocument, buffer: _ChunkBuffer, chunk_type: str) -> RAGChunk:
        page_numbers = sorted(buffer.pages)
        first = buffer.blocks[0]
        confidences = [block.confidence for block in buffer.blocks if block.confidence is not None]
        bbox = first.bbox.model_dump() if first.bbox else None
        page = document.get_page(page_numbers[0])
        return RAGChunk(
            document_id=document.document_id,
            text="\n\n".join(buffer.texts),
            chunk_type=chunk_type,
            section_path=buffer.section_path,
            page_numbers=page_numbers,
            block_ids=[block.block_id for block in buffer.blocks],
            token_count_estimate=buffer.token_count,
            confidence=sum(confidences) / len(confidences) if confidences else None,
            citation=Citation(
                page_number=page_numbers[0],
                block_ids=[block.block_id for block in buffer.blocks],
                bbox=bbox,
                image_uri=page.image_uri if page else None,
            ),
            metadata={
                "source_filename": document.source.filename,
                "source_sha256": document.source.sha256,
                "provider_ids": sorted({block.provenance.provider for block in buffer.blocks}),
                "untrusted_document_content": True,
            },
        )

    def _overlap_blocks(self, blocks: list[Block]) -> list[Block]:
        selected: list[Block] = []
        count = 0
        for block in reversed(blocks):
            tokens = self._estimate_tokens(block.text)
            if selected and count + tokens > self.overlap_tokens:
                break
            selected.append(block)
            count += tokens
        return list(reversed(selected))

    @staticmethod
    def _estimate_tokens(text: str) -> int:
        return max(1, int(len(text.split()) * 1.33))


def chunks_to_jsonl(chunks: list[RAGChunk]) -> str:
    return "\n".join(json.dumps(chunk.model_dump(mode="json"), ensure_ascii=False) for chunk in chunks) + "\n"
