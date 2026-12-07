# API and SDK

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/v1/health` | Service health |
| `GET` | `/v1/providers` | Provider capability and health report |
| `POST` | `/v1/documents` | Upload source document |
| `GET` | `/v1/documents/{id}` | Read document metadata |
| `POST` | `/v1/documents/{id}/parse` | Queue parsing |
| `GET` | `/v1/documents/{id}/jobs` | List document jobs |
| `GET` | `/v1/jobs/{id}` | Read job state |
| `GET` | `/v1/jobs/{id}/result` | Read completed summary |
| `GET` | `/v1/jobs/{id}/outputs/{name}` | Download an artifact |

## Job lifecycle

```text
queued -> running -> succeeded
                  -> failed
```

Progress is a number from 0 to 1. Worker heartbeats update progress after validation, profiling, routing, provider execution, page repair, quality evaluation, RAG compilation, and export.

## Idempotency

The current upload endpoint creates a new document record for every call. Source hashes are stored and indexed, so an application can implement duplicate detection before creating a parse job. A future API version may provide explicit idempotency keys.

## Output names

- `dpir`
- `markdown`
- `html`
- `rag_chunks`
- `quality`
- `manifest`

The manifest is always generated even when it is not explicitly requested.

## Python SDK

`DocParseClient` provides upload, start, status, wait, result, direct parse workflow, and output download methods. It intentionally exposes the HTTP API instead of duplicating parser logic.
