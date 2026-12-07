import type { Cp2000AnalysisResult, Cp2000NoticeFacts } from "./cp2000-analysis.js";
import type { Cp2000EvidenceChecklist } from "./cp2000-evidence.js";
export type Cp2000ResponseMode = "agree" | "disagree" | "partial-agreement";
export type Cp2000StrategyPosition = "agree_all" | "disagree_some" | "disagree_all" | "insufficient_info";
export interface Cp2000StrategyInput {
    notice: Cp2000NoticeFacts;
    analysis: Cp2000AnalysisResult;
    evidence: Cp2000EvidenceChecklist;
    responseMode?: Cp2000ResponseMode | null;
    extractionConfident: boolean;
    userObjective?: string | null;
}
export interface Cp2000StrategyPlan {
    position: Cp2000StrategyPosition;
    issues: readonly string[];
    evidenceToInclude: readonly string[];
    explanations: readonly string[];
    requestedActions: readonly string[];
    supportingSourceIds: readonly string[];
    riskFlags: readonly string[];
    unresolvedIssues: readonly string[];
    confidence: "high" | "medium" | "low";
}
/**
 * Derives a response plan from selected user intent and analyzed facts.
 * It never selects an agreement/disagreement position on the user's behalf.
 */
export declare function planCp2000Response(input: Cp2000StrategyInput): Cp2000StrategyPlan;
//# sourceMappingURL=cp2000-strategy.d.ts.map