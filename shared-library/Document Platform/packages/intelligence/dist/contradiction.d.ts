/**
 * @mailmypdf/intelligence — Contradiction model.
 *
 * A Contradiction is a formal record that two facts conflict with each other.
 * It does NOT resolve which fact is true — it preserves the conflict for
 * human review or downstream automated resolution.
 *
 * Key distinction: CONFIRMED vs POTENTIAL contradiction.
 *
 *   CONFIRMED: Two facts with the same subject + predicate but different
 *   values where the predicate is inherently singular (deadline, amount, date).
 *   Only one value can be correct.
 *
 *   POTENTIAL: Two facts with the same subject + predicate but different
 *   values where the predicate MIGHT allow multiple values (address, phone,
 *   employer). The system cannot determine if this is a real contradiction
 *   or a historical change without human review.
 *
 * This distinction prevents false positives where non-contradictory
 * historical values are flagged as conflicts.
 *
 * This builds directly on:
 *   - Fact (the two conflicting facts, already detectable via findConflictingFacts)
 *   - Evidence (evidence supporting each side, via evidenceForClaim)
 *   - Provenance (where the contradiction was detected)
 *
 * Contradiction ≠ Fact: it doesn't assert anything. It records a conflict.
 * Contradiction ≠ Relationship: it has severity, review status, and resolution semantics.
 * Contradiction ≠ Evidence: evidence links claims to sources. Contradiction links claims to each other.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
import type { Fact } from "./fact.js";
export type ContradictionSeverity = "critical" | "major" | "minor";
export declare const ALL_SEVERITY_LEVELS: readonly ContradictionSeverity[];
export declare const SEVERITY_WEIGHT: Readonly<Record<ContradictionSeverity, number>>;
/**
 * CONFIRMED: The predicate is inherently singular (deadline, amount, date).
 * Two different values for the same subject + predicate is a definite contradiction.
 *
 * POTENTIAL: The predicate MIGHT allow multiple values over time (address, phone,
 * employer). Two different values might be a historical change, not a contradiction.
 * Human review is required to determine if this is a real conflict.
 */
export type DetectionType = "confirmed" | "potential";
/**
 * Classify a predicate as singular or potentially multi-valued.
 * Unknown predicates default to "potential" — safer to ask for review.
 */
export declare function classifyPredicate(predicate: string): DetectionType;
export type ReviewStatus = "unreviewed" | "reviewed" | "resolved";
export type Resolution = "factA_accepted" | "factB_accepted" | "both_preserved" | "both_rejected";
/** Maximum number of facts that detectContradictions will process. */
export declare const MAX_FACTS_FOR_DETECTION = 1000;
/** Maximum number of pairwise contradictions per subject+predicate group. */
export declare const MAX_PAIRS_PER_GROUP = 50;
export interface Contradiction extends IntelligenceObject {
    /** The first conflicting fact */
    readonly factAId: PlatformId;
    /** The second conflicting fact */
    readonly factBId: PlatformId;
    /** What aspect conflicts (same subject + predicate, different values) */
    readonly conflictSubject: string;
    readonly conflictPredicate: string;
    /** How the facts differ */
    readonly factAValue: string;
    readonly factBValue: string;
    /** Severity of the contradiction */
    readonly severity: ContradictionSeverity;
    /** Whether this is a confirmed or potential contradiction */
    readonly detectionType: DetectionType;
    /** Review status */
    readonly reviewStatus: ReviewStatus;
    /** If resolved, how it was resolved */
    readonly resolution?: Resolution | undefined;
    /** Optional human-readable explanation */
    readonly explanation?: string | undefined;
    /** Optional reviewer identity */
    readonly reviewedBy?: string | undefined;
}
export declare const MAX_CONTRADICTION_EXPLANATION = 2000;
export declare const MAX_CONFLICT_SUBJECT = 200;
export declare const MAX_CONFLICT_PREDICATE = 100;
export interface CreateContradictionInput {
    id?: string;
    factAId: string;
    factBId: string;
    conflictSubject: string;
    conflictPredicate: string;
    factAValue: string;
    factBValue: string;
    severity: ContradictionSeverity;
    detectionType?: DetectionType;
    explanation?: string;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export declare function createContradiction(input: CreateContradictionInput): Contradiction;
export declare function reviewContradiction(contradiction: Contradiction, reviewedBy: string): Contradiction;
export declare function resolveContradiction(contradiction: Contradiction, resolution: Resolution, resolvedBy: string): Contradiction;
export declare function validateContradiction(c: Contradiction): Result<void, ValidationError>;
export declare function isUnreviewed(c: Contradiction): boolean;
export declare function isReviewed(c: Contradiction): boolean;
export declare function isResolved(c: Contradiction): boolean;
export declare function isCritical(c: Contradiction): boolean;
export declare function isMajor(c: Contradiction): boolean;
export declare function isMinor(c: Contradiction): boolean;
export declare function isConfirmed(c: Contradiction): boolean;
export declare function isPotential(c: Contradiction): boolean;
export declare function contradictionsForFact(contradictions: readonly Contradiction[], factId: PlatformId): Contradiction[];
export declare function unresolvedContradictions(contradictions: readonly Contradiction[]): Contradiction[];
export declare function criticalContradictions(contradictions: readonly Contradiction[]): Contradiction[];
export declare function confirmedContradictions(contradictions: readonly Contradiction[]): Contradiction[];
export declare function potentialContradictions(contradictions: readonly Contradiction[]): Contradiction[];
/**
 * Detect contradictions from a set of facts.
 *
 * Uses findConflictingFacts (same subject + predicate, different values) and
 * classifies each as "confirmed" or "potential" based on the predicate.
 *
 * Resource safety:
 *   - Max MAX_FACTS_FOR_DETECTION facts (throws if exceeded)
 *   - Max MAX_PAIRS_PER_GROUP contradictions per subject+predicate group
 *
 * Severity inference:
 *   - Singular predicates (deadline, amount) → critical + confirmed
 *   - Multi-valued predicates (address, phone) → major + potential
 *   - Unknown predicates → major + potential (conservative default)
 */
export declare function detectContradictions(facts: readonly Fact[], provenance: {
    level: ProvenanceLevel;
    sourceRefs?: readonly SourceRef[];
    modelId?: string;
    ruleId?: string;
}): Contradiction[];
export declare function sortBySeverity(contradictions: readonly Contradiction[]): Contradiction[];
export declare function sortByReviewStatus(contradictions: readonly Contradiction[]): Contradiction[];
//# sourceMappingURL=contradiction.d.ts.map