from __future__ import annotations

from enum import StrEnum


class ParseMode(StrEnum):
    FAST = "fast"
    BALANCED = "balanced"
    ACCURATE = "accurate"
    MAXIMUM = "maximum"
    PRIVATE = "private"
    CPU = "cpu"
    SCIENTIFIC = "scientific"
    AGENT = "agent"


class JobStatus(StrEnum):
    QUEUED = "queued"
    RUNNING = "running"
    SUCCEEDED = "succeeded"
    FAILED = "failed"
    CANCELLED = "cancelled"


class BlockType(StrEnum):
    TITLE = "title"
    HEADING = "heading"
    PARAGRAPH = "paragraph"
    LIST = "list"
    LIST_ITEM = "list_item"
    TABLE = "table"
    TABLE_CELL = "table_cell"
    FORMULA = "formula"
    CODE = "code"
    FIGURE = "figure"
    CHART = "chart"
    CAPTION = "caption"
    HEADER = "header"
    FOOTER = "footer"
    FOOTNOTE = "footnote"
    ENDNOTE = "endnote"
    FORM_FIELD = "form_field"
    SIGNATURE = "signature"
    STAMP = "stamp"
    HANDWRITING = "handwriting"
    SLIDE_NOTE = "slide_note"
    SPREADSHEET_RANGE = "spreadsheet_range"
    UNKNOWN = "unknown"


class PageKind(StrEnum):
    DIGITAL = "digital_text"
    SCANNED = "scanned"
    HYBRID = "hybrid"
    IMAGE = "image"
    FORM = "form"
    TABLE_HEAVY = "table_heavy"
    FORMULA_HEAVY = "formula_heavy"
    CHART_HEAVY = "chart_heavy"
    HANDWRITTEN = "handwritten"
    COMPLEX = "visually_complex"
    EMPTY = "empty"


class QualitySeverity(StrEnum):
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"


class RelationType(StrEnum):
    PARENT = "parent"
    CHILD = "child"
    CONTINUES = "continues"
    CAPTION_OF = "caption_of"
    FOOTNOTE_OF = "footnote_of"
    REFERENCE_TO = "reference_to"
    TABLE_HEADER_OF = "table_header_of"
    DERIVED_FROM = "derived_from"
    SAME_ENTITY_AS = "same_entity_as"
    READING_ORDER_BEFORE = "reading_order_before"
    READING_ORDER_AFTER = "reading_order_after"
