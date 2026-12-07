/**
 * Canonical Gold Standard workflow runner.
 *
 * Domain packs own domain intelligence. The runner owns lifecycle semantics,
 * stage ordering, and consequential-action gates.
 */
export type PipelineStage = "security" | "classification" | "extraction" | "understand" | "facts" | "provenance" | "timeline" | "deadline" | "requirements" | "contradiction" | "findings" | "discrepancy" | "evidence" | "research" | "risk" | "strategy" | "draft" | "draftProvenance" | "validation" | "blockingGate" | "review" | "approval" | "mailing" | "tracking" | "proofAudit";
export type StageStatus = "passed" | "warning" | "blocked" | "failed";
export interface StageResult<T = unknown> {
    stage: PipelineStage;
    status: StageStatus;
    data?: T;
    messages: string[];
}
export interface GoldStandardInput {
    documents: readonly unknown[];
    context?: unknown;
}
export interface DomainPack {
    id: string;
    security(input: GoldStandardInput): Promise<StageResult>;
    classify(input: GoldStandardInput): Promise<StageResult>;
    extract(input: GoldStandardInput): Promise<StageResult>;
    understand(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    facts(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    provenance(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    timeline(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    deadlines(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    requirements(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    contradictions(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    findings(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    discrepancies(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    evidence(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    research(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    risk(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    strategy(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    draft(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    draftProvenance(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    validation(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    review(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    approval(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    mailing(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    tracking(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
    proofAudit(input: GoldStandardInput, prior: readonly StageResult[]): Promise<StageResult>;
}
export interface PipelineResult {
    workflowId: string;
    status: "completed" | "ready_for_review" | "blocked" | "failed";
    stages: readonly StageResult[];
}
export declare const GOLD_STANDARD_PIPELINE_STAGES: readonly PipelineStage[];
export declare function runGoldStandardPipeline(workflowId: string, pack: DomainPack, input: GoldStandardInput): Promise<PipelineResult>;
export declare function isGoldStandardPipeline(result: PipelineResult): boolean;
export declare function hasCompleteIntelligence(result: PipelineResult): boolean;
//# sourceMappingURL=gold-standard-pipeline.d.ts.map