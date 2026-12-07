from __future__ import annotations

from abc import ABC, abstractmethod
from pathlib import Path


class StorageBackend(ABC):
    @abstractmethod
    def put_file(self, source: Path, key: str) -> str:
        raise NotImplementedError

    @abstractmethod
    def put_bytes(self, data: bytes, key: str, content_type: str | None = None) -> str:
        raise NotImplementedError

    @abstractmethod
    def get_file(self, uri: str, destination: Path) -> Path:
        raise NotImplementedError

    @abstractmethod
    def read_bytes(self, uri: str) -> bytes:
        raise NotImplementedError

    @abstractmethod
    def exists(self, uri: str) -> bool:
        raise NotImplementedError
