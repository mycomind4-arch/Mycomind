/**
 * @mailmypdf/intelligence — Provenance types and utilities.
 *
 * Provenance is the first-class origin tracking system for all intelligence objects.
 * Every fact, evidence item, finding, and relationship records WHERE it came from
 * and HOW it was obtained.
 *
 * ProvenanceLevel is NEVER collapsed into a confidence score. They are independent:
 * - Provenance = WHERE it came from
 * - Confidence = HOW SURE we are
 * - Verified = WHETHER a human confirmed it
 */
export const ALL_PROVENANCE_LEVELS = [
    "user_provided",
    "document_extracted",
    "external_source",
    "rule_derived",
    "ai_inferred",
    "human_verified",
];
/**
 * Provenance strength ordering — higher is more trustworthy.
 * Used for conflict resolution when two sources disagree.
 */
export const PROVENANCE_STRENGTH = {
    human_verified: 5, // Highest — human confirmed
    document_extracted: 4, // High — directly from a document
    external_source: 3, // Medium — from a trusted external source
    rule_derived: 3, // Medium — computed from rules
    user_provided: 2, // Lower — user entered, not verified
    ai_inferred: 1, // Lowest — AI suggestion, needs verification
};
/**
 * Can a given provenance level be automatically verified?
 * Only human_verified and document_extracted are considered trustworthy.
 */
export function isAutoTrusted(level) {
    return level === "human_verified" || level === "document_extracted";
}
/**
 * Can AI output at this provenance level be shown to users without disclaimers?
 * Only if human_verified or document_extracted.
 */
export function canPresentWithoutDisclaimer(level) {
    return level === "human_verified" || level === "document_extracted";
}
/**
 * Resolve conflicting provenance — return the more trustworthy level.
 */
export function strongerProvenance(a, b) {
    return PROVENANCE_STRENGTH[a] >= PROVENANCE_STRENGTH[b] ? a : b;
}
export function createProvenance(input) {
    if (input.level === "ai_inferred" && !input.modelId) {
        throw new Error("AI-inferred provenance requires a modelId");
    }
    if (input.level === "human_verified" && !input.verifiedBy) {
        throw new Error("Human-verified provenance requires a verifiedBy");
    }
    if (input.level === "rule_derived" && !input.ruleId) {
        throw new Error("Rule-derived provenance requires a ruleId");
    }
    return {
        level: input.level,
        sourceRefs: input.sourceRefs ?? [],
        recordedAt: new Date().toISOString(),
        modelId: input.modelId,
        verifiedBy: input.verifiedBy,
        ruleId: input.ruleId,
    };
}
/**
 * Upgrade provenance to human_verified.
 * This is the ONLY way to promote an object to verified status.
 */
export function verifyProvenance(provenance, verifiedBy) {
    return {
        ...provenance,
        level: "human_verified",
        verifiedBy,
        recordedAt: new Date().toISOString(),
    };
}
//# sourceMappingURL=provenance.js.map