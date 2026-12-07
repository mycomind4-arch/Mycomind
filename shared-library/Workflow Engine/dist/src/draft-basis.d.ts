import type { WorkflowMatterAnalysis, WorkflowMatterDocument } from "./matter-runtime-client.js";
export interface WorkflowDraftBasis {
    analysisVersion: number;
    analysisDocumentId: string;
    inputVersion: number;
    documentsFingerprint: string;
}
export declare function workflowDocumentStateFingerprint(documents: readonly WorkflowMatterDocument[]): string;
export declare function createWorkflowDraftBasis(input: {
    analysis: Pick<WorkflowMatterAnalysis, "version" | "documentId">;
    inputVersion: number;
    documents: readonly WorkflowMatterDocument[];
}): WorkflowDraftBasis;
export declare function workflowDraftBasisMatches(stored: WorkflowDraftBasis | null | undefined, current: WorkflowDraftBasis): boolean;
//# sourceMappingURL=draft-basis.d.ts.map