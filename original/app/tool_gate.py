from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any

from . import mycomind_builder as builder


def _now() -> str:
    return datetime.now(UTC).isoformat()


def init() -> None:
    with builder.connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS tool_gate_requests (
            id TEXT PRIMARY KEY,
            tool_name TEXT NOT NULL,
            preview TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            decided_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_tool_gate_status
            ON tool_gate_requests(status, created_at DESC);
        """)


def create(tool_name: str, preview: str) -> dict[str, Any]:
    request_id = str(uuid.uuid4())
    stamp = _now()
    with builder.connect() as db:
        db.execute(
            """INSERT INTO tool_gate_requests(id,tool_name,preview,status,created_at,updated_at)
               VALUES(?,?,?,'pending',?,?)""",
            (request_id, tool_name[:100], preview[:1200], stamp, stamp),
        )
    return get(request_id)


def get(request_id: str) -> dict[str, Any]:
    with builder.connect() as db:
        row = db.execute("SELECT * FROM tool_gate_requests WHERE id=?", (request_id,)).fetchone()
        if not row:
            raise KeyError("Tool approval request not found.")
        return dict(row)


def list_requests(status: str | None = "pending") -> list[dict[str, Any]]:
    with builder.connect() as db:
        if status:
            rows = db.execute(
                "SELECT * FROM tool_gate_requests WHERE status=? ORDER BY created_at DESC LIMIT 100",
                (status,),
            ).fetchall()
        else:
            rows = db.execute(
                "SELECT * FROM tool_gate_requests ORDER BY created_at DESC LIMIT 100"
            ).fetchall()
        return [dict(row) for row in rows]


def decide(request_id: str, decision: str) -> dict[str, Any]:
    if decision not in {"approved", "denied", "expired"}:
        raise ValueError("Decision must be approved, denied, or expired.")
    with builder.connect() as db:
        row = db.execute("SELECT status FROM tool_gate_requests WHERE id=?", (request_id,)).fetchone()
        if not row:
            raise KeyError("Tool approval request not found.")
        if row["status"] != "pending":
            raise ValueError("This tool request has already been decided.")
        stamp = _now()
        db.execute(
            "UPDATE tool_gate_requests SET status=?,updated_at=?,decided_at=? WHERE id=?",
            (decision, stamp, stamp, request_id),
        )
    return get(request_id)
