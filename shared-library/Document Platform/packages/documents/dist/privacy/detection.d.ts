import type { SensitiveFinding } from "./privacy-release-review.js";
export interface PiiDetector {
    readonly name: string;
    detect(input: {
        documentId: string;
        text: string;
    }): Promise<SensitiveFinding[]>;
}
/**
 * Reference/foundation-status detector: common regex patterns for
 * US-formatted SSNs, emails, phone numbers, and payment-card-shaped digit
 * runs. This is NOT a substitute for a real NLP/ML PII detection service
 * (e.g. Microsoft Presidio, AWS Comprehend PII, Google Cloud DLP) — no
 * international coverage, no name/address/date-of-birth detection, and it
 * will both over- and under-match. It exists to feed `SensitiveFinding[]`
 * into the already-built `createPrivacyReleaseReview` review/redaction gate
 * in privacy-release-review.ts; a human reviewer still makes every
 * retain/redact/exclude decision — this detector only surfaces candidates.
 */
export declare class RegexPiiDetector implements PiiDetector {
    readonly name = "regex-reference-detector";
    detect(input: {
        documentId: string;
        text: string;
    }): Promise<SensitiveFinding[]>;
}
//# sourceMappingURL=detection.d.ts.map