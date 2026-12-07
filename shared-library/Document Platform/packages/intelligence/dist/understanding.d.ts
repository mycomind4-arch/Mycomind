import { type Confidence, type PlatformId } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import { type Fact } from "./fact.js";
import { type ProvenanceLevel, type ProvenanceRecord } from "./provenance.js";
export type UnderstandingObservationKind = "text" | "date" | "amount" | "identifier" | "person" | "organization" | "address" | "action" | "other";
export interface UnderstandingObservation {
    readonly id: PlatformId;
    readonly key: string;
    readonly label: string;
    readonly value: string;
    readonly kind: UnderstandingObservationKind;
    readonly confidence: Confidence;
    readonly provenance: ProvenanceRecord;
    readonly required: boolean;
    readonly needsReview: boolean;
}
export interface DocumentUnderstanding {
    readonly documentId: PlatformId;
    readonly documentName: string;
    readonly classification: string;
    readonly classificationConfidence: Confidence;
    readonly observations: readonly UnderstandingObservation[];
    readonly requiredKeys: readonly string[];
    readonly missingRequiredKeys: readonly string[];
    readonly reviewRequiredKeys: readonly string[];
    readonly readyForFactPromotion: boolean;
    readonly createdAt: string;
}
export interface UnderstandingObservationInput {
    id?: string;
    key: string;
    label?: string;
    value: string;
    kind?: UnderstandingObservationKind;
    confidence: number;
    sourceRefs: readonly SourceRef[];
    provenanceLevel: Extract<ProvenanceLevel, "document_extracted" | "ai_inferred" | "human_verified" | "user_provided">;
    modelId?: string;
    verifiedBy?: string;
    required?: boolean;
}
export interface CreateDocumentUnderstandingInput {
    documentId: string;
    documentName: string;
    classification: string;
    classificationConfidence: number;
    observations: readonly UnderstandingObservationInput[];
    requiredKeys?: readonly string[];
    reviewThreshold?: number;
}
export declare function createDocumentUnderstanding(input: CreateDocumentUnderstandingInput): DocumentUnderstanding;
export declare function observationsByKind(understanding: DocumentUnderstanding, kind: UnderstandingObservationKind): readonly UnderstandingObservation[];
export declare function observationsForKey(understanding: DocumentUnderstanding, key: string): readonly UnderstandingObservation[];
export declare function verifyUnderstandingObservation(observation: UnderstandingObservation, verifiedBy: string): UnderstandingObservation;
export declare function replaceUnderstandingObservation(understanding: DocumentUnderstanding, updated: UnderstandingObservation): DocumentUnderstanding;
/**
 * Promote only observations that are source-backed and no longer require
 * review. AI-inferred/user-provided observations stay out of the fact graph
 * until explicitly verified.
 */
export declare function understandingToFacts(understanding: DocumentUnderstanding, subject?: string): readonly Fact[];
//# sourceMappingURL=understanding.d.ts.map