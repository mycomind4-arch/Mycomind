/** Compatibility API. Executable here means an existing start UI, not live fulfillment certification. */
export type WorkflowExecutionStatus = "executable" | "not-connected";
export interface WorkflowExecutionRecord {
    readonly sectionId: string;
    readonly workflowId: string;
    /** Top-level new-architecture path, e.g. appeal-mail/workflows/appeal-ssdi-denial. Never apps/verticals/**. */
    readonly topLevelPath: string;
    readonly publicHref: string;
    readonly workspaceHref: string;
    readonly executionStatus: WorkflowExecutionStatus;
    readonly executionHref: string | null;
}
export declare const WORKFLOW_EXECUTION_REGISTRY: readonly WorkflowExecutionRecord[];
export declare const WORKFLOW_EXECUTION_REGISTRY_COUNT: number;
export declare function workflowExecutionRecord(sectionId: string, workflowId: string): WorkflowExecutionRecord | undefined;
export declare function workflowExecutionRecordForPath(workspaceHref: string): WorkflowExecutionRecord | undefined;
export declare function isWorkflowExecutable(sectionId: string, workflowId: string): boolean;
//# sourceMappingURL=workflow-execution-registry.d.ts.map