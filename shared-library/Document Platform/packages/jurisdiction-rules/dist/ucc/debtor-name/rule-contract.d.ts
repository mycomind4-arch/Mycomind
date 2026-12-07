import type { JurisdictionRuleRegistry } from "../../registry.js";
import type { JurisdictionRuleResult } from "../../types.js";
export interface UccDebtorNameRuleData {
    debtorType: string;
    controllingSourceDescription: string;
    requiredSourceKinds?: readonly string[];
    notes?: readonly string[];
}
export declare function resolveUccDebtorNameRule(input: {
    registry: JurisdictionRuleRegistry;
    jurisdiction: string;
    asOf: string;
}): JurisdictionRuleResult<UccDebtorNameRuleData>;
//# sourceMappingURL=rule-contract.d.ts.map