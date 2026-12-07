import type { WorkflowRuntimePolicy } from "./matter-runtime-server.js";
export type WorkflowRuntimePolicyProvider = (workflowId: string) => WorkflowRuntimePolicy | null | undefined;
export declare class WorkflowRuntimePolicyRegistry {
    private readonly providers;
    register(provider: WorkflowRuntimePolicyProvider): this;
    policyFor(workflowId: string): WorkflowRuntimePolicy | null;
    resolver(): (workflowId: string) => WorkflowRuntimePolicy | null;
}
export declare function createWorkflowRuntimePolicyResolver(...providers: readonly WorkflowRuntimePolicyProvider[]): (workflowId: string) => WorkflowRuntimePolicy | null;
//# sourceMappingURL=runtime-policy-registry.d.ts.map