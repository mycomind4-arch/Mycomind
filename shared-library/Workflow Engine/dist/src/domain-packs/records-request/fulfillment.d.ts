import type { RecordsRequestDeliveryMethod, RecordsRequestTrackingResult } from "./types.js";
/** Structurally compatible with the canonical @mailmypdf/fulfillment event. */
export interface RecordsRequestFulfillmentEvent {
    providerOrderId: string;
    status: string;
    occurredAt: string;
    providerEventId?: string | null;
    trackingNumber?: string | null;
    actualSentAt?: string | null;
    deliveredAt?: string | null;
    proofArtifactId?: string | null;
}
export type RecordsRequestMailingClass = "standard" | "certified" | "registered";
export declare function recordsRequestDeliveryMethodForMailClass(mailingClass: RecordsRequestMailingClass): RecordsRequestDeliveryMethod;
/**
 * Bridge canonical provider fulfillment into Records Request tracking.
 *
 * This intentionally refuses to create `records_request_sent` from checkout,
 * payment, submission, rendering, processing, or print timestamps. The event
 * is created only when the canonical fulfillment event carries an explicit
 * provider-confirmed `actualSentAt` value.
 */
export declare function recordRecordsRequestSentFromFulfillment(input: {
    event: RecordsRequestFulfillmentEvent;
    mailingClass: RecordsRequestMailingClass;
}): RecordsRequestTrackingResult;
//# sourceMappingURL=fulfillment.d.ts.map