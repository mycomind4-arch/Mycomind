import type { WorkflowMatterDocument } from "../../matter-runtime-client.js";
import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
export declare const INSURANCE_APPEAL_RUNTIME_WORKFLOW_IDS: readonly ["appeal-denied-claim", "appeal-edd-disqualification", "appeal-financial-aid-decision", "appeal-government-decision", ...string[]];
export type InsuranceAppealRuntimeWorkflowId = (typeof INSURANCE_APPEAL_RUNTIME_WORKFLOW_IDS)[number];
export interface InsuranceAppealRuntimeInput extends Record<string, unknown> {
    claimantName: string;
    claimantAddress: string;
    phone: string;
    claimNumber: string;
    organizationName: string;
    reasonsForDisagreement: string;
    requestedOutcome: string;
    additionalFacts: string;
    evidenceReviewComplete: boolean;
    factsConfirmed: boolean;
    evidenceReviewFingerprint: string;
}
export declare function validateInsuranceAppealRuntimeInput(input: Record<string, unknown>): InsuranceAppealRuntimeInput;
export declare function insuranceAppealEvidenceReviewFingerprint(documents: readonly WorkflowMatterDocument[]): string;
export declare function createInsuranceAppealRuntimePolicy(workflowId: InsuranceAppealRuntimeWorkflowId): WorkflowRuntimePolicy;
/**
 * Host-facing lookup for the new shared matter runtime. Hosts can compose this
 * with other vertical policy registries without importing any legacy app code.
 */
export declare function getInsuranceAppealRuntimePolicy(workflowId: string): WorkflowRuntimePolicy | null;
//# sourceMappingURL=insurance-runtime-policy.d.ts.map