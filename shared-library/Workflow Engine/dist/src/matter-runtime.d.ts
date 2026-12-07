import type { WorkflowMailingAddress, WorkflowMatterDocument, WorkflowPacketPreview } from "./matter-runtime-client.js";
export declare class WorkflowRuntimeError extends Error {
    readonly code: string;
    constructor(message: string, code: string);
}
export declare function requireCleanSourceDocument(documents: readonly WorkflowMatterDocument[]): WorkflowMatterDocument;
export declare function requireIncludedDocumentsReady(documents: readonly WorkflowMatterDocument[]): WorkflowMatterDocument[];
export declare function normalizeMailingAddress(input: WorkflowMailingAddress): WorkflowMailingAddress;
export type ExactPacketApproval = {
    approvalId: string;
    matterId: string;
    workflowId: string;
    packetSha256: string;
    totalCents: number;
    recipient: WorkflowMailingAddress;
    mailClass: "standard" | "certified" | "registered";
    approvedBy: string;
    approvedAt: string;
};
export declare function createExactPacketApproval(input: {
    approvalId: string;
    matterId: string;
    workflowId: string;
    preview: WorkflowPacketPreview;
    recipient: WorkflowMailingAddress;
    mailClass: ExactPacketApproval["mailClass"];
    approvedBy: string;
    approvedAt?: string;
}): ExactPacketApproval;
export declare function assertPacketMatchesApproval(approval: ExactPacketApproval, preview: WorkflowPacketPreview): void;
/** Stable across retries for one immutable approval. */
export declare function paymentIdempotencyKey(approvalId: string): string;
/** Stable across webhook/provider retries for one paid order. */
export declare function mailingIdempotencyKey(orderId: string, packetSha256: string): string;
export type WorkflowRuntimeReadiness = {
    sourceReady: boolean;
    includedDocumentsReady: boolean;
    approvalReady: boolean;
    blockers: readonly string[];
};
export declare function evaluateWorkflowRuntimeReadiness(input: {
    documents: readonly WorkflowMatterDocument[];
    approval?: ExactPacketApproval | null;
}): WorkflowRuntimeReadiness;
//# sourceMappingURL=matter-runtime.d.ts.map