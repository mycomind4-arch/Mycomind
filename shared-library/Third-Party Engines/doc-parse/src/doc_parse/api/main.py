from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from doc_parse.api.routes import router
from doc_parse.config import get_settings
from doc_parse.logging import configure_logging
from doc_parse.persistence.database import init_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    del app
    settings = get_settings()
    configure_logging(settings.log_level, json_logs=settings.env != "development")
    init_database(settings)
    yield


app = FastAPI(
    title="doc-parse API",
    description="Universal document parsing, OCR routing, and RAG compilation API",
    version="0.1.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type", "X-API-Key"],
)
app.include_router(router)


@app.get("/")
def root() -> dict[str, str]:
    return {"name": "doc-parse", "version": "0.1.0", "docs": "/docs"}
