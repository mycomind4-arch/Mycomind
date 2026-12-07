export declare const INSURANCE_APPEAL_STEPS: readonly [{
    readonly id: "decision";
    readonly label: "Denial letter";
}, {
    readonly id: "analysis";
    readonly label: "Analysis";
}, {
    readonly id: "facts";
    readonly label: "Your facts";
}, {
    readonly id: "evidence";
    readonly label: "Evidence";
}, {
    readonly id: "draft";
    readonly label: "Appeal draft";
}, {
    readonly id: "review";
    readonly label: "Review";
}, {
    readonly id: "mail";
    readonly label: "Pay & mail";
}];
export type InsuranceAppealStepId = (typeof INSURANCE_APPEAL_STEPS)[number]["id"];
export declare const INSURANCE_APPEAL_EVIDENCE_KINDS: readonly [readonly ["policy_or_plan", "Policy or plan document"], readonly ["claim_submission", "Original claim submission"], readonly ["supporting_record", "Supporting record"], readonly ["receipt_or_invoice", "Receipt or invoice"], readonly ["prior_correspondence", "Prior correspondence"], readonly ["expert_statement", "Expert or professional statement"], readonly ["other", "Other supporting document"]];
export type InsuranceAppealEvidenceKind = (typeof INSURANCE_APPEAL_EVIDENCE_KINDS)[number][0];
export interface InsuranceAppealProgressInput {
    hasCleanDecision: boolean;
    hasAnalysis: boolean;
    hasFacts: boolean;
    hasEvidenceReview?: boolean;
    hasDraft: boolean;
    hasApproval: boolean;
    hasMailingSubmission?: boolean;
    hasProof?: boolean;
}
/**
 * Shared UI/runtime progress derivation for insurance appeals.
 * Evidence completion is independent from facts when the caller supplies an
 * explicit evidence-review signal; legacy callers retain the previous behavior
 * by omitting it.
 */
export declare function completedInsuranceAppealSteps(input: InsuranceAppealProgressInput): InsuranceAppealStepId[];
export declare function insuranceAppealStepLabel(stepId: InsuranceAppealStepId, primaryDocumentLabel?: string): string;
//# sourceMappingURL=insurance-runtime.d.ts.map