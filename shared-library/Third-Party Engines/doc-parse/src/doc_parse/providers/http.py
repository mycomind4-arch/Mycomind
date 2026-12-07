from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import httpx

from doc_parse.exceptions import ProviderExecutionError
from doc_parse.providers.base import TimedProvider, make_document, markdown_to_pages
from doc_parse.schemas.dpir import DPIRDocument
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities, ProviderHealth


class HttpMultipartProvider(TimedProvider):
    """Generic adapter for internal parser services returning DPIR, JSON, or Markdown."""

    provider_id = "http"

    def __init__(
        self,
        provider_id: str,
        display_name: str,
        base_url: str,
        capabilities: ProviderCapabilities,
        endpoint: str = "/v1/convert/file",
        timeout_seconds: float = 600,
        headers: dict[str, str] | None = None,
    ) -> None:
        self.provider_id = provider_id
        self.display_name = display_name
        self.base_url = base_url.rstrip("/")
        self.endpoint = endpoint
        self._capabilities = capabilities
        self.timeout_seconds = timeout_seconds
        self.headers = headers or {}

    def capabilities(self) -> ProviderCapabilities:
        return self._capabilities.model_copy(update={"provider_id": self.provider_id})

    def health(self) -> ProviderHealth:
        try:
            response = httpx.get(f"{self.base_url}/health", timeout=5, headers=self.headers)
            return ProviderHealth(
                provider_id=self.provider_id,
                available=response.is_success,
                detail=f"HTTP {response.status_code}",
            )
        except httpx.HTTPError as exc:
            return ProviderHealth(provider_id=self.provider_id, available=False, detail=str(exc))

    def _parse(self, request: ParseRequest):
        document, run = make_document(request, self.provider_id)
        files = {"files": (request.filename, request.input_path.read_bytes(), request.mime_type)}
        data = {"to_formats": "md,json", "page_range": self._page_range(request.page_numbers)}
        try:
            response = httpx.post(
                f"{self.base_url}{self.endpoint}",
                files=files,
                data=data,
                headers=self.headers,
                timeout=self.timeout_seconds,
            )
            response.raise_for_status()
        except httpx.HTTPError as exc:
            raise ProviderExecutionError(f"{self.provider_id} HTTP request failed: {exc}") from exc

        content_type = response.headers.get("content-type", "")
        if "application/json" in content_type:
            payload = response.json()
            parsed = self._from_payload(payload, request, run, document)
        else:
            document.pages = markdown_to_pages(response.text, run, self.provider_id)
            parsed = document
        return parsed, [], []

    def _from_payload(self, payload: Any, request: ParseRequest, run, document: DPIRDocument) -> DPIRDocument:
        if isinstance(payload, dict) and payload.get("schema_version") and payload.get("source"):
            return DPIRDocument.model_validate(payload)
        markdown = ""
        if isinstance(payload, dict):
            markdown = str(
                payload.get("markdown")
                or payload.get("md_content")
                or payload.get("document", {}).get("md_content", "")
            )
        if not markdown:
            markdown = json.dumps(payload, ensure_ascii=False, indent=2)
        document.pages = markdown_to_pages(markdown, run, self.provider_id)
        return document

    @staticmethod
    def _page_range(page_numbers: list[int] | None) -> str:
        if not page_numbers:
            return ""
        return ",".join(str(page) for page in page_numbers)
