import type { WorkflowDefinition } from "./canonical-workflow-registry.js";
import type { WorkflowManifest } from "./workflow-manifest.js";
import type { WorkflowRuntimePolicy } from "./matter-runtime-server.js";
export declare const WORKFLOW_ARTIFACT_PLAN_VERSION: "mailmypdf.workflow-artifacts/v1";
export type WorkflowArtifactPlan = Readonly<{
    schemaVersion: typeof WORKFLOW_ARTIFACT_PLAN_VERSION;
    canonicalId: string;
    sectionId: string;
    workflowId: string;
    title: string;
    topLevelPath: string;
    startRegistryKey: string;
    public: Readonly<{
        href: string;
        startHref: string;
        landingFiles: readonly string[];
        startFile: string;
    }>;
    workspace: Readonly<{
        href: string;
        startHref: string;
    }>;
    execution: Readonly<{
        kind: "platform" | "local" | null;
        entry: "workspace-start" | "public-start" | null;
        policyFamily: string | null;
    }>;
    manifest: Readonly<{
        route: string;
        pipeline: string;
        documentIds: readonly string[];
        stepIds: readonly string[];
        gateIds: readonly string[];
        outputIds: readonly string[];
        acceptanceScenarioIds: readonly string[];
    }>;
    chat: Readonly<{
        executable: boolean;
        certified: boolean;
        requiredTools: readonly string[];
        diagnostics: readonly string[];
    }>;
}>;
export declare function workflowStartRegistryKey(sectionId: string, workflowId: string): string;
/**
 * Side-effect-free structural projection of one canonical workflow.
 *
 * The plan does not generate or publish files. It gives Studio/CI a canonical
 * checklist that can be compared with the checked-in landing, start route,
 * runtime manifest, host start registry and connector surface.
 */
export declare function planWorkflowArtifacts(input: {
    canonical: WorkflowDefinition;
    manifest: WorkflowManifest;
    runtimePolicy: WorkflowRuntimePolicy | null;
    availableTools: ReadonlySet<string> | readonly string[];
}): WorkflowArtifactPlan;
//# sourceMappingURL=workflow-artifact-plan.d.ts.map