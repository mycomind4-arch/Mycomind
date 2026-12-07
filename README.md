# MycoMind — source review snapshot

This repository contains both MycoMind application codebases for independent review.

- `original/` — protected original application (`/Users/macdizzle/Standalone`, local port 4321).
- `experimental/` — active experimental application (`/Users/macdizzle/MyCoMind-Experiments/MyCoMind-Adaptive-Workspace`, local port 4323).
- `shared-library/` — reusable component and third-party source library. Both application folders contain a `library` symlink to this shared directory to avoid storing two identical copies.

## Review notes

The experimental application contains uncommitted development changes as of December 6, 2026. This upload captures the working directories, not merely the last Git commits. The original application is included for comparison; this upload did not modify the source installation.

This is a source-review snapshot, not a claim that every feature is production-ready. Consult each application's README and documentation. Distinguish implemented code, automated tests, simulations, and end-to-end verified behavior.

## Excluded local-only material

Local databases, runtime data, logs, virtual environments, caches, workspace/project data, nested Git metadata, and `.env` files were excluded. Safe `.env.example` templates are retained. One third-party PEM test fixture was omitted from the shared library. No user API keys or local credentials are intended to be included.

## Suggested review order

1. Compare `original/` and `experimental/`.
2. Inspect each application's `README.md`, `docs/`, `app/`, and `tests/`.
3. Trace the actual request-to-execution pipeline in the experimental app.
4. Identify duplicate architecture and unnecessary complexity.
5. Recommend the smallest reliable end-to-end milestone before proposing new subsystems.
