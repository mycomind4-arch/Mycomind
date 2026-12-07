# Kubernetes deployment

Use separate deployments for the API, CPU workers, GPU workers, and provider-specific worker images. All deployments must share PostgreSQL and an S3-compatible artifact store. Set provider flags so each worker advertises only the engines installed in that image.

Recommended worker pools:

- `native-cpu`: Native, Tesseract, optional Docling CPU.
- `layout-cpu`: Unstructured and PaddleOCR CPU.
- `ocr-gpu`: PaddleOCR GPU and Docling GPU.
- `vlm-gpu`: OCRFlux, olmOCR, Marker, and MinerU in isolated images.

Run database migrations before rolling out new application versions, use network policies to deny provider egress by default, and mount model caches as read-only persistent volumes after model approval.
