import type { CanonicalMailingStatus } from "./index.js";
/**
 * Provider-confirmed fulfillment event shared by all workflow families.
 *
 * `occurredAt` is when the provider event was observed/recorded. It is NOT a
 * substitute for `actualSentAt`. Response clocks and other legal/business
 * timing must only use `actualSentAt` when the provider explicitly confirms
 * the real mailing timestamp/date.
 */
export interface ProviderFulfillmentEvent {
    providerOrderId: string;
    status: CanonicalMailingStatus;
    occurredAt: string;
    providerEventId?: string | null;
    trackingNumber?: string | null;
    actualSentAt?: string | null;
    deliveredAt?: string | null;
    proofArtifactId?: string | null;
}
export declare function isProviderConfirmedSentStatus(status: CanonicalMailingStatus): boolean;
/**
 * Validate and normalize a provider event without inferring consequential
 * timestamps. In particular, `occurredAt`, checkout time, payment time, print
 * time, and submission time can never be promoted to `actualSentAt`.
 */
export declare function createProviderFulfillmentEvent(input: ProviderFulfillmentEvent): ProviderFulfillmentEvent;
/**
 * Return the real provider-confirmed send timestamp, or null when no such
 * confirmation exists. This intentionally never falls back to `occurredAt`.
 */
export declare function providerConfirmedActualSentAt(event: ProviderFulfillmentEvent): string | null;
//# sourceMappingURL=fulfillment-event.d.ts.map