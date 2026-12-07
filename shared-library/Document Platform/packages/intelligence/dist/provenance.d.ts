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
import type { Confidence, PlatformId } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
export type ProvenanceLevel = "user_provided" | "document_extracted" | "external_source" | "rule_derived" | "ai_inferred" | "human_verified";
export declare const ALL_PROVENANCE_LEVELS: readonly ProvenanceLevel[];
/**
 * Provenance strength ordering — higher is more trustworthy.
 * Used for conflict resolution when two sources disagree.
 */
export declare const PROVENANCE_STRENGTH: Readonly<Record<ProvenanceLevel, number>>;
/**
 * Can a given provenance level be automatically verified?
 * Only human_verified and document_extracted are considered trustworthy.
 */
export declare function isAutoTrusted(level: ProvenanceLevel): boolean;
/**
 * Can AI output at this provenance level be shown to users without disclaimers?
 * Only if human_verified or document_extracted.
 */
export declare function canPresentWithoutDisclaimer(level: ProvenanceLevel): boolean;
/**
 * Resolve conflicting provenance — return the more trustworthy level.
 */
export declare function strongerProvenance(a: ProvenanceLevel, b: ProvenanceLevel): ProvenanceLevel;
/**
 * ProvenanceRecord is attached to every intelligence object.
 * It records the full chain of origin for auditability.
 */
export interface ProvenanceRecord {
    /** How this information was obtained */
    readonly level: ProvenanceLevel;
    /** Source documents that support this information */
    readonly sourceRefs: readonly SourceRef[];
    /** When this information was recorded */
    readonly recordedAt: string;
    /** If AI-inferred, which model produced it */
    readonly modelId?: string | undefined;
    /** If human-verified, who verified it */
    readonly verifiedBy?: string | undefined;
    /** If rule-derived, which rule produced it */
    readonly ruleId?: string | undefined;
}
export declare function createProvenance(input: {
    level: ProvenanceLevel;
    sourceRefs?: readonly SourceRef[];
    modelId?: string;
    verifiedBy?: string;
    ruleId?: string;
}): ProvenanceRecord;
/**
 * Upgrade provenance to human_verified.
 * This is the ONLY way to promote an object to verified status.
 */
export declare function verifyProvenance(provenance: ProvenanceRecord, verifiedBy: string): ProvenanceRecord;
/**
 * Every intelligence object has these base fields.
 * This is the foundation of the provenance-first design.
 */
export interface IntelligenceObject {
    readonly id: PlatformId;
    readonly provenance: ProvenanceRecord;
    readonly confidence: Confidence;
    readonly verified: boolean;
    readonly createdAt: string;
    readonly updatedAt: string;
}
export type { SourceRef } from "@mailmypdf/documents";
export type { Confidence, PlatformId } from "@mailmypdf/core";
//# sourceMappingURL=provenance.d.ts.map