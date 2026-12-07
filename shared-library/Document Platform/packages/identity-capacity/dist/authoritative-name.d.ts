import { type Finding } from "@mailmypdf/intelligence";
import { type NormalizedName } from "./name-normalization.js";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type AuthoritativeNameDisposition = "resolved" | "resolved-with-conflict" | "human-review-required" | "insufficient-evidence";
export interface AuthoritativeNameCandidate {
    readonly id: string;
    readonly rawName: string;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly entityId?: string | undefined;
    readonly subjectClassification?: string | undefined;
}
export interface EvaluatedNameCandidate {
    readonly candidate: AuthoritativeNameCandidate;
    readonly normalized: NormalizedName;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
}
export interface NameConflict {
    readonly candidateIds: readonly string[];
    readonly comparisonKeys: readonly string[];
    readonly severity: "strong" | "weak";
    readonly explanation: string;
}
export interface AuthoritativeNameResolution {
    readonly purpose: string;
    readonly jurisdiction?: string | undefined;
    readonly disposition: AuthoritativeNameDisposition;
    readonly authoritativeCandidateId?: string | undefined;
    readonly authoritativeName?: string | undefined;
    readonly confidence: number;
    readonly evaluatedCandidates: readonly EvaluatedNameCandidate[];
    readonly conflicts: readonly NameConflict[];
    readonly ruleIds: readonly string[];
    readonly reasons: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare function resolveAuthoritativeName(input: {
    purpose: string;
    candidates: readonly AuthoritativeNameCandidate[];
    jurisdiction?: string;
    entityType?: string;
    rules?: readonly SourceAuthorityRule[];
    minimumResolutionScore?: number;
}): AuthoritativeNameResolution;
export declare function authoritativeNameResolutionToFinding(resolution: AuthoritativeNameResolution): Finding;
//# sourceMappingURL=authoritative-name.d.ts.map