from __future__ import annotations

import json
from pathlib import Path
from typing import Annotated

import typer
from rich.console import Console
from rich.table import Table

from doc_parse.config import get_settings
from doc_parse.core.pipeline import DocumentPipeline
from doc_parse.enums import ParseMode
from doc_parse.logging import configure_logging
from doc_parse.providers.registry import build_registry

app = typer.Typer(
    name="doc-parse",
    help="Universal document intelligence, OCR routing, and RAG compilation.",
    no_args_is_help=True,
)
console = Console()


@app.command()
def parse(
    input_file: Annotated[Path, typer.Argument(exists=True, readable=True, dir_okay=False)],
    output: Annotated[Path | None, typer.Option("--output", "-o")] = None,
    mode: Annotated[ParseMode, typer.Option(case_sensitive=False)] = ParseMode.BALANCED,
    providers: Annotated[str | None, typer.Option(help="Comma-separated provider allowlist")] = None,
    disable: Annotated[str | None, typer.Option(help="Comma-separated disabled providers")] = None,
    local_only: Annotated[bool, typer.Option("--local-only/--allow-remote")] = True,
    gpu: Annotated[bool, typer.Option("--gpu/--cpu-only")] = True,
    html: Annotated[bool, typer.Option(help="Also export HTML")] = False,
) -> None:
    """Parse one document directly without the HTTP worker."""
    settings = get_settings()
    configure_logging(settings.log_level, json_logs=False)
    destination = output or Path("./artifacts") / input_file.stem
    requested = ["dpir", "markdown", "rag_chunks", "quality", "manifest"]
    if html:
        requested.append("html")

    def progress(value: float, stage: str) -> None:
        console.print(f"[{value:>5.0%}] {stage}")

    result = DocumentPipeline(settings=settings).parse(
        input_file,
        output_dir=destination,
        mode=mode,
        options={
            "outputs": requested,
            "allowed_providers": providers.split(",") if providers else None,
            "disabled_providers": disable.split(",") if disable else [],
            "local_only": local_only,
            "gpu_allowed": gpu,
        },
        progress=progress,
    )
    console.print(f"\n[bold green]Completed[/bold green]. Quality: {result.quality_score:.3f}")
    for name, path in result.outputs.items():
        console.print(f"  {name}: {path}")


@app.command()
def providers() -> None:
    """Show provider capabilities and health."""
    registry = build_registry(get_settings())
    table = Table(title="doc-parse providers")
    table.add_column("Provider")
    table.add_column("Available")
    table.add_column("Formats")
    table.add_column("OCR")
    table.add_column("License")
    table.add_column("Detail")
    for provider in registry.all():
        capabilities = provider.capabilities()
        health = provider.health()
        table.add_row(
            provider.provider_id,
            "yes" if health.available else "no",
            ", ".join(sorted(capabilities.formats)),
            "yes" if capabilities.supports_ocr else "no",
            capabilities.license_id,
            health.detail or health.version or "",
        )
    console.print(table)


@app.command()
def serve(
    host: str = "0.0.0.0",
    port: int = 8000,
    reload: bool = False,
    workers: int = 1,
) -> None:
    """Start the FastAPI service."""
    import uvicorn

    uvicorn.run(
        "doc_parse.api.main:app",
        host=host,
        port=port,
        reload=reload,
        workers=workers if not reload else 1,
    )


@app.command()
def worker(once: bool = False) -> None:
    """Run the database-backed parsing worker."""
    from doc_parse.worker import run_worker

    run_worker(once=once)


@app.command("show-config")
def show_config() -> None:
    """Print resolved configuration with secrets omitted."""
    settings = get_settings().model_dump(mode="json")
    for key in list(settings):
        if any(token in key for token in ("key", "secret", "password")) and settings[key]:
            settings[key] = "***"
    console.print_json(json.dumps(settings, default=str))
