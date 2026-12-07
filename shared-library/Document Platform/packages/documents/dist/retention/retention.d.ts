export interface ClaimedRetentionDocument {
    id: string;
    ownerId: string;
    storagePath: string;
    deletionAttempts: number;
}
export interface SecureDocumentRetentionStore {
    claimExpired(batchSize: number): Promise<readonly ClaimedRetentionDocument[]>;
    removeObject(document: ClaimedRetentionDocument): Promise<void>;
    recordDeletionFailure(documentId: string, message: string): Promise<void>;
    tombstone(input: {
        documentId: string;
        expectedStatus: "deleting";
        deletedAt: string;
        tombstoneStoragePath: string;
    }): Promise<void>;
}
export declare function requireRetentionAuthorization(request: Request, secret: string, options?: {
    minimumLength?: number;
}): void;
/**
 * Purges expired document bytes and leaves only a sanitized tombstone. Hashes,
 * filenames, MIME metadata, scan output, and storage location are intentionally
 * removed by the persistence adapter when `tombstone` succeeds.
 */
export declare function purgeExpiredSecureDocuments(input: {
    store: SecureDocumentRetentionStore;
    batchSize?: number;
    now?: () => string;
}): Promise<{
    claimed: number;
    deleted: number;
    failed: number;
}>;
//# sourceMappingURL=retention.d.ts.map