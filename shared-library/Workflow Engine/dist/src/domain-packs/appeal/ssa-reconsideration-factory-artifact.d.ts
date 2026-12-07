import { type WorkflowDefinition } from "../../canonical-workflow-registry.js";
import { type FactoryDiagnostic } from "../../workflow-factory.js";
import type { DefinedWorkflow } from "../../define-workflow.js";
import type { WorkflowManifest } from "../../workflow-manifest.js";
import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
import { type SsaReconsiderationWorkflowProfile } from "./ssa-reconsideration-profiles.js";
import { type SsaReconsiderationWorkflowId } from "./ssa-reconsideration-runtime-policy.js";
export type SsaReconsiderationStartConfig = Readonly<{
    workflowId: SsaReconsiderationWorkflowId;
    program: "SSDI" | "SSI";
    title: string;
    backHref: string;
    subtitle: string;
}>;
export type SsaReconsiderationFactoryArtifact = Readonly<{
    family: "ssa-reconsideration";
    workflowId: SsaReconsiderationWorkflowId;
    canonicalId: string;
    profile: SsaReconsiderationWorkflowProfile;
    canonical: WorkflowDefinition;
    definition: DefinedWorkflow<WorkflowManifest>;
    manifest: WorkflowManifest;
    runtimePolicy: WorkflowRuntimePolicy;
    startConfig: SsaReconsiderationStartConfig;
    diagnostics: readonly FactoryDiagnostic[];
    factoryReady: boolean;
}>;
export declare function createSsaReconsiderationFactoryArtifact(workflowId: SsaReconsiderationWorkflowId): SsaReconsiderationFactoryArtifact;
export declare function getSsaReconsiderationFactoryArtifact(workflowId: string): SsaReconsiderationFactoryArtifact | null;
export declare function certifySsaReconsiderationFactoryArtifactForChat(artifact: SsaReconsiderationFactoryArtifact, availableTools: ReadonlySet<string> | readonly string[]): import("../../workflow-factory.js").ChatWorkflowFactoryResult;
//# sourceMappingURL=ssa-reconsideration-factory-artifact.d.ts.map