"""Isolated Manus tool runtime. Speaks newline-delimited JSON on stdio."""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
os.environ.setdefault("WORKSPACE", str(ROOT.parent.parent / "data" / "manus-workspace"))
os.environ.setdefault("DATA_DIR", str(ROOT.parent.parent / "data" / "manus-data"))
os.environ.setdefault("PUBLIC_DIR", str(ROOT.parent.parent / "data" / "manus-public"))
os.environ.setdefault("AGENT_MODE", "ask")
os.environ.setdefault("GATED_RISKS", "medium,high")
sys.path.insert(0, str(ROOT))
from app import tools as registry  # noqa: E402


def handle(message: dict) -> dict:
    method = message.get("method")
    if method == "initialize":
        return {
            "protocolVersion": "2024-11-05",
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": "mycomind-manus-tools", "version": "1.0.0"},
        }
    if method == "notifications/initialized" or method == "ping":
        return {}
    if method == "tools/list":
        result = []
        for name, entry in sorted(registry.TOOLS.items()):
            fn = entry["schema"]["function"]
            risk = entry.get("risk", "high")
            category = entry.get("category", "general")
            result.append(
                {
                    "name": name,
                    "description": f"[MycoMind Manus | risk={risk} | category={category}] {fn.get('description', '')}",
                    "inputSchema": fn.get("parameters", {"type": "object", "properties": {}}),
                    "annotations": {
                        "readOnlyHint": risk == "low",
                        "destructiveHint": risk == "high",
                        "idempotentHint": False,
                    },
                }
            )
        return {"tools": result}
    if method == "tools/call":
        params = message.get("params") or {}
        name = str(params.get("name") or "")
        args = params.get("arguments") or {}
        if name not in registry.TOOLS:
            raise ValueError(f"Unknown Manus tool: {name}")
        # Execution workspace and persistent data are isolated from MycoMind's source tree.
        output = registry.run(name, args, {"source": "mycomind", "workspace": os.environ["WORKSPACE"]})
        is_error = str(output).startswith("ERROR:")
        return {"content": [{"type": "text", "text": str(output)}], "isError": is_error}
    raise ValueError(f"Unsupported method: {method}")


def main():
    for line in sys.stdin:
        try:
            msg = json.loads(line)
            if "method" not in msg:
                continue
            try:
                result = handle(msg)
                response = {"jsonrpc": "2.0", "id": msg.get("id"), "result": result}
            except Exception as exc:
                response = {
                    "jsonrpc": "2.0",
                    "id": msg.get("id"),
                    "error": {"code": -32000, "message": f"{type(exc).__name__}: {exc}"},
                }
            if msg.get("id") is not None:
                sys.stdout.write(json.dumps(response, default=str) + chr(10))
                sys.stdout.flush()
        except Exception:
            continue


if __name__ == "__main__":
    main()
