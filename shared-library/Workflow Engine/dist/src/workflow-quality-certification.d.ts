import { type WorkflowDomainSpec } from "./workflow-domain-spec.js";
import { type WorkflowManifest } from "./workflow-manifest.js";
import type { CapabilityId } from "./capability-registry.js";
export interface WorkflowAcceptanceEvidence {
    scenarioId: string;
    status: "passed" | "failed" | "blocked" | "skipped";
    runId?: string;
}
export interface WorkflowQualityCertificationInput {
    manifest: WorkflowManifest;
    domain: WorkflowDomainSpec;
    runtimeCapabilities?: readonly CapabilityId[];
    acceptance?: readonly WorkflowAcceptanceEvidence[];
    now?: string | Date;
}
export interface WorkflowQualityIssue {
    stage: "definition" | "runtime" | "acceptance" | "production";
    code: string;
    message: string;
}
export interface WorkflowQualityCertification {
    workflowId: string;
    definitionReady: boolean;
    runtimeReady: boolean;
    acceptanceReady: boolean;
    productionReady: boolean;
    requiredRuntimeCapabilities: readonly CapabilityId[];
    missingRuntimeCapabilities: readonly CapabilityId[];
    missingAcceptanceScenarios: readonly string[];
    failedAcceptanceScenarios: readonly string[];
    issues: readonly WorkflowQualityIssue[];
}
export declare function runtimeCapabilitiesForManifest(manifest: WorkflowManifest): readonly CapabilityId[];
export declare function certifyWorkflowQuality(input: WorkflowQualityCertificationInput): WorkflowQualityCertification;
//# sourceMappingURL=workflow-quality-certification.d.ts.map