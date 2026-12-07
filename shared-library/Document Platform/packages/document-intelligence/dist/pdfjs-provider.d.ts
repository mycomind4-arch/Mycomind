/**
 * Client-side PDF text extraction using Mozilla PDF.js (pdfjs-dist).
 *
 * Implements the DocumentIntelligenceProvider interface so any vertical
 * app can use it identically to the Docling server-side provider.
 *
 * Use this when:
 * - You need client-side extraction (no server round-trip)
 * - The PDF is text-based (not scanned/image-only)
 * - You want page-by-page text with metadata
 *
 * For scanned PDFs or complex layouts (tables, columns), use DoclingHttpProvider
 * which has server-side OCR + layout analysis.
 */
import type { DocumentExtractionRequest, DocumentIntelligenceProvider, ProviderExtractedDocument } from "./index.js";
export interface PdfJsProviderConfig {
    /** Maximum pages to extract (default: 500). */
    readonly maxPages?: number;
}
export declare class PdfJsProvider implements DocumentIntelligenceProvider {
    readonly name = "pdfjs";
    private readonly maxPages;
    constructor(config?: PdfJsProviderConfig);
    extract(request: DocumentExtractionRequest): Promise<ProviderExtractedDocument>;
}
/**
 * Convenience function for browser-based extraction from a File object.
 * Used by vertical apps that need client-side PDF text extraction
 * without setting up the full provider interface.
 */
export declare function extractDocumentText(file: File): Promise<{
    text: string;
    pageCount: number;
    isImageOnly: boolean;
    extractor: string;
}>;
