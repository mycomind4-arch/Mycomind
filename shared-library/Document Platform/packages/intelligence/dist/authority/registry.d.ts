export type AuthorityRuleType = "deadline" | "required_form" | "recipient" | "procedure" | "document_requirement" | "submission_method" | "identity" | "entity_classification" | "capacity" | "authority_to_act" | "ownership" | "obligation" | "party_role" | "jurisdiction" | "source_authority" | "other";
export type AuthorityJurisdiction = {
    country: string;
    state?: string;
    county?: string;
    city?: string;
};
export type AuthoritySource = {
    id: string;
    title: string;
    issuer: string;
    url: string;
    revision?: string;
    retrievedAt: string;
    effectiveFrom?: string;
    effectiveTo?: string;
    sha256?: string;
};
export type AuthoritativeRule<Value = unknown> = {
    id: string;
    type: AuthorityRuleType;
    workflowIds: readonly string[];
    jurisdiction: AuthorityJurisdiction;
    source: AuthoritySource;
    value: Value;
    notes?: readonly string[];
};
export type AuthorityRuleQuery = {
    workflowId: string;
    type?: AuthorityRuleType;
    jurisdiction: AuthorityJurisdiction;
    onDate?: string;
};
/**
 * Purpose-scoped authority rules extend the same provenance/effective-date
 * registry beyond a single workflow. This is the preferred shape for shared
 * engines such as identity, capacity, ownership, jurisdiction, and filing
 * analysis that can be reused by many workflows.
 */
export type PurposeAuthoritativeRule<Value = unknown> = {
    id: string;
    type: AuthorityRuleType;
    purposes: readonly string[];
    jurisdiction: AuthorityJurisdiction;
    source: AuthoritySource;
    value: Value;
    notes?: readonly string[];
};
export type PurposeAuthorityRuleQuery = {
    purpose: string;
    type?: AuthorityRuleType;
    jurisdiction: AuthorityJurisdiction;
    onDate?: string;
};
export declare function createAuthorityRegistry<const Rules extends readonly AuthoritativeRule[]>(rules: Rules): Rules;
export declare function resolveAuthorityRules<Value = unknown>(registry: readonly AuthoritativeRule<Value>[], query: AuthorityRuleQuery): AuthoritativeRule<Value>[];
export declare function requireSingleAuthorityRule<Value = unknown>(registry: readonly AuthoritativeRule<Value>[], query: AuthorityRuleQuery): AuthoritativeRule<Value>; /**
 * Build an immutable registry of purpose-scoped rules.
 *
 * Purpose-scoped rules use the same jurisdiction, effective-date, and
 * authoritative-source semantics as workflow-scoped rules, but are reusable
 * across any number of workflows.
 */
export declare function createPurposeAuthorityRegistry<const Rules extends readonly PurposeAuthoritativeRule[]>(rules: Rules): Rules;
export declare function resolvePurposeAuthorityRules<Value = unknown>(registry: readonly PurposeAuthoritativeRule<Value>[], query: PurposeAuthorityRuleQuery): PurposeAuthoritativeRule<Value>[];
export declare function requireSinglePurposeAuthorityRule<Value = unknown>(registry: readonly PurposeAuthoritativeRule<Value>[], query: PurposeAuthorityRuleQuery): PurposeAuthoritativeRule<Value>;
//# sourceMappingURL=registry.d.ts.map