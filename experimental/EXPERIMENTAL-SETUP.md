# MycoMind Adaptive UI Experiment

This is an isolated experimental copy of MycoMind. The original application at `/Users/macdizzle/Standalone` was not modified.

## Launch

From this directory:

```bash
MYCOMIND_PORT=4323 .venv/bin/python -m app
```

Open: http://127.0.0.1:4323

The copy uses its own Python virtual environment, a fresh, empty `data/` directory, and a private project root at `workspace/projects/`. It does not auto-register or edit projects from your main `~/Projects` folder.

## Isolation changes

- App HTTP port: `4323` (production/local working copy remains on `4321`).
- Preview bridge: `4324` (working copy uses `4322`).
- GhostDesk container name: `mycomind-ghostdesk-experiment`.
- GhostDesk MCP port: `3101`.
- GhostDesk desktop port: `6181`.
- GhostDesk Docker volume: `mycomind-ghostdesk-home-experiment`.
- No GitHub remote is configured in this experimental copy.
- The copied runtime databases and tokens were moved outside the active app directory to `../MycoMind-Data-Snapshot-20261206`; the active `data/` directory is clean and isolated.

The experimental GhostDesk container has not been created or started. If started later, it will use its own container name, ports, and volume. Do not point this copy back at the production GhostDesk container.

## Baseline verification

The copied application has its own `.venv`. Baseline checks:
- Pytest: 47 passed.
- Ruff: passed.
- Python compileall: passed.
- JavaScript syntax check: passed.

The first pytest run without the optional Manus dependencies had one environment-related failure. Installing the project's declared `manus-tools` optional dependencies (requests and APScheduler) resolved it; no application source changes were needed for that test.

## Safety rules

- Experiment only in this directory.
- Do not copy production `.env` files or secrets into this folder.
- Keep the original project and its ports untouched.
- Test changes here before considering any migration to the working application.
- Keep the experimental Git history local; do not add a remote unless explicitly intended.
