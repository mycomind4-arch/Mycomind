/**
 * Canonical MailMyPDF pipeline archetypes.
 *
 * A workflow selects one primary archetype and may compose specialist modules.
 * These are execution shapes, not duplicate workflow implementations.
 */
export type PipelineId = "P01_CORE_MAIL" | "P02_OFFICIAL_RESPONSE" | "P03_APPEAL" | "P04_COURT" | "P05_IMMIGRATION" | "P06_DISPUTE" | "P07_BUSINESS_AUTOMATION" | "P08_RECORDS" | "P09_REGULATORY" | "P10_CLAIM_PROOF" | "P11_SECURED_TRANSACTION";
export type PipelineFamily = {
    id: PipelineId;
    name: string;
    description: string;
    requiredStages: readonly string[];
    optionalStages: readonly string[];
    bestFor: readonly string[];
};
export declare const PIPELINES: Readonly<Record<PipelineId, PipelineFamily>>;
export declare function getPipeline(id: PipelineId): PipelineFamily;
export declare function isPipelineId(value: string): value is PipelineId;
export declare const pipelineIds: PipelineId[];
export declare const goldStandardStageUniverse: readonly ["security", "classification", "extraction", "provenance", "deadline", "contradiction", "findings", "discrepancy", "evidence", "research", "risk", "strategy", "draft", "draftProvenance", "validation", "blockingGate", "review", "approval", "mailing", "tracking", "proofAudit"];
//# sourceMappingURL=pipeline-registry.d.ts.map