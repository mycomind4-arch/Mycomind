"""doc-parse public package API."""

from doc_parse.core.pipeline import DocumentPipeline
from doc_parse.schemas.dpir import DPIRDocument

__all__ = ["DPIRDocument", "DocumentPipeline"]
__version__ = "0.1.0"
