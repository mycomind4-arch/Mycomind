export interface AnalysisMatterDocument {
    documentId: string;
    role: "subject_notice" | "evidence";
    evidenceKind?: string | null;
    included: boolean;
    usable: boolean;
}
export interface StoredDocumentAnalysis<Result> {
    version: number;
    documentId: string;
    model: string;
    result: Result;
    createdAt: string;
}
export interface StoredWorkflowInput {
    version: number;
    input: Record<string, unknown>;
}
export interface SecureCaseAnalysisStore<Result> {
    listDocuments(ownerId: string, matterId: string): Promise<readonly AnalysisMatterDocument[]>;
    saveAnalysis(input: {
        ownerId: string;
        matterId: string;
        documentId: string;
        model: string;
        result: Result;
    }): Promise<StoredDocumentAnalysis<Result>>;
    loadLatestAnalysis(ownerId: string, matterId: string): Promise<StoredDocumentAnalysis<Result> | null>;
    loadLatestInput(ownerId: string, matterId: string): Promise<StoredWorkflowInput | null>;
}
export interface SecureCaseAnalysisGateway<Result> {
    analyzeSource(input: {
        ownerId: string;
        matterId: string;
        documentId: string;
    }): Promise<{
        model: string;
        result: Result;
    }>;
    draftFromStoredData(input: {
        ownerId: string;
        matterId: string;
        analysis: Result;
        workflowInput: Record<string, unknown> | null;
        enclosedEvidenceKinds: readonly string[];
    }): Promise<{
        model: string;
        bodyText: string;
    }>;
}
export declare class CaseAnalysisOrchestrationError extends Error {
    readonly code: string;
    constructor(message: string, code: string);
}
/**
 * Analyzes the source document exactly through the supplied secure disclosure
 * gateway, then persists the conclusion. Drafting should use the stored result
 * rather than redisclosing the original document on every step.
 */
export declare function analyzeSubjectDocument<Result>(input: {
    ownerId: string;
    matterId: string;
    store: SecureCaseAnalysisStore<Result>;
    gateway: SecureCaseAnalysisGateway<Result>;
    validate(result: unknown): Result;
}): Promise<StoredDocumentAnalysis<Result>>;
/**
 * Generates a draft from stored analysis + confirmed user input only. The source
 * document is not disclosed again. Included evidence is represented by kind,
 * never by filename or unverified content.
 */
export declare function draftFromStoredAnalysis<Result extends {
    promptInjectionObserved?: boolean;
}>(input: {
    ownerId: string;
    matterId: string;
    store: SecureCaseAnalysisStore<Result>;
    gateway: SecureCaseAnalysisGateway<Result>;
    requireWorkflowInput?: boolean;
}): Promise<{
    model: string;
    bodyText: string;
    basedOnAnalysisVersion: number;
}>;
