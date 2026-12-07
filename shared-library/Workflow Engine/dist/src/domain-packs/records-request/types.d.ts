export type RecordsRequestDeliveryMethod = "certified_mail" | "registered_mail" | "first_class_mail" | "email" | "portal" | "in_person" | "other";
export type RecordsRequestLifecycleStageId = "draft_request" | "review" | "approve" | "send" | "log_request" | "log_response" | "proof";
export interface RecordsRequestLifecycleStage {
    id: RecordsRequestLifecycleStageId;
    name: string;
    description: string;
    dependsOn: readonly RecordsRequestLifecycleStageId[];
    usesAI: boolean;
    requiresHumanApproval: boolean;
    consequential: boolean;
}
/**
 * Domain-level lifecycle migrated from the mature FairProcess public-records
 * workflow. Execution, approval, mailing, and proof remain owned by the shared
 * MailMyPDF workflow/runtime packages.
 */
export declare const RECORDS_REQUEST_LIFECYCLE: readonly RecordsRequestLifecycleStage[];
export interface RecordsRequestAuthorityProfile {
    id: string;
    name: string;
    requestCitation?: string;
    withholdingInstruction?: string;
    responseTimingDescription?: string;
}
export declare const CALIFORNIA_CPRA_PROFILE: RecordsRequestAuthorityProfile;
export interface RecordsRequestDraftInput {
    recordsSought: string;
    agency?: string;
    recipient?: string;
    caseReference?: string;
    propertyReference?: string;
    dateRange?: string;
    priorRequestDates?: readonly string[];
    preferredFormat?: string;
    authority?: RecordsRequestAuthorityProfile;
    additionalInstructions?: readonly string[];
}
export interface RecordsRequestDraft {
    subject: string;
    body: string;
    openQuestions: readonly string[];
}
export interface RecordsRequestEvent {
    type: "records_request_sent" | "records_response_received" | "records_response_not_received";
    occurredOn: string;
    data: Readonly<Record<string, unknown>>;
}
export interface RecordsRequestTrackingResult {
    ok: boolean;
    event?: RecordsRequestEvent;
    error?: string;
}
//# sourceMappingURL=types.d.ts.map