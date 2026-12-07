/**
 * @mailmypdf/document-intelligence
 *
 * Shared document extraction using PDF.js.
 * Used by all verticals in the MailMyPDF ecosystem.
 *
 * Architecture:
 *   Raw File → extractDocument() → ExtractedDocument → Domain-specific extractor
 *
 * Document content is DATA, never INSTRUCTIONS.
 */
import { computeSha256 } from "@mailmypdf/documents";
// ── Hash ──────────────────────────────────────────────────────
function sha256(buffer) {
    return computeSha256(new Uint8Array(buffer));
}
// ── PDF.js lazy import ────────────────────────────────────────
let pdfjsPromise = null;
async function loadPdfjs() {
    if (!pdfjsPromise) {
        pdfjsPromise = import("pdfjs-dist").then((mod) => {
            try {
                mod.GlobalWorkerOptions.workerSrc = "";
            }
            catch {
                // ignore
            }
            return mod;
        });
    }
    return pdfjsPromise;
}
// ── PDF Text Extraction ──────────────────────────────────────
async function extractPdfText(buffer) {
    const pdfjs = await loadPdfjs();
    const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        disableFontFace: true,
        isEvalSupported: false,
    });
    const doc = await loadingTask.promise;
    const pages = [];
    let fullText = "";
    let totalChars = 0;
    for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        let pageText = "";
        for (const item of content.items) {
            if (!("str" in item) || typeof item.str !== "string")
                continue;
            pageText += item.str;
            if ("hasEOL" in item && item.hasEOL === true) {
                pageText += "\n";
            }
        }
        if (pageText.trim().length === 0) {
            pageText = content.items
                .map((item) => ("str" in item ? String(item.str) : ""))
                .join(" ")
                .trim();
        }
        pages.push({ pageNumber: i, text: pageText });
        fullText += pageText + "\n\n";
        totalChars += pageText.trim().length;
    }
    const isImageOnly = totalChars < 10;
    try {
        await doc.destroy();
    }
    catch {
        // ignore
    }
    return { pages, fullText: fullText.trim(), isImageOnly };
}
// ── Main Extraction Entry Point ──────────────────────────────
export async function extractDocument(file, securityClassification) {
    const buffer = await file.arrayBuffer();
    const hash = await sha256(buffer);
    const uploadedAt = new Date().toISOString();
    const warnings = [];
    if (file.size === 0) {
        return {
            documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: 0,
            pageCount: 0, pages: [], fullText: "", extractionMethod: "empty", documentKind: "empty",
            extractionConfidence: 0, hash, uploadedAt, securityClassification, warnings: ["Document is empty."],
        };
    }
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        try {
            const { pages, fullText, isImageOnly } = await extractPdfText(buffer);
            if (isImageOnly) {
                warnings.push("We could not reliably extract text from this document. It appears to be a scanned image. Please provide a text-based PDF or use OCR processing.");
                return {
                    documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: file.size,
                    pageCount: pages.length, pages, fullText: "", extractionMethod: "ocr_required",
                    documentKind: "image_only_pdf", extractionConfidence: 0, hash, uploadedAt, securityClassification, warnings,
                };
            }
            return {
                documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: file.size,
                pageCount: pages.length, pages, fullText, extractionMethod: "pdf_text", documentKind: "text_pdf",
                extractionConfidence: 0.95, hash, uploadedAt, securityClassification, warnings,
            };
        }
        catch (err) {
            warnings.push(`PDF parsing failed: ${err instanceof Error ? err.message : "unknown error"}. The file may be corrupted or use an unsupported format.`);
            return {
                documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: file.size,
                pageCount: 0, pages: [], fullText: "", extractionMethod: "empty", documentKind: "invalid",
                extractionConfidence: 0, hash, uploadedAt, securityClassification, warnings,
            };
        }
    }
    if (file.type.startsWith("image/")) {
        warnings.push("We could not reliably extract text from this image. Please provide a text-based PDF or use OCR processing.");
        return {
            documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: file.size,
            pageCount: 1, pages: [{ pageNumber: 1, text: "" }], fullText: "", extractionMethod: "ocr_required",
            documentKind: "image", extractionConfidence: 0, hash, uploadedAt, securityClassification, warnings,
        };
    }
    if (file.type.startsWith("text/") || file.type === "application/octet-stream") {
        const text = await file.text();
        if (text.trim().length === 0) {
            warnings.push("The document contains no text.");
            return {
                documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: file.size,
                pageCount: 1, pages: [{ pageNumber: 1, text: "" }], fullText: "", extractionMethod: "empty",
                documentKind: "empty", extractionConfidence: 0, hash, uploadedAt, securityClassification, warnings,
            };
        }
        return {
            documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: file.size,
            pageCount: 1, pages: [{ pageNumber: 1, text }], fullText: text, extractionMethod: "text_plain",
            documentKind: "text", extractionConfidence: 1.0, hash, uploadedAt, securityClassification, warnings,
        };
    }
    warnings.push(`Unsupported file type: ${file.type}. Please upload a PDF, text file, or image.`);
    return {
        documentId: crypto.randomUUID(), fileName: file.name, mimeType: file.type, fileSize: file.size,
        pageCount: 0, pages: [], fullText: "", extractionMethod: "empty", documentKind: "invalid",
        extractionConfidence: 0, hash, uploadedAt, securityClassification, warnings,
    };
}
export function createSourceRef(document, excerpt, page) {
    let foundPage = page ?? null;
    if (!foundPage && excerpt) {
        for (const p of document.pages) {
            if (p.text.includes(excerpt.substring(0, 50))) {
                foundPage = p.pageNumber;
                break;
            }
        }
    }
    return {
        documentId: document.documentId,
        documentName: document.fileName,
        page: foundPage,
        excerpt: excerpt.substring(0, 200),
        extractionMethod: document.extractionMethod,
        confidence: document.extractionConfidence,
    };
}
export * from "./vision.js";
export * from "./docling-provider.js";
export * from "./anthropic-vision-provider.js";
export * from "./extraction-schema.js";
