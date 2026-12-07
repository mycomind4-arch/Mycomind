import type { WorkflowExecutionBinding, WorkflowSeed } from "./canonical-workflow-registry.js";
export declare const WORKFLOW_MATERIALIZATION_SPEC_VERSION: "mailmypdf.workflow-materialization/v1";
export type WorkflowStartTemplate = "notice-response" | "records-request" | "ssa-reconsideration";
export type WorkflowMaterializationSpec = Readonly<{
    schemaVersion: typeof WORKFLOW_MATERIALIZATION_SPEC_VERSION;
    id: string;
    label: string;
    execution?: WorkflowExecutionBinding;
    authority?: WorkflowSeed["authority"];
    legacyGoldId?: string;
    startTemplate?: WorkflowStartTemplate;
}>;
export type MaterializedWorkflowFile = Readonly<{
    path: string;
    content: string;
}>;
export type WorkflowMaterializationPlan = Readonly<{
    spec: WorkflowMaterializationSpec;
    sectionId: string;
    slug: string;
    canonicalSeed: WorkflowSeed;
    files: readonly MaterializedWorkflowFile[];
}>;
export declare function canonicalSeedFromMaterializationSpec(spec: WorkflowMaterializationSpec): WorkflowSeed;
/**
 * Produce deterministic filesystem and canonical-registry outputs from one
 * reviewed workflow spec. Substantive public copy remains in config.ts and is
 * intentionally not generated here.
 */
export declare function buildWorkflowMaterializationPlan(spec: WorkflowMaterializationSpec): WorkflowMaterializationPlan;
export declare function isMaterializerOwnedFile(content: string): boolean;
//# sourceMappingURL=workflow-materialization.d.ts.map