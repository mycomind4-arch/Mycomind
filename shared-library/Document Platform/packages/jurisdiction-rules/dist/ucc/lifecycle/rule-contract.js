export function resolveUccLifecycleRule(input) {
    return input.registry.resolve({
        family: "ucc-lifecycle",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
//# sourceMappingURL=rule-contract.js.map