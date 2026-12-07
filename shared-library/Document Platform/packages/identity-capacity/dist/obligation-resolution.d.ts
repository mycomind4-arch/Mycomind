import { type Finding } from "@mailmypdf/intelligence";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type ObligationTermField = "creditor-entity-id" | "obligor-entity-id" | "obligation-type" | "principal-amount" | "currency" | "due-date" | "status" | "description" | "security-asset-id" | "condition" | "governing-law" | "instrument-id";
export type ObligationTermValue = string | number | boolean | null;
export type ObligationTermEffect = "supports" | "contradicts";
export type ObligationResolutionDisposition = "resolved" | "resolved-with-gaps" | "human-review-required" | "insufficient-evidence";
export interface ObligationTermClaim {
    readonly id: string;
    readonly obligationId: string;
    readonly field: ObligationTermField;
    readonly value: ObligationTermValue;
    readonly effect: ObligationTermEffect;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly effectiveAt?: string | undefined;
    readonly reason?: string | undefined;
}
export interface EvaluatedObligationTermClaim {
    readonly claim: ObligationTermClaim;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
    readonly issues: readonly string[];
}
export interface ResolvedObligationTerm {
    readonly field: ObligationTermField;
    readonly value: ObligationTermValue;
    readonly confidence: number;
    readonly supportingClaimIds: readonly string[];
    readonly contradictingClaimIds: readonly string[];
}
export interface ObligationResolutionResult {
    readonly obligationId: string;
    readonly disposition: ObligationResolutionDisposition;
    readonly terms: readonly ResolvedObligationTerm[];
    readonly evaluatedClaims: readonly EvaluatedObligationTermClaim[];
    readonly missingRequiredFields: readonly ObligationTermField[];
    readonly conflicts: readonly string[];
    readonly reasons: readonly string[];
    readonly ruleIds: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const OBLIGATION_RESOLUTION_RULES: readonly SourceAuthorityRule[];
export declare function resolveObligation(input: {
    obligationId: string;
    claims: readonly ObligationTermClaim[];
    requiredFields?: readonly ObligationTermField[];
    rules?: readonly SourceAuthorityRule[];
    strongEvidenceThreshold?: number;
}): ObligationResolutionResult;
export declare function obligationResolutionToFinding(result: ObligationResolutionResult): Finding;
//# sourceMappingURL=obligation-resolution.d.ts.map