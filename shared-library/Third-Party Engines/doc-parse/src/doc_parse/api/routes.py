from __future__ import annotations

import json
import tempfile
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from doc_parse.api.deps import (
    database_dependency,
    registry_dependency,
    require_api_key,
    settings_dependency,
    storage_dependency,
)
from doc_parse.config import Settings
from doc_parse.enums import JobStatus
from doc_parse.persistence.models import DocumentRecord, JobRecord
from doc_parse.persistence.repositories import DocumentRepository, JobRepository
from doc_parse.providers.registry import ProviderRegistry
from doc_parse.schemas.api import DocumentCreated, JobResponse, ParseOptions
from doc_parse.storage import StorageBackend

router = APIRouter(prefix="/v1", dependencies=[Depends(require_api_key)])


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "doc-parse", "version": "0.1.0"}


@router.get("/providers")
def providers(registry: ProviderRegistry = Depends(registry_dependency)) -> list[dict]:
    response = []
    for provider in registry.all():
        response.append(
            {
                "capabilities": provider.capabilities().model_dump(mode="json"),
                "health": provider.health().model_dump(mode="json"),
            }
        )
    return response


@router.post("/documents", response_model=DocumentCreated, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    session: Session = Depends(database_dependency),
    settings: Settings = Depends(settings_dependency),
    storage: StorageBackend = Depends(storage_dependency),
) -> DocumentCreated:
    suffix = Path(file.filename or "document.bin").suffix.lower()
    if suffix not in settings.allowed_extensions:
        raise HTTPException(status_code=415, detail=f"Unsupported extension: {suffix}")
    max_bytes = settings.max_file_size_mb * 1024 * 1024
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix, dir=settings.work_path) as temporary:
        size = 0
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > max_bytes:
                Path(temporary.name).unlink(missing_ok=True)
                raise HTTPException(status_code=413, detail="File exceeds configured size limit")
            temporary.write(chunk)
        temp_path = Path(temporary.name)
    try:
        from doc_parse.core.security import validate_file

        validated = validate_file(temp_path, settings)
        document_id = f"doc_{uuid4().hex[:20]}"
        key = f"sources/{document_id}/{Path(file.filename or validated.filename).name}"
        source_uri = storage.put_file(temp_path, key)
        record = DocumentRepository(session).create(
            id=document_id,
            filename=Path(file.filename or validated.filename).name,
            mime_type=validated.mime_type,
            extension=suffix,
            size_bytes=validated.size_bytes,
            sha256=validated.sha256,
            source_uri=source_uri,
            metadata_json={},
        )
        return DocumentCreated(
            document_id=record.id,
            filename=record.filename,
            size_bytes=record.size_bytes,
            sha256=record.sha256,
        )
    finally:
        temp_path.unlink(missing_ok=True)


@router.get("/documents/{document_id}")
def get_document(
    document_id: str,
    session: Session = Depends(database_dependency),
) -> dict:
    record = DocumentRepository(session).get(document_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return {
        "document_id": record.id,
        "filename": record.filename,
        "mime_type": record.mime_type,
        "size_bytes": record.size_bytes,
        "sha256": record.sha256,
        "source_uri": record.source_uri,
        "metadata": record.metadata_json,
        "created_at": record.created_at,
    }


@router.post("/documents/{document_id}/parse", response_model=JobResponse, status_code=status.HTTP_202_ACCEPTED)
def create_parse_job(
    document_id: str,
    options: ParseOptions,
    session: Session = Depends(database_dependency),
) -> JobResponse:
    if DocumentRepository(session).get(document_id) is None:
        raise HTTPException(status_code=404, detail="Document not found")
    job = JobRepository(session).create(document_id, options.model_dump(mode="json"))
    return _job_response(job)


@router.get("/jobs/{job_id}", response_model=JobResponse)
def get_job(job_id: str, session: Session = Depends(database_dependency)) -> JobResponse:
    job = JobRepository(session).get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return _job_response(job)


@router.get("/documents/{document_id}/jobs", response_model=list[JobResponse])
def list_document_jobs(document_id: str, session: Session = Depends(database_dependency)) -> list[JobResponse]:
    records = session.execute(
        select(JobRecord).where(JobRecord.document_id == document_id).order_by(JobRecord.created_at.desc())
    ).scalars()
    return [_job_response(record) for record in records]


@router.get("/jobs/{job_id}/result")
def get_result(job_id: str, session: Session = Depends(database_dependency)) -> dict:
    job = JobRepository(session).get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.status != JobStatus.SUCCEEDED.value:
        raise HTTPException(status_code=409, detail=f"Job is {job.status}")
    return job.result_summary_json or {}


@router.get("/jobs/{job_id}/outputs/{output_name}")
def download_output(
    job_id: str,
    output_name: str,
    session: Session = Depends(database_dependency),
    storage: StorageBackend = Depends(storage_dependency),
) -> Response:
    job = JobRepository(session).get(job_id)
    if job is None or job.status != JobStatus.SUCCEEDED.value:
        raise HTTPException(status_code=404, detail="Completed job not found")
    summary = job.result_summary_json or {}
    output_uri = (summary.get("outputs") or {}).get(output_name)
    if not output_uri:
        raise HTTPException(status_code=404, detail="Output not found")
    data = storage.read_bytes(output_uri)
    media_type = {
        "dpir": "application/json",
        "manifest": "application/json",
        "quality": "application/json",
        "rag_chunks": "application/x-ndjson",
        "markdown": "text/markdown",
        "html": "text/html",
    }.get(output_name, "application/octet-stream")
    return Response(content=data, media_type=media_type)


def _job_response(job: JobRecord) -> JobResponse:
    return JobResponse(
        job_id=job.id,
        document_id=job.document_id,
        status=JobStatus(job.status),
        created_at=job.created_at,
        started_at=job.started_at,
        completed_at=job.completed_at,
        error=job.error,
        progress=job.progress,
        result_uri=job.result_uri,
    )
