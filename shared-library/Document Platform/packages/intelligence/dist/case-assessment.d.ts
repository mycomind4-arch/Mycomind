/**
 * @mailmypdf/intelligence — Case Assessment Engine.
 *
 * A CaseAssessment synthesizes the entire intelligence stack into a single
 * actionable assessment:
 *
 *   Documents → Intelligence → Evidence → Contradictions → Findings
 *     → Timeline → Deadlines → Risk → CASE ASSESSMENT
 *       → Recommended Actions
 *       → Readiness Checks
 *
 * CaseAssessment ≠ RiskAssessment:
 *   Risk tells you WHAT'S WRONG.
 *   CaseAssessment tells you WHAT TO DO ABOUT IT.
 *
 * This is a DETERMINISTIC computation — no AI required. AI may later propose
 * additional recommended actions, but the core engine works without AI.
 *
 * CaseAssessment ≠ WorkflowState:
 *   Workflow tracks WHERE the user is in the process.
 *   CaseAssessment tracks the ASSESSMENT of the case's readiness.
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * EXPLAINABILITY
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Every assessment factor traces to underlying intelligence:
 *
 *   CaseAssessment
 *   → RecommendedAction (references underlying IDs)
 *     → Finding → Evidence → SourceRef → Document
 *     → Contradiction → Facts → Evidence → Document
 *     → Deadline → Timeline Event → Fact → SourceRef
 *   → ReadinessCheck (explains what's missing and why it matters)
 *
 * No opaque summaries. The summary string is a convenience, not the
 * primary representation. The primary representation is the structured
 * object with traceable references.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceRecord } from "./provenance.js";
import type { Finding } from "./finding.js";
import type { Contradiction } from "./contradiction.js";
import type { DeadlineResult, DeadlineStatus } from "./deadline.js";
import type { EvidenceItem } from "./evidence.js";
import type { RiskAssessment, RiskLevel } from "./risk.js";
export type CaseStatus = "draft" | "in_review" | "ready" | "action_required" | "submitted" | "archived";
export declare const ALL_CASE_STATUSES: readonly CaseStatus[];
export type ActionPriority = "critical" | "high" | "medium" | "low";
export type ActionStatus = "pending" | "completed" | "dismissed";
export declare const ALL_ACTION_PRIORITIES: readonly ActionPriority[];
export declare const ACTION_PRIORITY_WEIGHT: Readonly<Record<ActionPriority, number>>;
export interface RecommendedAction {
    readonly id: PlatformId;
    readonly actionType: string;
    readonly priority: ActionPriority;
    readonly description: string;
    readonly expectedOutcome: string;
    readonly status: ActionStatus;
    readonly relatedFactIds?: readonly string[];
    readonly relatedFindingIds?: readonly string[];
    readonly relatedContradictionIds?: readonly string[];
    readonly relatedDeadlineRuleIds?: readonly string[];
    readonly relatedEvidenceIds?: readonly string[];
    readonly sourceRefs?: readonly SourceRef[];
    readonly provenance: ProvenanceRecord;
    readonly createdAt: string;
    readonly updatedAt: string;
}
export declare const MAX_ACTION_DESCRIPTION = 500;
export declare const MAX_EXPECTED_OUTCOME = 500;
export declare const MAX_ACTION_TYPE = 100;
export interface CreateRecommendedActionInput {
    id?: string;
    actionType: string;
    priority: ActionPriority;
    description: string;
    expectedOutcome: string;
    relatedFactIds?: readonly string[];
    relatedFindingIds?: readonly string[];
    relatedContradictionIds?: readonly string[];
    relatedDeadlineRuleIds?: readonly string[];
    relatedEvidenceIds?: readonly string[];
    sourceRefs?: readonly SourceRef[];
    provenance: {
        level: ProvenanceRecord["level"];
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
}
export declare function createRecommendedAction(input: CreateRecommendedActionInput): RecommendedAction;
export declare function completeAction(action: RecommendedAction): RecommendedAction;
export declare function dismissAction(action: RecommendedAction): RecommendedAction;
export declare function isActionPending(action: RecommendedAction): boolean;
export declare function isActionCompleted(action: RecommendedAction): boolean;
export declare function validateRecommendedAction(a: RecommendedAction): Result<void, ValidationError>;
export type CheckStatus = "pass" | "warning" | "fail";
export interface ReadinessCheck {
    readonly id: string;
    readonly label: string;
    readonly description: string;
    readonly status: CheckStatus;
    readonly detail?: string;
    readonly fixAction?: string;
}
export interface ReadinessResult {
    readonly score: number;
    readonly checks: readonly ReadinessCheck[];
    readonly issuesRequiringAttention: number;
    readonly ready: boolean;
}
export declare const MAX_CHECK_LABEL = 200;
export declare const MAX_CHECK_DESCRIPTION = 500;
export declare const READINESS_THRESHOLD = 60;
export interface CreateReadinessCheckInput {
    id: string;
    label: string;
    description: string;
    status: CheckStatus;
    detail?: string;
    fixAction?: string;
}
export declare function createReadinessCheck(input: CreateReadinessCheckInput): ReadinessCheck;
export interface CaseAssessment {
    readonly id: PlatformId;
    readonly caseId: string;
    readonly overallStatus: CaseStatus;
    readonly riskLevel: RiskLevel;
    readonly readiness: ReadinessResult;
    readonly recommendedActions: readonly RecommendedAction[];
    readonly summary: string;
    readonly assessedAt: string;
    readonly provenance: ProvenanceRecord;
}
export declare const MAX_CASE_ID_LENGTH = 200;
export declare const MAX_ASSESSMENT_SUMMARY = 2000;
export interface CaseAssessmentInput {
    caseId: string;
    findings: readonly Finding[];
    contradictions: readonly Contradiction[];
    deadlines?: readonly {
        result: DeadlineResult;
        status: DeadlineStatus;
    }[];
    evidenceItems?: readonly EvidenceItem[];
    riskAssessment?: RiskAssessment;
    additionalReadinessChecks?: readonly ReadinessCheck[];
    additionalRecommendedActions?: readonly RecommendedAction[];
    submitted?: boolean;
}
/**
 * Compute a CaseAssessment from the state of the intelligence stack.
 *
 * This is a DETERMINISTIC computation — no AI involved.
 *
 * The assessment:
 * 1. Derives recommended actions from findings, contradictions, and deadlines
 * 2. Computes readiness checks
 * 3. Determines overall case status
 * 4. Generates a human-readable summary (convenience, not primary representation)
 */
export declare function computeCaseAssessment(input: CaseAssessmentInput): CaseAssessment;
export declare function validateCaseAssessment(a: CaseAssessment): Result<void, ValidationError>;
export declare function pendingActions(assessment: CaseAssessment): RecommendedAction[];
export declare function criticalActions(assessment: CaseAssessment): RecommendedAction[];
export declare function highPriorityActions(assessment: CaseAssessment): RecommendedAction[];
export declare function failedChecks(assessment: CaseAssessment): ReadinessCheck[];
export declare function warningChecks(assessment: CaseAssessment): ReadinessCheck[];
export declare function isCaseReady(assessment: CaseAssessment): boolean;
export declare function isActionRequired(assessment: CaseAssessment): boolean;
/**
 * Explain the assessment in a human-readable format.
 * This traces each recommendation back to underlying intelligence.
 */
export declare function explainAssessment(assessment: CaseAssessment): string;
//# sourceMappingURL=case-assessment.d.ts.map