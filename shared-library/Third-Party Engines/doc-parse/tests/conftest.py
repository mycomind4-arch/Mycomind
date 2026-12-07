from __future__ import annotations

from pathlib import Path

import pytest

from doc_parse.config import Settings


@pytest.fixture()
def settings(tmp_path: Path) -> Settings:
    return Settings(
        database_url=f"sqlite:///{tmp_path / 'test.db'}",
        storage_path=tmp_path / "storage",
        work_path=tmp_path / "work",
        provider_docling_enabled=False,
        provider_unstructured_enabled=False,
        provider_paddleocr_enabled=False,
        provider_tesseract_enabled=False,
        provider_marker_enabled=False,
        provider_mineru_enabled=False,
        provider_ocrflux_enabled=False,
        provider_olmocr_enabled=False,
        minimum_acceptance_score=0.70,
        repair_score_threshold=0.55,
    )
