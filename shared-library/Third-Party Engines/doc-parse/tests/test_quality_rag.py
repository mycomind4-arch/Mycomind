from doc_parse.config import Settings
from doc_parse.core.quality import QualityEvaluator
from doc_parse.core.rag import RAGCompiler
from doc_parse.enums import BlockType
from doc_parse.schemas.dpir import Block, DPIRDocument, Page, ParseRun, Provenance, SourceInfo


def make_document() -> DPIRDocument:
    run = ParseRun(provider="test")
    return DPIRDocument(
        source=SourceInfo(filename="report.pdf", mime_type="application/pdf", sha256="b" * 64, size_bytes=100),
        parse_runs=[run],
        pages=[
            Page(
                page_number=1,
                blocks=[
                    Block(
                        type=BlockType.HEADING,
                        text="Financial Results",
                        level=2,
                        confidence=0.99,
                        provenance=Provenance(parse_run_id=run.parse_run_id, provider="test", source_page=1),
                    ),
                    Block(
                        text="Revenue increased by eighteen percent during the quarter. " * 20,
                        confidence=0.95,
                        provenance=Provenance(parse_run_id=run.parse_run_id, provider="test", source_page=1),
                    ),
                ],
            )
        ],
    )


def test_quality_accepts_grounded_text(tmp_path) -> None:
    evaluator = QualityEvaluator(Settings(storage_path=tmp_path / "s", work_path=tmp_path / "w", minimum_acceptance_score=0.6))
    report = evaluator.evaluate(make_document())
    assert report.overall_score > 0.6
    assert report.accepted


def test_rag_chunk_has_section_and_citation() -> None:
    chunks = RAGCompiler(target_tokens=80, overlap_tokens=10).compile(make_document())
    assert chunks
    assert chunks[0].section_path == ["Financial Results"]
    assert chunks[0].citation.page_number == 1
    assert chunks[0].metadata["untrusted_document_content"] is True
