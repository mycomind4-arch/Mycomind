import { type WorkflowDefinition } from "../../canonical-workflow-registry.js";
import { type FactoryDiagnostic } from "../../workflow-factory.js";
import type { WorkflowManifest } from "../../workflow-manifest.js";
import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
import { type NoticeResponseWorkflowProfile } from "./profiles.js";
export type NoticeResponseStartConfig = Readonly<{
    workflowId: string;
    backHref: string;
    subtitle: string;
}>;
export type NoticeResponseFactoryArtifact = Readonly<{
    family: "notice-response";
    workflowId: string;
    canonicalId: string;
    profile: NoticeResponseWorkflowProfile;
    canonical: WorkflowDefinition;
    manifest: WorkflowManifest;
    runtimePolicy: WorkflowRuntimePolicy;
    startConfig: NoticeResponseStartConfig;
    diagnostics: readonly FactoryDiagnostic[];
    factoryReady: boolean;
}>;
/**
 * Build the complete static factory artifact for one Notice Respond workflow.
 *
 * This is the family-level seam between a small authored profile and the
 * generated runtime/application contracts. It is intentionally side-effect
 * free and contains no provider clients, credentials, persistence, payments,
 * or fulfillment.
 */
export declare function createNoticeResponseFactoryArtifact(workflowId: string): NoticeResponseFactoryArtifact;
export declare function getNoticeResponseFactoryArtifact(workflowId: string): NoticeResponseFactoryArtifact | null;
/**
 * Host/tool-surface certification is intentionally separate from the static
 * artifact. The same artifact can power web and chat while each host proves
 * that its actual connector surface is sufficient.
 */
export declare function certifyNoticeResponseFactoryArtifactForChat(artifact: NoticeResponseFactoryArtifact, availableTools: ReadonlySet<string> | readonly string[]): import("../../workflow-factory.js").ChatWorkflowFactoryResult;
//# sourceMappingURL=factory-artifact.d.ts.map