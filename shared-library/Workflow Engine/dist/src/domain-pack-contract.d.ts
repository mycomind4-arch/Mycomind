import type { DomainPack, PipelineStage } from "./gold-standard-pipeline.js";
export type DomainCapability = "classification" | "extraction" | "understand" | "facts" | "provenance" | "timeline" | "deadlines" | "requirements" | "findings" | "contradictions" | "discrepancies" | "evidence" | "research" | "risk" | "strategy" | "draft" | "validation" | "humanReview" | "approval" | "mailing" | "tracking" | "proofAudit";
export type DomainPackManifest = {
    id: string;
    displayName: string;
    capabilities: readonly DomainCapability[];
};
export type DomainPackDiagnostic = {
    capability: DomainCapability;
    method: keyof DomainPack;
    status: "executable" | "missing";
};
export declare function diagnoseDomainPack(pack: DomainPack, manifest: DomainPackManifest): DomainPackDiagnostic[];
export declare function isExecutableDomainPack(pack: DomainPack, manifest: DomainPackManifest): boolean;
export declare function missingCapabilities(pack: DomainPack, manifest: DomainPackManifest): DomainCapability[];
export declare function isConsequentialStage(stage: PipelineStage): boolean;
//# sourceMappingURL=domain-pack-contract.d.ts.map