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
import type { PlatformId } from "@mailmypdf/core";
export type ExtractionMethod = "pdf_text" | "text_plain" | "ocr_required" | "empty";
export type DocumentKind = "text_pdf" | "image_only_pdf" | "image" | "text" | "empty" | "invalid";
export interface ExtractedPage {
    pageNumber: number;
    text: string;
}
export interface SecurityClassification {
    detectedInjectionPatterns: string[];
    isLikelyInjection: boolean;
    sanitized: string;
}
export interface ExtractedDocument {
    documentId: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    pageCount: number;
    pages: ExtractedPage[];
    fullText: string;
    extractionMethod: ExtractionMethod;
    documentKind: DocumentKind;
    extractionConfidence: number;
    hash: string;
    uploadedAt: string;
    securityClassification?: SecurityClassification;
    warnings: string[];
}
export declare function extractDocument(file: File, securityClassification?: SecurityClassification): Promise<ExtractedDocument>;
export interface SourceRef {
    documentId: string;
    documentName: string;
    page: number | null;
    excerpt: string;
    extractionMethod: ExtractionMethod;
    confidence: number;
}
export declare function createSourceRef(document: ExtractedDocument, excerpt: string, page?: number): SourceRef;
export interface DocumentExtractionRequest {
    documentId: PlatformId;
    contentType: string;
    content: Uint8Array;
    filename: string;
}
export interface ExtractedTable {
    page?: number;
    rows: readonly (readonly string[])[];
}
export type ProviderDocumentKind = "text_pdf" | "image_only_pdf" | "image" | "text" | "unknown";
export interface ProviderExtractedDocument {
    documentId: PlatformId;
    documentName: string;
    kind: ProviderDocumentKind;
    text: string;
    pages: readonly ExtractedPage[];
    tables: readonly ExtractedTable[];
    sourceRefs: readonly SourceRef[];
    warnings: readonly string[];
    metadata: Record<string, unknown>;
}
export interface DocumentIntelligenceProvider {
    readonly name: string;
    extract(request: DocumentExtractionRequest): Promise<ProviderExtractedDocument>;
}
export * from "./vision.js";
export * from "./docling-provider.js";
export * from "./anthropic-vision-provider.js";
export * from "./extraction-schema.js";
