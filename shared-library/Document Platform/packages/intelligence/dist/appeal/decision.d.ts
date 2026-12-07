export declare const DECISION_TYPES: readonly ["government_benefit", "licensing", "agency_ruling", "claim_denial", "court_ruling", "reconsideration"];
export type DecisionType = (typeof DECISION_TYPES)[number];
export type DecisionFactSource = "extracted" | "user_provided" | "inferred";
export type DeadlineType = "appeal" | "reconsideration" | "filing";
export type DecisionIssueType = "ambiguity" | "contradiction" | "missing_information" | "procedural_error" | "factual_dispute" | "uncited_authority";
export type DecisionIssueSeverity = "high" | "medium" | "low";
export interface DecisionFact {
    id: string;
    label: string;
    value: string;
    source: DecisionFactSource;
    confidence: number;
    sourceExcerpt?: string;
}
export interface DecisionReason {
    id: string;
    text: string;
    citedRule?: string;
    sourceExcerpt?: string;
    confidence: number;
}
export interface Deadline {
    date?: string;
    type: DeadlineType;
    daysRemaining?: number;
    source: DecisionFactSource;
    appealInstructions?: string;
}
export interface DecisionTimelineEvent {
    id: string;
    date: string;
    description: string;
    source: DecisionFactSource;
}
export interface DecisionIssue {
    id: string;
    description: string;
    type: DecisionIssueType;
    severity: DecisionIssueSeverity;
    sourceExcerpt?: string;
}
export interface Decision {
    id: string;
    type: DecisionType;
    documentId?: string;
    documentFilename?: string;
    agency?: string;
    referenceNumber?: string;
    decisionDate?: string;
    decisionTypeLabel?: string;
    deadline?: Deadline;
    facts: DecisionFact[];
    reasons: DecisionReason[];
    citedRules: string[];
    appealInstructions?: string;
    chronology: DecisionTimelineEvent[];
    issues: DecisionIssue[];
    extractedAt?: string;
    extractionConfidence: number;
    rawText?: string;
}
export declare const decisionSchema: {
    parse(input: unknown): Decision;
};
export declare function createDecision(type: DecisionType, partial?: Partial<Decision>): Decision;
export declare function daysUntilDeadline(deadline?: Deadline): number | null;
export declare function deadlineStatus(deadline?: Deadline): "unknown" | "urgent" | "soon" | "ok" | "expired";
//# sourceMappingURL=decision.d.ts.map