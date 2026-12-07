import { type AssembledPacket, type PacketDocumentRow, type PacketManifestEntry } from "./index.js";
export interface PacketStorageAdapter {
    /** Must return only owner-authorized, packet-eligible, scanned-clean documents. */
    loadEligibleDocuments(input: {
        ownerId: string;
        matterId: string;
    }): Promise<readonly PacketDocumentRow[]>;
    /** Return a short-lived read URL for the immutable vault object. */
    createSignedReadUrl(input: {
        ownerId: string;
        storagePath: string;
        expiresInSeconds: number;
    }): Promise<string>;
    persistMeasuredPageCount(input: {
        ownerId: string;
        matterId: string;
        documentId: string;
        pageCount: number;
    }): Promise<void>;
}
export interface SecurePacketStorageOptions {
    signedUrlTtlSeconds?: number;
    maxAttachmentBytes?: number;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
}
/**
 * Creates the storage-facing half of packet construction. The canonical merge,
 * SHA-256 verification and real page counting remain in assemblePacket().
 */
export declare function createSecurePacketStorageAdapter(storage: PacketStorageAdapter, options?: SecurePacketStorageOptions): {
    build: (input: {
        ownerId: string;
        matterId: string;
        responseLetterPdf: Uint8Array;
        excludedResponsePages?: readonly number[];
    }) => Promise<AssembledPacket>;
    readBytes: (ownerId: string, row: PacketDocumentRow) => Promise<Uint8Array>;
    persistMeasuredPageCounts: (input: {
        ownerId: string;
        matterId: string;
        manifest: readonly PacketManifestEntry[];
    }) => Promise<void>;
};
//# sourceMappingURL=storage-adapter.d.ts.map