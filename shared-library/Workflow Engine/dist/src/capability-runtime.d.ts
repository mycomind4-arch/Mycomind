import { type CapabilityId, type CapabilityRegistry } from "./capability-registry.js";
import type { WorkflowManifest, WorkflowStepManifest } from "./workflow-manifest.js";
export type CapabilityExecutionStatus = "passed" | "warning" | "blocked" | "failed";
export interface CapabilityExecutionContext {
    workflowId: string;
    matterId: string;
    actorId: string;
    scopes: readonly string[];
    /** Explicit gate IDs approved during this run. */
    approvals: readonly string[];
    input: unknown;
    prior: ReadonlyMap<CapabilityId, CapabilityExecutionResult>;
}
export interface CapabilityExecutionResult<T = unknown> {
    capability: CapabilityId;
    status: CapabilityExecutionStatus;
    output?: T;
    messages: readonly string[];
}
export interface CapabilityHandler {
    id: CapabilityId;
    execute(context: CapabilityExecutionContext): Promise<CapabilityExecutionResult>;
}
export declare class CapabilityRuntime {
    private readonly registry;
    private readonly validateContracts;
    private readonly handlers;
    constructor(registry?: CapabilityRegistry, validateContracts?: boolean);
    register(handler: CapabilityHandler): this;
    has(id: CapabilityId): boolean;
    get(id: CapabilityId): CapabilityHandler;
    assertWorkflowReady(manifest: WorkflowManifest): void;
    executeCapability(manifest: WorkflowManifest, id: CapabilityId, input: Omit<CapabilityExecutionContext, "workflowId">): Promise<CapabilityExecutionResult>;
}
export type WorkflowExecutionPlanStep = {
    step: WorkflowStepManifest;
    capabilities: readonly CapabilityId[];
};
export type WorkflowExecutionPlan = {
    workflowId: string;
    version: number;
    steps: readonly WorkflowExecutionPlanStep[];
    requiredCapabilities: readonly CapabilityId[];
};
export declare function compileWorkflowExecutionPlan(manifest: WorkflowManifest): WorkflowExecutionPlan;
//# sourceMappingURL=capability-runtime.d.ts.map