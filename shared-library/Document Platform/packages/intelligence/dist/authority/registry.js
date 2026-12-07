function normalize(value) {
    return (value ?? "").trim().toLowerCase();
}
function jurisdictionMatches(rule, actual) {
    if (normalize(rule.country) !== normalize(actual.country))
        return false;
    if (rule.state && normalize(rule.state) !== normalize(actual.state))
        return false;
    if (rule.county && normalize(rule.county) !== normalize(actual.county))
        return false;
    if (rule.city && normalize(rule.city) !== normalize(actual.city))
        return false;
    return true;
}
function effective(source, dateIso) {
    const date = new Date(dateIso).getTime();
    if (!Number.isFinite(date))
        throw new Error(`Invalid authority query date: ${dateIso}`);
    if (source.effectiveFrom && date < new Date(source.effectiveFrom).getTime())
        return false;
    if (source.effectiveTo && date > new Date(source.effectiveTo).getTime())
        return false;
    return true;
}
function validateAuthoritySource(ruleId, source) {
    if (!source.id.trim() || !source.title.trim() || !source.issuer.trim() || !source.url.trim() || !source.retrievedAt.trim()) {
        throw new Error(`Authority rule ${ruleId} requires complete source metadata.`);
    }
    if (source.sha256 && !/^[a-f0-9]{64}$/i.test(source.sha256)) {
        throw new Error(`Authority source ${source.id} has an invalid SHA-256 value.`);
    }
}
export function createAuthorityRegistry(rules) {
    const ids = new Set();
    for (const rule of rules) {
        if (!rule.id.trim())
            throw new Error("Authority rules require a stable id.");
        if (ids.has(rule.id))
            throw new Error(`Duplicate authority rule id: ${rule.id}`);
        ids.add(rule.id);
        if (!rule.workflowIds.length)
            throw new Error(`Authority rule ${rule.id} must name at least one workflow.`);
        validateAuthoritySource(rule.id, rule.source);
    }
    return Object.freeze(rules.map((rule) => Object.freeze({ ...rule })));
}
export function resolveAuthorityRules(registry, query) {
    if (!query.workflowId.trim())
        throw new Error("Authority rule resolution requires workflowId.");
    const onDate = query.onDate ?? new Date().toISOString();
    return registry.filter((rule) => rule.workflowIds.includes(query.workflowId) &&
        (!query.type || rule.type === query.type) &&
        jurisdictionMatches(rule.jurisdiction, query.jurisdiction) &&
        effective(rule.source, onDate));
}
export function requireSingleAuthorityRule(registry, query) {
    const matches = resolveAuthorityRules(registry, query);
    if (matches.length === 0)
        throw new Error(`No current authority rule matched workflow ${query.workflowId}.`);
    if (matches.length > 1)
        throw new Error(`Authority rule is ambiguous for workflow ${query.workflowId}; ${matches.length} rules matched.`);
    return matches[0];
} /**
 * Build an immutable registry of purpose-scoped rules.
 *
 * Purpose-scoped rules use the same jurisdiction, effective-date, and
 * authoritative-source semantics as workflow-scoped rules, but are reusable
 * across any number of workflows.
 */
export function createPurposeAuthorityRegistry(rules) {
    const ids = new Set();
    for (const rule of rules) {
        if (!rule.id.trim())
            throw new Error("Purpose authority rules require a stable id.");
        if (ids.has(rule.id))
            throw new Error(`Duplicate authority rule id: ${rule.id}`);
        ids.add(rule.id);
        if (!rule.purposes.length || rule.purposes.some((purpose) => !purpose.trim())) {
            throw new Error(`Purpose authority rule ${rule.id} must name at least one non-empty purpose.`);
        }
        validateAuthoritySource(rule.id, rule.source);
    }
    return Object.freeze(rules.map((rule) => Object.freeze({ ...rule })));
}
export function resolvePurposeAuthorityRules(registry, query) {
    if (!query.purpose.trim())
        throw new Error("Purpose authority rule resolution requires purpose.");
    const onDate = query.onDate ?? new Date().toISOString();
    return registry.filter((rule) => rule.purposes.includes(query.purpose) &&
        (!query.type || rule.type === query.type) &&
        jurisdictionMatches(rule.jurisdiction, query.jurisdiction) &&
        effective(rule.source, onDate));
}
export function requireSinglePurposeAuthorityRule(registry, query) {
    const matches = resolvePurposeAuthorityRules(registry, query);
    if (matches.length === 0) {
        throw new Error(`No current authority rule matched purpose ${query.purpose}.`);
    }
    if (matches.length > 1) {
        throw new Error(`Authority rule is ambiguous for purpose ${query.purpose}; ${matches.length} rules matched.`);
    }
    return matches[0];
}
//# sourceMappingURL=registry.js.map