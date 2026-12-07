import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
/**
 * Runtime policy for an immigration filing cover letter.
 *
 * The cover letter accompanies a filing; it is not the filing. Drafting is
 * constrained to user-confirmed filing details, and a packet cannot be built
 * unless the filing itself travels in it.
 */
export declare const IMMIGRATION_COVER_LETTER_WORKFLOW_ID = "immigration-filing-cover-letter";
export declare const USCIS_RFE_RESPONSE_WORKFLOW_ID = "uscis-rfe-response";
export declare const I485_RFE_RESPONSE_WORKFLOW_ID = "i-485-rfe-response";
export declare const H1B_RFE_RESPONSE_WORKFLOW_ID = "h-1b-rfe-response";
export declare const EB1_RFE_RESPONSE_WORKFLOW_ID = "eb-1-rfe-response";
export declare const IMMIGRATION_MAIL_VERTICAL_ID = "immigration-mail";
export declare const immigrationFilingCoverLetterRuntimePolicy: WorkflowRuntimePolicy;
export declare const uscisRfeResponseRuntimePolicy: WorkflowRuntimePolicy;
export declare function getImmigrationRuntimePolicy(workflowId: string): WorkflowRuntimePolicy | null;
//# sourceMappingURL=cover-letter-runtime-policy.d.ts.map