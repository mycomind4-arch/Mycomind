export function resolveUccPriorityRule(input) {
    return input.registry.resolve({
        family: "ucc-priority",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
//# sourceMappingURL=rule-contract.js.map