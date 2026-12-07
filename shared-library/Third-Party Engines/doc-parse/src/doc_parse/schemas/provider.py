from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from pydantic import BaseModel, Field

from doc_parse.enums import PageKind, ParseMode
from doc_parse.schemas.dpir import DPIRDocument


class ProviderCapabilities(BaseModel):
    provider_id: str
    display_name: str
    formats: set[str]
    languages: set[str] = Field(default_factory=lambda: {"*"})
    supports_ocr: bool = False
    supports_native_text: bool = False
    supports_tables: bool = False
    supports_formulas: bool = False
    supports_handwriting: bool = False
    supports_coordinates: bool = False
    supports_reading_order: bool = False
    supports_cross_page: bool = False
    supports_page_ranges: bool = False
    supports_cpu: bool = True
    supports_gpu: bool = False
    offline: bool = True
    license_id: str = "UNKNOWN"
    notes: list[str] = Field(default_factory=list)


class ProviderHealth(BaseModel):
    provider_id: str
    available: bool
    version: str | None = None
    detail: str | None = None
    checked_at: datetime = Field(default_factory=lambda: datetime.now(UTC))


class DocumentProfile(BaseModel):
    filename: str
    extension: str
    mime_type: str
    size_bytes: int
    page_count: int = 1
    native_text_coverage: float = 0.0
    scanned_page_ratio: float = 0.0
    image_coverage: float = 0.0
    languages: list[str] = Field(default_factory=list)
    table_probability: float = 0.0
    formula_probability: float = 0.0
    handwriting_probability: float = 0.0
    cross_page_table_probability: float = 0.0
    layout_complexity: float = 0.0
    low_quality_probability: float = 0.0
    domain: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)
    pages: list["PageProfile"] = Field(default_factory=list)


class PageProfile(BaseModel):
    page_number: int
    kind: PageKind = PageKind.DIGITAL
    native_text_length: int = 0
    image_count: int = 0
    table_probability: float = 0.0
    formula_probability: float = 0.0
    handwriting_probability: float = 0.0
    layout_complexity: float = 0.0
    low_quality_probability: float = 0.0
    languages: list[str] = Field(default_factory=list)
    metadata: dict[str, Any] = Field(default_factory=dict)


class ParseRequest(BaseModel):
    document_id: str
    input_path: Path
    filename: str
    mime_type: str
    mode: ParseMode = ParseMode.BALANCED
    page_numbers: list[int] | None = None
    output_dir: Path
    options: dict[str, Any] = Field(default_factory=dict)


class ProviderResult(BaseModel):
    provider_id: str
    document: DPIRDocument
    elapsed_ms: int
    warnings: list[str] = Field(default_factory=list)
    raw_artifacts: list[str] = Field(default_factory=list)


class RouteCandidate(BaseModel):
    provider_id: str
    score: float
    reasons: list[str] = Field(default_factory=list)


class PageRoute(BaseModel):
    page_number: int
    candidates: list[RouteCandidate]


class RoutePlan(BaseModel):
    document_candidates: list[RouteCandidate]
    page_routes: list[PageRoute] = Field(default_factory=list)
    mode: ParseMode
    constraints: dict[str, Any] = Field(default_factory=dict)
