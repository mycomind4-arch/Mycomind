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
import { createId, confidence as mkConfidence, validateNonEmpty, validateMaxLength, ok, err, ValidationError, } from "@mailmypdf/core";
import { createProvenance, verifyProvenance } from "./provenance.js";
export const ALL_EVIDENCE_RELATIONS = [
    "supports",
    "contradicts",
    "qualifies",
    "missing",
];
function isValidRelation(r) {
    return ALL_EVIDENCE_RELATIONS.includes(r);
}
/**
 * Relation strength for evaluation:
 *   supports    → +1.0 (strong positive)
 *   contradicts → -1.0 (strong negative)
 *   qualifies   → +0.5 (moderate positive, adds nuance)
 *   missing     →  0.0 (neutral — a gap, not evidence)
 */
export const RELATION_STRENGTH = {
    supports: 1.0,
    contradicts: -1.0,
    qualifies: 0.5,
    missing: 0.0,
};
// ═══════════════════════════════════════════════════════════════════════════════
// PROVENANCE WEIGHTS
// ═══════════════════════════════════════════════════════════════════════════════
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
export const PROVENANCE_WEIGHT = {
    human_verified: 1.0,
    document_extracted: 0.9,
    external_source: 0.7,
    rule_derived: 0.7,
    user_provided: 0.5,
    ai_inferred: 0.3,
};
export const MAX_EXPLANATION_LENGTH = 2000;
export const MAX_EVIDENCE_ID_LENGTH = 200;
export function createEvidence(input) {
    const claimCheck = validateNonEmpty(input.claimId, "claimId");
    if (!claimCheck.ok)
        throw claimCheck.error;
    const evidenceIdCheck = validateNonEmpty(input.evidenceId, "evidenceId");
    if (!evidenceIdCheck.ok)
        throw evidenceIdCheck.error;
    const evidenceIdLen = validateMaxLength(input.evidenceId, "evidenceId", MAX_EVIDENCE_ID_LENGTH);
    if (!evidenceIdLen.ok)
        throw evidenceIdLen.error;
    if (input.explanation !== undefined) {
        const explLen = validateMaxLength(input.explanation, "explanation", MAX_EXPLANATION_LENGTH);
        if (!explLen.ok)
            throw explLen.error;
    }
    if (!isValidRelation(input.relation)) {
        throw new Error(`Invalid evidence relation: ${input.relation}`);
    }
    const prov = createProvenance(input.provenance);
    const now = new Date().toISOString();
    const conf = mkConfidence(input.confidence ?? 0.5);
    const id = createId(input.id ?? crypto.randomUUID());
    return {
        id,
        claimId: createId(input.claimId),
        relation: input.relation,
        evidenceType: input.evidenceType,
        evidenceId: input.evidenceId,
        explanation: input.explanation,
        status: "active",
        provenance: prov,
        confidence: conf,
        verified: prov.level === "human_verified",
        createdAt: now,
        updatedAt: now,
    };
}
// ── Verification ──────────────────────────────────────────────────────────────
export function verifyEvidence(evidence, verifiedBy) {
    return {
        ...evidence,
        provenance: verifyProvenance(evidence.provenance, verifiedBy),
        verified: true,
        updatedAt: new Date().toISOString(),
    };
}
// ── Retraction ────────────────────────────────────────────────────────────────
export function retractEvidence(evidence) {
    return { ...evidence, status: "retracted", updatedAt: new Date().toISOString() };
}
// ── Supersession ──────────────────────────────────────────────────────────────
export function supersedeEvidence(old, replacement) {
    if (old.claimId !== replacement.claimId) {
        throw new Error("Cannot supersede evidence for a different claim");
    }
    return {
        old: {
            ...old,
            status: "superseded",
            supersededBy: replacement.id,
            updatedAt: new Date().toISOString(),
        },
        updated: replacement,
    };
}
// ── Validation ────────────────────────────────────────────────────────────────
export function validateEvidence(evidence) {
    if (!evidence.claimId || evidence.claimId.trim().length === 0) {
        return err(new ValidationError("Evidence claimId must not be empty"));
    }
    if (!evidence.evidenceId || evidence.evidenceId.trim().length === 0) {
        return err(new ValidationError("Evidence evidenceId must not be empty"));
    }
    if (evidence.evidenceId.length > MAX_EVIDENCE_ID_LENGTH) {
        return err(new ValidationError(`Evidence evidenceId exceeds ${MAX_EVIDENCE_ID_LENGTH} chars`));
    }
    if (!isValidRelation(evidence.relation)) {
        return err(new ValidationError(`Invalid evidence relation: ${evidence.relation}`));
    }
    if (evidence.explanation !== undefined && evidence.explanation.length > MAX_EXPLANATION_LENGTH) {
        return err(new ValidationError(`Evidence explanation exceeds ${MAX_EXPLANATION_LENGTH} chars`));
    }
    if (evidence.confidence < 0 || evidence.confidence > 1) {
        return err(new ValidationError("Evidence confidence must be between 0 and 1"));
    }
    return ok(undefined);
}
// ═══════════════════════════════════════════════════════════════════════════════
// EVIDENCE PACKET
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * Maximum items in a single evidence packet.
 * Prevents resource exhaustion from pathological inputs.
 */
export const MAX_EVIDENCE_ITEMS = 500;
export function createEvidencePacket(claimId, items) {
    const idCheck = validateNonEmpty(claimId, "claimId");
    if (!idCheck.ok)
        throw idCheck.error;
    if (items.length > MAX_EVIDENCE_ITEMS) {
        throw new Error(`Evidence packet exceeds ${MAX_EVIDENCE_ITEMS} items (got ${items.length})`);
    }
    // All items must be for the same claim
    for (const item of items) {
        if (item.claimId !== claimId) {
            throw new Error(`Evidence item ${item.id} is for claim ${item.claimId}, not ${claimId}`);
        }
    }
    return {
        claimId: createId(claimId),
        items,
    };
}
// ── Queries ───────────────────────────────────────────────────────────────────
export function activeItems(packet) {
    return packet.items.filter((i) => i.status === "active");
}
export function supportingItems(packet) {
    return activeItems(packet).filter((i) => i.relation === "supports");
}
export function contradictingItems(packet) {
    return activeItems(packet).filter((i) => i.relation === "contradicts");
}
export function qualifyingItems(packet) {
    return activeItems(packet).filter((i) => i.relation === "qualifies");
}
export function missingItems(packet) {
    return activeItems(packet).filter((i) => i.relation === "missing");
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
export function evaluateEvidence(packet) {
    const items = activeItems(packet);
    if (items.length === 0) {
        return {
            netSupport: 0,
            supportStrength: 0,
            supportingCount: 0,
            contradictingCount: 0,
            qualifyingCount: 0,
            missingCount: 0,
            isSupported: false,
            isContradicted: false,
            hasGaps: false,
            evidenceQuality: 0,
        };
    }
    let netSupport = 0;
    let totalWeight = 0;
    let qualitySum = 0;
    let supportingCount = 0;
    let contradictingCount = 0;
    let qualifyingCount = 0;
    let missingCount = 0;
    for (const item of items) {
        const relStrength = RELATION_STRENGTH[item.relation];
        const provWeight = PROVENANCE_WEIGHT[item.provenance.level] ?? 0.3;
        const weight = item.confidence * provWeight;
        netSupport += relStrength * weight;
        totalWeight += Math.abs(weight);
        qualitySum += weight;
        switch (item.relation) {
            case "supports":
                supportingCount++;
                break;
            case "contradicts":
                contradictingCount++;
                break;
            case "qualifies":
                qualifyingCount++;
                break;
            case "missing":
                missingCount++;
                break;
        }
    }
    const supportStrength = totalWeight > 0
        ? Math.max(0, netSupport / totalWeight)
        : 0;
    return {
        netSupport: Math.round(netSupport * 1000) / 1000,
        supportStrength: Math.round(supportStrength * 1000) / 1000,
        supportingCount,
        contradictingCount,
        qualifyingCount,
        missingCount,
        isSupported: netSupport > 0 && contradictingCount === 0,
        isContradicted: netSupport < 0,
        hasGaps: missingCount > 0,
        evidenceQuality: Math.round((qualitySum / items.length) * 1000) / 1000,
    };
}
// ── Packet-level queries ─────────────────────────────────────────────────────
/**
 * Collect all evidence items for a specific claim from a larger set.
 * Returns a packet containing only active items for that claim.
 */
export function evidenceForClaim(allEvidence, claimId) {
    const items = allEvidence.filter((e) => e.claimId === claimId && e.status === "active");
    return createEvidencePacket(claimId, items);
}
export function hasContradictions(packet) {
    return contradictingItems(packet).length > 0;
}
export function hasGaps(packet) {
    return missingItems(packet).length > 0;
}
// ── Duplicate Detection ───────────────────────────────────────────────────────
/**
 * Two evidence items are duplicates if they reference the same claim,
 * same evidence source, and same relation.
 */
export function isDuplicateEvidence(a, b) {
    return (a.claimId === b.claimId &&
        a.evidenceType === b.evidenceType &&
        a.evidenceId === b.evidenceId &&
        a.relation === b.relation);
}
/**
 * Remove duplicate evidence items, keeping the one with stronger provenance.
 */
export function deduplicateEvidence(items) {
    const seen = new Map();
    for (const item of items) {
        if (item.status !== "active")
            continue;
        const key = `${item.claimId}|${item.evidenceType}|${item.evidenceId}|${item.relation}`;
        const existing = seen.get(key);
        if (!existing) {
            seen.set(key, item);
        }
        else {
            const existingWeight = PROVENANCE_WEIGHT[existing.provenance.level] ?? 0.3;
            const newWeight = PROVENANCE_WEIGHT[item.provenance.level] ?? 0.3;
            if (newWeight > existingWeight) {
                seen.set(key, item);
            }
        }
    }
    return [...seen.values()];
}
//# sourceMappingURL=evidence.js.map