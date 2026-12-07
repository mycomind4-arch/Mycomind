import type { WorkflowMatterDocument } from "../../matter-runtime-client.js";
import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
export interface NoticeResponseRuntimeInput extends Record<string, unknown> {
    taxpayerName: string;
    taxpayerAddress: string;
    phone: string;
    noticeNumber: string;
    taxPeriod: string;
    responseMode: string;
    responseExplanation: string;
    requestedAction: string;
    additionalFacts: string;
    evidenceReviewComplete: boolean;
    factsConfirmed: boolean;
    mailingAppropriateConfirmed: boolean;
    evidenceReviewFingerprint: string;
}
export declare function noticeResponseEvidenceReviewFingerprint(documents: readonly WorkflowMatterDocument[]): string;
export declare function createNoticeResponseRuntimePolicy(workflowId: string): WorkflowRuntimePolicy;
export declare const NOTICE_RESPONSE_RUNTIME_WORKFLOW_IDS: readonly string[];
export declare function getNoticeResponseRuntimePolicy(workflowId: string): WorkflowRuntimePolicy | null;
//# sourceMappingURL=runtime-policy.d.ts.map