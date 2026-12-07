#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi
if [[ ! -x .venv/bin/python ]]; then
  python3 -m venv .venv
fi
.venv/bin/python -m pip install -q -r requirements.txt
if command -v codex >/dev/null 2>&1; then
  codex login status || true
else
  echo "Codex CLI was not found. Install it and sign in with your ChatGPT account to enable building."
fi
exec .venv/bin/python -m app
