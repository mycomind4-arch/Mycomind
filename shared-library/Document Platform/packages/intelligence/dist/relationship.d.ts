/**
 * @mailmypdf/intelligence — Relationship model.
 *
 * A Relationship is a directed, typed link between two intelligence objects.
 *
 *   SOURCE ──(type)──→ TARGET
 *
 * Examples:
 *   Person ──(owns)──→ Property
 *   Agency ──(issued)──→ Notice
 *   Document ──(supports)──→ Fact
 *   Fact ──(conflicts_with)──→ Fact
 *
 * Relationships are generic — the platform never validates against a fixed
 * list of relationship types. Verticals define their own.
 *
 * The model supports future graph traversal without requiring a graph database.
 * Traversal is done in-memory via BFS/DFS over an array of relationships.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
/**
 * The kind of intelligence object a relationship endpoint refers to.
 * This is used for type-safe graph traversal.
 */
export type IntelligenceType = "entity" | "fact" | "evidence" | "finding" | "timeline_event" | "deadline" | "relationship" | "document";
export type RelationshipStatus = "active" | "retracted";
export interface Relationship extends IntelligenceObject {
    /** Source object */
    readonly fromType: IntelligenceType;
    readonly fromId: PlatformId;
    /** Target object */
    readonly toType: IntelligenceType;
    readonly toId: PlatformId;
    /** Relationship type (e.g., "supports", "issued", "owns", "conflicts_with") */
    readonly type: string;
    readonly status: RelationshipStatus;
    readonly metadata: Readonly<Record<string, unknown>>;
}
export declare const MAX_RELATIONSHIP_TYPE_LENGTH = 100;
export interface CreateRelationshipInput {
    id?: string;
    fromType: IntelligenceType;
    fromId: string;
    toType: IntelligenceType;
    toId: string;
    type: string;
    metadata?: Record<string, unknown>;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export declare function createRelationship(input: CreateRelationshipInput): Relationship;
export declare function verifyRelationship(rel: Relationship, verifiedBy: string): Relationship;
export declare function retractRelationship(rel: Relationship): Relationship;
export declare function validateRelationship(rel: Relationship): Result<void, ValidationError>;
/**
 * Two relationships are duplicates if they have the same from, to, and type.
 * Metadata differences are NOT considered — same structural link = duplicate.
 */
export declare function isDuplicate(a: Relationship, b: Relationship): boolean;
/**
 * Remove duplicate relationships, keeping the one with stronger provenance.
 */
export declare function deduplicateRelationships(rels: readonly Relationship[]): Relationship[];
/**
 * Find all relationships from a specific object.
 */
export declare function relationshipsFrom(rels: readonly Relationship[], fromType: IntelligenceType, fromId: PlatformId): Relationship[];
/**
 * Find all relationships to a specific object.
 */
export declare function relationshipsTo(rels: readonly Relationship[], toType: IntelligenceType, toId: PlatformId): Relationship[];
/**
 * Find all relationships of a specific type.
 */
export declare function relationshipsOfType(rels: readonly Relationship[], type: string): Relationship[];
/**
 * BFS traversal from a starting node, returning all reachable node IDs.
 * Max depth prevents infinite loops in cyclic graphs.
 */
export declare function traverseBFS(rels: readonly Relationship[], startType: IntelligenceType, startId: PlatformId, maxDepth?: number): {
    type: IntelligenceType;
    id: PlatformId;
    depth: number;
}[];
//# sourceMappingURL=relationship.d.ts.map