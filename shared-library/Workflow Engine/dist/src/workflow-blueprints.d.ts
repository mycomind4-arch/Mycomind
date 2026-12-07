import type { AdapterId } from "./adapter-registry.js";
import { type CapabilityId } from "./capability-registry.js";
import { type DefinedWorkflow } from "./define-workflow.js";
import { type PipelineId } from "./pipeline-registry.js";
import type { WorkflowFieldManifest } from "./workflow-fields.js";
import type { WorkflowAcceptanceScenario, WorkflowDocumentRequirement, WorkflowManifest, WorkflowMaturity, WorkflowStepManifest } from "./workflow-manifest.js";
export type WorkflowArchetype = "simple-mail" | "official-response" | "appeal" | "court-response" | "immigration-response" | "dispute" | "business-correspondence" | "records-request" | "regulatory-response" | "claim-proof";
export type WorkflowCommerceMode = "paid" | "free" | "none";
export interface WorkflowBlueprintDefinition {
    id: WorkflowArchetype;
    pipeline: PipelineId;
    primaryInput: WorkflowManifest["primaryInput"];
    description: string;
}
export declare const WORKFLOW_BLUEPRINTS: Readonly<Record<WorkflowArchetype, WorkflowBlueprintDefinition>>;
export interface BuildWorkflowFromBlueprintInput {
    id: string;
    vertical: string;
    title: string;
    route: string;
    archetype: WorkflowArchetype;
    adapters: readonly AdapterId[];
    maturity?: WorkflowMaturity;
    commerce?: WorkflowCommerceMode;
    primaryInput?: WorkflowManifest["primaryInput"];
    additionalRequiredCapabilities?: readonly CapabilityId[];
    additionalOptionalCapabilities?: readonly CapabilityId[];
    documents?: readonly WorkflowDocumentRequirement[];
    acceptanceScenarios?: readonly WorkflowAcceptanceScenario[];
    stepFields?: Readonly<Record<string, readonly WorkflowFieldManifest[]>>;
    stepConditions?: Readonly<Record<string, WorkflowStepManifest["when"]>>;
}
export declare function buildWorkflowManifest(input: BuildWorkflowFromBlueprintInput): WorkflowManifest;
export declare function defineWorkflowFromBlueprint(input: BuildWorkflowFromBlueprintInput): DefinedWorkflow;
//# sourceMappingURL=workflow-blueprints.d.ts.map