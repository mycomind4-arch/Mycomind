export function resolveUccAttachmentRule(input) {
    return input.registry.resolve({
        family: "ucc-attachment",
        jurisdiction: input.jurisdiction,
        asOf: input.asOf,
    });
}
//# sourceMappingURL=rule-contract.js.map