import type { CapabilityId } from "./capability-registry.js";
import type { AdapterId } from "./adapter-registry.js";
import type { PipelineId } from "./pipeline-registry.js";
import { type WorkflowFieldManifest } from "./workflow-fields.js";
export type WorkflowMaturity = "catalog" | "placeholder" | "wired" | "executable" | "gold" | "production-verified";
export type WorkflowCapability = CapabilityId;
export type WorkflowConditionPrimitive = string | number | boolean | null;
export type WorkflowStepCondition = {
    kind: "input_equals" | "input_not_equals";
    path: string;
    value: WorkflowConditionPrimitive;
} | {
    kind: "input_truthy" | "input_falsy";
    path: string;
} | {
    kind: "capability_status";
    capability: WorkflowCapability;
    status: "passed" | "warning" | "blocked" | "failed";
} | {
    kind: "all" | "any";
    conditions: readonly WorkflowStepCondition[];
};
export type WorkflowStepManifest = {
    id: string;
    title: string;
    description?: string;
    uses: readonly WorkflowCapability[];
    requires?: readonly string[];
    completeWhen?: readonly string[];
    optional?: boolean;
    fields?: readonly WorkflowFieldManifest[];
    when?: WorkflowStepCondition;
};
export type WorkflowDocumentRequirement = {
    id: string;
    label: string;
    role: "primary" | "supporting" | "evidence" | "generated";
    required: boolean;
    acceptedKinds?: readonly string[];
    extractionSchema?: string;
};
export type WorkflowGateKind = "document_ready" | "fact_confirmation" | "evidence_ready" | "human_review" | "approval" | "payment" | "mailing_authorization" | "custom";
export type WorkflowGateManifest = {
    id: string;
    kind: WorkflowGateKind;
    label: string;
    beforeCapability?: WorkflowCapability;
    required: boolean;
};
export type WorkflowOutputManifest = {
    id: string;
    kind: "draft" | "pdf" | "packet" | "receipt" | "tracking" | "proof" | "archive" | "other";
    required: boolean;
};
export type WorkflowAcceptanceScenario = {
    id: string;
    description: string;
    required: boolean;
};
export type WorkflowManifest = {
    id: string;
    vertical: string;
    title: string;
    route: string;
    pipeline: PipelineId;
    adapters: readonly AdapterId[];
    requiredCapabilities: readonly WorkflowCapability[];
    optionalCapabilities: readonly WorkflowCapability[];
    notApplicableCapabilities: readonly WorkflowCapability[];
    maturity: WorkflowMaturity;
    primaryInput: "document" | "case" | "event" | "request" | "claim";
    requiresHumanReview: boolean;
    allowsConsequentialAction: boolean;
    /** Optional v2 workflow-definition fields. Existing manifests remain valid. */
    version?: number;
    steps?: readonly WorkflowStepManifest[];
    documents?: readonly WorkflowDocumentRequirement[];
    gates?: readonly WorkflowGateManifest[];
    outputs?: readonly WorkflowOutputManifest[];
    acceptanceScenarios?: readonly WorkflowAcceptanceScenario[];
};
export declare function validateManifestShape(manifest: WorkflowManifest): string[];
export declare function isProductionMaturity(maturity: WorkflowMaturity): boolean;
//# sourceMappingURL=workflow-manifest.d.ts.map