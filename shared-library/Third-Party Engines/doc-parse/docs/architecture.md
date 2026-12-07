# Architecture

## Components

### API

The FastAPI service accepts uploads, stores source files, creates parse jobs, exposes job status, and returns generated artifacts. It does not load heavy OCR models.

### Worker

Workers poll the database for queued jobs. PostgreSQL workers use row locking with `SKIP LOCKED`, which allows horizontal scaling without a dedicated message broker. SQLite is supported for local single-worker use.

### Profiler

The profiler inspects file format, page count, native text coverage, image count, scan ratio, table signals, formula signals, layout complexity, and basic image quality. The result is a `DocumentProfile` with page-level profiles.

### Router

The master router filters providers by availability, format, privacy, CPU or GPU constraints, and explicit allowlists. It then scores providers at document and page levels.

### Provider adapters

Adapters convert provider-specific results into DPIR. Providers may run in-process, through HTTP, or through isolated CLI commands.

### Quality engine

The quality engine scores page coverage, text validity, provenance, confidence, and structure. It detects empty pages, Unicode corruption, OCR repetition loops, and irregular tables.

### Page repair

When a page score is below the repair threshold, the pipeline tries page-level candidates. A replacement is accepted only when its measured quality is meaningfully better.

### RAG compiler

The RAG compiler groups blocks by document hierarchy, emits tables separately, maintains overlap, and attaches page and block citations.

## Data flow

1. Validate and hash input.
2. Profile document and pages.
3. Build route plan.
4. Run one or more document candidates.
5. Select the highest-quality candidate.
6. Repair weak pages with alternate providers.
7. Run final quality evaluation.
8. Add prompt-injection warnings.
9. Compile RAG chunks.
10. Write DPIR, Markdown, chunks, quality, and manifest.

## DPIR stability

The provider adapter boundary is the main compatibility layer. Downstream code should depend on DPIR, not provider-native output. Provider upgrades can then be tested and rolled back without changing vector indexing or agent integrations.

## Scaling model

API replicas are stateless except for database and storage connections. Workers can be divided by provider installation. A worker should advertise only the providers available in its image. The current database queue does not yet assign provider-specific queues, so production schedulers should either run broad workers or extend job metadata with a required worker class.

## Failure model

Expected provider failures are captured in `provider_errors`. A parse succeeds when at least one eligible provider returns a DPIR document. Empty or weak results remain visible through quality scores and issues. The system does not silently label low-confidence output as correct.
