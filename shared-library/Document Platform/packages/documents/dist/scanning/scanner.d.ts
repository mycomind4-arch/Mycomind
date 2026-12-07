import { type MalwareScanVerdict } from "../index.js";
export interface ClaimedSecureDocument {
    id: string;
    ownerId: string;
    workflowId: string;
    storagePath: string;
    safeFilename: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
    retentionUntil: string;
    deletionRequestedAt?: string | null;
    deletedAt?: string | null;
}
export interface SecureDocumentScannerStore {
    claim(batchSize: number): Promise<readonly ClaimedSecureDocument[]>;
    readBytes(document: ClaimedSecureDocument): Promise<Uint8Array>;
    saveVerdict(input: {
        documentId: string;
        expectedStatus: "scanning";
        securityStatus: "clean" | "rejected" | "deleting";
        scannerName: string;
        scannerResult: {
            verdict: "clean" | "infected";
            signature: string | null;
            definitionsVersion: string | null;
        };
        scannedAt: string;
    }): Promise<void>;
    removeObject(document: ClaimedSecureDocument): Promise<void>;
    saveFailure(input: {
        documentId: string;
        expectedStatus: "scanning";
        securityStatus: "quarantined" | "deleting";
        message: string;
    }): Promise<void>;
}
export interface MalwareScannerClient {
    scan(input: {
        bytes: Uint8Array;
        mimeType: string;
        sha256: string;
    }): Promise<MalwareScanVerdict>;
}
export declare function requireJobAuthorization(request: Request, secret: string, options?: {
    minimumLength?: number;
}): void;
export declare function createHttpMalwareScanner(input: {
    url: string | URL;
    apiKey: string;
    timeoutMs?: number;
    maxResponseBytes?: number;
    allowLoopbackInDevelopment?: boolean;
    environment?: string;
}): MalwareScannerClient;
/**
 * Claims quarantined documents, revalidates immutable intake metadata and file
 * structure, invokes the external scanner, and only releases documents that
 * pass both checks. Rejected bytes are destroyed after the verdict is stored.
 */
export declare function scanQuarantinedDocuments(input: {
    store: SecureDocumentScannerStore;
    scanner: MalwareScannerClient;
    batchSize?: number;
    now?: () => string;
}): Promise<{
    claimed: number;
    clean: number;
    rejected: number;
    deletionQueued: number;
    failed: number;
}>;
//# sourceMappingURL=scanner.d.ts.map