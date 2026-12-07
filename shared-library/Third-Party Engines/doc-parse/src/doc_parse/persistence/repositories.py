from __future__ import annotations

from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from doc_parse.enums import JobStatus
from doc_parse.persistence.models import DocumentRecord, JobRecord


class DocumentRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def create(self, **values: object) -> DocumentRecord:
        record = DocumentRecord(**values)
        self.session.add(record)
        self.session.commit()
        self.session.refresh(record)
        return record

    def get(self, document_id: str) -> DocumentRecord | None:
        return self.session.get(DocumentRecord, document_id)


class JobRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def create(self, document_id: str, options: dict) -> JobRecord:
        record = JobRecord(document_id=document_id, options_json=options)
        self.session.add(record)
        self.session.commit()
        self.session.refresh(record)
        return record

    def get(self, job_id: str) -> JobRecord | None:
        return self.session.get(JobRecord, job_id)

    def claim_next(self, worker_id: str) -> JobRecord | None:
        dialect = self.session.bind.dialect.name if self.session.bind else ""
        statement = (
            select(JobRecord)
            .where(JobRecord.status == JobStatus.QUEUED.value)
            .order_by(JobRecord.created_at.asc())
            .limit(1)
        )
        if dialect == "postgresql":
            statement = statement.with_for_update(skip_locked=True)
        job = self.session.execute(statement).scalar_one_or_none()
        if job is None:
            self.session.rollback()
            return None
        job.status = JobStatus.RUNNING.value
        job.worker_id = worker_id
        job.started_at = datetime.now(UTC)
        job.heartbeat_at = datetime.now(UTC)
        job.progress = 0.01
        self.session.commit()
        self.session.refresh(job)
        return job


    def requeue_stale(self, max_age_seconds: int) -> int:
        cutoff = datetime.now(UTC) - timedelta(seconds=max_age_seconds)
        records = self.session.execute(
            select(JobRecord).where(
                JobRecord.status == JobStatus.RUNNING.value,
                JobRecord.heartbeat_at.is_not(None),
                JobRecord.heartbeat_at < cutoff,
            )
        ).scalars().all()
        for job in records:
            job.status = JobStatus.QUEUED.value
            job.worker_id = None
            job.started_at = None
            job.heartbeat_at = None
            job.progress = 0.0
            job.error = "Requeued after stale worker heartbeat"
        self.session.commit()
        return len(records)

    def heartbeat(self, job: JobRecord, progress: float) -> None:
        job.heartbeat_at = datetime.now(UTC)
        job.progress = max(0.0, min(progress, 1.0))
        self.session.commit()

    def succeed(self, job: JobRecord, result_uri: str, summary: dict) -> None:
        job.status = JobStatus.SUCCEEDED.value
        job.progress = 1.0
        job.result_uri = result_uri
        job.result_summary_json = summary
        job.completed_at = datetime.now(UTC)
        self.session.commit()

    def fail(self, job: JobRecord, error: str) -> None:
        job.status = JobStatus.FAILED.value
        job.error = error[:20000]
        job.completed_at = datetime.now(UTC)
        self.session.commit()
