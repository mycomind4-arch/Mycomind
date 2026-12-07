import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
export declare const RECORDS_REQUEST_VERTICAL_ID = "records-request";
export declare const RECORDS_REQUEST_RUNTIME_WORKFLOW_IDS: readonly ("agency-records-request" | "government-documents-request" | "open-records-request" | "public-information-request" | "public-records-request")[];
export type RecordsRequestRuntimeWorkflowId = string;
export declare function createRecordsRequestRuntimePolicy(workflowId: RecordsRequestRuntimeWorkflowId): WorkflowRuntimePolicy;
export declare function getRecordsRequestRuntimePolicy(workflowId: string): WorkflowRuntimePolicy | null;
//# sourceMappingURL=runtime-policy.d.ts.map