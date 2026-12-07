export type SensitiveDataKind = "social_security_number" | "tax_id" | "bank_account" | "routing_number" | "payment_card" | "date_of_birth" | "medical" | "minor" | "email" | "phone" | "address" | "signature" | "other";
export type SensitiveFindingLocation = {
    type: "text_range";
    start: number;
    end: number;
} | {
    type: "pdf_rect";
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
};
export type SensitiveFinding = {
    id: string;
    kind: SensitiveDataKind;
    confidence: number;
    excerpt?: string;
    location?: SensitiveFindingLocation;
    detector?: string;
};
export type PrivacyDecisionAction = "retain" | "redact" | "exclude_document";
export type PrivacyDecision = {
    findingId: string;
    action: PrivacyDecisionAction;
    reason?: string;
};
export type PrivacyReleaseReview = {
    documentId: string;
    documentSha256: string;
    findings: readonly SensitiveFinding[];
    decisions: readonly PrivacyDecision[];
    reviewerId: string;
    reviewedAt: string;
};
export declare function createPrivacyReleaseReview(input: PrivacyReleaseReview): PrivacyReleaseReview;
export declare function unresolvedPrivacyFindings(review: PrivacyReleaseReview): SensitiveFinding[];
export declare function privacyReleaseStatus(review: PrivacyReleaseReview): "approved" | "redaction_required" | "excluded" | "blocked";
export type RedactionInstruction = {
    findingId: string;
    kind: SensitiveDataKind;
    location: SensitiveFindingLocation;
};
export declare function approvedRedactionInstructions(review: PrivacyReleaseReview): RedactionInstruction[];
export declare function assertPrivacyReleaseApproved(review: PrivacyReleaseReview): void;
export type PrivacyRedactionRenderer = {
    render(input: {
        documentId: string;
        sourceSha256: string;
        sourceBytes: Uint8Array;
        instructions: readonly RedactionInstruction[];
    }): Promise<{
        bytes: Uint8Array;
        sha256: string;
    }>;
};
export declare function renderApprovedRedactions(input: {
    review: PrivacyReleaseReview;
    sourceBytes: Uint8Array;
    renderer: PrivacyRedactionRenderer;
}): Promise<{
    bytes: Uint8Array;
    sha256: string;
}>;
//# sourceMappingURL=privacy-release-review.d.ts.map