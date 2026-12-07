import { compileWorkflowExecutionPlan } from "./capability-runtime.js";
import { type WorkflowManifest } from "./workflow-manifest.js";
export type DefinedWorkflow<T extends WorkflowManifest = WorkflowManifest> = {
    readonly manifest: Readonly<T>;
    readonly plan: ReturnType<typeof compileWorkflowExecutionPlan>;
};
/**
 * Canonical workflow-definition entry point.
 *
 * This validates the static workflow contract once at registration/build time.
 * Provider clients, credentials, storage, Stripe, Lob, and AI SDKs never belong
 * in the workflow definition itself; the runtime supplies those capabilities.
 */
export declare function defineWorkflow<const T extends WorkflowManifest>(manifest: T): DefinedWorkflow<T>;
//# sourceMappingURL=define-workflow.d.ts.map