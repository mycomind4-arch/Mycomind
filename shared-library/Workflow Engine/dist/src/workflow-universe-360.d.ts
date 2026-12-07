/**
 * MailMyPDF workflow planning universe.
 * Keyword-informed catalog target: 30 workflows per product family.
 * This is the planning/source catalog; execution maturity remains independent.
 */
export type WorkflowUniverseFamily = {
    id: string;
    name: string;
    defaultPipeline: string;
    workflows: readonly string[];
};
export declare const WORKFLOW_UNIVERSE_360: readonly WorkflowUniverseFamily[];
export declare const WORKFLOW_UNIVERSE_COUNT: number;
export declare function slugifyWorkflowTitle(title: string): string;
export declare function listWorkflowUniverse(): {
    workflowId: string;
    vertical: string;
    title: string;
    pipeline: string;
    canonicalPath: string;
}[];
//# sourceMappingURL=workflow-universe-360.d.ts.map