export type WorkflowId = `${string}/${string}`;
export type CanonicalWorkflowMaturity = "catalog" | "source-verified" | "domain-ready" | "executable";
export type RuntimePolicyFamily = "insurance-appeal" | "ssa-reconsideration" | "immigration-cover-letter" | "records-request" | "notice-response" | "private-office";
export type WorkflowExecutionBinding = Readonly<{
    entry: "workspace-start" | "public-start";
    /** Separate, explicit verification for an authority-page execution CTA. */
    verified?: boolean;
    definition?: "step-workflow";
} & ({
    kind: "platform";
    policyFamily: RuntimePolicyFamily;
} | {
    kind: "local";
})>;
export type WorkflowSeed = Readonly<{
    id: string;
    label: string;
    execution?: WorkflowExecutionBinding;
    authority?: Readonly<{
        module: string;
        reviewedAt: string;
    }>;
    legacyGoldId?: string;
}>;
export type WorkflowDefinition = Readonly<{
    id: WorkflowId;
    sectionId: string;
    slug: string;
    label: string;
    publicHref: `/${string}`;
    workspaceHref: `/${string}`;
    topLevelPath: string;
    maturity: CanonicalWorkflowMaturity;
    execution: WorkflowExecutionBinding | null;
    executionHref: `/${string}` | null;
    authority: WorkflowSeed["authority"] | null;
    legacyGoldId: string | null;
}>;
/** Validate authored metadata, then derive every path and maturity label once. */
export declare function buildCanonicalWorkflowRegistry(input: readonly WorkflowSeed[]): readonly WorkflowDefinition[];
export declare const WORKFLOW_REGISTRY: readonly Readonly<{
    id: WorkflowId;
    sectionId: string;
    slug: string;
    label: string;
    publicHref: `/${string}`;
    workspaceHref: `/${string}`;
    topLevelPath: string;
    maturity: CanonicalWorkflowMaturity;
    execution: WorkflowExecutionBinding | null;
    executionHref: `/${string}` | null;
    authority: WorkflowSeed["authority"] | null;
    legacyGoldId: string | null;
}>[];
export declare const WORKFLOW_REGISTRY_COUNT: number;
export declare function workflowById(id: string | undefined): WorkflowDefinition | null;
export declare function workflowByRuntimeId(id: string): WorkflowDefinition | null;
export declare function workflowByPublicPath(path: string): WorkflowDefinition | null;
export declare function workflowByWorkspacePath(path: string): WorkflowDefinition | null;
export declare function workflowsForSection(sectionId: string | undefined): readonly WorkflowDefinition[];
export declare function canonicalWorkflowId(sectionId: string, slug: string): WorkflowId;
/** Deterministic compatibility artifact. Test results require separate evidence. */
export declare function projectWorkflowInventory(): {
    generatedFrom: string;
    total: number;
    workflows: {
        id: `${string}/${string}`;
        vertical: string;
        route: `/${string}`;
        maturity: CanonicalWorkflowMaturity;
        hasGoldContent: boolean;
        hasApiEndpoint: boolean;
        sourceVerified: boolean;
        testStatus: string;
        lastReviewed: string | null;
    }[];
};
//# sourceMappingURL=canonical-workflow-registry.d.ts.map