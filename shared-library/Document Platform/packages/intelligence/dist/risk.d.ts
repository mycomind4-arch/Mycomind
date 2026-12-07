/**
 * @mailmypdf/intelligence — Risk Assessment Engine.
 *
 * A RiskAssessment is a DERIVED evaluation of case risk based on the state
 * of the intelligence stack. It is NOT a source of truth.
 *
 * Architecture:
 *   Facts + Evidence + Findings + Contradictions + Deadlines + Temporal state
 *     → Risk Assessment
 *       → Risk Factors (each traceable to underlying intelligence)
 *         → Recommended Actions
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * WHAT THE SCORE REPRESENTS
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * A risk score does NOT mean:
 *   "This case is definitely invalid."
 *
 * It means:
 *   "Based on currently available evidence and rules, this situation
 *    presents a measured level of risk."
 *
 * Risk ≠ Confidence: confidence is how sure we are about a specific fact.
 * Risk ≠ Evidence Quality: evidence quality is how reliable a source is.
 * Risk ≠ Factual Certainty: factual certainty is whether a fact is true.
 * Risk = aggregate assessment of what could go wrong based on the intelligence.
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * RISK vs INSUFFICIENT INFORMATION
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * LOW risk means: "We assessed the case and found no significant risk factors."
 * UNKNOWN risk means: "We don't have enough information to make an assessment."
 *
 * This distinction is critical. A case with no findings, no contradictions,
 * no deadlines, and no evidence is UNKNOWN — not LOW. We haven't checked
 * anything because there's nothing to check.
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * DETERMINISTIC FIRST
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Risk computation is DETERMINISTIC — no LLM required. AI can later suggest
 * additional factors, but the core engine works without AI.
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * EXPLAINABILITY
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Every risk factor is explainable:
 *   "Why is this high risk?"
 *   → Risk Factor A: missed deadline
 *     → Deadline → Event → Fact → Evidence → Document
 *   → Risk Factor B: unresolved contradiction
 *     → Contradiction → Facts → Evidence → Documents
 *
 * No opaque assessments. Every factor traces to the intelligence that caused it.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceRecord } from "./provenance.js";
import type { Finding } from "./finding.js";
import type { Contradiction } from "./contradiction.js";
import type { DeadlineResult, DeadlineStatus } from "./deadline.js";
import type { EvidenceItem } from "./evidence.js";
import type { TimelineEvent } from "./timeline.js";
/**
 * Risk levels, ordered by severity:
 *   critical — immediate action required (missed deadlines, critical unresolved issues)
 *   high     — urgent attention needed (approaching deadlines, major unresolved issues)
 *   medium   — should be addressed (insufficient evidence, minor issues)
 *   low      — no significant risk factors found (assessment was possible)
 *   unknown  — insufficient information to assess (nothing to evaluate)
 *
 * "unknown" is distinct from "low": unknown means we couldn't assess,
 * low means we assessed and found no significant risk.
 */
export type RiskLevel = "critical" | "high" | "medium" | "low" | "unknown";
export declare const ALL_RISK_LEVELS: readonly RiskLevel[];
export declare const RISK_LEVEL_WEIGHT: Readonly<Record<RiskLevel, number>>;
/**
 * A single risk factor with full traceability to the underlying intelligence.
 *
 * Each factor records:
 *   - type: what kind of risk (e.g., "missed_deadline", "unresolved_contradiction")
 *   - severity: how serious (critical/high/medium/low)
 *   - description: human-readable explanation
 *   - itemCount: how many items contributed
 *   - itemIds: IDs of the underlying intelligence objects
 *   - derivation: provenance chain tracing back to source documents
 *   - sourceRefs: source references from the underlying intelligence
 */
export interface RiskFactor {
    readonly factorType: string;
    readonly description: string;
    readonly severity: RiskLevel;
    readonly itemCount: number;
    readonly itemIds: readonly PlatformId[];
    /** Provenance chain tracing this factor back to its source intelligence */
    readonly derivation: ProvenanceRecord;
    /** Source references from the underlying intelligence objects */
    readonly sourceRefs?: readonly SourceRef[];
}
export declare const MAX_FACTOR_DESCRIPTION = 500;
export declare const MAX_FACTORS_PER_ASSESSMENT = 50;
export interface RiskAssessment {
    readonly caseId: string;
    /** Overall risk level (critical/high/medium/low/unknown) */
    readonly overallRisk: RiskLevel;
    /**
     * Numeric risk score (0-100). 0 = no risk factors, 100 = maximum risk.
     * This is a DETERMINISTIC score based on factor severity and count.
     * It does NOT represent factual certainty or confidence.
     */
    readonly riskScore: number;
    /** Individual risk factors, each traceable to underlying intelligence */
    readonly factors: readonly RiskFactor[];
    /** Human-readable summary of the assessment */
    readonly summary: string;
    /** Whether there was sufficient information to make an assessment */
    readonly sufficientInformation: boolean;
    readonly assessedAt: string;
    readonly provenance: ProvenanceRecord;
}
export declare const MAX_SUMMARY_LENGTH = 2000;
export declare const MAX_CASE_ID_LENGTH = 200;
export interface RiskAssessmentInput {
    caseId: string;
    findings: readonly Finding[];
    contradictions: readonly Contradiction[];
    deadlines?: readonly {
        result: DeadlineResult;
        status: DeadlineStatus;
    }[];
    evidenceItems?: readonly EvidenceItem[];
    timelineEvents?: readonly TimelineEvent[];
}
/**
 * Compute a RiskAssessment from the state of the intelligence stack.
 *
 * This is a DETERMINISTIC computation — no AI involved.
 *
 * Returns "unknown" risk level when there is insufficient information to
 * assess (no findings, no contradictions, no deadlines, no evidence).
 */
export declare function computeRiskAssessment(input: RiskAssessmentInput): RiskAssessment;
export declare function validateRiskAssessment(r: RiskAssessment): Result<void, ValidationError>;
export declare function isCriticalRisk(r: RiskAssessment): boolean;
export declare function isHighRisk(r: RiskAssessment): boolean;
export declare function isLowRisk(r: RiskAssessment): boolean;
export declare function isUnknownRisk(r: RiskAssessment): boolean;
export declare function criticalFactors(r: RiskAssessment): RiskFactor[];
export declare function highFactors(r: RiskAssessment): RiskFactor[];
/**
 * Explain a risk factor by returning its derivation chain.
 * Consumers can use this to display "Why is this high risk?" explanations.
 */
export declare function explainFactor(factor: RiskFactor): string;
/**
 * Explain an entire risk assessment.
 */
export declare function explainAssessment(r: RiskAssessment): string;
//# sourceMappingURL=risk.d.ts.map