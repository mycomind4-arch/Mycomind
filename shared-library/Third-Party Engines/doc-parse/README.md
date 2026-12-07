# doc-parse

Universal document intelligence, OCR routing, and RAG compilation for AI agents and knowledge systems.

`doc-parse` accepts PDF, JPG, PNG, DOCX, XLSX, PPTX, TXT, Markdown, and CSV files. It profiles each document, selects the best available parser, validates the extraction, repairs weak pages with fallback providers, normalizes everything into one schema, and produces citation-ready chunks for RAG.

The project is designed as an open, self-hosted alternative to single-provider document parsing APIs. The core service is provider-neutral. Heavy OCR engines can run in separate environments, containers, or internal services.

## Main features

- Native PDF and Microsoft Office structure extraction.
- OCR routing across Docling, PaddleOCR, Unstructured, Marker, MinerU, OCRFlux, olmOCR, and Tesseract.
- Document-level and page-level provider selection.
- Selective OCR. Digital text is preserved instead of being OCR processed again.
- Self-healing reparsing for low-confidence pages.
- Provider-neutral DocParse Intermediate Representation, called DPIR.
- Text, headings, tables, formulas, figures, spreadsheet ranges, coordinates, confidence, and provenance.
- Structure-aware RAG chunking with section paths and visual citations.
- Prompt-injection warnings for agent workflows.
- Local filesystem or S3-compatible artifact storage.
- SQLite for local development or PostgreSQL for production.
- FastAPI service, background worker, CLI, Python SDK, and optional MCP server.
- Docker Compose, Alembic migration, automated tests, and provider extension API.

## How it works

![doc-parse workflow overview](media_resources/howitsworks.png)

```text
Upload or local file
        |
        v
Security validation and hashing
        |
        v
Document profiler
  format, pages, native text, images,
  scan ratio, tables, formulas, quality
        |
        v
Master router
  document candidates and page candidates
        |
        v
Selected parser adapters
  native, Docling, PaddleOCR, Unstructured,
  Marker, MinerU, OCRFlux, olmOCR, Tesseract
        |
        v
DPIR normalization
        |
        v
Quality evaluation
        |
   low-confidence page?
       / \
     yes  no
      |    |
      v    |
Fallback page parser
      |    |
      +----+
        |
        v
RAG compiler and exports
  DPIR JSON, Markdown, HTML, JSONL chunks,
  quality report, parse manifest
```

![doc-parse complete architecture diagram](media_resources/artchitech_diagram.png)

## Current implementation status

Version `0.1.0` provides a complete working foundation and production-oriented service architecture.

The following capabilities run directly in the core package:

- PDF native text extraction with `pypdf`.
- DOCX hierarchy and table extraction.
- XLSX workbook, sheet, cell, and formula extraction.
- PPTX slide text, tables, ordering, and speaker notes.
- TXT, Markdown, and CSV extraction.
- Image profiling.
- Router, quality engine, page repair, DPIR, RAG compiler, API, worker, storage, SDK, and CLI.

Heavy parsers are optional because their Python, CUDA, system package, and model requirements can conflict. Their adapters are implemented and discovered dynamically. Install them in dedicated workers or expose them through internal services.

## Supported inputs

| Input | Native extraction | OCR routing | Structural output |
|---|---:|---:|---:|
| PDF | Yes | Yes | Pages, text, tables, coordinates when provider supports them |
| JPG, JPEG, PNG | Image metadata | Yes | OCR blocks and coordinates |
| DOCX | Yes | Embedded image OCR through routed providers | Headings, paragraphs, tables |
| XLSX | Yes | Embedded image OCR through routed providers | Sheets, grids, formulas, ranges |
| PPTX | Yes | Slide image OCR through routed providers | Slides, shapes, text, tables, notes |
| TXT, Markdown, CSV | Yes | Not required | Text or table blocks |

## Provider strategy

| Provider | Default role | Adapter type |
|---|---|---|
| Native | Digital PDFs and Office documents | In-process |
| Docling | General layout-aware parsing | Python package or HTTP service |
| PaddleOCR | Multilingual OCR, tables, coordinates | Python package in isolated worker |
| Unstructured | Broad document partitioning | Python package or HTTP service |
| Marker | Markdown, formulas, complex documents | Isolated CLI |
| MinerU | Scientific and technical documents | Isolated CLI |
| OCRFlux | Cross-page tables and difficult layouts | Configurable isolated CLI |
| olmOCR | Difficult scans and handwriting | Configurable isolated CLI |
| Tesseract | Lightweight image OCR fallback | In-process wrapper around system binary |

See [THIRD_PARTY_PROVIDERS.md](THIRD_PARTY_PROVIDERS.md) before distributing provider engines or model weights.

# Quick start

## Requirements

- Python 3.11, 3.12, or 3.13.
- Linux, macOS, or Windows for the core package.
- PostgreSQL for recommended production deployment.
- Optional NVIDIA GPU workers for VLM and advanced OCR providers.

## Install the core package

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e .
```

On Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e .
```

## Parse a document locally

```bash
doc-parse parse ./samples/report.pdf --output ./artifacts/report
```

Accuracy-oriented parsing:

```bash
doc-parse parse ./samples/report.pdf \
  --output ./artifacts/report \
  --mode accurate
```

Restrict parsing to selected providers:

```bash
doc-parse parse ./samples/report.pdf \
  --providers native,docling,paddleocr \
  --mode balanced
```

List provider health:

```bash
doc-parse providers
```

Generated output:

```text
artifacts/report/
├── document.dpir.json
├── document.md
├── chunks.jsonl
├── quality.json
└── manifest.json
```

## Run the service locally

Create configuration:

```bash
cp .env.example .env
```

Start the API:

```bash
doc-parse serve --reload
```

Start a worker in another terminal:

```bash
doc-parse worker
```

Open API documentation at:

```text
http://localhost:8000/docs
```

## Run with Docker Compose

```bash
docker compose up --build
```

This starts:

- PostgreSQL
- doc-parse API on port `8000`
- one background worker
- shared local artifact volumes

The default Docker image includes native parsing and Tesseract. Add provider-specific worker images for Docling, Unstructured, PaddleOCR, Marker, MinerU, OCRFlux, or olmOCR.

# API workflow

## 1. Upload a document

```bash
curl -X POST http://localhost:8000/v1/documents \
  -F "file=@./samples/report.pdf"
```

Example response:

```json
{
  "document_id": "doc_a1b2c3d4e5f6",
  "filename": "report.pdf",
  "size_bytes": 123456,
  "sha256": "..."
}
```

## 2. Start parsing

```bash
curl -X POST http://localhost:8000/v1/documents/doc_a1b2c3d4e5f6/parse \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "balanced",
    "outputs": ["dpir", "markdown", "rag_chunks", "quality", "manifest"],
    "gpu_allowed": true,
    "local_only": true
  }'
```

## 3. Check the job

```bash
curl http://localhost:8000/v1/jobs/job_a1b2c3d4e5f6
```

## 4. Read the result summary

```bash
curl http://localhost:8000/v1/jobs/job_a1b2c3d4e5f6/result
```

## 5. Download an output

```bash
curl http://localhost:8000/v1/jobs/job_a1b2c3d4e5f6/outputs/markdown \
  --output document.md
```

When `DOC_PARSE_API_KEY` is configured, pass either:

```text
X-API-Key: your-key
```

or:

```text
Authorization: Bearer your-key
```

# Python usage

## Direct pipeline

```python
from pathlib import Path

from doc_parse import DocumentPipeline

pipeline = DocumentPipeline()
result = pipeline.parse(
    Path("report.pdf"),
    output_dir=Path("artifacts/report"),
    options={
        "mode": "balanced",
        "outputs": ["dpir", "markdown", "rag_chunks", "quality", "manifest"],
        "local_only": True,
        "gpu_allowed": True,
    },
)

print(result.quality_score)
print(result.outputs)
print(result.document.pages[0].blocks[0].text)
```

## HTTP SDK

```python
from doc_parse.sdk import DocParseClient

with DocParseClient("http://localhost:8000", api_key=None) as client:
    result = client.parse_file(
        "report.pdf",
        mode="accurate",
        outputs=["dpir", "markdown", "rag_chunks", "quality", "manifest"],
        local_only=True,
    )
    print(result["quality_score"])
```

# Parser configuration

Configuration uses environment variables prefixed with `DOC_PARSE_`.

Common values:

```dotenv
DOC_PARSE_DATABASE_URL=postgresql+psycopg://docparse:password@postgres:5432/docparse
DOC_PARSE_AUTO_CREATE_SCHEMA=false
DOC_PARSE_STORAGE_BACKEND=s3
DOC_PARSE_S3_ENDPOINT_URL=https://s3.example.com
DOC_PARSE_S3_BUCKET=doc-parse
DOC_PARSE_LOCAL_ONLY=true
DOC_PARSE_DEFAULT_MODE=balanced
DOC_PARSE_MAX_FILE_SIZE_MB=500
DOC_PARSE_MAX_PAGES=5000
DOC_PARSE_MINIMUM_ACCEPTANCE_SCORE=0.82
DOC_PARSE_REPAIR_SCORE_THRESHOLD=0.68
```

Provider flags:

```dotenv
DOC_PARSE_PROVIDER_NATIVE_ENABLED=true
DOC_PARSE_PROVIDER_DOCLING_ENABLED=true
DOC_PARSE_PROVIDER_UNSTRUCTURED_ENABLED=true
DOC_PARSE_PROVIDER_PADDLEOCR_ENABLED=true
DOC_PARSE_PROVIDER_TESSERACT_ENABLED=true
DOC_PARSE_PROVIDER_MARKER_ENABLED=false
DOC_PARSE_PROVIDER_MINERU_ENABLED=false
DOC_PARSE_PROVIDER_OCRFLUX_ENABLED=false
DOC_PARSE_PROVIDER_OLMOCR_ENABLED=false
```

Print resolved configuration:

```bash
doc-parse show-config
```

# Installing providers

## Docling

Install in a dedicated environment or worker image:

```bash
python -m pip install -e ".[docling]"
```

The adapter can also use a Docling service:

```dotenv
DOC_PARSE_DOCLING_URL=http://docling-serve:5001
```

## Unstructured

```bash
python -m pip install -e ".[unstructured]"
```

System packages may be required for PDFs, OCR, Office documents, and image processing. A reference image is included at `deployments/docker/Dockerfile.unstructured`.

The adapter can also use an internal API:

```dotenv
DOC_PARSE_UNSTRUCTURED_URL=http://unstructured-api:8000
```

## PaddleOCR

Install PaddlePaddle for the target CPU or CUDA environment, then install:

```bash
python -m pip install -e ".[paddleocr]"
```

PaddleOCR is best deployed in its own CPU or GPU worker image because PaddlePaddle and CUDA requirements vary by platform.

## Tesseract

Install the system binary, then:

```bash
python -m pip install -e ".[tesseract]"
```

Ubuntu example:

```bash
sudo apt-get install tesseract-ocr tesseract-ocr-eng
```

Additional language packs can be installed through the operating system. Pass `tesseract_lang` in pipeline options when using a specific language combination.

## Marker, MinerU, OCRFlux, and olmOCR

These providers use isolated command adapters. This avoids importing their dependencies into the API environment.

Marker example:

```dotenv
DOC_PARSE_PROVIDER_MARKER_ENABLED=true
DOC_PARSE_MARKER_COMMAND=marker_single {input} --output_dir {output_dir}
```

MinerU example:

```dotenv
DOC_PARSE_PROVIDER_MINERU_ENABLED=true
DOC_PARSE_MINERU_COMMAND=mineru -p {input} -o {output_dir}
```

OCRFlux and olmOCR commands vary by installed release and deployment wrapper. Configure the exact command exposed by your provider image:

```dotenv
DOC_PARSE_PROVIDER_OCRFLUX_ENABLED=true
DOC_PARSE_OCRFLUX_COMMAND=/opt/ocrflux/parse {input} --output {output_dir}

DOC_PARSE_PROVIDER_OLMOCR_ENABLED=true
DOC_PARSE_OLMOCR_COMMAND=/opt/olmocr/parse {input} --output {output_dir}
```

Supported placeholders:

- `{input}`
- `{output_dir}`
- `{output_file}`
- `{pages}`

A command provider may produce:

1. A `*.dpir.json` file.
2. A Markdown file.
3. A JSON or JSONL file.
4. Markdown on standard output.

DPIR is preferred because it retains page and block provenance.

# Routing modes

| Mode | Behavior |
|---|---|
| `fast` | Prefer native extraction. Avoid expensive fallbacks. |
| `balanced` | Run a strong primary parser and selectively repair weak pages. |
| `accurate` | Compare additional document candidates and use page repair. |
| `maximum` | Evaluate more candidates and favor structure-rich providers. |
| `private` | Intended for local-only provider policies. |
| `cpu` | Favor CPU-compatible providers. |
| `scientific` | Prioritize formula and technical-document parsers. |
| `agent` | Prioritize coordinates, provenance, and compact retrieval output. |

The router scores providers using:

- Format support.
- Native text coverage.
- Scan and image ratios.
- Table and formula probability.
- Layout complexity.
- Handwriting and low-quality signals.
- Cross-page table probability.
- Provider coordinates and reading-order support.
- User allowlists and denylists.
- CPU, GPU, privacy, and deployment constraints.

# DPIR

DPIR is the stable internal contract between parser engines and downstream AI systems.

Main entities:

- `DPIRDocument`
- `Page`
- `Block`
- `TextSpan`
- `BBox`
- `Relation`
- `Asset`
- `ParseRun`
- `QualityReport`

Every block contains provenance with the provider, parse run, source page, and optional source coordinates.

Example:

```json
{
  "block_id": "block_...",
  "type": "table",
  "text": "Revenue by region",
  "bbox": {
    "x0": 0.08,
    "y0": 0.17,
    "x1": 0.91,
    "y1": 0.58,
    "coordinate_space": "normalized"
  },
  "confidence": 0.94,
  "provenance": {
    "parse_run_id": "run_...",
    "provider": "paddleocr",
    "source_page": 12
  }
}
```

# RAG output

The RAG compiler performs structure-aware chunking.

It preserves:

- Section path.
- Page numbers.
- Source block identifiers.
- Provider identities.
- Confidence.
- Visual citation coordinates.
- Source hash.
- Untrusted-content marker.

Tables and spreadsheet ranges are emitted as dedicated chunks instead of being merged into surrounding prose.

Example JSONL record:

```json
{
  "chunk_id": "chunk_...",
  "document_id": "doc_...",
  "text": "Revenue increased by 18 percent...",
  "chunk_type": "text",
  "section_path": ["Financial Results", "Revenue"],
  "page_numbers": [12],
  "block_ids": ["block_..."],
  "token_count_estimate": 184,
  "citation": {
    "page_number": 12,
    "block_ids": ["block_..."],
    "bbox": null,
    "image_uri": null
  }
}
```

Connect `chunks.jsonl` to pgvector, Qdrant, Milvus, Weaviate, OpenSearch, Elasticsearch, Chroma, LanceDB, Neo4j, or another retrieval system. The parser deliberately does not force one embedding model or database.

# MCP integration

Install the MCP extra:

```bash
python -m pip install -e ".[mcp]"
```

Run the API and worker, then start the MCP server:

```bash
DOC_PARSE_API_URL=http://localhost:8000 doc-parse-mcp
```

Available tools:

- `parse_document`
- `get_parse_status`
- `get_parse_result`

The MCP process calls the doc-parse API. This keeps file processing, persistence, security, and worker execution in the main service.

# Production deployment

Recommended topology:

```text
Load balancer
    |
FastAPI replicas
    |
PostgreSQL
    |
Job polling workers
    |---- native CPU workers
    |---- layout CPU workers
    |---- OCR GPU workers
    |---- VLM GPU workers
    |
S3-compatible artifact storage
```

Production checklist:

1. Use PostgreSQL.
2. Use S3-compatible object storage shared by all replicas.
3. Set `DOC_PARSE_AUTO_CREATE_SCHEMA=false`.
4. Run `alembic upgrade head` during deployment.
5. Configure a non-empty API key or integrate an external authentication gateway.
6. Isolate parser workers with container resource limits.
7. Deny outbound network access unless a provider requires it.
8. Pre-download and approve model weights.
9. Separate providers with incompatible licenses.
10. Add malware scanning before parser execution.
11. Store logs without full extracted document text.
12. Monitor failed jobs, worker heartbeats, parser latency, and repair rates.

# Security model

`doc-parse` treats files and extracted content as untrusted.

Implemented safeguards include:

- Extension and signature checks.
- File-size limits.
- Office archive expansion and compression-ratio checks.
- Macro-enabled Office content rejection.
- Storage path traversal prevention.
- Parser command timeouts.
- Optional API-key authentication.
- Prompt-injection pattern warnings.
- No automatic execution of text found inside documents.
- Non-root Docker runtime.

A production deployment should add an antivirus or sandbox scanner before parsing. See [SECURITY.md](SECURITY.md) and [docs/security.md](docs/security.md).

# Database migrations

Local development can create tables automatically.

For production:

```dotenv
DOC_PARSE_AUTO_CREATE_SCHEMA=false
```

Run:

```bash
alembic upgrade head
```

Create a migration after schema changes:

```bash
alembic revision --autogenerate -m "describe change"
```

# Testing

Install development tools:

```bash
python -m pip install -e ".[dev]"
```

Run tests:

```bash
pytest
```

Run the complete quality checks:

```bash
make lint
make typecheck
make test
```

The included test suite covers:

- DPIR serialization and helpers.
- Native Markdown, DOCX, XLSX, and PPTX parsing.
- Formula preservation.
- Digital and scanned document routing.
- Quality scoring.
- RAG section paths and citations.
- Security validation.
- Complete local pipeline execution.

# Creating a custom provider

Implement `ParserProvider` or `TimedProvider`:

```python
from doc_parse.providers.base import TimedProvider, make_document
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities


class MyProvider(TimedProvider):
    provider_id = "my_provider"

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="My Provider",
            formats={".pdf", ".png"},
            supports_ocr=True,
            supports_tables=True,
            supports_coordinates=True,
            license_id="YOUR-LICENSE-ID",
        )

    def _parse(self, request: ParseRequest):
        document, run = make_document(request, self.provider_id, "1.0")
        # Add DPIR pages and blocks here.
        return document, [], []
```

Register it:

```python
from doc_parse.core.pipeline import DocumentPipeline
from doc_parse.providers.registry import build_registry

registry = build_registry()
registry.register(MyProvider())
pipeline = DocumentPipeline(registry=registry)
```

See [docs/custom-providers.md](docs/custom-providers.md) for the full adapter contract.

# Repository structure

```text
src/doc_parse/
├── api/             FastAPI routes and dependencies
├── core/            profiling, routing, quality, repair, export, RAG
├── persistence/     SQLAlchemy models and repositories
├── providers/       native and third-party adapters
├── schemas/         DPIR, API, provider, and routing models
├── storage/         local and S3-compatible storage
├── cli.py           command-line interface
├── sdk.py           HTTP Python SDK
├── worker.py        database-backed job worker
└── mcp_server.py    optional MCP bridge
```

# Design limitations in version 0.1.0

- The built-in native PDF parser extracts text but does not provide precise PDF text coordinates.
- Native DOCX does not calculate physical page boundaries because DOCX stores flow layout, not fixed pages.
- Native XLSX output preserves formulas but does not evaluate them.
- Native PPTX does not render slide images. Add a rendering service when multimodal slide retrieval is required.
- Advanced OCR quality depends on separately installed provider engines and model versions.
- Page repair replaces a weak page with a stronger provider page. Fine-grained region merging is represented in the architecture but is a planned next enhancement.
- The prompt-injection scanner is a warning layer, not a complete content-security classifier.

These limitations are visible by design. The manifest records providers, quality, errors, and warnings so downstream systems can make informed decisions.

# Documentation

- [Architecture](docs/architecture.md)
- [Provider setup](docs/providers.md)
- [Configuration](docs/configuration.md)
- [API and SDK](docs/api.md)
- [RAG integration](docs/rag.md)
- [Deployment](docs/deployment.md)
- [Security](docs/security.md)
- [Custom providers](docs/custom-providers.md)

# License

The `doc-parse` core is licensed under Apache 2.0. Optional providers retain their own licenses. Review [THIRD_PARTY_PROVIDERS.md](THIRD_PARTY_PROVIDERS.md) before commercial distribution.
