import type { WorkflowMailingAddress, WorkflowMatterAnalysis, WorkflowMatterDocument, WorkflowMatterRecord, WorkflowMatterSnapshot, WorkflowPacketPreview } from "./matter-runtime-client.js";
import { type WorkflowDraftBasis } from "./draft-basis.js";
import { type ExactPacketApproval } from "./matter-runtime.js";
import type { DraftValidationResult } from "./draft-validator.js";
import type { Cp2000StrategyPlan } from "./domain-packs/notice-response/cp2000-strategy.js";
import type { WorkflowRuntimeChatContract } from "./workflow-chat-contract.js";
export interface WorkflowRuntimeActor {
    id: string;
    scopes: readonly string[];
}
export interface WorkflowRuntimeStoredInput {
    version: number;
    input: Record<string, unknown>;
    createdAt: string;
}
export interface WorkflowRuntimeStoredEvent {
    id: string;
    type: string;
    occurredOn: string;
    data: Readonly<Record<string, unknown>>;
    createdAt: string;
    source: "user" | "provider" | "system";
}
export interface WorkflowRuntimeStoredDraft {
    version: number;
    bodyText: string;
    createdAt: string;
    /**
     * Server-authored snapshot of the exact workflow state this reviewed draft
     * was saved against. Older persisted drafts may lack it and fail closed
     * until they are reviewed and saved again.
     */
    basis?: WorkflowDraftBasis;
}
export interface WorkflowRuntimeStore {
    createMatter(input: {
        ownerId: string;
        workflowId: string;
        verticalId: string;
        createdAt: string;
    }): Promise<WorkflowMatterRecord>;
    loadMatter(ownerId: string, matterId: string): Promise<WorkflowMatterSnapshot | null>;
    replaceDocuments(ownerId: string, matterId: string, documents: readonly WorkflowMatterDocument[]): Promise<readonly WorkflowMatterDocument[]>;
    saveAnalysis(ownerId: string, matterId: string, analysis: WorkflowMatterAnalysis): Promise<void>;
    loadAnalysis(ownerId: string, matterId: string): Promise<WorkflowMatterAnalysis | null>;
    saveInput(ownerId: string, matterId: string, input: Record<string, unknown>): Promise<WorkflowRuntimeStoredInput>;
    loadInput(ownerId: string, matterId: string): Promise<WorkflowRuntimeStoredInput | null>;
    saveDraft(ownerId: string, matterId: string, input: {
        bodyText: string;
        basis: WorkflowDraftBasis;
    }): Promise<WorkflowRuntimeStoredDraft>;
    loadDraft(ownerId: string, matterId: string): Promise<WorkflowRuntimeStoredDraft | null>;
    saveApproval(ownerId: string, matterId: string, approval: ExactPacketApproval): Promise<void>;
    loadApproval(ownerId: string, matterId: string): Promise<ExactPacketApproval | null>;
    /**
     * Optional durable event stream for workflows with post-fulfillment state.
     * Provider/system events must be appended by trusted server integrations,
     * never through the authenticated user-event endpoint below.
     */
    appendEvent?(ownerId: string, matterId: string, event: WorkflowRuntimeStoredEvent): Promise<void>;
    loadEvents?(ownerId: string, matterId: string): Promise<readonly WorkflowRuntimeStoredEvent[]>;
}
export interface WorkflowRuntimeUploadedDocument {
    id: string;
    filename: string;
    sizeBytes: number;
    securityStatus: string;
}
export interface WorkflowRuntimeDocumentGateway {
    upload(input: {
        actor: WorkflowRuntimeActor;
        workflowId: string;
        purpose: string;
        consent: boolean;
        file: File;
    }): Promise<WorkflowRuntimeUploadedDocument>;
    describe(input: {
        actor: WorkflowRuntimeActor;
        documentId: string;
    }): Promise<{
        filename: string;
        mimeType: string | null;
        sizeBytes: number | null;
        pageCount: number | null;
        securityStatus: string;
        usable: boolean;
    }>;
}
export interface WorkflowRuntimeIntelligenceGateway {
    analyze(input: {
        actor: WorkflowRuntimeActor;
        matter: WorkflowMatterSnapshot;
        source: WorkflowMatterDocument;
    }): Promise<Omit<WorkflowMatterAnalysis, "version" | "createdAt">>;
    generateDraft(input: {
        actor: WorkflowRuntimeActor;
        matter: WorkflowMatterSnapshot;
        analysis: WorkflowMatterAnalysis;
        caseInput: WorkflowRuntimeStoredInput;
    }): Promise<{
        bodyText: string;
        model: string;
        validation?: DraftValidationResult;
        strategy?: Cp2000StrategyPlan;
    }>;
}
export interface WorkflowRuntimePacketGateway {
    preview(input: {
        actor: WorkflowRuntimeActor;
        matter: WorkflowMatterSnapshot;
        draft: WorkflowRuntimeStoredDraft;
        documents: readonly WorkflowMatterDocument[];
        mailClass: "standard" | "certified" | "registered";
    }): Promise<WorkflowPacketPreview>;
}
export interface WorkflowRuntimeCheckoutGateway {
    checkout(input: {
        actor: WorkflowRuntimeActor;
        matter: WorkflowMatterSnapshot;
        approval: ExactPacketApproval;
        sender: WorkflowMailingAddress;
    }): Promise<{
        checkoutUrl: string;
        orderId: string;
        packetSha256: string;
        totalCents: number;
    }>;
}
export interface WorkflowRuntimePolicy {
    /** Declarative contract used to certify chat/connector execution. */
    chatContract?: WorkflowRuntimeChatContract;
    validateMatter(input: {
        workflowId: string;
        verticalId: string;
    }): void;
    /** Defaults to true. Request-first workflows may explicitly opt out. */
    requiresSourceDocument?: boolean;
    /**
     * Request-first workflows can deterministically create structured analysis
     * from validated user input. This preserves one downstream analysis contract
     * without fabricating or requiring a source document.
     */
    createAnalysisFromInput?(input: {
        matter: WorkflowMatterSnapshot;
        caseInput: WorkflowRuntimeStoredInput;
    }): WorkflowMatterAnalysis["result"] | Promise<WorkflowMatterAnalysis["result"]>;
    validateAnalysis?(analysis: WorkflowMatterAnalysis): void;
    validateInput(input: Record<string, unknown>, analysis: WorkflowMatterAnalysis | null, matter: WorkflowMatterSnapshot): Record<string, unknown>;
    validateDocumentsBeforeDraft?(documents: readonly WorkflowMatterDocument[], analysis: WorkflowMatterAnalysis): void;
    validateBeforeDraft?(input: {
        matter: WorkflowMatterSnapshot;
        caseInput: WorkflowRuntimeStoredInput;
        analysis: WorkflowMatterAnalysis;
    }): void;
    validateDocumentsBeforePacket?(documents: readonly WorkflowMatterDocument[], analysis: WorkflowMatterAnalysis): void;
    validateBeforePacket?(input: {
        matter: WorkflowMatterSnapshot;
        caseInput: WorkflowRuntimeStoredInput;
        analysis: WorkflowMatterAnalysis;
    }): void;
    /**
     * Validate an event submitted by the authenticated matter owner. Policies
     * must reject provider/system-only events such as actual-send confirmation.
     */
    validateUserEvent?(input: {
        event: Record<string, unknown>;
        matter: WorkflowMatterSnapshot;
        existingEvents: readonly WorkflowRuntimeStoredEvent[];
    }): {
        type: string;
        occurredOn: string;
        data: Readonly<Record<string, unknown>>;
    };
}
export interface WorkflowRuntimeServerDependencies {
    authenticate(request: Request): Promise<WorkflowRuntimeActor | null>;
    store: WorkflowRuntimeStore;
    documents: WorkflowRuntimeDocumentGateway;
    intelligence: WorkflowRuntimeIntelligenceGateway;
    packet: WorkflowRuntimePacketGateway;
    checkout: WorkflowRuntimeCheckoutGateway;
    policyFor(workflowId: string): WorkflowRuntimePolicy | null;
    now?: () => string;
    id?: () => string;
}
/**
 * Framework-independent shared runtime host. A deployment only needs to mount
 * this function at /api/workflow-runtime and provide adapters for auth,
 * persistence, secure documents, AI/intelligence, packet construction, and
 * checkout. Workflow-specific rules remain in the registered policy.
 *
 * Document-first remains the default safety posture. A workflow may opt into
 * request-first execution only by setting requiresSourceDocument=false and
 * supplying createAnalysisFromInput, which produces deterministic structured
 * state from already validated user input.
 */
export declare function createWorkflowRuntimeRequestHandler(deps: WorkflowRuntimeServerDependencies, options?: {
    basePath?: string;
    maxJsonBytes?: number;
    maxMultipartBytes?: number;
}): (request: Request) => Promise<Response>;
//# sourceMappingURL=matter-runtime-server.d.ts.map