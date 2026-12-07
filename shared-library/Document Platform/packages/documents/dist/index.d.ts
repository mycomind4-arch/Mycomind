/**
 * @mailmypdf/documents — Reusable document foundation with security boundaries.
 *
 * Documents are treated as untrusted input. This package defines the
 * canonical document model, lifecycle, security validation, provenance,
 * versioning, relationships, and extraction contracts.
 *
 * The platform owns the model. Verticals own the extraction implementations.
 *
 * Trust boundaries:
 * - Document content is untrusted until validated
 * - Extracted text is untrusted (prompt injection risk) — sanitize before AI use
 * - Filenames are untrusted (path traversal risk) — sanitize before storage
 * - Source URLs are untrusted (SSRF risk) — validate before fetching
 */
import type { Confidence, PlatformId, ValidationResult, Result } from "@mailmypdf/core";
import { ValidationError } from "@mailmypdf/core";
export type DocumentKind = "unknown" | "notice" | "decision" | "correspondence" | "evidence" | "form" | "receipt" | "contract" | "identification" | "other";
export declare const ALL_DOCUMENT_KINDS: readonly DocumentKind[];
export type DocumentStatus = "uploaded" | "validating" | "processing" | "extracted" | "classified" | "analyzed" | "ready" | "failed";
export declare const DOCUMENT_TRANSITIONS: Readonly<Record<DocumentStatus, readonly DocumentStatus[]>>;
export declare function canTransition(from: DocumentStatus, to: DocumentStatus): boolean;
export declare function transition(from: DocumentStatus, to: DocumentStatus): Result<DocumentStatus, ValidationError>;
/**
 * SourceRef is the provenance anchor for the entire intelligence system.
 * Every fact, evidence item, finding, timeline event, and deadline
 * traces back to a specific location in a specific document.
 *
 * This prevents downstream AI systems from losing the connection
 * between a claim and its source document.
 */
export interface SourceRef {
    readonly documentId: PlatformId;
    readonly documentName: string;
    readonly page?: number | undefined;
    readonly excerpt?: string | undefined;
    /** Character offset in the extracted text */
    readonly offset?: number | undefined;
}
export declare function createSourceRef(input: {
    documentId: PlatformId;
    documentName: string;
    page?: number;
    excerpt?: string;
    offset?: number;
}): SourceRef;
export declare const ALLOWED_MIME_TYPES: readonly string[];
export declare const DANGEROUS_MIME_TYPES: readonly string[];
export declare function isAllowedMimeType(mimeType: string): boolean;
export declare function isDangerousMimeType(mimeType: string): boolean;
/**
 * Detect the small allowlisted set of binary formats from their signatures.
 * Browser-supplied MIME types and filename extensions are untrusted.
 */
export declare function detectMimeType(content: Uint8Array): string | null;
export declare const FORBIDDEN_PDF_TOKENS: readonly string[];
export declare const MAX_PDF_BYTES: number;
export declare const MAX_IMAGE_BYTES: number;
export declare const MAX_TEXT_BYTES: number;
export declare const MAX_PAGES = 20;
export declare const MAX_FILENAME_LENGTH = 255;
export declare function sanitizeFilename(filename: string): string;
export declare function isSafeFilename(filename: string): boolean;
export declare function isSafeUrl(url: string): boolean;
/**
 * Sanitize extracted text for safe AI consumption.
 * This does NOT remove content — it marks suspicious patterns
 * so downstream AI systems can be aware of potential injection.
 */
export declare function sanitizeExtractedText(text: string): {
    text: string;
    warnings: string[];
};
export type ProvenanceSourceType = "upload" | "mailing" | "user-entry" | "external" | "generated";
export interface DocumentProvenance {
    readonly sourceId: PlatformId;
    readonly sourceType: ProvenanceSourceType;
    readonly uploadedAt: string;
    readonly uploadedBy?: string | undefined;
    readonly originalFilename?: string | undefined;
    readonly sourceUrl?: string | undefined;
}
export interface PageMetadata {
    readonly pageNumber: number;
    readonly text?: string | undefined;
    readonly width?: number | undefined;
    readonly height?: number | undefined;
    readonly confidence?: Confidence | undefined;
}
export interface DocumentVersion {
    readonly version: number;
    readonly sha256: string;
    readonly sizeBytes: number;
    readonly createdAt: string;
    readonly note?: string | undefined;
}
export type RelationshipType = "supersedes" | "responds_to" | "evidence_for" | "evidence_against" | "appendix_of" | "attachment_of" | "references" | "derived_from";
export interface DocumentRelationship {
    readonly fromDocumentId: PlatformId;
    readonly toDocumentId: PlatformId;
    readonly type: RelationshipType;
    readonly note?: string | undefined;
    readonly createdAt: string;
}
export interface DocumentRecord {
    readonly id: PlatformId;
    readonly name: string;
    readonly kind: DocumentKind;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly sha256?: string | undefined;
    readonly pageCount?: number | undefined;
    readonly status: DocumentStatus;
    readonly extractedText?: string | undefined;
    readonly pages?: readonly PageMetadata[] | undefined;
    readonly provenance: DocumentProvenance;
    readonly metadata?: Record<string, unknown> | undefined;
    readonly version: number;
    readonly versions?: readonly DocumentVersion[] | undefined;
    readonly relationships?: readonly DocumentRelationship[] | undefined;
    readonly classificationConfidence?: Confidence | undefined;
    readonly extractionWarnings?: readonly string[] | undefined;
    readonly createdAt: string;
    readonly updatedAt: string;
}
export declare function computeSha256(data: Uint8Array): string;
/**
 * Check if two documents are duplicates by comparing SHA-256 hashes.
 */
export declare function isDuplicate(docA: DocumentRecord, docB: DocumentRecord): boolean;
/**
 * Find duplicates in a list of documents.
 */
export declare function findDuplicates(documents: readonly DocumentRecord[]): Map<string, DocumentRecord[]>;
export interface DocumentValidationInput {
    readonly filename: string;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly pageCount?: number | undefined;
    readonly content?: Uint8Array | undefined;
}
export declare function validateDocument(input: DocumentValidationInput): ValidationResult;
export interface DocumentClassifier {
    classify(text: string, metadata?: Record<string, unknown>): Promise<{
        kind: DocumentKind;
        confidence: Confidence;
    }>;
}
export interface DocumentExtractor {
    extract(document: DocumentRecord): Promise<ExtractionResult>;
}
export interface ExtractionResult {
    readonly text: string;
    readonly pages: readonly PageMetadata[];
    readonly confidence: Confidence;
    readonly warnings: readonly string[];
}
export declare function createDocument(input: {
    id: PlatformId;
    name: string;
    kind: DocumentKind;
    mimeType: string;
    sizeBytes: number;
    sha256?: string;
    pageCount?: number;
    provenance: DocumentProvenance;
    metadata?: Record<string, unknown>;
    content?: Uint8Array;
}): DocumentRecord;
export declare function updateDocumentStatus(document: DocumentRecord, newStatus: DocumentStatus): Result<DocumentRecord, ValidationError>;
export declare function createNewVersion(document: DocumentRecord, newContent: Uint8Array, note?: string): DocumentRecord;
export declare function addRelationship(document: DocumentRecord, toDocumentId: PlatformId, type: RelationshipType, note?: string): DocumentRecord;
export declare function setExtractionResult(document: DocumentRecord, result: ExtractionResult): DocumentRecord;
export declare function setClassification(document: DocumentRecord, kind: DocumentKind, conf: Confidence): DocumentRecord;
export type { Confidence, PlatformId, ValidationResult } from "@mailmypdf/core";
export type DocumentSecurityStatus = "quarantined" | "scanning" | "clean" | "rejected" | "deleting" | "deleted";
export interface SecureDocumentEnvelope {
    readonly id: string;
    readonly ownerId: string;
    readonly workflowId: string;
    readonly purpose: string;
    readonly safeFilename: string;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly sha256: string;
    readonly storagePath: string;
    readonly securityStatus: DocumentSecurityStatus;
    readonly retentionUntil: string;
    readonly deletedAt?: string | null;
    readonly deletionRequestedAt?: string | null;
}
export interface DocumentProcessingConsentStore {
    recordConsent(input: {
        ownerId: string;
        workflowId: string;
        purpose: string;
        consentVersion: string;
        recordedAt: string;
    }): Promise<string>;
}
export interface QuarantineStorage {
    put(path: string, bytes: Uint8Array, contentType: string): Promise<void>;
    remove(path: string): Promise<void>;
}
export interface SecureDocumentRegistry {
    register(input: SecureDocumentEnvelope & {
        consentId: string;
    }): Promise<SecureDocumentEnvelope>;
}
export interface MalwareScanVerdict {
    status: "clean" | "infected";
    engine: string;
    signature?: string;
    definitionsVersion?: string;
}
export interface MalwareScanner {
    scan(input: {
        bytes: Uint8Array;
        mimeType: string;
        sha256: string;
    }): Promise<MalwareScanVerdict>;
}
export interface SecureDocumentIntakeRequest {
    ownerId: string;
    workflowId: string;
    purpose: string;
    consent: boolean;
    filename: string;
    mimeType: string;
    bytes: Uint8Array;
    retentionUntil: string;
    documentId?: string;
    now?: string;
}
export declare function validateDocumentPurpose(purpose: string): string;
export declare function buildSecureDocumentPath(ownerId: string, documentId: string, filename: string): string;
export declare function computeRetentionUntil(days: number, now?: Date): string;
export declare function isDocumentDisclosable(document: Pick<SecureDocumentEnvelope, "securityStatus" | "retentionUntil" | "deletedAt" | "deletionRequestedAt">, now?: number): boolean;
export declare function assertDocumentDisclosable(document: Pick<SecureDocumentEnvelope, "securityStatus" | "retentionUntil" | "deletedAt" | "deletionRequestedAt">, now?: number): void;
export declare function verifyStoredDocument(document: Pick<SecureDocumentEnvelope, "mimeType" | "sizeBytes" | "sha256" | "safeFilename">, bytes: Uint8Array): ValidationResult;
export declare function intakeDocumentToQuarantine(input: SecureDocumentIntakeRequest, deps: {
    consents: DocumentProcessingConsentStore;
    storage: QuarantineStorage;
    registry: SecureDocumentRegistry;
}): Promise<SecureDocumentEnvelope>;
export declare function evaluateQuarantinedDocument(document: SecureDocumentEnvelope, bytes: Uint8Array, scanner: MalwareScanner): Promise<{
    securityStatus: "clean" | "rejected";
    verdict: MalwareScanVerdict;
}>;
export declare function shouldPurgeSecureDocument(document: Pick<SecureDocumentEnvelope, "securityStatus" | "retentionUntil" | "deletionRequestedAt">, now?: number): boolean;
export interface SecureDocumentStorage extends QuarantineStorage {
    get(path: string): Promise<Uint8Array>;
}
export interface SecureDocumentAccessAudit {
    record(input: {
        documentId: string;
        ownerId: string;
        purpose: string;
        action: "read";
        occurredAt: string;
    }): Promise<void>;
}
/**
 * Reads a clean document from storage for an authorized owner and verifies the
 * bytes against the immutable intake metadata before returning them.
 *
 * This is the canonical seam for downstream extraction/vision. Callers should
 * not read secure storage directly.
 */
export declare function loadVerifiedDocumentBytes(document: SecureDocumentEnvelope, ownerId: string, purpose: string, storage: SecureDocumentStorage, audit?: SecureDocumentAccessAudit, now?: number): Promise<Uint8Array>;
//# sourceMappingURL=index.d.ts.map