export function resolveUccPerfectionRule(input) {
    return input.registry.resolve({
        family: "ucc-perfection",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
//# sourceMappingURL=rule-contract.js.map