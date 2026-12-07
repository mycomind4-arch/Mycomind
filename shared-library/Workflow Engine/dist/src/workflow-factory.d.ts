import { getAdapter, type AdapterId } from "./adapter-registry.js";
import { type CapabilityComposition, type CapabilityManifest } from "./capability-registry.js";
import { getPipeline } from "./pipeline-registry.js";
import { type WorkflowCapability, type WorkflowManifest } from "./workflow-manifest.js";
import { type WorkflowChatReadinessCertification } from "./chat-readiness.js";
import type { WorkflowRuntimePolicy } from "./matter-runtime-server.js";
export type FactoryDiagnosticSeverity = "error" | "warning";
export type FactoryDiagnostic = {
    severity: FactoryDiagnosticSeverity;
    code: string;
    message: string;
};
export type WorkflowFactoryResult = {
    executable: boolean;
    manifest: WorkflowManifest;
    pipeline: ReturnType<typeof getPipeline>;
    adapters: ReturnType<typeof getAdapter>[];
    capabilityComposition: CapabilityComposition;
    capabilityManifest: CapabilityManifest | null;
    diagnostics: readonly FactoryDiagnostic[];
};
export declare const PIPELINE_STAGE_TO_CAPABILITY: Readonly<Record<string, WorkflowCapability>>;
export declare function composeWorkflow(manifest: WorkflowManifest): WorkflowFactoryResult;
export declare function composeWorkflowOrThrow(manifest: WorkflowManifest): WorkflowFactoryResult;
export declare function adapterIdsForComposition(manifest: WorkflowManifest): readonly AdapterId[];
export type ChatWorkflowFactoryResult = WorkflowFactoryResult & {
    chatExecutable: boolean;
    chatReadiness: WorkflowChatReadinessCertification;
};
/**
 * Factory-level chat execution gate.
 *
 * Static workflow composition is necessary but not sufficient: a workflow is
 * chat-executable only when its manifest, runtime policy contract, required
 * gates/fields/documents, and actual connector tool surface all agree.
 */
export declare function composeWorkflowForChat(input: {
    manifest: WorkflowManifest;
    runtimePolicy: WorkflowRuntimePolicy | null;
    availableTools: ReadonlySet<string> | readonly string[];
}): ChatWorkflowFactoryResult;
//# sourceMappingURL=workflow-factory.d.ts.map