from __future__ import annotations

from collections.abc import Generator

from fastapi import Header, HTTPException, status
from sqlalchemy.orm import Session

from doc_parse.config import Settings, get_settings
from doc_parse.persistence.database import get_session
from doc_parse.providers.registry import ProviderRegistry, build_registry
from doc_parse.storage import StorageBackend, create_storage

_storage: StorageBackend | None = None
_registry: ProviderRegistry | None = None


def settings_dependency() -> Settings:
    return get_settings()


def database_dependency() -> Generator[Session, None, None]:
    yield from get_session()


def storage_dependency() -> StorageBackend:
    global _storage
    if _storage is None:
        _storage = create_storage(get_settings())
    return _storage


def registry_dependency() -> ProviderRegistry:
    global _registry
    if _registry is None:
        _registry = build_registry(get_settings())
    return _registry


def require_api_key(
    x_api_key: str | None = Header(default=None),
    authorization: str | None = Header(default=None),
) -> None:
    expected = get_settings().api_key
    if not expected:
        return
    bearer = authorization.removeprefix("Bearer ").strip() if authorization else None
    if x_api_key != expected and bearer != expected:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key")
