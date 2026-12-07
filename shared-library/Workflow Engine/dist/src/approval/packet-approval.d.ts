import type { WorkflowMailingAddress, WorkflowPacketPreview } from "../matter-runtime-client.js";
export type ApprovedPacketManifestEntry = {
    documentId: string;
    role: string;
    evidenceKind: string | null;
    filename: string;
    sha256: string;
    pageCount: number;
};
export type ReviewedPacket = {
    packetSha256: string;
    totalCents: number;
};
export type ImmutablePacketApproval = {
    approvalId: string;
    matterId: string;
    workflowId: string;
    packetSha256: string;
    responsePages: number;
    supportingPages: number;
    manifest: readonly ApprovedPacketManifestEntry[];
    totalCents: number;
    recipient: WorkflowMailingAddress;
    mailClass: "standard" | "certified" | "registered";
    approvedBy: string;
    approvedAt: string;
};
export declare function normalizePacketManifest(value: readonly WorkflowPacketPreview["manifest"][number][]): readonly ApprovedPacketManifestEntry[];
export declare function assertReviewedPacket(reviewed: ReviewedPacket, current: Pick<WorkflowPacketPreview, "packetSha256" | "quote">): void;
/**
 * Creates the immutable approval record from a server-materialized preview.
 * Page counts, manifest and price are part of the approval, not client inputs.
 */
export declare function createImmutablePacketApproval(input: {
    approvalId: string;
    matterId: string;
    workflowId: string;
    preview: WorkflowPacketPreview;
    reviewed: ReviewedPacket;
    recipient: WorkflowMailingAddress;
    mailClass: ImmutablePacketApproval["mailClass"];
    approvedBy: string;
    approvedAt?: string;
}): ImmutablePacketApproval;
/**
 * Rebuild immediately before checkout and compare every material property.
 * Any packet, attachment, page-count or price change fails closed.
 */
export declare function assertMaterializedPacketMatchesApproval(approval: ImmutablePacketApproval, current: WorkflowPacketPreview): void;
//# sourceMappingURL=packet-approval.d.ts.map