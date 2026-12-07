from pathlib import Path

from doc_parse import DocumentPipeline


source = Path("report.pdf")
result = DocumentPipeline().parse(
    source,
    output_dir=Path("artifacts") / source.stem,
    options={
        "mode": "balanced",
        "outputs": ["dpir", "markdown", "rag_chunks", "quality", "manifest"],
        "local_only": True,
    },
)

print("Quality:", result.quality_score)
print("Outputs:", result.outputs)
