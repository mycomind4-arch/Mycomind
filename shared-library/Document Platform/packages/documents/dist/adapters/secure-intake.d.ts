import { type SecureDocumentEnvelope } from "../index.js";
export interface SecureDocumentUploadInput {
    file: File;
    workflowId: string;
    purpose: string;
    consent: boolean;
}
export interface RegisteredSecureDocument {
    id: string;
    workflowId: string;
    safeFilename: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
    securityStatus: string;
    createdAt?: string;
}
export interface SecureDocumentIntakePersistence {
    recordConsent(input: {
        ownerId: string;
        workflowId: string;
        purpose: string;
        consentVersion: string;
        recordedAt: string;
    }): Promise<string>;
    putQuarantineObject(path: string, bytes: Uint8Array, contentType: string): Promise<void>;
    removeQuarantineObject(path: string): Promise<void>;
    registerDocument(input: SecureDocumentEnvelope & {
        consentId: string;
        originalFilename: string;
    }): Promise<RegisteredSecureDocument>;
}
export declare class SecureDocumentIntakeError extends Error {
    readonly cause?: unknown | undefined;
    constructor(message: string, cause?: unknown | undefined);
}
/**
 * Shared application adapter around the canonical quarantine intake primitive.
 *
 * The package core remains responsible for consent sequencing, filename/MIME/
 * byte validation, owner-scoped paths, hashing, quarantine status, retention,
 * and cleanup. Deployments only provide storage and registry persistence.
 */
export declare function intakeSecureDocument(input: SecureDocumentUploadInput, context: {
    ownerId: string;
    persistence: SecureDocumentIntakePersistence;
    retentionDays?: number;
}): Promise<RegisteredSecureDocument>;
//# sourceMappingURL=secure-intake.d.ts.map