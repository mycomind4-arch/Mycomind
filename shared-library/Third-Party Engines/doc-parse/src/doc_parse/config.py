from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

from doc_parse.enums import ParseMode


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="DOC_PARSE_",
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    env: str = "development"
    log_level: str = "INFO"
    database_url: str = "sqlite:///./data/docparse.db"
    auto_create_schema: bool = True
    storage_backend: Literal["local", "s3"] = "local"
    storage_path: Path = Path("./data/storage")
    work_path: Path = Path("./data/work")
    api_key: str | None = None
    max_file_size_mb: int = 500
    max_pages: int = 5000
    allowed_extensions: set[str] = Field(
        default_factory=lambda: {
            ".pdf",
            ".jpg",
            ".jpeg",
            ".png",
            ".docx",
            ".xlsx",
            ".pptx",
            ".txt",
            ".md",
            ".csv",
        }
    )
    default_mode: ParseMode = ParseMode.BALANCED
    local_only: bool = True
    worker_poll_seconds: float = 1.0
    worker_heartbeat_seconds: int = 15
    job_timeout_seconds: int = 3600
    minimum_acceptance_score: float = 0.82
    repair_score_threshold: float = 0.68
    ensemble_score_threshold: float = 0.50
    target_chunk_tokens: int = 500
    chunk_overlap_tokens: int = 60

    s3_endpoint_url: str | None = None
    s3_bucket: str = "doc-parse"
    s3_region: str = "us-east-1"
    s3_access_key: str | None = None
    s3_secret_key: str | None = None

    provider_native_enabled: bool = True
    provider_docling_enabled: bool = True
    provider_unstructured_enabled: bool = True
    provider_paddleocr_enabled: bool = True
    provider_tesseract_enabled: bool = True
    provider_marker_enabled: bool = False
    provider_mineru_enabled: bool = False
    provider_ocrflux_enabled: bool = False
    provider_olmocr_enabled: bool = False

    marker_command: str | None = None
    mineru_command: str | None = None
    ocrflux_command: str | None = None
    olmocr_command: str | None = None
    docling_url: str | None = None
    unstructured_url: str | None = None

    @field_validator("storage_path", "work_path", mode="after")
    @classmethod
    def create_paths(cls, value: Path) -> Path:
        value.mkdir(parents=True, exist_ok=True)
        return value

    @field_validator("minimum_acceptance_score", "repair_score_threshold", "ensemble_score_threshold")
    @classmethod
    def validate_score(cls, value: float) -> float:
        if not 0 <= value <= 1:
            raise ValueError("quality thresholds must be between 0 and 1")
        return value


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
