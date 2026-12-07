/**
 * @mailmypdf/intelligence — Evidence model.
 *
 * Evidence links a claim (Fact) to supporting or contradicting material
 * with full provenance. This is the core value proposition of the
 * intelligence graph: every claim can be traced to its evidence.
 *
 * SOURCE     → where information came from (Document, SourceRef)
 * FACT       → a claim with subject + predicate + value
 * EVIDENCE   → the link between a claim and its supporting/contradicting source
 * EVALUATION → a deterministic assessment of evidence quality and corroboration
 *
 * These four concepts are distinct. Evidence is NOT a Fact (it doesn't
 * assert anything). Evidence is NOT a Relationship (it's a specialized
 * link with evaluation semantics). Evidence is NOT a SourceRef (it
 * wraps source references with a relation to a claim).
 *
 * EvidenceItem:  claim (Fact) + evidence source + relation + confidence + provenance
 * EvidencePacket: collection of evidence items for a single claim
 * Evaluation:    deterministic assessment of evidence quality, NOT a truth score
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
/**
 * How a piece of evidence relates to a claim.
 */
export type EvidenceRelation = "supports" | "contradicts" | "qualifies" | "missing";
export declare const ALL_EVIDENCE_RELATIONS: readonly EvidenceRelation[];
/**
 * Relation strength for evaluation:
 *   supports    → +1.0 (strong positive)
 *   contradicts → -1.0 (strong negative)
 *   qualifies   → +0.5 (moderate positive, adds nuance)
 *   missing     →  0.0 (neutral — a gap, not evidence)
 */
export declare const RELATION_STRENGTH: Readonly<Record<EvidenceRelation, number>>;
/**
 * Provenance weight for evidence evaluation.
 *
 * These weights reflect how much we TRUST the source of an evidence item,
 * NOT whether the claim is true. Higher provenance = more weight in the
 * evaluation because the evidence source is more reliable.
 *
 *   human_verified:   1.0  — a human confirmed this evidence
 *   document_extracted: 0.9 — extracted from a document via deterministic parsing
 *   external_source:  0.7  — from a trusted external API or database
 *   rule_derived:     0.7  — computed by a business rule
 *   user_provided:    0.5  — entered by a user, not independently verified
 *   ai_inferred:      0.3  — AI/LLM suggestion, inherently untrusted
 *
 * These weights are EXPORTED so consumers can understand and audit the
 * evaluation logic. They are deterministic constants, not learned.
 */
export declare const PROVENANCE_WEIGHT: Readonly<Record<ProvenanceLevel, number>>;
export type EvidenceStatus = "active" | "retracted" | "superseded";
/**
 * A single piece of evidence linking a claim to a source.
 *
 * The claim is identified by a Fact ID (claimId).
 * The source is identified by evidenceType + evidenceId (what the evidence IS).
 * Source references (where we learned about this evidence) live in provenance.sourceRefs.
 *
 * This does NOT duplicate:
 *   - Fact: Evidence doesn't assert anything; it links a fact to a source
 *   - Relationship: Evidence has evaluation semantics (supports/contradicts/qualifies)
 *   - SourceRef: Source refs live in provenance, not duplicated at top level
 */
export interface EvidenceItem extends IntelligenceObject {
    /** The fact this evidence supports/contradicts */
    readonly claimId: PlatformId;
    /** How this evidence relates to the claim */
    readonly relation: EvidenceRelation;
    /** What kind of thing the evidence IS */
    readonly evidenceType: "document" | "fact" | "entity" | "external";
    /** ID of the evidence object (document ID, fact ID, entity ID, or external URL) */
    readonly evidenceId: string;
    /** Optional human-readable explanation of why this is evidence */
    readonly explanation?: string | undefined;
    readonly status: EvidenceStatus;
    /** If superseded, which evidence item replaced this one */
    readonly supersededBy?: PlatformId | undefined;
}
export declare const MAX_EXPLANATION_LENGTH = 2000;
export declare const MAX_EVIDENCE_ID_LENGTH = 200;
export interface CreateEvidenceInput {
    id?: string;
    claimId: string;
    relation: EvidenceRelation;
    evidenceType: "document" | "fact" | "entity" | "external";
    evidenceId: string;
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
export declare function createEvidence(input: CreateEvidenceInput): EvidenceItem;
export declare function verifyEvidence(evidence: EvidenceItem, verifiedBy: string): EvidenceItem;
export declare function retractEvidence(evidence: EvidenceItem): EvidenceItem;
export declare function supersedeEvidence(old: EvidenceItem, replacement: EvidenceItem): {
    old: EvidenceItem;
    updated: EvidenceItem;
};
export declare function validateEvidence(evidence: EvidenceItem): Result<void, ValidationError>;
/**
 * Maximum items in a single evidence packet.
 * Prevents resource exhaustion from pathological inputs.
 */
export declare const MAX_EVIDENCE_ITEMS = 500;
/**
 * A collection of evidence items for a single claim.
 *
 * EvidencePacket is useful because:
 * 1. It enforces that all items are for the same claim (structural invariant)
 * 2. It provides typed query functions (supporting, contradicting, etc.)
 * 3. It is the input to evaluateEvidence — the unit of evaluation
 *
 * Without EvidencePacket, consumers would pass raw arrays to evaluateEvidence,
 * risking accidental mixing of evidence for different claims.
 */
export interface EvidencePacket {
    readonly claimId: PlatformId;
    readonly items: readonly EvidenceItem[];
}
export declare function createEvidencePacket(claimId: string, items: readonly EvidenceItem[]): EvidencePacket;
export declare function activeItems(packet: EvidencePacket): EvidenceItem[];
export declare function supportingItems(packet: EvidencePacket): EvidenceItem[];
export declare function contradictingItems(packet: EvidencePacket): EvidenceItem[];
export declare function qualifyingItems(packet: EvidencePacket): EvidenceItem[];
export declare function missingItems(packet: EvidencePacket): EvidenceItem[];
export interface EvidenceEvaluation {
    /**
     * Net support score: sum of (relationStrength × confidence × provenanceWeight)
     * for all active items. Positive = evidence leans supportive,
     * negative = evidence leans contradictory.
     *
     * THIS IS NOT A TRUTH SCORE. It does not claim the fact is true or false.
     * It measures the quality and direction of available evidence.
     * A high score means "we have strong, well-sourced evidence supporting this claim."
     * A low score means "evidence is weak, contradictory, or missing."
     * An absence of evidence produces a score of 0, NOT a claim that the fact is false.
     */
    readonly netSupport: number;
    /**
     * Normalized support strength on a 0-1 scale.
     * 0 = no evidence or net contradictory, 1 = all evidence supports.
     * This is netSupport divided by total absolute weight, so it
     * represents the DIRECTION of evidence quality, not magnitude.
     */
    readonly supportStrength: number;
    /** Number of supporting items */
    readonly supportingCount: number;
    /** Number of contradicting items */
    readonly contradictingCount: number;
    /** Number of qualifying items */
    readonly qualifyingCount: number;
    /** Number of missing evidence items (gaps) */
    readonly missingCount: number;
    /** Is the claim supported? (netSupport > 0 and no unaddressed contradictions) */
    readonly isSupported: boolean;
    /** Is the claim contradicted? (netSupport < 0) */
    readonly isContradicted: boolean;
    /** Are there unaddressed gaps? */
    readonly hasGaps: boolean;
    /**
     * Overall evidence quality: average (confidence × provenanceWeight) across items.
     * This tells you HOW WELL-SOURCED the evidence is, not whether the claim is true.
     * High confidence = evidence comes from reliable, high-confidence sources.
     * Low confidence = evidence is from AI guesses or unverified user input.
     */
    readonly evidenceQuality: number;
}
/**
 * Evaluate an evidence packet.
 *
 * The evaluation is DETERMINISTIC and EXPLAINABLE:
 *   netSupport = Σ (relationStrength × confidence × provenanceWeight)
 *
 * Every component of the score is traceable:
 *   - relationStrength: RELATION_STRENGTH constant (supports=+1, contradicts=-1, ...)
 *   - confidence: the evidence item's own confidence (0-1)
 *   - provenanceWeight: PROVENANCE_WEIGHT constant (human_verified=1.0, ai_inferred=0.3, ...)
 *
 * The score does NOT claim to establish truth. It communicates:
 *   - How much evidence exists
 *   - What direction it points (support/contradict)
 *   - How well-sourced it is (provenance quality)
 *   - Whether gaps exist
 *
 * A human or downstream system must make the final judgment.
 */
export declare function evaluateEvidence(packet: EvidencePacket): EvidenceEvaluation;
/**
 * Collect all evidence items for a specific claim from a larger set.
 * Returns a packet containing only active items for that claim.
 */
export declare function evidenceForClaim(allEvidence: readonly EvidenceItem[], claimId: PlatformId): EvidencePacket;
export declare function hasContradictions(packet: EvidencePacket): boolean;
export declare function hasGaps(packet: EvidencePacket): boolean;
/**
 * Two evidence items are duplicates if they reference the same claim,
 * same evidence source, and same relation.
 */
export declare function isDuplicateEvidence(a: EvidenceItem, b: EvidenceItem): boolean;
/**
 * Remove duplicate evidence items, keeping the one with stronger provenance.
 */
export declare function deduplicateEvidence(items: readonly EvidenceItem[]): EvidenceItem[];
//# sourceMappingURL=evidence.d.ts.map