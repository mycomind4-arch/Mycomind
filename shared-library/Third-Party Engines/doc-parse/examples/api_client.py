from doc_parse.sdk import DocParseClient


with DocParseClient("http://localhost:8000") as client:
    uploaded = client.upload("report.pdf")
    job = client.start_parse(
        uploaded["document_id"],
        mode="accurate",
        outputs=["dpir", "markdown", "rag_chunks", "quality", "manifest"],
        local_only=True,
    )
    client.wait_for_job(job["job_id"])
    result = client.get_result(job["job_id"])
    print(result)
