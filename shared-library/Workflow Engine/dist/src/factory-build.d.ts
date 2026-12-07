import { type WorkflowMaterializationSpec, type WorkflowStartTemplate } from "./workflow-materialization.js";
export type ReviewedNoticeResponseOption = Readonly<{
    value: string;
    label: string;
}>;
export type ReviewedSsaReconsiderationProfile = Readonly<{
    program: "SSDI" | "SSI";
    primaryDocumentId: string;
    primaryDocumentLabel: string;
    extractionSchema: string;
}>;
export type ReviewedNoticeResponseProfile = Readonly<{
    domain: "tax";
    noticeLabel: string;
    primaryDocumentId: string;
    primaryDocumentLabel: string;
    extractionSchema: string;
    sourcePurpose: string;
    responseModeLabel: string;
    responseModes: readonly ReviewedNoticeResponseOption[];
    evidenceKinds: readonly ReviewedNoticeResponseOption[];
    explanationRequiredModes: readonly string[];
    explanationLabel: string;
    explanationHint: string;
    requestedActionDefault: string;
    analysisInstructions: string;
    draftInstructions: string;
}>;
export type ReviewedFactoryTemplateRequest = Readonly<{
    id: string;
    label: string;
    startTemplate: WorkflowStartTemplate;
    authority?: WorkflowMaterializationSpec["authority"];
    legacyGoldId?: string;
    /** Upgrade an existing catalog-only canonical workflow in place. */
    adoptExisting?: boolean;
    /**
     * Authority-sensitive Notice Respond builds require a reviewer-authored
     * family profile before the machine executor may materialize them.
     *
     * Optional at the type level only so durable v1 jobs created before the
     * profile adapter continue to restore. The Notice Respond executor refuses
     * to run when this profile is absent.
     */
    noticeProfile?: ReviewedNoticeResponseProfile;
    /**
     * SSA reconsideration builds preserve reviewer-authored source-document
     * identity and program selection. Appeal stage, decision basis, deadlines,
     * recipient, and required forms continue to come from the certified runtime
     * and source notice analysis.
     */
    ssaProfile?: ReviewedSsaReconsiderationProfile;
}>;
export type ReviewedFactoryBuildPlan = Readonly<{
    request: ReviewedFactoryTemplateRequest;
    spec: WorkflowMaterializationSpec;
    canonicalId: string;
    sectionId: string;
    slug: string;
    filePaths: readonly string[];
}>;
/**
 * Validate and deep-freeze a reviewer-authored Notice Respond profile.
 * No legal rules, deadlines, authorities, addresses, or remedies are inferred
 * here; the factory only persists the exact reviewed profile.
 */
export declare function normalizeReviewedSsaReconsiderationProfile(value: unknown, workflowId?: string): ReviewedSsaReconsiderationProfile;
export declare function normalizeReviewedNoticeResponseProfile(value: unknown): ReviewedNoticeResponseProfile;
export declare function buildReviewedFactoryTemplatePlan(request: ReviewedFactoryTemplateRequest): ReviewedFactoryBuildPlan;
//# sourceMappingURL=factory-build.d.ts.map