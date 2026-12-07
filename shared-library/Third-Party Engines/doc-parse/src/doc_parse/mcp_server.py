from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from doc_parse.sdk import DocParseClient


def build_server():
    try:
        from mcp.server.fastmcp import FastMCP
    except ImportError as exc:
        raise RuntimeError("Install doc-parse[mcp] to run the MCP server") from exc

    server = FastMCP("doc-parse")
    base_url = os.getenv("DOC_PARSE_API_URL", "http://localhost:8000")
    api_key = os.getenv("DOC_PARSE_API_KEY")

    @server.tool()
    def parse_document(path: str, mode: str = "balanced") -> dict[str, Any]:
        """Upload and parse a local document through the doc-parse API."""
        source = Path(path)
        if not source.is_file():
            raise ValueError("Path must point to a readable local file")
        with DocParseClient(base_url=base_url, api_key=api_key) as client:
            return client.parse_file(source, mode=mode)

    @server.tool()
    def get_parse_status(job_id: str) -> dict[str, Any]:
        """Get the state and progress of a parse job."""
        with DocParseClient(base_url=base_url, api_key=api_key) as client:
            return client.get_job(job_id)

    @server.tool()
    def get_parse_result(job_id: str) -> dict[str, Any]:
        """Get output URIs, route information, and quality for a completed job."""
        with DocParseClient(base_url=base_url, api_key=api_key) as client:
            return client.get_result(job_id)

    return server


def main() -> None:
    build_server().run()


if __name__ == "__main__":
    main()
