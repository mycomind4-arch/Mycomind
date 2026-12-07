import type { DefinedWorkflow } from "./define-workflow.js";
import type { CapabilityRuntime } from "./capability-runtime.js";
import { type ManifestWorkflowCheckpoint, type ManifestWorkflowRun, type RunManifestWorkflowInput } from "./manifest-runner.js";
export interface StoredManifestWorkflowCheckpoint extends ManifestWorkflowCheckpoint {
    revision: number;
}
export interface ManifestWorkflowCheckpointStore {
    load(input: {
        matterId: string;
        workflowId: string;
    }): Promise<StoredManifestWorkflowCheckpoint | null>;
    commit(input: {
        matterId: string;
        workflowId: string;
        expectedRevision: number | null;
        checkpoint: ManifestWorkflowCheckpoint;
    }): Promise<StoredManifestWorkflowCheckpoint>;
}
export interface RunDurableManifestWorkflowInput extends Omit<RunManifestWorkflowInput, "workflow" | "runtime" | "resume" | "onCheckpoint"> {
    workflow: DefinedWorkflow;
    runtime: CapabilityRuntime;
    store: ManifestWorkflowCheckpointStore;
    onCheckpoint?: RunManifestWorkflowInput["onCheckpoint"];
}
/**
 * Durable wrapper around the manifest runner.
 *
 * The store owns persistence and optimistic concurrency. The runner owns
 * sequencing. Provider idempotency remains mandatory for external effects.
 */
export declare function runDurableManifestWorkflow(input: RunDurableManifestWorkflowInput): Promise<ManifestWorkflowRun>;
//# sourceMappingURL=durable-manifest-runner.d.ts.map