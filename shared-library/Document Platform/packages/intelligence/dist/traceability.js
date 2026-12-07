/**
 * Trace the immediate graph neighborhood around an intelligence node.
 *
 * This is the generalized replacement for the legacy Code Enforcement
 * evidence-graph lookup. It uses the canonical Relationship model rather than
 * introducing a second graph representation.
 */
export function traceRelationships(relationships, node) {
    const active = relationships.filter((relationship) => relationship.status === "active");
    const incoming = active.filter((relationship) => relationship.toType === node.type &&
        relationship.toId === node.id);
    const outgoing = active.filter((relationship) => relationship.fromType === node.type &&
        relationship.fromId === node.id);
    return {
        node,
        incoming,
        outgoing,
        sources: incoming.map((relationship) => ({
            type: relationship.fromType,
            id: relationship.fromId,
        })),
        targets: outgoing.map((relationship) => ({
            type: relationship.toType,
            id: relationship.toId,
        })),
    };
}
/**
 * Expose every canonical derivation reference recorded on a Finding.
 *
 * No source is invented and no confidence is upgraded. This simply turns the
 * finding's stored derivation IDs into a UI/runtime-friendly trace structure.
 */
export function traceFindingDerivation(finding) {
    const facts = finding.factIds.map((id) => ({ type: "fact", id }));
    const evidence = finding.evidenceIds.map((id) => ({ type: "evidence", id }));
    const contradictions = finding.contradictionIds.map((id) => ({
        type: "contradiction",
        id,
    }));
    const entities = finding.entityIds.map((id) => ({ type: "entity", id }));
    return {
        findingId: finding.id,
        facts,
        evidence,
        contradictions,
        entities,
        all: [...facts, ...evidence, ...contradictions, ...entities],
    };
}
/**
 * Follow active relationships backwards from a target node to discover source
 * nodes up to maxDepth. Cycles are tolerated and never revisited.
 */
export function traceSources(relationships, target, maxDepth = 8) {
    if (!Number.isSafeInteger(maxDepth) || maxDepth < 0) {
        throw new Error("traceSources maxDepth must be a non-negative integer");
    }
    const active = relationships.filter((relationship) => relationship.status === "active");
    const seen = new Set([`${target.type}:${target.id}`]);
    const discovered = [];
    let frontier = [target];
    for (let depth = 0; depth < maxDepth && frontier.length > 0; depth += 1) {
        const next = [];
        for (const node of frontier) {
            for (const relationship of active) {
                if (relationship.toType !== node.type || relationship.toId !== node.id)
                    continue;
                const source = {
                    type: relationship.fromType,
                    id: relationship.fromId,
                };
                const key = `${source.type}:${source.id}`;
                if (seen.has(key))
                    continue;
                seen.add(key);
                discovered.push(source);
                next.push(source);
            }
        }
        frontier = next;
    }
    return discovered;
}
//# sourceMappingURL=traceability.js.map