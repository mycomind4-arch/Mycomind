export interface RecordsRequestWorkflowProfile {
    workflowId: string;
    title: string;
    recordsSoughtPlaceholder: string;
    contextDocumentLabel?: string;
    supportingContextLabel?: string;
}
export declare const RECORDS_REQUEST_WORKFLOW_PROFILES: readonly [{
    readonly workflowId: "agency-records-request";
    readonly title: "Agency Records Request";
    readonly recordsSoughtPlaceholder: "Describe the agency records, categories, subjects, dates, case or incident references, and other identifiers that will help locate the records.";
}, {
    readonly workflowId: "government-documents-request";
    readonly title: "Government Documents Request";
    readonly recordsSoughtPlaceholder: "Describe the government documents you want using document types, subjects, dates, departments, case numbers, addresses, or other locating details.";
}, {
    readonly workflowId: "open-records-request";
    readonly title: "Open Records Request";
    readonly recordsSoughtPlaceholder: "Describe the open records you want using record types, subjects, dates, departments, case numbers, addresses, or other locating details.";
}, {
    readonly workflowId: "public-information-request";
    readonly title: "Public Information Request";
    readonly recordsSoughtPlaceholder: "Describe the public information or records you want using subjects, dates, departments, record types, references, addresses, or other locating details.";
}, {
    readonly workflowId: "public-records-request";
    readonly title: "Public Records Request";
    readonly recordsSoughtPlaceholder: "Identify the public records you want as specifically as possible: record types, subjects, dates, departments, case numbers, addresses, or other locating details.";
    readonly contextDocumentLabel: "Optional notice, case, or agency context document";
    readonly supportingContextLabel: "Supporting public-records context";
}];
export type RecordsRequestProfileWorkflowId = (typeof RECORDS_REQUEST_WORKFLOW_PROFILES)[number]["workflowId"];
export declare function getRecordsRequestWorkflowProfile(workflowId: string): RecordsRequestWorkflowProfile | null;
//# sourceMappingURL=profiles.d.ts.map