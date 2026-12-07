import type { WorkflowMatterDocument } from "./matter-runtime-client.js";
export interface AnalysisSafetySnapshot {
    documentId: string;
    result: {
        promptInjectionObserved?: boolean;
    };
}
/**
 * Ensures a stored analysis still belongs to the current clean source and that
 * every included enclosure remains clean. If analysis saw embedded instructions,
 * drafting stops for human review rather than continuing automatically.
 */
export declare function assertStoredAnalysisReadyForDraft(analysis: AnalysisSafetySnapshot, documents: readonly WorkflowMatterDocument[]): void;
//# sourceMappingURL=runtime-safety.d.ts.map