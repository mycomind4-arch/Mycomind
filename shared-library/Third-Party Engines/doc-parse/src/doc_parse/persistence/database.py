from __future__ import annotations

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from doc_parse.config import Settings, get_settings
from doc_parse.persistence.models import Base

_engine = None
_session_factory = None


def init_database(settings: Settings | None = None) -> None:
    global _engine, _session_factory
    settings = settings or get_settings()
    connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
    _engine = create_engine(
        settings.database_url,
        pool_pre_ping=True,
        connect_args=connect_args,
    )
    _session_factory = sessionmaker(bind=_engine, expire_on_commit=False)
    if settings.auto_create_schema:
        Base.metadata.create_all(_engine)


def get_session() -> Generator[Session, None, None]:
    global _session_factory
    if _session_factory is None:
        init_database()
    assert _session_factory is not None
    session = _session_factory()
    try:
        yield session
    finally:
        session.close()


def session_factory() -> sessionmaker[Session]:
    global _session_factory
    if _session_factory is None:
        init_database()
    assert _session_factory is not None
    return _session_factory
