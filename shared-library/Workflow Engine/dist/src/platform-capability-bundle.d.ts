import type { CapabilityId } from "./capability-registry.js";
import { CapabilityRuntime, type CapabilityExecutionContext, type CapabilityExecutionResult } from "./capability-runtime.js";
import type { WorkflowManifest } from "./workflow-manifest.js";
export type PlatformCapabilityExecutor = (context: CapabilityExecutionContext) => Promise<CapabilityExecutionResult>;
export type PlatformCapabilityExecutors = Partial<Record<CapabilityId, PlatformCapabilityExecutor>>;
export interface WorkflowRuntimeBindingAudit {
    workflowId: string;
    required: readonly CapabilityId[];
    bound: readonly CapabilityId[];
    missing: readonly CapabilityId[];
    ready: boolean;
}
export interface PlatformCapabilityBundle {
    runtime: CapabilityRuntime;
    capabilities: readonly CapabilityId[];
    audit(manifest: WorkflowManifest): WorkflowRuntimeBindingAudit;
    assertReady(manifest: WorkflowManifest): void;
}
export declare function createPlatformCapabilityBundle(executors: PlatformCapabilityExecutors): PlatformCapabilityBundle;
//# sourceMappingURL=platform-capability-bundle.d.ts.map