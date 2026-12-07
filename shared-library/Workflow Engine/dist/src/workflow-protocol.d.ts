import type { WorkflowFieldManifest } from "./workflow-fields.js";
import type { WorkflowDocumentRequirement, WorkflowManifest } from "./workflow-manifest.js";
import type { WorkflowMatterDocument, WorkflowMatterRecord } from "./matter-runtime-client.js";
import type { WorkflowRuntimeChatContract } from "./workflow-chat-contract.js";
export declare const WORKFLOW_PROTOCOL_VERSION: "mailmypdf.workflow/v1";
export type WorkflowProtocolActionKind = "document_upload" | "document_status" | "analysis" | "structured_input" | "draft_generation" | "draft_review" | "packet_preview" | "checkout" | "tracking" | "complete";
export type WorkflowProtocolAction = Readonly<{
    id: string;
    kind: WorkflowProtocolActionKind;
    toolName: string | null;
    title: string;
    prompt: string;
    requiresUserInput: boolean;
    requiresExplicitConsent: boolean;
    idempotencyRequired: boolean;
    consequential: boolean;
    arguments: Readonly<Record<string, unknown>>;
    fields?: readonly WorkflowFieldManifest[];
}>;
export type WorkflowProtocolDefinition = Readonly<{
    workflowId: string;
    title: string;
    primaryDocument: WorkflowDocumentRequirement | null;
    primaryDocumentRequired: boolean;
    packetRecipientField: WorkflowFieldManifest | null;
    analysisRequired: boolean;
    inputRequired: boolean;
    inputFields: readonly WorkflowFieldManifest[];
    requiresDraft: boolean;
    requiresMailing: boolean;
}>;
export type WorkflowProtocolState = Readonly<{
    schemaVersion: typeof WORKFLOW_PROTOCOL_VERSION;
    matterId: string;
    workflowId: string;
    sectionId: string;
    matterStatus: string;
    progress: Readonly<{
        sourceDocumentReady: boolean;
        analysisReady: boolean;
        inputReady: boolean;
        draftReady: boolean;
        approvalReady: boolean;
        orderReady: boolean;
    }>;
    blockers: readonly string[];
    nextActions: readonly WorkflowProtocolAction[];
}>;
/**
 * Converts the canonical workflow manifest into the small contract an LLM needs
 * to collect facts and advance a matter. It intentionally contains no user
 * values and no provider-specific state.
 */
export declare function workflowProtocolDefinitionFromManifest(manifest: WorkflowManifest, runtimeContract?: WorkflowRuntimeChatContract): WorkflowProtocolDefinition;
/** Generation is transient: the user must review the text before it is saved. */
export declare function generatedDraftReviewAction(matterId: string): WorkflowProtocolAction;
/**
 * Deterministic, side-effect-free state reducer for chat/connector clients.
 * The runtime remains authoritative; an LLM may describe these actions but
 * must not invent later steps or bypass a missing prerequisite.
 */
export declare function deriveWorkflowProtocolState(input: {
    matter: WorkflowMatterRecord;
    documents: readonly WorkflowMatterDocument[];
    definition: WorkflowProtocolDefinition;
    analysisPresent: boolean;
    inputPresent: boolean;
    draftPresent: boolean;
    approvalPresent: boolean;
    orderPresent: boolean;
}): WorkflowProtocolState;
//# sourceMappingURL=workflow-protocol.d.ts.map