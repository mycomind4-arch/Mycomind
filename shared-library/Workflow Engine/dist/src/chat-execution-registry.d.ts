import type { WorkflowManifest } from "./workflow-manifest.js";
import type { WorkflowRuntimePolicy } from "./matter-runtime-server.js";
import { type WorkflowArtifactPlan } from "./workflow-artifact-plan.js";
export type ChatExecutionBinding = Readonly<{
    manifest: WorkflowManifest;
    policy: WorkflowRuntimePolicy;
}>;
/** Resolve only explicitly supported canonical platform workflows. */
export declare function chatExecutionBindingFor(workflowId: string): ChatExecutionBinding | null;
/** Build a complete, reproducible factory queue from canonical identity and live tool names. */
export declare function canonicalChatFactoryReport(availableTools: ReadonlySet<string> | readonly string[]): readonly Readonly<{
    id: `${string}/${string}`;
    maturity: import("./canonical-workflow-registry.js").CanonicalWorkflowMaturity;
    policyFamily: import("./canonical-workflow-registry.js").RuntimePolicyFamily | null;
    chatExecutable: boolean;
    reason: "certified" | "certification-failed" | "chat-contract-not-registered" | "platform-runtime-not-registered";
    artifactPlan: Readonly<{
        schemaVersion: typeof import("./workflow-artifact-plan.js").WORKFLOW_ARTIFACT_PLAN_VERSION;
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
    }> | null;
    diagnostics: readonly (Readonly<{
        code: import("./chat-readiness.js").WorkflowChatReadinessDiagnosticCode;
        message: string;
        fieldId?: string;
        gateId?: string;
        toolName?: string;
    }> | import("./workflow-factory.js").FactoryDiagnostic)[];
}>[];
/** Exact reproducible structure of a canonical platform workflow; no side effects. */
export declare function canonicalWorkflowArtifactPlan(workflowId: string, availableTools: ReadonlySet<string> | readonly string[]): WorkflowArtifactPlan | null;
//# sourceMappingURL=chat-execution-registry.d.ts.map