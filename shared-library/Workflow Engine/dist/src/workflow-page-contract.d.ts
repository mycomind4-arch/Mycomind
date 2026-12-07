export type WorkflowPageMaturity = "placeholder" | "authority-draft" | "source-verified" | "workflow-wired" | "gold" | "production-verified";
export type AuthoritySectionId = "overview" | "when-to-use" | "when-not-to-use" | "official-sources" | "deadlines" | "documents" | "information" | "evidence" | "how-it-works" | "issues" | "requirements" | "common-mistakes" | "scenarios" | "checklists" | "templates" | "faq" | "glossary" | "related-workflows" | "execution" | "mailing-proof" | "freshness";
export declare const WORKFLOW_AUTHORITY_SECTIONS: readonly AuthoritySectionId[];
export interface WorkflowAuthorityPage {
    workflowId: string;
    vertical: string;
    pipeline: string;
    title: string;
    canonicalPath: string;
    primaryIntent: string;
    maturity: WorkflowPageMaturity;
    authoritySections: readonly AuthoritySectionId[];
    officialSources: readonly string[];
    relatedWorkflows: readonly string[];
    sourceLastReviewed?: string;
    contentOwner?: string;
    disclaimer?: string;
}
export declare function isAuthorityPageReady(page: WorkflowAuthorityPage): boolean;
export declare function canClaimSourceVerified(page: WorkflowAuthorityPage): boolean;
//# sourceMappingURL=workflow-page-contract.d.ts.map