from doc_parse.core.pipeline import DocumentPipeline
from doc_parse.providers.base import TimedProvider, make_document
from doc_parse.providers.registry import build_registry
from doc_parse.schemas.dpir import Block, Page, Provenance
from doc_parse.schemas.provider import ParseRequest, ProviderCapabilities


class ExampleProvider(TimedProvider):
    provider_id = "example"

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_id=self.provider_id,
            display_name="Example provider",
            formats={".txt"},
            supports_native_text=True,
            supports_reading_order=True,
            license_id="Apache-2.0",
        )

    def _parse(self, request: ParseRequest):
        document, run = make_document(request, self.provider_id, "1.0")
        document.pages.append(
            Page(
                page_number=1,
                blocks=[
                    Block(
                        text=request.input_path.read_text(encoding="utf-8"),
                        confidence=1.0,
                        provenance=Provenance(
                            parse_run_id=run.parse_run_id,
                            provider=self.provider_id,
                            provider_version="1.0",
                            source_page=1,
                        ),
                    )
                ],
            )
        )
        return document, [], []


registry = build_registry()
registry.register(ExampleProvider())
pipeline = DocumentPipeline(registry=registry)
print(pipeline.parse("sample.txt", options={"allowed_providers": ["example"]}).outputs)
