import type { WorkflowManifest } from "./workflow-manifest.js";
import type { WorkflowRuntimePolicy } from "./matter-runtime-server.js";
import type { WorkflowRuntimeChatContract } from "./workflow-chat-contract.js";
export declare const WORKFLOW_CHAT_READINESS_VERSION: "mailmypdf.chat-readiness/v1";
export type WorkflowChatReadinessDiagnosticCode = "RUNTIME_CHAT_CONTRACT_MISSING" | "SOURCE_DOCUMENT_CONTRACT_MISMATCH" | "REQUEST_FIRST_ANALYSIS_MISSING" | "MANIFEST_FIELD_UNBOUND" | "RUNTIME_FIELD_NOT_IN_MANIFEST" | "FIELD_REQUIREDNESS_MISMATCH" | "DUPLICATE_RUNTIME_FIELD_BINDING" | "UNSUPPORTED_CONNECTOR_FIELD_BINDING" | "REQUIRED_GATE_NOT_ENFORCED" | "UNKNOWN_ENFORCED_GATE" | "CONNECTOR_TOOL_MISSING";
export type WorkflowChatReadinessDiagnostic = Readonly<{
    code: WorkflowChatReadinessDiagnosticCode;
    message: string;
    fieldId?: string;
    gateId?: string;
    toolName?: string;
}>;
export type WorkflowChatReadinessCertification = Readonly<{
    schemaVersion: typeof WORKFLOW_CHAT_READINESS_VERSION;
    workflowId: string;
    certified: boolean;
    requiredTools: readonly string[];
    diagnostics: readonly WorkflowChatReadinessDiagnostic[];
}>;
export declare function requiredConnectorToolsForWorkflow(manifest: WorkflowManifest, contract: WorkflowRuntimeChatContract): readonly string[];
export declare function certifyWorkflowChatReadiness(input: {
    manifest: WorkflowManifest;
    runtimePolicy: WorkflowRuntimePolicy | null;
    availableTools: ReadonlySet<string> | readonly string[];
}): WorkflowChatReadinessCertification;
//# sourceMappingURL=chat-readiness.d.ts.map