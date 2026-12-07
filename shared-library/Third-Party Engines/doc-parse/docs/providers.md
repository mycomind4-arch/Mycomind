# Provider setup

## General guidance

Heavy parsers should run in separate images. This prevents dependency conflicts and lets operators allocate CPU, RAM, CUDA, model caches, and network policies independently.

Every provider reports:

- Supported extensions.
- OCR, table, formula, handwriting, coordinate, and cross-page capabilities.
- CPU and GPU support.
- Offline support.
- Installed version and health.
- License metadata.

Run `doc-parse providers` to inspect the current deployment.

## Native

Enabled by default. Uses permissively licensed Python libraries for structured extraction. It should remain available because it is fast, deterministic, and preserves Office structures.

## Docling

Install with:

```bash
python -m pip install -e ".[docling]"
```

Or configure an internal Docling service:

```dotenv
DOC_PARSE_DOCLING_URL=http://docling-serve:5001
```

The adapter first tries structured dictionary output and falls back to Markdown.

## Unstructured

Install with:

```bash
python -m pip install -e ".[unstructured]"
```

Unstructured may need Poppler, Tesseract, LibreOffice, and `libmagic`. Use the provided reference Dockerfile.

The provider selects `auto` by default and `ocr_only` when page repair requests forced OCR.

## PaddleOCR

Install the correct PaddlePaddle runtime for the target machine first. Then install:

```bash
python -m pip install -e ".[paddleocr]"
```

The adapter uses `PPStructureV3`. It saves Markdown and JSON artifacts when supported by the installed release.

## Tesseract

Install the operating system binary and language packs. The adapter produces line-level text, pixel coordinates, and OCR confidence.

## Command providers

Marker, MinerU, OCRFlux, and olmOCR are configured through command templates. The process receives the source path and an output directory.

A provider command should write DPIR JSON when possible. Markdown is the second-best output because it loses some coordinates and provider-specific confidence.

Use wrapper scripts to stabilize changing upstream command syntax. A wrapper should:

1. Accept one input file.
2. Accept an output directory.
3. Exit non-zero on failure.
4. Write logs to standard error.
5. Write one deterministic result artifact.
6. Avoid network access unless explicitly approved.
7. Record parser and model versions inside DPIR or a sidecar manifest.

## Provider licensing

Code licenses and model licenses are separate. Do not infer model redistribution rights from the repository license. Keep a versioned internal license registry and require approval before enabling restrictive providers.
