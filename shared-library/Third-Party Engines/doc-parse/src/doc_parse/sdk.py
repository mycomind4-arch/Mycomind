from __future__ import annotations

import time
from pathlib import Path
from typing import Any

import httpx


class DocParseClient:
    """Small synchronous SDK for the doc-parse HTTP API."""

    def __init__(
        self,
        base_url: str = "http://localhost:8000",
        api_key: str | None = None,
        timeout: float = 60.0,
    ) -> None:
        headers = {"X-API-Key": api_key} if api_key else {}
        self.client = httpx.Client(base_url=base_url.rstrip("/"), headers=headers, timeout=timeout)

    def close(self) -> None:
        self.client.close()

    def __enter__(self) -> "DocParseClient":
        return self

    def __exit__(self, *args: object) -> None:
        self.close()

    def upload(self, path: str | Path) -> dict[str, Any]:
        source = Path(path)
        with source.open("rb") as stream:
            response = self.client.post("/v1/documents", files={"file": (source.name, stream)})
        response.raise_for_status()
        return response.json()

    def start_parse(self, document_id: str, **options: Any) -> dict[str, Any]:
        response = self.client.post(f"/v1/documents/{document_id}/parse", json=options)
        response.raise_for_status()
        return response.json()

    def get_job(self, job_id: str) -> dict[str, Any]:
        response = self.client.get(f"/v1/jobs/{job_id}")
        response.raise_for_status()
        return response.json()

    def wait_for_job(
        self,
        job_id: str,
        poll_seconds: float = 1.0,
        timeout_seconds: float = 3600,
    ) -> dict[str, Any]:
        deadline = time.monotonic() + timeout_seconds
        while time.monotonic() < deadline:
            job = self.get_job(job_id)
            if job["status"] == "succeeded":
                return job
            if job["status"] in {"failed", "cancelled"}:
                raise RuntimeError(job.get("error") or f"Job {job['status']}")
            time.sleep(poll_seconds)
        raise TimeoutError(f"Timed out waiting for job {job_id}")

    def get_result(self, job_id: str) -> dict[str, Any]:
        response = self.client.get(f"/v1/jobs/{job_id}/result")
        response.raise_for_status()
        return response.json()

    def parse_file(self, path: str | Path, **options: Any) -> dict[str, Any]:
        document = self.upload(path)
        job = self.start_parse(document["document_id"], **options)
        self.wait_for_job(job["job_id"])
        return self.get_result(job["job_id"])

    def download_output(self, job_id: str, output_name: str, destination: str | Path) -> Path:
        response = self.client.get(f"/v1/jobs/{job_id}/outputs/{output_name}")
        response.raise_for_status()
        target = Path(destination)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(response.content)
        return target
