export function routeModel(providers, policy) {
    const candidates = providers.filter(p => p.classes.includes(policy.requiredClass) && (!policy.requireHealthy || p.healthy) && (!policy.allowedProviders || policy.allowedProviders.includes(p.id)));
    if (!candidates.length)
        throw new Error(`No model provider satisfies ${policy.requiredClass}`);
    return [...candidates].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0))[0];
}
//# sourceMappingURL=model-routing.js.map