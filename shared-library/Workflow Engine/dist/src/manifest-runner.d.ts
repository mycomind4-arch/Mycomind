import type { CapabilityId } from "./capability-registry.js";
import { CapabilityRuntime, type CapabilityExecutionResult } from "./capability-runtime.js";
import type { DefinedWorkflow } from "./define-workflow.js";
export type ManifestWorkflowRunStatus = "completed" | "blocked" | "failed";
export interface ManifestCapabilityExecution {
    stepId: string;
    capability: CapabilityId;
    result: CapabilityExecutionResult;
    reused: boolean;
}
export interface ManifestWorkflowCheckpoint {
    workflowId: string;
    version: number;
    matterId: string;
    status: "running" | ManifestWorkflowRunStatus;
    completedStepIds: readonly string[];
    executions: readonly ManifestCapabilityExecution[];
    skippedStepIds?: readonly string[];
    currentStepId?: string;
    stoppedAt?: {
        stepId: string;
        capability: CapabilityId;
    };
    message?: string;
}
export interface ManifestWorkflowRun {
    workflowId: string;
    version: number;
    status: ManifestWorkflowRunStatus;
    completedStepIds: readonly string[];
    executions: readonly ManifestCapabilityExecution[];
    skippedStepIds?: readonly string[];
    stoppedAt?: {
        stepId: string;
        capability: CapabilityId;
    };
    message?: string;
}
export interface ManifestWorkflowInputContext {
    workflow: DefinedWorkflow;
    stepId: string;
    capability: CapabilityId;
    prior: ReadonlyMap<CapabilityId, CapabilityExecutionResult>;
    rootInput: unknown;
}
export interface RunManifestWorkflowInput {
    workflow: DefinedWorkflow;
    runtime: CapabilityRuntime;
    matterId: string;
    actorId: string;
    scopes: readonly string[];
    approvals: readonly string[];
    rootInput: unknown;
    /**
     * Resolve capability-specific input from the workflow's root matter input and
     * already-completed capability results.
     */
    resolveInput?: (context: ManifestWorkflowInputContext) => unknown | Promise<unknown>;
    /**
     * Successful executions from a previous interrupted run. Passed capabilities
     * are reused only when both the step id and capability id match.
     */
    resume?: readonly ManifestCapabilityExecution[];
    /**
     * High-quality workflows fail closed on warnings by default. A specialized
     * host may opt into continuing only when it has its own warning-resolution
     * policy.
     */
    continueOnWarning?: boolean;
    /**
     * Called after durable progress is made and before the runner advances.
     * Hosts can persist this snapshot with optimistic concurrency.
     */
    onCheckpoint?: (checkpoint: ManifestWorkflowCheckpoint) => void | Promise<void>;
}
/**
 * Executes a compiled WorkflowManifest step-by-step through the shared
 * CapabilityRuntime.
 *
 * Static correctness belongs to defineWorkflow(); provider implementations live
 * in CapabilityRuntime; this runner only owns sequencing, prior-result flow,
 * resume semantics, and fail-closed stop behavior.
 */
export declare function runManifestWorkflow(input: RunManifestWorkflowInput): Promise<ManifestWorkflowRun>;
//# sourceMappingURL=manifest-runner.d.ts.map