from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field, model_validator

from doc_parse.enums import BlockType, QualitySeverity, RelationType


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid4().hex[:20]}"


class BBox(BaseModel):
    model_config = ConfigDict(extra="forbid")

    x0: float
    y0: float
    x1: float
    y1: float
    coordinate_space: str = "normalized"

    @model_validator(mode="after")
    def validate_bounds(self) -> "BBox":
        if self.x1 < self.x0 or self.y1 < self.y0:
            raise ValueError("bbox end coordinates must be greater than start coordinates")
        return self


class Provenance(BaseModel):
    model_config = ConfigDict(extra="allow")

    parse_run_id: str
    provider: str
    provider_version: str | None = None
    source_page: int | None = None
    source_bbox: BBox | None = None
    source_path: str | None = None
    derived: bool = False


class Relation(BaseModel):
    type: RelationType
    target_id: str
    confidence: float | None = None


class TextSpan(BaseModel):
    span_id: str = Field(default_factory=lambda: new_id("span"))
    text: str
    bbox: BBox | None = None
    confidence: float | None = None
    language: str | None = None
    style: dict[str, Any] = Field(default_factory=dict)


class Block(BaseModel):
    model_config = ConfigDict(extra="allow")

    block_id: str = Field(default_factory=lambda: new_id("block"))
    type: BlockType = BlockType.PARAGRAPH
    text: str = ""
    markdown: str | None = None
    html: str | None = None
    bbox: BBox | None = None
    confidence: float | None = None
    language: str | None = None
    level: int | None = None
    reading_order: int | None = None
    spans: list[TextSpan] = Field(default_factory=list)
    relations: list[Relation] = Field(default_factory=list)
    metadata: dict[str, Any] = Field(default_factory=dict)
    provenance: Provenance


class Page(BaseModel):
    model_config = ConfigDict(extra="allow")

    page_id: str = Field(default_factory=lambda: new_id("page"))
    page_number: int
    width: float | None = None
    height: float | None = None
    rotation: int = 0
    blocks: list[Block] = Field(default_factory=list)
    image_uri: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)

    def plain_text(self) -> str:
        ordered = sorted(self.blocks, key=lambda block: block.reading_order or 0)
        return "\n\n".join(block.text for block in ordered if block.text.strip())


class Asset(BaseModel):
    asset_id: str = Field(default_factory=lambda: new_id("asset"))
    kind: str
    uri: str
    mime_type: str | None = None
    page_number: int | None = None
    bbox: BBox | None = None
    sha256: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class ParseRun(BaseModel):
    parse_run_id: str = Field(default_factory=lambda: new_id("run"))
    provider: str
    provider_version: str | None = None
    model_versions: list[str] = Field(default_factory=list)
    configuration: dict[str, Any] = Field(default_factory=dict)
    started_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
    completed_at: datetime | None = None
    duration_ms: int | None = None
    warnings: list[str] = Field(default_factory=list)


class QualityIssue(BaseModel):
    issue_id: str = Field(default_factory=lambda: new_id("issue"))
    code: str
    message: str
    severity: QualitySeverity = QualitySeverity.WARNING
    page_number: int | None = None
    block_id: str | None = None
    provider: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class QualityReport(BaseModel):
    overall_score: float = 0.0
    page_scores: dict[int, float] = Field(default_factory=dict)
    dimensions: dict[str, float] = Field(default_factory=dict)
    issues: list[QualityIssue] = Field(default_factory=list)
    accepted: bool = False
    repaired_pages: list[int] = Field(default_factory=list)


class SourceInfo(BaseModel):
    filename: str
    mime_type: str
    sha256: str
    size_bytes: int
    storage_uri: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class DPIRDocument(BaseModel):
    model_config = ConfigDict(extra="allow")

    schema_version: str = "1.0"
    document_id: str = Field(default_factory=lambda: new_id("doc"))
    source: SourceInfo
    title: str | None = None
    language: str | None = None
    pages: list[Page] = Field(default_factory=list)
    assets: list[Asset] = Field(default_factory=list)
    parse_runs: list[ParseRun] = Field(default_factory=list)
    quality: QualityReport | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

    @property
    def page_count(self) -> int:
        return len(self.pages)

    def all_blocks(self) -> list[Block]:
        return [block for page in self.pages for block in page.blocks]

    def plain_text(self) -> str:
        return "\n\n".join(page.plain_text() for page in self.pages if page.blocks)

    def get_page(self, page_number: int) -> Page | None:
        return next((page for page in self.pages if page.page_number == page_number), None)
