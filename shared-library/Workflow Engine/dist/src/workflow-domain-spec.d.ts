import type { WorkflowManifest } from "./workflow-manifest.js";
export type WorkflowAuthoritySourceType = "official_agency" | "regulation" | "statute" | "court_rule" | "form_instructions" | "official_manual" | "other_official";
export interface WorkflowAuthoritySource {
    id: string;
    title: string;
    publisher: string;
    url: string;
    sourceType: WorkflowAuthoritySourceType;
    reviewedAt: string;
    jurisdiction?: string;
}
export type WorkflowDomainRuleKind = "requirement" | "deadline" | "eligibility" | "evidence" | "drafting" | "submission";
export interface WorkflowDomainRule {
    id: string;
    label: string;
    kind: WorkflowDomainRuleKind;
    description: string;
    severity: "blocking" | "warning" | "informational";
    authoritySourceIds: readonly string[];
}
export interface WorkflowEvidenceRequirement {
    id: string;
    label: string;
    description: string;
    required: boolean;
    acceptedDocumentKinds?: readonly string[];
    supportsRuleIds?: readonly string[];
}
export type WorkflowAiTaskKind = "classify" | "extract" | "analyze" | "research" | "draft" | "validate";
export interface WorkflowAiTaskSpec {
    id: string;
    kind: WorkflowAiTaskKind;
    promptVersion: string;
    purpose: string;
    instruction: string;
    sourcePolicy: "document_only" | "matter_record" | "authority_grounded";
    outputSchemaId?: string;
    requiresHumanConfirmation?: boolean;
}
export interface WorkflowDraftingSpec {
    purpose: string;
    templateId: string;
    tone: string;
    requiresSourceBackedClaims: boolean;
    prohibitedClaims: readonly string[];
    requiredSections?: readonly string[];
}
export interface WorkflowDomainSpec {
    workflowId: string;
    version: number;
    authoritySources: readonly WorkflowAuthoritySource[];
    authorityMaxAgeDays: number;
    extractionSchemaIds: readonly string[];
    rules: readonly WorkflowDomainRule[];
    evidenceRequirements: readonly WorkflowEvidenceRequirement[];
    aiTasks: readonly WorkflowAiTaskSpec[];
    drafting?: WorkflowDraftingSpec;
}
export type WorkflowDomainCertificationIssue = {
    code: "invalid_domain_spec" | "manifest_mismatch" | "missing_extraction_schema" | "missing_authority" | "stale_authority" | "missing_deadline_rule" | "missing_requirement_rule" | "missing_evidence_definition" | "missing_ai_task" | "missing_drafting_spec";
    message: string;
};
export type WorkflowDomainCertification = {
    workflowId: string;
    issues: readonly WorkflowDomainCertificationIssue[];
    authorityStaleSourceIds: readonly string[];
    ready: boolean;
};
export declare function validateWorkflowDomainSpec(spec: WorkflowDomainSpec): string[];
export declare function staleAuthoritySourceIds(spec: WorkflowDomainSpec, now?: string | Date): string[];
export declare function certifyWorkflowDomain(manifest: WorkflowManifest, spec: WorkflowDomainSpec, now?: string | Date): WorkflowDomainCertification;
export declare function defineWorkflowDomainSpec(spec: WorkflowDomainSpec): Readonly<WorkflowDomainSpec>;
//# sourceMappingURL=workflow-domain-spec.d.ts.map