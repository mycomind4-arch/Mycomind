export type DocumentClass = "denial_letter" | "explanation_of_benefits" | "insurance_policy" | "medical_record" | "billing_statement" | "correspondence" | "appeal_form" | "court_order" | "agency_notice" | "irs_notice" | "supporting_document" | "unknown";
export declare const DOCUMENT_CLASS_LABELS: Record<DocumentClass, string>;
export interface ClassificationResult {
    documentClass: DocumentClass;
    confidence: number;
    isPrimaryDecision: boolean;
    matchedPatterns: string[];
    needsOCR: boolean;
}
export interface AppealClassificationPolicy {
    classifierHints?: readonly string[];
}
export declare function classifyDocument(text: string, policy?: AppealClassificationPolicy): ClassificationResult;
//# sourceMappingURL=classification.d.ts.map