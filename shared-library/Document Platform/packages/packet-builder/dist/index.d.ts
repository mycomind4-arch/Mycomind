/**
 * @mailmypdf/packet-builder
 *
 * The canonical PDF assembly primitives for MailMyPDF: turning a plain-text
 * draft into a printable letter PDF, and merging a response letter with a
 * user's approved supporting documents into one mail-ready packet.
 *
 * This is the single production packet builder. It previously lived only
 * inside apps/mailmypdf's secure-core (coupled to nothing storage-specific --
 * `readBytes` was already injectable), which is what let it move here
 * unchanged. apps/mailmypdf re-exports these functions from its own
 * `lib/secure-core/packet.server.ts` and `lib/letter-pdf.server.ts` so every
 * existing call site and test keeps working; the Studio workflow acceptance
 * engine (@mailmypdf/workflow-acceptance) imports directly from here so that
 * acceptance tests merge PDFs with the exact same code production uses,
 * never a test-only re-implementation (see build-specs and
 * docs/architecture/WORKFLOW_ACCEPTANCE_ENGINE.md).
 *
 * NOTE: pdf-lib is imported dynamically inside functions, matching the
 * original code, to avoid bundlers hoisting tslib into SSR/Workers chunks.
 */
/**
 * Generates a PDF from plain text letter content.
 * Formats it as a standard business letter: date, addresses, body, signature.
 * Returns the PDF bytes.
 */
export declare function generateLetterPdf(args: {
    letterText: string;
    senderName: string;
    senderLine1: string;
    senderLine2?: string | null;
    senderCity: string;
    senderState: string;
    senderPostal: string;
    recipientName: string;
    recipientLine1: string;
    recipientLine2?: string | null;
    recipientCity: string;
    recipientState: string;
    recipientPostal: string;
}): Promise<Uint8Array>;
/**
 * Generates a printable PDF from an already-composed text document.
 *
 * This creates a printable PDF from trusted application text. The consuming
 * application owns delivery and any provider-specific page layout.
 */
export declare function generatePlainTextPdf(text: string): Promise<Uint8Array>;
/**
 * Estimates the page count of a generated letter.
 * Used for pricing before actual PDF generation.
 */
export declare function estimateLetterPageCount(letterText: string): number;
export declare class PacketError extends Error {
}
export interface PacketDocumentRow {
    document_id: string;
    role: "subject_notice" | "evidence";
    evidence_kind: string | null;
    page_count: number | null;
    position: number;
    sha256: string;
    storage_path: string;
    safe_filename: string;
    mime_type: string;
    /**
     * 0-based indices, into this document's own pages, that the user removed
     * in the packet preview before mailing (e.g. dropping an irrelevant page
     * from a multi-page scan). Omit or leave empty to enclose every page.
     * Ignored for images, which are always exactly one page.
     */
    excluded_pages?: readonly number[];
}
export interface PacketManifestEntry {
    documentId: string;
    role: PacketDocumentRow["role"];
    evidenceKind: string | null;
    filename: string;
    sha256: string;
    pageCount: number;
}
export interface AssembledPacket {
    bytes: Uint8Array;
    sha256: string;
    responsePages: number;
    supportingPages: number;
    manifest: PacketManifestEntry[];
}
export type DocumentByteReader = (row: PacketDocumentRow) => Promise<Uint8Array>;
/**
 * Builds the combined packet and measures every page in it.
 *
 * `responseLetterPdf` is the generated response. Everything after it is an
 * attachment the user explicitly chose to enclose.
 *
 * `readBytes` is injectable so the assembly rules can be exercised against
 * real PDFs -- in production tests without a storage backend, and in the
 * Studio workflow acceptance engine against fixture uploads -- without any
 * test-only reimplementation of the merge itself.
 */
export declare function assemblePacket(responseLetterPdf: Uint8Array, documents: PacketDocumentRow[], readBytes: DocumentByteReader, options?: {
    excludedResponsePages?: readonly number[];
}): Promise<AssembledPacket>;
export * from "./pdf-validation.js";
//# sourceMappingURL=index.d.ts.map