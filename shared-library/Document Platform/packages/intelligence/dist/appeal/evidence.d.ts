export declare const APPEAL_EVIDENCE_TYPES: readonly ["document", "excerpt", "testimonial", "photographic", "record", "correspondence"];
export type AppealEvidenceType = (typeof APPEAL_EVIDENCE_TYPES)[number];
export declare const EVIDENCE_TYPE_LABELS: Record<AppealEvidenceType, string>;
export interface AppealEvidence {
    id: string;
    type: AppealEvidenceType;
    label: string;
    documentId?: string;
    documentFilename?: string;
    excerpt?: string;
    pageRef?: string;
    groundIds: string[];
    exhibitNumber?: string;
    uploadedAt?: string;
    hash?: string;
    notes?: string;
}
export type Evidence = AppealEvidence;
export interface EvidenceLink {
    evidenceId: string;
    groundId: string;
    relationship: "supports" | "contradicts" | "contextual";
    excerpt?: string;
    pageRef?: string;
}
export declare const evidenceSchema: {
    parse(input: unknown): AppealEvidence;
};
export declare const evidenceLinkSchema: {
    parse(input: unknown): EvidenceLink;
};
export declare function createEvidence(type: AppealEvidenceType, label: string, partial?: Partial<AppealEvidence>): AppealEvidence;
export declare function evidenceForGround(evidence: AppealEvidence[], groundId: string): AppealEvidence[];
export declare function unsupportedGrounds(evidence: AppealEvidence[], groundIds: string[]): string[];
export declare function generateExhibitIndex(evidence: AppealEvidence[]): Array<{
    number: string;
    evidenceId: string;
    label: string;
    pageRef?: string;
}>;
//# sourceMappingURL=evidence.d.ts.map