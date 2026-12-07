import type { AdapterId } from "../../adapter-registry.js";
import { type DefinedWorkflow } from "../../define-workflow.js";
import type { WorkflowManifest, WorkflowMaturity } from "../../workflow-manifest.js";
export declare const INSURANCE_APPEAL_REQUIRED_CAPABILITIES: readonly ["identity", "matterState", "security", "secureUpload", "documentStorage", "documentScanning", "retention", "classification", "extraction", "visionAnalysis", "aiExecution", "understand", "facts", "provenance", "deadlines", "findings", "contradictions", "discrepancies", "requirements", "evidence", "research", "risk", "strategy", "draft", "draftProvenance", "validation", "blockingGate", "humanReview", "approval", "pdfGeneration", "packetAssembly", "pricing", "payment", "addressVerification", "mailing", "tracking", "notifications", "proofAudit", "archive", "resilience", "observability", "acceptanceTesting"];
export interface InsuranceAppealManifestOptions {
    workflowId: `appeal-${string}`;
    title: string;
    primaryDocumentId: string;
    primaryDocumentLabel: string;
    extractionSchema: string;
    supportingEvidenceLabel?: string;
    adapters?: readonly AdapterId[];
    maturity?: WorkflowMaturity;
    route?: string;
}
export interface InsuranceAppealManifestProfile extends Omit<InsuranceAppealManifestOptions, "maturity" | "route"> {
}
export declare const INSURANCE_APPEAL_MANIFEST_PROFILES: readonly InsuranceAppealManifestProfile[];
export declare function insuranceAppealManifestProfile(workflowId: string): InsuranceAppealManifestProfile | null;
export declare function createInsuranceAppealManifestForWorkflow(workflowId: string, options?: Pick<InsuranceAppealManifestOptions, "maturity" | "route">): DefinedWorkflow<WorkflowManifest> | null;
/**
 * Build the canonical seven-step insurance appeal contract.
 *
 * The factory intentionally defaults to `wired`, not `executable`. A workflow
 * may be promoted to executable only when its concrete start route, runtime,
 * acceptance coverage, and provider boundaries are actually present.
 */
export declare function createInsuranceAppealManifest(options: InsuranceAppealManifestOptions): DefinedWorkflow<WorkflowManifest>;
//# sourceMappingURL=insurance-manifest.d.ts.map