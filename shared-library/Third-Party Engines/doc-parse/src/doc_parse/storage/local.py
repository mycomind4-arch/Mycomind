from __future__ import annotations

import shutil
from pathlib import Path

from doc_parse.storage.base import StorageBackend


class LocalStorage(StorageBackend):
    def __init__(self, root: Path) -> None:
        self.root = root.resolve()
        self.root.mkdir(parents=True, exist_ok=True)

    def _path(self, key_or_uri: str) -> Path:
        key = key_or_uri.removeprefix("file://")
        candidate = Path(key)
        if candidate.is_absolute():
            path = candidate.resolve()
        else:
            path = (self.root / candidate).resolve()
        if self.root not in path.parents and path != self.root:
            raise ValueError("storage path escapes configured root")
        return path

    def put_file(self, source: Path, key: str) -> str:
        destination = self._path(key)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)
        return f"file://{destination}"

    def put_bytes(self, data: bytes, key: str, content_type: str | None = None) -> str:
        del content_type
        destination = self._path(key)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)
        return f"file://{destination}"

    def get_file(self, uri: str, destination: Path) -> Path:
        source = self._path(uri)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)
        return destination

    def read_bytes(self, uri: str) -> bytes:
        return self._path(uri).read_bytes()

    def exists(self, uri: str) -> bool:
        return self._path(uri).exists()
