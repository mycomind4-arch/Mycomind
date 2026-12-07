/**
 * @mailmypdf/intelligence — Fact model.
 *
 * A Fact is a single piece of information with full provenance:
 *
 *   SUBJECT + PREDICATE + VALUE + PROVENANCE
 *
 * Example:
 *   subject:   entity_123 (person)
 *   predicate: "has_deadline"
 *   value:     "2026-09-15"
 *   provenance: document_456/page_2
 *
 * Facts are append-oriented. When a fact changes, the old fact is
 * preserved and a new fact is created. The relationship between
 * old and new facts is tracked via the Relationship model.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
export type FactStatus = "active" | "superseded" | "retracted" | "disputed";
export interface Fact extends IntelligenceObject {
    /** The entity or thing this fact is about (a PlatformId or a plain string label) */
    readonly subject: string;
    /** What the fact says about the subject (e.g., "has_deadline", "lives_at") */
    readonly predicate: string;
    /** The value of the fact (e.g., "2026-09-15", "123 Main Street") */
    readonly value: string;
    /** Current status of this fact */
    readonly status: FactStatus;
    /** If superseded, which fact replaced this one */
    readonly supersededBy?: PlatformId | undefined;
    /** If disputed, which fact conflicts with this one */
    readonly disputedBy?: readonly PlatformId[] | undefined;
}
export declare const MAX_SUBJECT_LENGTH = 200;
export declare const MAX_PREDICATE_LENGTH = 100;
export declare const MAX_VALUE_LENGTH = 2000;
export interface CreateFactInput {
    id?: string;
    subject: string;
    predicate: string;
    value: string;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export declare function createFact(input: CreateFactInput): Fact;
export declare function verifyFact(fact: Fact, verifiedBy: string): Fact;
/**
 * Supersede an old fact with a new fact.
 * The old fact is NOT deleted — it is marked as superseded.
 * This preserves the full history for audit and conflict tracking.
 */
export declare function supersedeFact(oldFact: Fact, newFact: Fact): {
    old: Fact;
    updated: Fact;
};
/**
 * Mark a fact as disputed by another fact.
 * Both facts are preserved — neither is destroyed.
 */
export declare function disputeFact(fact: Fact, disputingFactId: PlatformId): Fact;
/**
 * Retract a fact (e.g., if it was extracted in error).
 * The fact is preserved for audit, just marked as retracted.
 */
export declare function retractFact(fact: Fact): Fact;
export declare function validateFact(fact: Fact): Result<void, ValidationError>;
export declare function isFactActive(fact: Fact): boolean;
export declare function isFactSuperseded(fact: Fact): boolean;
export declare function isFactDisputed(fact: Fact): boolean;
export declare function isFactRetracted(fact: Fact): boolean;
export declare function factsBySubject(facts: readonly Fact[], subject: string): Fact[];
export declare function factsByPredicate(facts: readonly Fact[], predicate: string): Fact[];
/**
 * Find all facts with the same subject and predicate but different values.
 * These are potential contradictions.
 */
export declare function findConflictingFacts(facts: readonly Fact[]): readonly Fact[];
//# sourceMappingURL=fact.d.ts.map