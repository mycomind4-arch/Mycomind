from __future__ import annotations

from pathlib import Path
from urllib.parse import urlparse

from doc_parse.storage.base import StorageBackend


class S3Storage(StorageBackend):
    def __init__(
        self,
        bucket: str,
        region: str,
        endpoint_url: str | None = None,
        access_key: str | None = None,
        secret_key: str | None = None,
    ) -> None:
        try:
            import boto3
        except ImportError as exc:
            raise RuntimeError("Install doc-parse[s3] to use S3 storage") from exc
        self.bucket = bucket
        self.client = boto3.client(
            "s3",
            region_name=region,
            endpoint_url=endpoint_url,
            aws_access_key_id=access_key,
            aws_secret_access_key=secret_key,
        )

    def _key(self, uri: str) -> str:
        if uri.startswith("s3://"):
            parsed = urlparse(uri)
            if parsed.netloc != self.bucket:
                raise ValueError("S3 URI bucket does not match configured bucket")
            return parsed.path.lstrip("/")
        return uri.lstrip("/")

    def put_file(self, source: Path, key: str) -> str:
        key = self._key(key)
        self.client.upload_file(str(source), self.bucket, key)
        return f"s3://{self.bucket}/{key}"

    def put_bytes(self, data: bytes, key: str, content_type: str | None = None) -> str:
        key = self._key(key)
        kwargs: dict[str, object] = {"Bucket": self.bucket, "Key": key, "Body": data}
        if content_type:
            kwargs["ContentType"] = content_type
        self.client.put_object(**kwargs)
        return f"s3://{self.bucket}/{key}"

    def get_file(self, uri: str, destination: Path) -> Path:
        destination.parent.mkdir(parents=True, exist_ok=True)
        self.client.download_file(self.bucket, self._key(uri), str(destination))
        return destination

    def read_bytes(self, uri: str) -> bytes:
        response = self.client.get_object(Bucket=self.bucket, Key=self._key(uri))
        return response["Body"].read()

    def exists(self, uri: str) -> bool:
        try:
            self.client.head_object(Bucket=self.bucket, Key=self._key(uri))
            return True
        except self.client.exceptions.ClientError:
            return False
