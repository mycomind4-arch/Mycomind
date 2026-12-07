import { type JurisdictionRuleRegistry } from "../../registry.js";
import type { JurisdictionRuleResult } from "../../types.js";
export interface UccFilingLocationRuleData {
    debtorType: string;
    locationBasis: string;
    filingOfficeId: string;
    filingOfficeLabel: string;
    requiredFacts?: readonly string[];
    notes?: readonly string[];
}
export declare function resolveUccFilingLocationRule(input: {
    registry: JurisdictionRuleRegistry;
    jurisdiction: string;
    asOf: string;
}): JurisdictionRuleResult<UccFilingLocationRuleData>;
export declare function createEmptyUccFilingLocationRegistry(): JurisdictionRuleRegistry;
//# sourceMappingURL=rule-contract.d.ts.map