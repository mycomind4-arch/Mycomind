from doc_parse.enums import BlockType
from doc_parse.schemas.dpir import Block, DPIRDocument, Page, ParseRun, Provenance, SourceInfo


def test_document_helpers() -> None:
    run = ParseRun(provider="test")
    document = DPIRDocument(
        source=SourceInfo(filename="a.txt", mime_type="text/plain", sha256="a" * 64, size_bytes=5),
        parse_runs=[run],
        pages=[
            Page(
                page_number=1,
                blocks=[
                    Block(
                        type=BlockType.PARAGRAPH,
                        text="hello world",
                        provenance=Provenance(
                            parse_run_id=run.parse_run_id,
                            provider="test",
                            source_page=1,
                        ),
                    )
                ],
            )
        ],
    )
    assert document.page_count == 1
    assert document.plain_text() == "hello world"
    assert document.get_page(1) is not None
    assert len(document.all_blocks()) == 1
