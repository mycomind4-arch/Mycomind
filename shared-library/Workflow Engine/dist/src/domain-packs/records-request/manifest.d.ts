import { type DefinedWorkflow } from "../../define-workflow.js";
import type { WorkflowManifest, WorkflowMaturity } from "../../workflow-manifest.js";
export declare const RECORDS_REQUEST_REQUIRED_CAPABILITIES: readonly ["identity", "matterState", "security", "secureUpload", "documentStorage", "documentScanning", "retention", "classification", "extraction", "visionAnalysis", "aiExecution", "understand", "facts", "provenance", "timeline", "deadlines", "findings", "requirements", "evidence", "research", "strategy", "draft", "draftProvenance", "validation", "blockingGate", "humanReview", "approval", "pdfGeneration", "packetAssembly", "pricing", "payment", "addressVerification", "mailing", "tracking", "notifications", "proofAudit", "archive", "resilience", "observability", "acceptanceTesting"];
export interface RecordsRequestManifestOptions {
    workflowId: string;
    title: string;
    contextDocumentLabel?: string;
    supportingContextLabel?: string;
    route?: string;
    maturity?: WorkflowMaturity;
}
export declare function createRecordsRequestManifest(options: RecordsRequestManifestOptions): DefinedWorkflow<WorkflowManifest>;
//# sourceMappingURL=manifest.d.ts.map