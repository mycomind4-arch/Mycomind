export type BenefitsDraftingPolicy = {
    requiredGrounding: readonly string[];
    requiredDistinctions: readonly string[];
    validationChecks: readonly string[];
    forbiddenClaims: readonly string[];
};
/**
 * Shared Benefits Appeal drafting policy salvaged from the legacy workflow
 * engine without copying its repeated per-workflow prompt table.
 *
 * Workflow manifests may add program-specific requirements, but they should not
 * weaken these baseline rules.
 */
export declare const BENEFITS_DRAFTING_POLICY: BenefitsDraftingPolicy;
/**
 * Produces the stable baseline instructions that a workflow-specific prompt can
 * append to, rather than each Benefits workflow maintaining its own copy.
 */
export declare function benefitsDraftingInstructions(): string;
//# sourceMappingURL=drafting-policy.d.ts.map