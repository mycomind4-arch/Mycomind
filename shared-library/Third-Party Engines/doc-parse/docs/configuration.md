# Configuration

`Settings` is implemented with Pydantic Settings. Values can come from environment variables or a `.env` file.

## Core

| Variable | Default | Description |
|---|---|---|
| `DOC_PARSE_ENV` | `development` | Runtime environment name |
| `DOC_PARSE_LOG_LEVEL` | `INFO` | Python log level |
| `DOC_PARSE_DATABASE_URL` | SQLite | SQLAlchemy database URL |
| `DOC_PARSE_AUTO_CREATE_SCHEMA` | `true` | Create tables at startup |
| `DOC_PARSE_STORAGE_BACKEND` | `local` | `local` or `s3` |
| `DOC_PARSE_STORAGE_PATH` | `./data/storage` | Local artifact root |
| `DOC_PARSE_WORK_PATH` | `./data/work` | Temporary and job work root |
| `DOC_PARSE_API_KEY` | empty | Optional shared API key |
| `DOC_PARSE_MAX_FILE_SIZE_MB` | `500` | Upload and direct-file limit |
| `DOC_PARSE_MAX_PAGES` | `5000` | Intended document page limit |
| `DOC_PARSE_DEFAULT_MODE` | `balanced` | Default routing mode |
| `DOC_PARSE_LOCAL_ONLY` | `true` | Deny remote-only providers |

## Quality and RAG

| Variable | Default | Description |
|---|---:|---|
| `DOC_PARSE_MINIMUM_ACCEPTANCE_SCORE` | `0.82` | Quality required for acceptance |
| `DOC_PARSE_REPAIR_SCORE_THRESHOLD` | `0.68` | Page score that triggers repair |
| `DOC_PARSE_ENSEMBLE_SCORE_THRESHOLD` | `0.50` | Reserved for consensus behavior |
| `DOC_PARSE_TARGET_CHUNK_TOKENS` | `500` | Approximate RAG chunk size |
| `DOC_PARSE_CHUNK_OVERLAP_TOKENS` | `60` | Approximate overlap |

## Worker

| Variable | Default | Description |
|---|---:|---|
| `DOC_PARSE_WORKER_POLL_SECONDS` | `1.0` | Empty-queue poll interval |
| `DOC_PARSE_WORKER_HEARTBEAT_SECONDS` | `15` | Intended heartbeat interval |
| `DOC_PARSE_JOB_TIMEOUT_SECONDS` | `3600` | Global job timeout policy |

## S3

Use any S3-compatible service by setting endpoint, bucket, region, access key, and secret. For AWS IAM roles, omit explicit keys.

## Per-request overrides

The parse request can override mode, output formats, local-only policy, GPU permission, provider allowlist, provider denylist, domain, language hints, and RAG chunk sizes.

Environment policy remains authoritative. A request cannot make an unavailable provider available or bypass provider health checks.
