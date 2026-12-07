/**
 * @mailmypdf/intelligence — Finding model.
 *
 * A Finding is a derived conclusion based on facts, evidence, contradictions,
 * and entities. It represents an interpretation, not raw data.
 *
 * Finding ≠ Fact: a fact asserts something; a finding derives a conclusion from facts.
 * Finding ≠ Evidence: evidence links claims to sources; a finding interprets evidence.
 * Finding ≠ Contradiction: a contradiction records a conflict; a finding may be
 *   weakened or motivated by that conflict.
 *
 * A Finding preserves its COMPLETE derivation chain:
 *   - factIds: which facts it was derived from
 *   - evidenceIds: which evidence supports it
 *   - contradictionIds: which contradictions affect it
 *   - entityIds: which entities it concerns
 *
 * AI may PROPOSE findings (provenance: ai_inferred) but must NOT establish them
 * as authoritative. Human review is required for verification.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
export type FindingSeverity = "critical" | "major" | "minor" | "info";
export declare const ALL_FINDING_SEVERITIES: readonly FindingSeverity[];
export declare const FINDING_SEVERITY_WEIGHT: Readonly<Record<FindingSeverity, number>>;
export type FindingStatus = "active" | "superseded" | "retracted";
export declare const MAX_FINDING_TYPE_LENGTH = 100;
export declare const MAX_FINDING_EXPLANATION_LENGTH = 3000;
export declare const MAX_RECOMMENDED_ACTION_LENGTH = 1000;
export declare const MAX_DERIVATION_REFS = 50;
export interface Finding extends IntelligenceObject {
    /** Finding type — open-ended string, verticals define their own */
    readonly findingType: string;
    /** Severity of the finding */
    readonly severity: FindingSeverity;
    /** Current status */
    readonly status: FindingStatus;
    /** Facts this finding was derived from */
    readonly factIds: readonly PlatformId[];
    /** Evidence supporting this finding */
    readonly evidenceIds: readonly PlatformId[];
    /** Contradictions affecting this finding */
    readonly contradictionIds: readonly PlatformId[];
    /** Entities this finding concerns */
    readonly entityIds: readonly PlatformId[];
    /** Human-readable explanation (length-limited, NOT authoritative) */
    readonly explanation?: string | undefined;
    /** Suggested next action */
    readonly recommendedAction?: string | undefined;
    /** If superseded, which finding replaced this one */
    readonly supersededBy?: PlatformId | undefined;
}
export interface CreateFindingInput {
    id?: string;
    findingType: string;
    severity: FindingSeverity;
    factIds?: readonly string[];
    evidenceIds?: readonly string[];
    contradictionIds?: readonly string[];
    entityIds?: readonly string[];
    explanation?: string;
    recommendedAction?: string;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export declare function createFinding(input: CreateFindingInput): Finding;
export declare function verifyFinding(finding: Finding, verifiedBy: string): Finding;
export declare function supersedeFinding(old: Finding, replacement: Finding): {
    old: Finding;
    updated: Finding;
};
export declare function retractFinding(finding: Finding): Finding;
export declare function validateFinding(f: Finding): Result<void, ValidationError>;
export declare function isFindingActive(f: Finding): boolean;
export declare function isFindingSuperseded(f: Finding): boolean;
export declare function isFindingRetracted(f: Finding): boolean;
export declare function isFindingCritical(f: Finding): boolean;
export declare function isFindingMajor(f: Finding): boolean;
export declare function isFindingMinor(f: Finding): boolean;
export declare function isFindingInfo(f: Finding): boolean;
export declare function findingsForEntity(findings: readonly Finding[], entityId: PlatformId): Finding[];
export declare function findingsForFact(findings: readonly Finding[], factId: PlatformId): Finding[];
export declare function criticalFindings(findings: readonly Finding[]): Finding[];
export declare function unresolvedFindings(findings: readonly Finding[]): Finding[];
export declare function sortFindingsBySeverity(findings: readonly Finding[]): Finding[];
export declare function sortFindingsByConfidence(findings: readonly Finding[]): Finding[];
//# sourceMappingURL=finding.d.ts.map