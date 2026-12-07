import type { JurisdictionRuleResult, RuleAuthorityReference } from "./types.js";
export type JurisdictionRuleFamily = "ucc-debtor-name" | "ucc-governing-law" | "ucc-filing-location" | "ucc-attachment" | "ucc-perfection" | "ucc-priority" | "ucc-exception" | "ucc-lifecycle";
export interface JurisdictionRulePack<T = unknown> {
    id: string;
    family: JurisdictionRuleFamily;
    jurisdiction: string;
    status: "draft" | "active" | "retired";
    effectiveFrom: string;
    effectiveTo?: string;
    authorityRefs: readonly RuleAuthorityReference[];
    value: T;
}
export interface JurisdictionRuleRegistry {
    packs: readonly JurisdictionRulePack[];
    resolve<T = unknown>(input: {
        family: JurisdictionRuleFamily;
        jurisdiction: string;
        asOf: string;
    }): JurisdictionRuleResult<T>;
}
export declare function validateJurisdictionRulePack(pack: JurisdictionRulePack): string[];
export declare function createJurisdictionRuleRegistry(inputPacks: readonly JurisdictionRulePack[]): JurisdictionRuleRegistry;
//# sourceMappingURL=registry.d.ts.map