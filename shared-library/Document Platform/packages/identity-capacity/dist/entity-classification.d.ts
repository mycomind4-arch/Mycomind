import { type Finding } from "@mailmypdf/intelligence";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type EntityClassification = "individual" | "registered-organization" | "nonregistered-organization" | "trust" | "estate" | "sole-proprietorship" | "government-entity" | "unknown";
export type EntityClassificationDisposition = "resolved" | "resolved-with-conflict" | "human-review-required" | "insufficient-evidence";
export interface EntityClassificationSignal {
    readonly id: string;
    readonly proposedType: EntityClassification;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly entityId?: string | undefined;
    readonly reason?: string | undefined;
}
export interface EvaluatedEntityClassificationSignal {
    readonly signal: EntityClassificationSignal;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
}
export interface EntityClassificationResult {
    readonly disposition: EntityClassificationDisposition;
    readonly authoritativeType?: EntityClassification | undefined;
    readonly confidence: number;
    readonly evaluatedSignals: readonly EvaluatedEntityClassificationSignal[];
    readonly competingTypes: readonly EntityClassification[];
    readonly reasons: readonly string[];
    readonly ruleIds: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const ENTITY_CLASSIFICATION_RULES: readonly SourceAuthorityRule[];
export declare function resolveEntityClassification(input: {
    signals: readonly EntityClassificationSignal[];
    rules?: readonly SourceAuthorityRule[];
    minimumResolutionScore?: number;
}): EntityClassificationResult;
export declare function entityClassificationToFinding(result: EntityClassificationResult): Finding;
//# sourceMappingURL=entity-classification.d.ts.map