import { type CapabilityId } from "./capability-registry.js";
import type { WorkflowManifest } from "./workflow-manifest.js";
export type CapabilityCertificationIssue = {
    code: "missing_dependency" | "capability_not_production" | "production_baseline_missing";
    capability?: CapabilityId;
    message: string;
};
export type WorkflowCapabilityCertification = {
    workflowId: string;
    declared: readonly CapabilityId[];
    required: readonly CapabilityId[];
    productionBaseline: readonly CapabilityId[];
    productionBaselineMissing: readonly CapabilityId[];
    nonProductionRequired: readonly CapabilityId[];
    dependencyErrors: readonly string[];
    issues: readonly CapabilityCertificationIssue[];
    productionReady: boolean;
};
export declare function productionBaselineFor(manifest: WorkflowManifest): readonly CapabilityId[];
export declare function certifyWorkflowCapabilities(manifest: WorkflowManifest): WorkflowCapabilityCertification;
export type PlatformCapabilityHealth = {
    total: number;
    production: number;
    implemented: number;
    partial: number;
    foundation: number;
    nonProduction: readonly CapabilityId[];
};
export declare function platformCapabilityHealth(): PlatformCapabilityHealth;
//# sourceMappingURL=capability-certification.d.ts.map