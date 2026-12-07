import { createJurisdictionRuleRegistry, } from "../../registry.js";
export function resolveUccFilingLocationRule(input) {
    return input.registry.resolve({
        family: "ucc-filing-location",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
export function createEmptyUccFilingLocationRegistry() {
    return createJurisdictionRuleRegistry([]);
}
//# sourceMappingURL=rule-contract.js.map