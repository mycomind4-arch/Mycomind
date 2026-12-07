from pathlib import Path

from doc_parse.core.pipeline import DocumentPipeline
from doc_parse.providers.native import NativeProvider
from doc_parse.providers.registry import ProviderRegistry


def test_pipeline_end_to_end(tmp_path: Path, settings) -> None:
    source = tmp_path / "report.md"
    source.write_text("# Report\n\nRevenue increased by 18 percent. " * 30, encoding="utf-8")
    registry = ProviderRegistry()
    registry.register(NativeProvider())
    result = DocumentPipeline(settings=settings, registry=registry).parse(
        source,
        output_dir=tmp_path / "result",
        options={"outputs": ["dpir", "markdown", "rag_chunks", "quality", "manifest"]},
    )
    assert result.quality_score > 0.6
    assert Path(result.outputs["dpir"]).is_file()
    assert Path(result.outputs["manifest"]).is_file()
    assert result.chunks
