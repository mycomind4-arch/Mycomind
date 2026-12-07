export function resolveUccExceptionRule(input) {
    return input.registry.resolve({
        family: "ucc-exception",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
//# sourceMappingURL=rule-contract.js.map