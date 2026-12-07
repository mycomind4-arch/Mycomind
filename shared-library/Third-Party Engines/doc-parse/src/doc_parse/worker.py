from __future__ import annotations

import logging
import os
import signal
import socket
import time
from pathlib import Path

from doc_parse.config import get_settings
from doc_parse.core.pipeline import DocumentPipeline
from doc_parse.logging import configure_logging
from doc_parse.persistence.database import init_database, session_factory
from doc_parse.persistence.repositories import DocumentRepository, JobRepository
from doc_parse.storage import create_storage

logger = logging.getLogger(__name__)
_stop = False


def _handle_stop(signum, frame) -> None:
    del signum, frame
    global _stop
    _stop = True


def run_worker(once: bool = False) -> None:
    settings = get_settings()
    configure_logging(settings.log_level, json_logs=settings.env != "development")
    init_database(settings)
    factory = session_factory()
    storage = create_storage(settings)
    pipeline = DocumentPipeline(settings=settings)
    worker_id = f"{socket.gethostname()}:{os.getpid()}"
    logger.info("worker started", extra={"worker_id": worker_id})
    with factory() as recovery_session:
        requeued = JobRepository(recovery_session).requeue_stale(settings.job_timeout_seconds)
        if requeued:
            logger.warning("requeued stale jobs", extra={"count": requeued})

    while not _stop:
        with factory() as session:
            jobs = JobRepository(session)
            job = jobs.claim_next(worker_id)
            if job is None:
                if once:
                    return
                time.sleep(settings.worker_poll_seconds)
                continue
            documents = DocumentRepository(session)
            record = documents.get(job.document_id)
            if record is None:
                jobs.fail(job, "Document record not found")
                continue
            job_dir = settings.work_path / job.id
            job_dir.mkdir(parents=True, exist_ok=True)
            source_path = job_dir / record.filename
            try:
                storage.get_file(record.source_uri, source_path)

                def progress(value: float, stage: str) -> None:
                    jobs.heartbeat(job, value)
                    logger.info(
                        "job progress",
                        extra={"job_id": job.id, "document_id": job.document_id, "stage": stage},
                    )

                result = pipeline.parse(
                    source_path,
                    document_id=record.id,
                    output_dir=job_dir / "result",
                    options=job.options_json,
                    progress=progress,
                )
                remote_outputs: dict[str, str] = {}
                for output_name, local_path in result.outputs.items():
                    local = Path(local_path)
                    key = f"results/{record.id}/{job.id}/{local.name}"
                    remote_outputs[output_name] = storage.put_file(local, key)
                summary = result.summary()
                summary["outputs"] = remote_outputs
                jobs.succeed(job, remote_outputs["manifest"], summary)
                logger.info("job succeeded", extra={"job_id": job.id, "document_id": job.document_id})
            except Exception as exc:
                logger.exception("job failed", extra={"job_id": job.id, "document_id": job.document_id})
                jobs.fail(job, str(exc))
        if once:
            return


def main() -> None:
    signal.signal(signal.SIGINT, _handle_stop)
    signal.signal(signal.SIGTERM, _handle_stop)
    run_worker()


if __name__ == "__main__":
    main()
