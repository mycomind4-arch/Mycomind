import type { JurisdictionRuleRegistry } from "../../registry.js";
import type { JurisdictionRuleResult } from "../../types.js";
export type UccPerfectionMethod = "filing" | "possession" | "control" | "certificate-of-title" | "automatic" | "other";
export interface UccPerfectionRuleData {
    collateralClass: string;
    allowedMethods: readonly UccPerfectionMethod[];
    requiredConditions?: readonly string[];
    notes?: readonly string[];
}
export declare function resolveUccPerfectionRule(input: {
    registry: JurisdictionRuleRegistry;
    jurisdiction: string;
    asOf: string;
}): JurisdictionRuleResult<UccPerfectionRuleData>;
//# sourceMappingURL=rule-contract.d.ts.map