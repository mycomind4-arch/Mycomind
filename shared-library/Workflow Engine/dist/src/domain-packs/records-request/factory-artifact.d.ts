import { type WorkflowDefinition } from "../../canonical-workflow-registry.js";
import { type FactoryDiagnostic } from "../../workflow-factory.js";
import type { DefinedWorkflow } from "../../define-workflow.js";
import type { WorkflowManifest } from "../../workflow-manifest.js";
import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
import { type RecordsRequestProfileWorkflowId, type RecordsRequestWorkflowProfile } from "./profiles.js";
export type RecordsRequestStartConfig = Readonly<{
    workflowId: RecordsRequestProfileWorkflowId;
    title: string;
    backHref: string;
    recordsSoughtPlaceholder: string;
}>;
export type RecordsRequestFactoryArtifact = Readonly<{
    family: "records-request";
    workflowId: RecordsRequestProfileWorkflowId;
    canonicalId: string;
    profile: RecordsRequestWorkflowProfile;
    canonical: WorkflowDefinition;
    definition: DefinedWorkflow<WorkflowManifest>;
    manifest: WorkflowManifest;
    runtimePolicy: WorkflowRuntimePolicy;
    startConfig: RecordsRequestStartConfig;
    diagnostics: readonly FactoryDiagnostic[];
    factoryReady: boolean;
}>;
export declare function createRecordsRequestFactoryArtifact(workflowId: RecordsRequestProfileWorkflowId): RecordsRequestFactoryArtifact;
export declare function getRecordsRequestFactoryArtifact(workflowId: string): RecordsRequestFactoryArtifact | null;
export declare function certifyRecordsRequestFactoryArtifactForChat(artifact: RecordsRequestFactoryArtifact, availableTools: ReadonlySet<string> | readonly string[]): import("../../workflow-factory.js").ChatWorkflowFactoryResult;
//# sourceMappingURL=factory-artifact.d.ts.map