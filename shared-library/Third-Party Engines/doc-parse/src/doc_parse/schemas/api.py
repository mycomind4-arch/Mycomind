from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from doc_parse.enums import JobStatus, ParseMode
from doc_parse.schemas.provider import DocumentProfile, RoutePlan


class DocumentCreated(BaseModel):
    document_id: str
    filename: str
    size_bytes: int
    sha256: str


class ParseOptions(BaseModel):
    mode: ParseMode = ParseMode.BALANCED
    outputs: list[str] = Field(default_factory=lambda: ["dpir", "markdown", "rag_chunks"])
    local_only: bool | None = None
    gpu_allowed: bool = True
    allowed_providers: list[str] | None = None
    disabled_providers: list[str] = Field(default_factory=list)
    language_hints: list[str] = Field(default_factory=list)
    domain: str | None = None
    target_chunk_tokens: int | None = None
    chunk_overlap_tokens: int | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class JobResponse(BaseModel):
    job_id: str
    document_id: str
    status: JobStatus
    created_at: datetime
    started_at: datetime | None = None
    completed_at: datetime | None = None
    error: str | None = None
    progress: float = 0.0
    result_uri: str | None = None


class ParseResultSummary(BaseModel):
    document_id: str
    job_id: str
    profile: DocumentProfile
    route: RoutePlan
    quality_score: float
    outputs: dict[str, str]
