/**
 * Read-only graduation planning for the Workflow Factory.
 *
 * A chat-certified manifest verifies declarative tool/field/gate contracts.
 * It is NOT an end-to-end acceptance test, a deployment certificate, or proof
 * of an actual payment or physical mailing. Keep those signals separate.
 */
export declare const REFERENCE_JOURNEYS: readonly [{
    readonly id: "conversational-letter";
    readonly label: "Conversational letter mailing";
    readonly workflowId: null;
    readonly requiredTools: readonly ["prepare_conversational_letter", "review_direct_pdf_mail", "approve_direct_pdf_mail", "get_payment_readiness", "prepare_direct_pdf_checkout", "charge_and_send_direct_pdf_mail", "get_order_status"];
    readonly acceptanceTestPaths: readonly ["mailmypdf/tests/mcp-conversational-letter-e2e-harness.test.mjs", "mailmypdf/tests/mcp-direct-mail.test.ts"];
    readonly nextAcceptance: "Run the draft, immutable PDF/envelope review, approval, sandbox charge, Lob submission, status and proof-of-mailing scenario.";
}, {
    readonly id: "cp14-response";
    readonly label: "IRS CP14 response";
    readonly workflowId: "notice-respond/cp14-response";
    readonly requiredTools: readonly [];
    readonly acceptanceTestPaths: readonly ["mailmypdf/tests/notice-workflow-factory.test.ts", "mailmypdf/tests/workflow-runtime.test.ts"];
    readonly nextAcceptance: "Verify notice intake, source extraction, required fact review, correct letter and exhibits, approval-bound payment and tracked mailing.";
}, {
    readonly id: "public-records-request";
    readonly label: "Public records request";
    readonly workflowId: "records-request/public-records-request";
    readonly requiredTools: readonly [];
    readonly acceptanceTestPaths: readonly ["mailmypdf/tests/records-request-draft-runtime.test.ts", "mailmypdf/tests/mcp-connector.test.ts"];
    readonly nextAcceptance: "Verify request-first intake, agency and jurisdiction review, exemptions, response deadline, exact packet, approval, and mailing evidence.";
}];
export type FactoryMilestone = "certify-chat-contract" | "register-chat-contract" | "connect-domain-runtime" | "build-runtime";
export type FactoryQueueItem = Readonly<{
    id: string;
    label: string;
    sectionId: string;
    maturity: string;
    priority: number;
    milestone: FactoryMilestone;
    diagnosticCodes: readonly string[];
    nextAction: string;
}>;
/** Deterministic per-workflow backlog; never mutates repository or customer data. */
export declare function buildFactoryGraduationReport(availableTools: ReadonlySet<string> | readonly string[]): Readonly<{
    schemaVersion: "mailmypdf.factory-graduation/v1";
    summary: Readonly<{
        total: number;
        platformRuntimeRegistered: number;
        localIntakes: number;
        chatContractCertified: number;
        awaitingGraduation: number;
        referenceContractsReady: number;
        referencesTotal: number;
    }>;
    references: readonly Readonly<{
        id: "cp14-response" | "public-records-request" | "conversational-letter";
        label: "Conversational letter mailing" | "IRS CP14 response" | "Public records request";
        workflowId: "notice-respond/cp14-response" | "records-request/public-records-request" | null;
        workspaceHref: `/${string}` | null;
        contractReady: boolean;
        contractEvidence: "manifest-chat-certification" | "tool-surface-only";
        missingTools: readonly ("get_order_status" | "prepare_conversational_letter" | "review_direct_pdf_mail" | "approve_direct_pdf_mail" | "get_payment_readiness" | "prepare_direct_pdf_checkout" | "charge_and_send_direct_pdf_mail")[];
        diagnostics: readonly (Readonly<{
            code: import("./chat-readiness.js").WorkflowChatReadinessDiagnosticCode;
            message: string;
            fieldId?: string;
            gateId?: string;
            toolName?: string;
        }> | import("./workflow-factory.js").FactoryDiagnostic)[];
        acceptance: "not-verified-by-this-report";
        liveFulfillment: "not-verified-by-this-report";
        acceptanceTestPaths: readonly ["mailmypdf/tests/mcp-conversational-letter-e2e-harness.test.mjs", "mailmypdf/tests/mcp-direct-mail.test.ts"] | readonly ["mailmypdf/tests/notice-workflow-factory.test.ts", "mailmypdf/tests/workflow-runtime.test.ts"] | readonly ["mailmypdf/tests/records-request-draft-runtime.test.ts", "mailmypdf/tests/mcp-connector.test.ts"];
        nextAcceptance: "Run the draft, immutable PDF/envelope review, approval, sandbox charge, Lob submission, status and proof-of-mailing scenario." | "Verify notice intake, source extraction, required fact review, correct letter and exhibits, approval-bound payment and tracked mailing." | "Verify request-first intake, agency and jurisdiction review, exemptions, response deadline, exact packet, approval, and mailing evidence.";
    }>[];
    queue: readonly Readonly<{
        id: string;
        label: string;
        sectionId: string;
        maturity: string;
        priority: number;
        milestone: FactoryMilestone;
        diagnosticCodes: readonly string[];
        nextAction: string;
    }>[];
}>;
//# sourceMappingURL=factory-graduation.d.ts.map