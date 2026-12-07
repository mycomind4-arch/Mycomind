import type { SourceRef } from "@mailmypdf/documents";
/**
 * Benefits Appeal domain contract.
 *
 * Document parsing/extraction intentionally does not live here. The shared
 * document-intelligence layer turns source documents into grounded observations;
 * this contract only models the benefit-decision issues and the fail-closed
 * gates that determine whether those issues are ready for drafting/review.
 */
export type BenefitsIssueStatus = "unmapped" | "supported" | "unsupported" | "needs_authority" | "draft_ready" | "excluded";
export type BenefitsIssue = {
    id: string;
    statement: string;
    agencyReason?: string;
    status: BenefitsIssueStatus;
    /** Evidence records that support the response to this issue. */
    evidenceIds: readonly string[];
    /** Authority/source records relied on for program-rule propositions. */
    authoritativeSources: readonly string[];
    /** Provenance back to the decision/evidence observations that created the issue. */
    sourceRefs?: readonly SourceRef[];
};
export type BenefitsCase = {
    decisionId: string;
    decisionDate?: string;
    deadline?: string;
    agency?: string;
    caseNumber?: string;
    process?: string;
    jurisdiction?: string;
    issues: readonly BenefitsIssue[];
};
export type CreateBenefitsCaseInput = Omit<BenefitsCase, "issues"> & {
    issues: readonly BenefitsIssue[];
};
/**
 * Creates a Benefits case from already-structured, provenance-aware inputs.
 * It does not infer issues from untrusted raw document text.
 */
export declare function createBenefitsCase(input: CreateBenefitsCaseInput): BenefitsCase;
/**
 * Drafting fails closed until every non-excluded issue is supported by at least
 * one evidence record. Unsupported, unmapped, or authority-pending issues cannot
 * silently flow into generated correspondence.
 */
export declare function canDraftBenefitsAppeal(caseData: BenefitsCase): boolean;
/**
 * Validation is stricter than drafting: any issue explicitly marked as needing
 * authority blocks final validation until that authority gap is resolved.
 */
export declare function canValidateBenefitsAppeal(caseData: BenefitsCase): boolean;
/**
 * Blocks categorical benefit/eligibility outcome promises in generated drafts.
 * This is a guardrail, not a substitute for grounded drafting/validation.
 */
export declare function assertNoBenefitsOutcomeClaims(text: string): void;
//# sourceMappingURL=contract.d.ts.map