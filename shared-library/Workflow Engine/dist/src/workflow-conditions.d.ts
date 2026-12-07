import type { CapabilityId } from "./capability-registry.js";
import type { CapabilityExecutionResult } from "./capability-runtime.js";
import type { WorkflowStepCondition } from "./workflow-manifest.js";
export declare function evaluateWorkflowStepCondition(condition: WorkflowStepCondition | undefined, input: {
    rootInput: unknown;
    prior: ReadonlyMap<CapabilityId, CapabilityExecutionResult>;
}): boolean;
//# sourceMappingURL=workflow-conditions.d.ts.map