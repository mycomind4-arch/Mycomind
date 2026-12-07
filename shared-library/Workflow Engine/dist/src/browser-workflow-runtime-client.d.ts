import { type WorkflowMailingAddress, type WorkflowMatterAnalysis, type WorkflowPacketPreview } from "./matter-runtime-client.js";
export type MailingAddress = WorkflowMailingAddress;
export type PacketPreview = WorkflowPacketPreview;
export type WorkflowAnalysis = WorkflowMatterAnalysis;
export type WorkflowCaseDocument = {
    id: string;
    document_id: string;
    role: "subject_notice" | "evidence";
    evidence_kind: string | null;
    page_count: number | null;
    included: boolean;
    position: number;
    filename: string;
    mime_type: string | null;
    size_bytes: number | null;
    security_status: string;
    usable: boolean;
};
export declare function createWorkflowCase(workflowId: string, verticalId: string): Promise<{
    id: string;
    workflow_id: string;
    vertical_id: string;
    status: string;
    created_at: string;
    updated_at: string;
}>;
export declare function loadWorkflowCase(matterId: string): Promise<{
    case: import("./matter-runtime-client.js").WorkflowMatterRecord;
    documents: WorkflowCaseDocument[];
}>;
export declare function uploadSecureWorkflowDocument(input: {
    file: File;
    workflowId: string;
    purpose: string;
}): Promise<{
    id: string;
    filename: string;
    sizeBytes: number;
    securityStatus: string;
}>;
export declare function attachWorkflowDocument(input: {
    caseId: string;
    documentId: string;
    role: "subject_notice" | "evidence";
    evidenceKind?: string | null;
    position?: number;
}): Promise<WorkflowCaseDocument[]>;
export declare function updateWorkflowDocument(input: {
    caseId: string;
    documentId: string;
    included?: boolean;
    position?: number;
}): Promise<WorkflowCaseDocument[]>;
export declare function detachWorkflowDocument(caseId: string, documentId: string): Promise<WorkflowCaseDocument[]>;
export declare function analyzeWorkflowCase(caseId: string): Promise<WorkflowMatterAnalysis>;
export declare function loadWorkflowAnalysis(caseId: string): Promise<WorkflowMatterAnalysis | null>;
export declare function saveWorkflowInput(caseId: string, input: Record<string, unknown>): Promise<number>;
export declare function loadWorkflowInput(caseId: string): Promise<{
    version: number;
    input: Record<string, unknown>;
} | null>;
export declare function generateWorkflowDraft(caseId: string): Promise<{
    bodyText: string;
    model: string;
    basedOnAnalysisVersion: number;
    validation?: import("./draft-validator.js").DraftValidationResult;
    strategy?: import("./index.js").Cp2000StrategyPlan;
}>;
export declare function saveWorkflowDraft(caseId: string, bodyText: string): Promise<number>;
export declare function loadWorkflowDraft(caseId: string): Promise<{
    version: number;
    bodyText: string;
    createdAt: string;
} | null>;
export declare function previewWorkflowPacket(caseId: string, mailClass: "standard" | "certified" | "registered"): Promise<WorkflowPacketPreview>;
export declare function approveWorkflowPacket(input: {
    caseId: string;
    preview: PacketPreview;
    recipient: MailingAddress;
    mailClass: "standard" | "certified" | "registered";
}): Promise<{
    approvalId: string;
    packetSha256: string;
    quote: WorkflowPacketPreview["quote"];
}>;
export declare function loadWorkflowApproval(caseId: string): Promise<{
    approvalId: string;
    packetSha256: string;
    quote: WorkflowPacketPreview["quote"];
} | null>;
export declare function checkoutWorkflowCase(input: {
    caseId: string;
    approvalId: string;
    sender: MailingAddress;
}): Promise<{
    checkoutUrl: string;
    orderId: string;
    packetSha256: string;
    totalCents: number;
}>;
//# sourceMappingURL=browser-workflow-runtime-client.d.ts.map