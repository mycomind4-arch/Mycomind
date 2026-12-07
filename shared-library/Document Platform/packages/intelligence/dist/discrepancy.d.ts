import { type PlatformId } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import { type IntelligenceObject, type ProvenanceLevel } from "./provenance.js";
export type DiscrepancySeverity = "high" | "medium" | "low";
export type DiscrepancyReviewState = "pending" | "reviewed" | "resolved" | "ignored";
export interface Discrepancy extends IntelligenceObject {
    readonly discrepancyType: string;
    readonly severity: DiscrepancySeverity;
    readonly rationale: string;
    readonly evidenceRefs: readonly PlatformId[];
    readonly sourceRefs: readonly SourceRef[];
    readonly involvesHighConsequence: boolean;
    readonly reviewState: DiscrepancyReviewState;
    readonly reviewedBy?: string;
    readonly reviewedAt?: string;
    readonly resolutionNote?: string;
}
export interface CreateDiscrepancyInput {
    id?: string;
    discrepancyType: string;
    severity: DiscrepancySeverity;
    rationale: string;
    evidenceRefs?: readonly string[];
    sourceRefs?: readonly SourceRef[];
    involvesHighConsequence?: boolean;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export interface DiscrepancyReport {
    readonly discrepancies: readonly Discrepancy[];
    readonly highSeverityCount: number;
    readonly mediumSeverityCount: number;
    readonly lowSeverityCount: number;
    readonly unresolvedCount: number;
    readonly blockingCount: number;
    readonly requiresHumanReview: boolean;
}
/**
 * Generic discrepancy primitive migrated from the legacy Code Enforcement
 * discrepancy engine. Domain packs still own detection rules; this shared
 * model owns the durable record, provenance, review state, and reporting
 * semantics.
 */
export declare function createDiscrepancy(input: CreateDiscrepancyInput): Discrepancy;
export declare function reviewDiscrepancy(discrepancy: Discrepancy, input: {
    reviewedBy: string;
    state: Exclude<DiscrepancyReviewState, "pending">;
    note?: string;
    reviewedAt?: string;
}): Discrepancy;
export declare function unresolvedDiscrepancies(discrepancies: readonly Discrepancy[]): Discrepancy[];
export declare function buildDiscrepancyReport(discrepancies: readonly Discrepancy[]): DiscrepancyReport;
export declare function discrepanciesByType(discrepancies: readonly Discrepancy[], discrepancyType: string): Discrepancy[];
//# sourceMappingURL=discrepancy.d.ts.map