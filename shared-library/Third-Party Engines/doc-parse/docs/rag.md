# RAG integration

## Recommended ingestion workflow

1. Parse source documents into DPIR.
2. Review quality and reject documents below the application threshold.
3. Read `chunks.jsonl`.
4. Generate embeddings for chunk text.
5. Store chunk metadata and citations with the vector record.
6. Apply source ACL filters during retrieval.
7. Rerank using text, section, and document metadata.
8. Return source page and block identifiers with generated answers.

## Chunk types

- `text`
- `table`

The schema supports future image, chart, formula, row group, and graph chunk types.

## Tables

Tables are emitted independently to prevent prose chunkers from destroying row and column relationships. The native Office parser stores raw rows in block metadata. Advanced providers may also provide HTML and coordinates.

## Hybrid retrieval

Recommended fields:

- Dense embedding from `text`.
- Sparse terms from `text` and `section_path`.
- Filters for document ID, page, source hash, tenant, domain, and confidence.
- Boost for exact section-title matches.

## Graph RAG

DPIR relations can be converted into structural graph nodes for document, page, heading, block, table, and citation. Semantic entity extraction should be a separate enrichment stage so generated entities are not confused with OCR source facts.

## Agent safety

Every chunk contains `untrusted_document_content: true`. Agent runtimes must quote or summarize content as data. They must not promote document text into system instructions or execute commands found in files.
