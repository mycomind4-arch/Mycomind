import type { DraftValidationResult } from "./draft-validator.js";
import type { Cp2000StrategyPlan } from "./domain-packs/notice-response/cp2000-strategy.js";
export type WorkflowDocumentRole = "subject_notice" | "evidence";
export type WorkflowMatterDocument = {
    id: string;
    documentId: string;
    role: WorkflowDocumentRole;
    evidenceKind: string | null;
    pageCount: number | null;
    included: boolean;
    position: number;
    filename: string;
    mimeType: string | null;
    sizeBytes: number | null;
    securityStatus: string;
    usable: boolean;
};
export type WorkflowMatterRecord = {
    id: string;
    workflowId: string;
    verticalId: string;
    status: string;
    createdAt: string;
    updatedAt: string;
};
export type WorkflowMatterSnapshot = {
    matter: WorkflowMatterRecord;
    documents: WorkflowMatterDocument[];
};
export type WorkflowMatterAnalysis = {
    version: number;
    documentId: string;
    model: string;
    createdAt: string;
    result: {
        decision: string | null;
        issuer: string | null;
        referenceNumber: string | null;
        decisionDate: string | null;
        deadline: string | null;
        confidence: "high" | "medium" | "low";
        summary: string;
        reasons: string[];
        missingInformation: string[];
        suggestedEvidence: string[];
        promptInjectionObserved: boolean;
        workflowDetails?: Record<string, unknown>;
    };
};
export type WorkflowPacketPreview = {
    packetSha256: string;
    responsePages: number;
    supportingPages: number;
    manifest: Array<{
        documentId: string;
        role: string;
        evidenceKind: string | null;
        filename: string;
        sha256: string;
        pageCount: number;
    }>;
    quote: {
        totalCents: number;
        [key: string]: unknown;
    };
};
export type WorkflowMatterEvent = {
    id: string;
    type: string;
    occurredOn: string;
    data: Readonly<Record<string, unknown>>;
    createdAt: string;
    source: "user" | "provider" | "system";
};
export type WorkflowMailingAddress = {
    name: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    postal: string;
};
export interface WorkflowMatterClient {
    createMatter(input: {
        workflowId: string;
        verticalId: string;
    }): Promise<WorkflowMatterRecord>;
    loadMatter(matterId: string): Promise<WorkflowMatterSnapshot>;
    uploadDocument(input: {
        file: File;
        workflowId: string;
        purpose: string;
    }): Promise<{
        id: string;
        filename: string;
        sizeBytes: number;
        securityStatus: string;
    }>;
    attachDocument(input: {
        matterId: string;
        documentId: string;
        role: WorkflowDocumentRole;
        evidenceKind?: string | null;
        position?: number;
    }): Promise<WorkflowMatterDocument[]>;
    updateDocument(input: {
        matterId: string;
        documentId: string;
        included?: boolean;
        position?: number;
    }): Promise<WorkflowMatterDocument[]>;
    detachDocument(matterId: string, documentId: string): Promise<WorkflowMatterDocument[]>;
    analyze(matterId: string): Promise<WorkflowMatterAnalysis>;
    loadAnalysis(matterId: string): Promise<WorkflowMatterAnalysis | null>;
    saveInput(matterId: string, input: Record<string, unknown>): Promise<number>;
    loadInput(matterId: string): Promise<{
        version: number;
        input: Record<string, unknown>;
    } | null>;
    generateDraft(matterId: string): Promise<{
        bodyText: string;
        model: string;
        basedOnAnalysisVersion: number;
        validation?: DraftValidationResult;
        strategy?: Cp2000StrategyPlan;
    }>;
    saveDraft(matterId: string, bodyText: string): Promise<number>;
    loadDraft(matterId: string): Promise<{
        version: number;
        bodyText: string;
        createdAt: string;
    } | null>;
    previewPacket(matterId: string, mailClass: "standard" | "certified" | "registered"): Promise<WorkflowPacketPreview>;
    approvePacket(input: {
        matterId: string;
        preview: WorkflowPacketPreview;
        recipient: WorkflowMailingAddress;
        mailClass: "standard" | "certified" | "registered";
    }): Promise<{
        approvalId: string;
        packetSha256: string;
        quote: WorkflowPacketPreview["quote"];
    }>;
    loadApproval(matterId: string): Promise<{
        approvalId: string;
        packetSha256: string;
        quote: WorkflowPacketPreview["quote"];
    } | null>;
    loadEvents(matterId: string): Promise<WorkflowMatterEvent[]>;
    recordUserEvent(matterId: string, event: Record<string, unknown>): Promise<WorkflowMatterEvent>;
    checkout(input: {
        matterId: string;
        approvalId: string;
        sender: WorkflowMailingAddress;
    }): Promise<{
        checkoutUrl: string;
        orderId: string;
        packetSha256: string;
        totalCents: number;
    }>;
}
/**
 * Generic HTTP adapter for hosts that expose the shared matter-runtime
 * contract. The workflow itself never imports an app-specific client.
 */
export declare function createHttpWorkflowMatterClient(input?: {
    basePath?: string;
    fetchImpl?: typeof fetch;
    getAccessToken?: () => Promise<string | null>;
}): WorkflowMatterClient;
//# sourceMappingURL=matter-runtime-client.d.ts.map