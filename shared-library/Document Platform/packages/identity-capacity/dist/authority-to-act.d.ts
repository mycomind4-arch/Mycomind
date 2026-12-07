import { type Finding } from "@mailmypdf/intelligence";
import type { Capacity } from "./capacity-resolution.js";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type AuthorizationEffect = "grant" | "restrict" | "revoke";
export type AuthorityToActDisposition = "authorized" | "not-authorized" | "human-review-required" | "insufficient-evidence";
export interface AuthorityAction {
    readonly type: string;
    readonly description?: string | undefined;
    readonly principalEntityId: string;
}
export interface AuthorizationEvidence {
    readonly id: string;
    readonly actorId: string;
    readonly principalEntityId: string;
    readonly capacity?: Capacity | undefined;
    readonly actionTypes: readonly string[];
    readonly effect: AuthorizationEffect;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly reason?: string | undefined;
}
export interface EvaluatedAuthorizationEvidence {
    readonly evidence: AuthorizationEvidence;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
}
export interface AuthorityToActResult {
    readonly actorId: string;
    readonly capacity?: Capacity | undefined;
    readonly action: AuthorityAction;
    readonly disposition: AuthorityToActDisposition;
    readonly confidence: number;
    readonly supportingEvidenceIds: readonly string[];
    readonly restrictingEvidenceIds: readonly string[];
    readonly evaluatedEvidence: readonly EvaluatedAuthorizationEvidence[];
    readonly reasons: readonly string[];
    readonly ruleIds: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const AUTHORITY_TO_ACT_RULES: readonly SourceAuthorityRule[];
export declare function resolveAuthorityToAct(input: {
    actorId: string;
    capacity?: Capacity;
    action: AuthorityAction;
    evidence: readonly AuthorizationEvidence[];
    rules?: readonly SourceAuthorityRule[];
    strongEvidenceThreshold?: number;
}): AuthorityToActResult;
export declare function authorityToActToFinding(result: AuthorityToActResult): Finding;
//# sourceMappingURL=authority-to-act.d.ts.map