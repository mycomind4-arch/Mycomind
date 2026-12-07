import { type Finding } from "@mailmypdf/intelligence";
import type { AuthorityJurisdiction, PurposeAuthoritativeRule } from "@mailmypdf/intelligence/authority";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type JurisdictionBasis = "registered-organization" | "individual-residence" | "principal-place-of-business" | "asset-location" | "contract-choice-of-law" | "court-forum" | "agency-authority" | "filing-location" | "transaction-location" | "other";
export type JurisdictionClaimEffect = "supports" | "contradicts";
export type JurisdictionCardinality = "single" | "multiple";
export type JurisdictionResolutionDisposition = "resolved" | "resolved-multiple" | "resolved-with-conflict" | "human-review-required" | "insufficient-evidence";
export interface JurisdictionCandidate {
    readonly id: string;
    readonly jurisdiction: AuthorityJurisdiction;
    readonly basis: JurisdictionBasis;
    readonly effect: JurisdictionClaimEffect;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly reason?: string | undefined;
}
export interface JurisdictionResolutionPolicy {
    readonly id: string;
    readonly purpose: string;
    readonly allowedBases: readonly JurisdictionBasis[];
    readonly preferredBases?: readonly JurisdictionBasis[] | undefined;
    readonly cardinality: JurisdictionCardinality;
    readonly minimumScore?: number | undefined;
    readonly notes?: readonly string[] | undefined;
    readonly authorityRuleId?: string | undefined;
}
export interface JurisdictionPolicyAuthorityValue {
    readonly allowedBases: readonly JurisdictionBasis[];
    readonly preferredBases?: readonly JurisdictionBasis[] | undefined;
    readonly cardinality: JurisdictionCardinality;
    readonly minimumScore?: number | undefined;
    readonly notes?: readonly string[] | undefined;
}
export interface EvaluatedJurisdictionCandidate {
    readonly candidate: JurisdictionCandidate;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
}
export interface ResolvedJurisdiction {
    readonly jurisdiction: AuthorityJurisdiction;
    readonly confidence: number;
    readonly supportingCandidateIds: readonly string[];
    readonly contradictingCandidateIds: readonly string[];
    readonly bases: readonly JurisdictionBasis[];
}
export interface JurisdictionResolutionResult {
    readonly purpose: string;
    readonly policyId: string;
    readonly authorityRuleId?: string | undefined;
    readonly disposition: JurisdictionResolutionDisposition;
    readonly jurisdictions: readonly ResolvedJurisdiction[];
    readonly evaluatedCandidates: readonly EvaluatedJurisdictionCandidate[];
    readonly conflicts: readonly string[];
    readonly reasons: readonly string[];
    readonly ruleIds: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const JURISDICTION_SOURCE_RULES: readonly SourceAuthorityRule[];
export declare function validateJurisdictionPolicy(policy: JurisdictionResolutionPolicy): void;
export declare function jurisdictionPolicyFromAuthorityRule(rule: PurposeAuthoritativeRule<JurisdictionPolicyAuthorityValue>, purpose?: string): JurisdictionResolutionPolicy;
export declare function resolveJurisdiction(input: {
    policy: JurisdictionResolutionPolicy;
    candidates: readonly JurisdictionCandidate[];
    rules?: readonly SourceAuthorityRule[];
}): JurisdictionResolutionResult;
export declare function jurisdictionResolutionToFinding(result: JurisdictionResolutionResult): Finding;
//# sourceMappingURL=jurisdiction-resolution.d.ts.map