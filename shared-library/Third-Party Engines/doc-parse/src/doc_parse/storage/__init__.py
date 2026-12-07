from doc_parse.config import Settings
from doc_parse.storage.base import StorageBackend
from doc_parse.storage.local import LocalStorage


def create_storage(settings: Settings) -> StorageBackend:
    if settings.storage_backend == "local":
        return LocalStorage(settings.storage_path)
    from doc_parse.storage.s3 import S3Storage

    return S3Storage(
        bucket=settings.s3_bucket,
        region=settings.s3_region,
        endpoint_url=settings.s3_endpoint_url,
        access_key=settings.s3_access_key,
        secret_key=settings.s3_secret_key,
    )


__all__ = ["StorageBackend", "create_storage"]
