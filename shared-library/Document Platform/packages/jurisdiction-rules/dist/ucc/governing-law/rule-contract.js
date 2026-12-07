export function resolveUccGoverningLawRule(input) {
    return input.registry.resolve({
        family: "ucc-governing-law",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
//# sourceMappingURL=rule-contract.js.map