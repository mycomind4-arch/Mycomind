import type { PlatformId } from "@mailmypdf/core";
import type { Finding } from "./finding.js";
import type { IntelligenceType, Relationship } from "./relationship.js";
export type TraceNodeType = IntelligenceType | "contradiction";
export interface TraceNodeRef {
    type: TraceNodeType;
    id: PlatformId;
}
export interface RelationshipTrace {
    node: TraceNodeRef;
    incoming: readonly Relationship[];
    outgoing: readonly Relationship[];
    sources: readonly TraceNodeRef[];
    targets: readonly TraceNodeRef[];
}
/**
 * Trace the immediate graph neighborhood around an intelligence node.
 *
 * This is the generalized replacement for the legacy Code Enforcement
 * evidence-graph lookup. It uses the canonical Relationship model rather than
 * introducing a second graph representation.
 */
export declare function traceRelationships(relationships: readonly Relationship[], node: TraceNodeRef): RelationshipTrace;
export interface FindingDerivationTrace {
    findingId: PlatformId;
    facts: readonly TraceNodeRef[];
    evidence: readonly TraceNodeRef[];
    contradictions: readonly TraceNodeRef[];
    entities: readonly TraceNodeRef[];
    all: readonly TraceNodeRef[];
}
/**
 * Expose every canonical derivation reference recorded on a Finding.
 *
 * No source is invented and no confidence is upgraded. This simply turns the
 * finding's stored derivation IDs into a UI/runtime-friendly trace structure.
 */
export declare function traceFindingDerivation(finding: Finding): FindingDerivationTrace;
/**
 * Follow active relationships backwards from a target node to discover source
 * nodes up to maxDepth. Cycles are tolerated and never revisited.
 */
export declare function traceSources(relationships: readonly Relationship[], target: TraceNodeRef, maxDepth?: number): readonly TraceNodeRef[];
//# sourceMappingURL=traceability.d.ts.map