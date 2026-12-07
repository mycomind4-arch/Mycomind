import { type ReviewedFactoryTemplateRequest } from "./factory-build.js";
export declare const FACTORY_JOB_SCHEMA_VERSION: "mailmypdf.factory-job/v1";
export type FactoryJobStage = "intake" | "match" | "certify" | "template_review" | "build" | "acceptance" | "publication_review" | "complete";
export type FactoryJobStatus = "queued" | "running" | "awaiting_review" | "completed" | "failed" | "cancelled";
export type FactoryJobDiagnostic = Readonly<{
    code: string;
    message: string;
    severity: "info" | "warning" | "error";
}>;
export type FactoryBuildCheck = Readonly<{
    id: string;
    command: string;
    ok: boolean;
    summary: string;
}>;
export type FactoryRemoteBuildArtifact = Readonly<{
    repository: string;
    pullRequestNumber: number;
    pullRequestUrl: string;
}>;
export type FactoryBuildArtifact = Readonly<{
    branch: string;
    baseSha: string;
    commitSha: string;
    specPath: string;
    profileRegistryPath: string;
    configPath: string;
    changedFiles: readonly string[];
    checks: readonly FactoryBuildCheck[];
    builtAt: string;
    remote?: FactoryRemoteBuildArtifact;
}>;
export type FactoryPublicationArtifact = Readonly<{
    repository: string;
    branch: string;
    commitSha: string;
    pullRequestNumber: number;
    pullRequestUrl: string;
    publishedAt: string;
}>;
export type FactoryJobPlanSnapshot = Readonly<{
    decision: "review-existing-workflow" | "needs-template-review";
    candidateId: string | null;
    candidates: readonly Readonly<{
        id: string;
        label: string;
        publicHref: string;
        chatExecutable: boolean;
        adoptable: boolean;
        matchedTerms: readonly string[];
        score: number;
    }>[];
}>;
export type FactoryJobBuildSnapshot = Readonly<{
    request: ReviewedFactoryTemplateRequest;
    canonicalId: string;
    sectionId: string;
    slug: string;
    filePaths: readonly string[];
}>;
export type FactoryJob = Readonly<{
    schemaVersion: typeof FACTORY_JOB_SCHEMA_VERSION;
    id: string;
    revision: number;
    status: FactoryJobStatus;
    stage: FactoryJobStage;
    problem: string;
    plan: FactoryJobPlanSnapshot | null;
    selectedWorkflowId: string | null;
    build: FactoryJobBuildSnapshot | null;
    buildArtifact: FactoryBuildArtifact | null;
    publicationArtifact: FactoryPublicationArtifact | null;
    diagnostics: readonly FactoryJobDiagnostic[];
    review: Readonly<{
        required: boolean;
        reason: string | null;
        approvedAt: string | null;
    }>;
    createdAt: string;
    updatedAt: string;
}>;
export type FactoryJobTransition = Readonly<{
    job: FactoryJob;
    event: Readonly<{
        type: string;
        fromStage: FactoryJobStage;
        toStage: FactoryJobStage;
        data: Readonly<Record<string, unknown>>;
    }>;
}>;
/** Restore one durable snapshot and reject drift/corruption before execution. */
export declare function restoreFactoryJobSnapshot(value: unknown): FactoryJob;
export declare function createFactoryJob(input: {
    id: string;
    problem: string;
    now: string;
}): FactoryJob;
/**
 * Advance exactly one deterministic factory stage.
 *
 * This runner only performs capabilities the repository can currently prove:
 * canonical problem matching and chat certification. It deliberately stops at
 * a review/build boundary for a new template rather than inventing generated
 * code, tests, or publication results.
 */
export declare function advanceFactoryJob(job: FactoryJob, availableTools: readonly string[], now: string): FactoryJobTransition;
export declare function approveFactoryJobReview(job: FactoryJob, now: string, templateRequest?: ReviewedFactoryTemplateRequest): FactoryJobTransition;
export declare function startFactoryJobAcceptance(job: FactoryJob, now: string): FactoryJobTransition;
export declare function recordFactoryJobBuildArtifact(job: FactoryJob, artifact: FactoryBuildArtifact, now: string): FactoryJobTransition;
export declare function failFactoryJobAcceptance(job: FactoryJob, input: {
    code: string;
    message: string;
    now: string;
}): FactoryJobTransition;
export declare function recordFactoryJobAcceptance(job: FactoryJob, input: {
    checks: readonly FactoryBuildCheck[];
    now: string;
}): FactoryJobTransition;
export declare function recordFactoryJobPublication(job: FactoryJob, artifact: FactoryPublicationArtifact, now: string): FactoryJobTransition;
export declare function cancelFactoryJob(job: FactoryJob, now: string): FactoryJobTransition;
//# sourceMappingURL=factory-job.d.ts.map