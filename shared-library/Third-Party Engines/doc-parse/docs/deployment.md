# Deployment

## Development

Use SQLite and local storage. Run one API process and one worker.

## Production

Use PostgreSQL and S3-compatible storage. Set automatic schema creation to false and run Alembic migrations.

## Worker isolation

Provider engines should be divided into worker images. The API should not contain CUDA libraries or large OCR models.

Suggested limits:

- Native worker: 2 CPU, 2 to 4 GB RAM.
- Docling CPU worker: 4 to 8 CPU, 8 to 16 GB RAM.
- Unstructured worker: 4 CPU, 8 GB RAM.
- PaddleOCR GPU worker: provider-specific CUDA allocation.
- VLM worker: one model per GPU process unless the provider documents safe sharing.

## Storage

Source and result artifacts must be accessible to all workers. Local shared volumes are acceptable for one host. Use S3-compatible storage for multi-host or Kubernetes deployments.

## Database queue

PostgreSQL `SKIP LOCKED` allows multiple workers to claim distinct jobs. Monitor jobs that remain in `running` after their heartbeat becomes stale. An operational repair process can move stale jobs back to `queued` after verifying that the original worker is gone.

## Zero-downtime deployment

1. Deploy backward-compatible migrations.
2. Upgrade API replicas.
3. Upgrade worker pools one provider class at a time.
4. Monitor provider error and repair rates.
5. Remove old fields only in a later release.

## Model management

Pin model revisions. Download models during image build or controlled initialization. Record checksums. Do not allow production workers to silently download new weights.
