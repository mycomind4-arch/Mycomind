export type CompoundPhaseStatus = "locked" | "ready" | "in_progress" | "blocked" | "complete";
export type CompoundGateStatus = "pending" | "passed" | "blocked";
export interface CompoundWorkflowPhaseDefinition {
    id: string;
    title: string;
    capabilities: readonly string[];
    dependsOn: readonly string[];
    gates: readonly string[];
}
export interface CompoundWorkflowDefinition {
    id: string;
    title: string;
    phases: readonly CompoundWorkflowPhaseDefinition[];
}
export interface CompoundGateDecision {
    gate: string;
    status: CompoundGateStatus;
    detail: string | null;
    verifiedBy: "system" | "user" | "professional" | null;
    verifiedAt: string | null;
    supportingRunId: string | null;
}
export type CompoundCapabilityRunStatus = "completed" | "blocked" | "failed";
export interface CompoundCapabilityRun {
    id: string;
    phaseId: string;
    capabilityLabel: string;
    canonicalCapabilityId: string;
    adapterId: string | null;
    status: CompoundCapabilityRunStatus;
    provider: string;
    provenance: "system_generated" | "externally_sourced" | "ai_inferred";
    output: unknown;
    messages: readonly string[];
    executedAt: string;
}
export interface CompoundPhaseState {
    phaseId: string;
    status: CompoundPhaseStatus;
    gates: readonly CompoundGateDecision[];
    startedAt: string | null;
    completedAt: string | null;
}
export interface CompoundMatterState {
    id: string;
    ownerId: string;
    workflowId: string;
    version: number;
    createdAt: string;
    updatedAt: string;
    phases: readonly CompoundPhaseState[];
    capabilityRuns: readonly CompoundCapabilityRun[];
}
export type CompoundMatterStatus = "not_started" | "active" | "blocked" | "awaiting_human_review" | "complete";
/**
 * Generic branching phase/gate runtime recovered from the legacy Private
 * Office compound-workflow engine.
 *
 * Unlike @mailmypdf/step-workflow, this model is intentionally non-linear:
 * phases may depend on multiple prior phases and each phase may carry explicit
 * human/system gates before it can complete.
 */
export declare function createCompoundMatterState(input: {
    id: string;
    ownerId: string;
    workflow: CompoundWorkflowDefinition;
    now?: string;
}): CompoundMatterState;
export declare function getCompoundMatterStatus(state: CompoundMatterState): CompoundMatterStatus;
export declare function startCompoundPhase(state: CompoundMatterState, workflow: CompoundWorkflowDefinition, phaseId: string, now?: string): CompoundMatterState;
export declare function recordCompoundGateDecision(state: CompoundMatterState, workflow: CompoundWorkflowDefinition, input: {
    phaseId: string;
    gate: string;
    status: Exclude<CompoundGateStatus, "pending">;
    detail?: string | null;
    verifiedBy: Exclude<CompoundGateDecision["verifiedBy"], null>;
    supportingRunId?: string | null;
}, now?: string): CompoundMatterState;
export declare function completeCompoundPhase(state: CompoundMatterState, workflow: CompoundWorkflowDefinition, phaseId: string, now?: string): CompoundMatterState;
export declare function recordCompoundCapabilityRun(state: CompoundMatterState, workflow: CompoundWorkflowDefinition, run: CompoundCapabilityRun, now?: string): CompoundMatterState;
export declare function getReadyCompoundPhaseIds(state: CompoundMatterState, workflow: CompoundWorkflowDefinition): readonly string[];
export declare function assertCompoundMatterOwner(state: CompoundMatterState, ownerId: string): void;
//# sourceMappingURL=compound-workflow.d.ts.map