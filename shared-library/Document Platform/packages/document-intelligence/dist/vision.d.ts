export type VisionMimeType = "application/pdf" | "image/png" | "image/jpeg" | "image/tiff";
export interface VerifiedVisualDocument {
    documentId: string;
    fileName: string;
    mimeType: VisionMimeType;
    bytes: Uint8Array;
    sha256: string;
    securityStatus: "clean";
}
export interface DocumentVisionRequest {
    purpose: string;
    instruction: string;
    outputSchema: string;
    promptVersion: string;
}
export interface DocumentVisionProviderResult<T> {
    output: T;
    provider: string;
    model: string;
    confidence: number;
    warnings?: readonly string[];
}
export interface DocumentVisionProvider {
    analyze<T>(input: {
        document: VerifiedVisualDocument;
        request: DocumentVisionRequest;
        signal?: AbortSignal;
    }): Promise<DocumentVisionProviderResult<T>>;
}
export interface DocumentVisionAnalysis<T> extends DocumentVisionProviderResult<T> {
    source: {
        documentId: string;
        documentName: string;
        sha256: string;
        mimeType: VisionMimeType;
    };
    purpose: string;
    promptVersion: string;
}
export declare const MAX_VISUAL_DOCUMENT_BYTES: number;
export interface DocumentVisionPolicy {
    maxBytes: number;
    timeoutMs: number;
    allowedProviders?: readonly string[];
}
export declare const DEFAULT_DOCUMENT_VISION_POLICY: DocumentVisionPolicy;
/**
 * Provider-neutral visual/PDF analysis boundary.
 *
 * The caller must supply a document that has already cleared the secure vault.
 * The function re-verifies the byte hash before any provider receives content,
 * so stale or swapped bytes fail closed.
 */
export declare function analyzeVisualDocument<T>(document: VerifiedVisualDocument, request: DocumentVisionRequest, provider: DocumentVisionProvider, validateOutput: (value: unknown) => value is T, policy?: DocumentVisionPolicy): Promise<DocumentVisionAnalysis<T>>;
