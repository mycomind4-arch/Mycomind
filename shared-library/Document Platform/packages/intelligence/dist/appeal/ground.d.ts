export declare const GROUND_TYPES: readonly ["factual_error", "procedural_error", "legal_error", "new_evidence", "insufficient_weight", "misapplied_rule", "contradictory_finding", "incomplete_review"];
export type GroundType = (typeof GROUND_TYPES)[number];
export declare const GROUND_TYPE_LABELS: Record<GroundType, string>;
export declare const GROUND_TYPE_DESCRIPTIONS: Record<GroundType, string>;
export interface AppealGround {
    id: string;
    type: GroundType;
    claim: string;
    source: string;
    supportingEvidenceIds: string[];
    counterargument?: string;
    confidence: number;
    unresolvedIssue?: string;
    userConfirmed: boolean;
    draftLanguage: string;
}
export declare const appealGroundSchema: {
    parse(input: unknown): AppealGround;
};
export declare function createGround(type: GroundType, partial?: Partial<AppealGround>): AppealGround;
export declare function groundToParagraph(ground: AppealGround): string;
export declare function groundsSummary(grounds: AppealGround[]): string;
//# sourceMappingURL=ground.d.ts.map