export type Cp2000DiscrepancyType = "amount_mismatch" | "wrong_tax_year" | "documentation_gap";
export type Cp2000DiscrepancyStatus = "unresolved" | "user_correct" | "irs_correct" | "unclear";
export interface Cp2000NoticeFacts {
    isCp2000: boolean;
    classificationConfidence: number;
    taxYear: string | null;
    responseDate: string | null;
    proposedTax: string | null;
    proposedPenalty: string | null;
    proposedIncomeChanges: readonly string[];
    payerReferences: readonly string[];
    reportedIncome?: string | null;
    irsReportedIncome?: string | null;
    incomeSource?: string | null;
    warnings?: readonly string[];
}
export interface Cp2000Discrepancy {
    id: string;
    type: Cp2000DiscrepancyType;
    description: string;
    irsAmount: string | null;
    userAmount: string | null;
    difference: string | null;
    possibleExplanations: readonly string[];
    evidenceNeeded: readonly string[];
    confidence: "high" | "medium" | "low";
    status: Cp2000DiscrepancyStatus;
    findingId: string;
}
export interface Cp2000Finding {
    id: string;
    type: string;
    severity: "critical" | "high" | "medium" | "low" | "info";
    statement: string;
    supportingFacts: readonly string[];
    provenance: readonly never[];
    sourceReferences: readonly string[];
    confidence: "high" | "medium" | "low";
    recommendedAction: string;
    unresolved: boolean;
    analysisRule: string;
}
export interface Cp2000AnalysisResult {
    discrepancies: readonly Cp2000Discrepancy[];
    findings: readonly Cp2000Finding[];
    unresolvedCount: number;
    totalIssues: number;
}
export declare function analyzeCp2000Notice(notice: Cp2000NoticeFacts): Cp2000AnalysisResult;
//# sourceMappingURL=cp2000-analysis.d.ts.map