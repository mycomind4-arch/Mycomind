export function resolveUccDebtorNameRule(input) {
    return input.registry.resolve({
        family: "ucc-debtor-name",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
//# sourceMappingURL=rule-contract.js.map