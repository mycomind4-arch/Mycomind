import type { RecordsRequestDeliveryMethod, RecordsRequestTrackingResult } from "./types.js";
export declare function isCalendarDate(value: unknown): value is string;
export interface RecordRecordsRequestSentInput {
    sentDate: string;
    method: RecordsRequestDeliveryMethod;
    providerId?: string;
    trackingNumber?: string;
    receiptArtifactId?: string;
}
/**
 * Creates the domain event that starts request-response tracking. The date must
 * be the actual confirmed send date; draft, approval, checkout, and print dates
 * must never be substituted for it.
 */
export declare function recordRecordsRequestSent(input: RecordRecordsRequestSentInput): RecordsRequestTrackingResult;
export interface RecordRecordsResponseInput {
    responded: boolean;
    responseDate?: string;
    responseArtifactIds?: readonly string[];
    note?: string;
    /** Required when recording non-response so silence is never inferred by software. */
    observationDate?: string;
}
export declare function recordRecordsResponse(input: RecordRecordsResponseInput): RecordsRequestTrackingResult;
//# sourceMappingURL=tracking.d.ts.map