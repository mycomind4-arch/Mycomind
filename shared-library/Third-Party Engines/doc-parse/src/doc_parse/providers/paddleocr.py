from __future__ import annotations

import json
from importlib.metadata import PackageNotFoundError, version
from pathlib import Path
from typing import Any

from doc_parse.exceptions import ProviderExecutionError
from doc_parse.providers.base import TimedProvider, make_document, markdown_to_pages
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities, ProviderHealth


class PaddleOCRProvider(TimedProvider):
    provider_id = "paddleocr"
    package_name = "paddleocr"

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="PaddleOCR PP-StructureV3",
            formats={".pdf", ".png", ".jpg", ".jpeg"},
            languages={"*"},
            supports_ocr=True,
            supports_native_text=False,
            supports_tables=True,
            supports_formulas=True,
            supports_coordinates=True,
            supports_reading_order=True,
            supports_page_ranges=False,
            supports_cpu=True,
            supports_gpu=True,
            offline=True,
            license_id="Apache-2.0",
        )

    def health(self) -> ProviderHealth:
        try:
            installed = version("paddleocr")
            try:
                import paddle  # noqa: F401
            except ImportError:
                return ProviderHealth(
                    provider_id=self.provider_id,
                    available=False,
                    version=installed,
                    detail="paddleocr is installed but PaddlePaddle runtime is missing",
                )
            return ProviderHealth(provider_id=self.provider_id, available=True, version=installed)
        except PackageNotFoundError:
            return ProviderHealth(
                provider_id=self.provider_id,
                available=False,
                detail="Install PaddlePaddle and doc-parse[paddleocr] in a dedicated worker image",
            )

    def _parse(self, request: ParseRequest):
        try:
            from paddleocr import PPStructureV3

            device = request.options.get("device", "gpu" if request.options.get("gpu_allowed", True) else "cpu")
            pipeline = PPStructureV3(device=device)
            output_dir = request.output_dir / "paddleocr"
            output_dir.mkdir(parents=True, exist_ok=True)
            results = list(pipeline.predict(input=str(request.input_path)))
            markdown_parts: list[str] = []
            raw_artifacts: list[str] = []
            raw_json: list[Any] = []
            for index, result in enumerate(results, start=1):
                page_dir = output_dir / f"page-{index:04d}"
                page_dir.mkdir(parents=True, exist_ok=True)
                if hasattr(result, "save_to_markdown"):
                    result.save_to_markdown(save_path=str(page_dir))
                if hasattr(result, "save_to_json"):
                    result.save_to_json(save_path=str(page_dir))
                markdown_file = next(iter(sorted(page_dir.rglob("*.md"))), None)
                if markdown_file:
                    markdown_parts.append(f"<!-- page: {index} -->\n{markdown_file.read_text(encoding='utf-8', errors='replace')}")
                    raw_artifacts.append(str(markdown_file))
                payload = self._result_payload(result)
                if payload is not None:
                    raw_json.append(payload)
            if not markdown_parts and raw_json:
                markdown_parts = [
                    f"<!-- page: {index} -->\n```json\n{json.dumps(payload, ensure_ascii=False, indent=2)}\n```"
                    for index, payload in enumerate(raw_json, start=1)
                ]
            document, run = make_document(request, self.provider_id, version("paddleocr"))
            document.pages = markdown_to_pages("\n\n".join(markdown_parts), run, self.provider_id)
            document.metadata["paddle_raw_results"] = raw_json
            return document, [], raw_artifacts
        except Exception as exc:
            raise ProviderExecutionError(f"PaddleOCR failed: {exc}") from exc

    @staticmethod
    def _result_payload(result: Any) -> Any | None:
        for attribute in ("json", "res", "data"):
            value = getattr(result, attribute, None)
            if value is not None:
                if callable(value):
                    try:
                        return value()
                    except TypeError:
                        continue
                return value
        if hasattr(result, "to_dict"):
            return result.to_dict()
        return None
