from __future__ import annotations

import math
from statistics import mean

from doc_parse.config import Settings
from doc_parse.enums import BlockType, QualitySeverity
from doc_parse.schemas.dpir import DPIRDocument, Page, QualityIssue, QualityReport


class QualityEvaluator:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def evaluate(self, document: DPIRDocument) -> QualityReport:
        issues: list[QualityIssue] = []
        page_scores: dict[int, float] = {}
        all_blocks = document.all_blocks()
        for page in document.pages:
            page_scores[page.page_number] = self._page_score(page, issues)
        text_validity = self._text_validity(document.plain_text(), issues)
        provenance = (
            sum(1 for block in all_blocks if block.provenance.source_page is not None) / max(len(all_blocks), 1)
        )
        confidence_values = [block.confidence for block in all_blocks if block.confidence is not None]
        confidence = mean(confidence_values) if confidence_values else 0.72
        structure = self._structure_score(document, issues)
        coverage = mean(page_scores.values()) if page_scores else 0.0
        overall = (
            coverage * 0.34
            + text_validity * 0.22
            + provenance * 0.16
            + confidence * 0.14
            + structure * 0.14
        )
        if not all_blocks:
            overall *= 0.25
            issues.append(
                QualityIssue(
                    code="empty_document",
                    message="No semantic blocks were extracted",
                    severity=QualitySeverity.ERROR,
                )
            )
        overall = max(0.0, min(overall, 1.0))
        return QualityReport(
            overall_score=overall,
            page_scores=page_scores,
            dimensions={
                "coverage": coverage,
                "text_validity": text_validity,
                "provenance": provenance,
                "confidence": confidence,
                "structure": structure,
            },
            issues=issues,
            accepted=overall >= self.settings.minimum_acceptance_score,
        )

    def _page_score(self, page: Page, issues: list[QualityIssue]) -> float:
        if not page.blocks:
            issues.append(
                QualityIssue(
                    code="empty_page",
                    message="Page has no extracted blocks",
                    page_number=page.page_number,
                )
            )
            return 0.18
        text_length = len(page.plain_text().strip())
        text_score = min(1.0, math.log1p(text_length) / math.log1p(1200)) if text_length else 0.25
        confidence_values = [block.confidence for block in page.blocks if block.confidence is not None]
        confidence = mean(confidence_values) if confidence_values else 0.72
        provenance = sum(1 for block in page.blocks if block.provenance.source_page == page.page_number) / len(page.blocks)
        coordinate_coverage = sum(1 for block in page.blocks if block.bbox is not None) / len(page.blocks)
        score = text_score * 0.45 + confidence * 0.28 + provenance * 0.20 + coordinate_coverage * 0.07
        if self._has_repetition_loop(page.plain_text()):
            score -= 0.25
            issues.append(
                QualityIssue(
                    code="repetition_loop",
                    message="Repeated OCR text pattern detected",
                    severity=QualitySeverity.ERROR,
                    page_number=page.page_number,
                )
            )
        return max(0.0, min(score, 1.0))

    def _text_validity(self, text: str, issues: list[QualityIssue]) -> float:
        if not text:
            return 0.0
        replacement_ratio = text.count("�") / len(text)
        control_ratio = sum(1 for character in text if ord(character) < 32 and character not in "\n\r\t") / len(text)
        validity = 1.0 - min(1.0, replacement_ratio * 20 + control_ratio * 20)
        if replacement_ratio > 0.005:
            issues.append(
                QualityIssue(
                    code="invalid_unicode",
                    message="Extracted text contains replacement characters",
                )
            )
        return validity

    def _structure_score(self, document: DPIRDocument, issues: list[QualityIssue]) -> float:
        blocks = document.all_blocks()
        if not blocks:
            return 0.0
        score = 0.65
        structured = sum(
            1
            for block in blocks
            if block.type
            in {
                BlockType.TITLE,
                BlockType.HEADING,
                BlockType.TABLE,
                BlockType.FORMULA,
                BlockType.FIGURE,
                BlockType.SPREADSHEET_RANGE,
            }
        )
        if structured:
            score += min(0.25, structured / len(blocks))
        tables = [block for block in blocks if block.type in {BlockType.TABLE, BlockType.SPREADSHEET_RANGE}]
        for table in tables:
            rows = table.metadata.get("rows")
            if rows and len({len(row) for row in rows}) > 1:
                score -= 0.08
                issues.append(
                    QualityIssue(
                        code="irregular_table",
                        message="Table rows have inconsistent column counts",
                        block_id=table.block_id,
                        page_number=table.provenance.source_page,
                    )
                )
        return max(0.0, min(score, 1.0))

    @staticmethod
    def _has_repetition_loop(text: str) -> bool:
        tokens = text.split()
        if len(tokens) < 30:
            return False
        windows = [" ".join(tokens[index : index + 8]) for index in range(0, len(tokens) - 8, 8)]
        return len(windows) > 4 and len(set(windows)) / len(windows) < 0.55
