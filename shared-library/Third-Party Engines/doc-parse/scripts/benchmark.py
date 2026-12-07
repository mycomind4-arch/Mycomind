from __future__ import annotations

import argparse
import json
import time
from pathlib import Path

from doc_parse.config import get_settings
from doc_parse.core.pipeline import DocumentPipeline


def main() -> None:
    parser = argparse.ArgumentParser(description="Run doc-parse over a corpus and write benchmark records")
    parser.add_argument("corpus", type=Path)
    parser.add_argument("--output", type=Path, default=Path("benchmark-results.jsonl"))
    parser.add_argument("--providers", default=None, help="Comma-separated provider allowlist")
    parser.add_argument("--mode", default="accurate")
    args = parser.parse_args()

    providers = args.providers.split(",") if args.providers else None
    pipeline = DocumentPipeline(settings=get_settings())
    records = []
    for source in sorted(path for path in args.corpus.rglob("*") if path.is_file()):
        started = time.perf_counter()
        try:
            result = pipeline.parse(
                source,
                output_dir=Path("benchmark-artifacts") / source.stem,
                mode=args.mode,
                options={"allowed_providers": providers},
            )
            record = {
                "file": str(source),
                "status": "succeeded",
                "elapsed_seconds": time.perf_counter() - started,
                "quality_score": result.quality_score,
                "page_count": result.document.page_count,
                "providers": [run.provider for run in result.document.parse_runs],
                "repaired_pages": result.document.quality.repaired_pages if result.document.quality else [],
                "provider_errors": result.provider_errors,
            }
        except Exception as exc:
            record = {
                "file": str(source),
                "status": "failed",
                "elapsed_seconds": time.perf_counter() - started,
                "error": str(exc),
            }
        records.append(record)
        print(json.dumps(record, ensure_ascii=False))
    args.output.write_text(
        "\n".join(json.dumps(record, ensure_ascii=False) for record in records) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
