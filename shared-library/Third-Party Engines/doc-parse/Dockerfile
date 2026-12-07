FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      curl \
      tesseract-ocr \
      tesseract-ocr-eng \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY pyproject.toml README.md LICENSE ./
COPY src ./src
RUN python -m pip install --upgrade pip && python -m pip install ".[postgres,s3,tesseract]"

RUN useradd --create-home --uid 10001 docparse \
    && mkdir -p /data/storage /data/work \
    && chown -R docparse:docparse /app /data
USER docparse

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://localhost:8000/v1/health || exit 1

CMD ["doc-parse", "serve", "--host", "0.0.0.0", "--port", "8000"]
