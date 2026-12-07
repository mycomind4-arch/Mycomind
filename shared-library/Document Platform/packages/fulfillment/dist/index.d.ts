import type { PlatformId } from "@mailmypdf/core";
export type MailingClass = "standard" | "certified" | "certified_return_receipt" | "registered";
export interface MailingRequest {
    id: PlatformId;
    recipient: {
        name: string;
        address: string;
    };
    documentId: PlatformId;
    mailingClass: MailingClass;
    scheduledFor?: string;
}
/** Canonical internal provider status vocabulary. */
export type CanonicalMailingStatus = "draft" | "paid" | "submitted" | "provider_processing" | "mailed" | "in_transit" | "delivered" | "returned" | "undeliverable" | "refused" | "failed" | "cancelled" | "refunded";
/**
 * Existing public fulfillment type retained for compatibility with callers
 * that use the package's historical hyphenated in-transit state.
 */
export interface MailingStatus {
    id: PlatformId;
    state: "draft" | "scheduled" | "submitted" | "in-transit" | "delivered" | "failed" | "cancelled";
    trackingNumber?: string;
    updatedAt: string;
}
/**
 * Canonical provider status normalization for MailMyPDF communication
 * responses. Unknown provider values fail closed rather than being silently
 * mapped into a misleading successful state.
 */
export declare function normalizeMailMyPDFStatus(status: unknown): CanonicalMailingStatus;
export interface MailMyPdfFulfillmentClient {
    createMailing(request: MailingRequest): Promise<MailingStatus>;
    getMailing(id: PlatformId): Promise<MailingStatus>;
}
export interface PostalAddress {
    name: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    postal: string;
    country?: string;
}
export type AddressDeliverability = "deliverable" | "deliverable_missing_unit" | "deliverable_unnecessary_unit" | "undeliverable" | "missing_information";
export interface AddressVerificationResult {
    deliverability: AddressDeliverability;
    isDeliverable: boolean;
    warnings: readonly string[];
    standardized?: Omit<PostalAddress, "name"> | null;
    provider?: string;
    providerReference?: string;
}
export interface AddressVerificationProvider {
    readonly name: string;
    verify(address: PostalAddress): Promise<AddressVerificationResult>;
}
export declare function preflightPostalAddress(address: PostalAddress): {
    valid: boolean;
    errors: string[];
    warnings: string[];
};
export declare function isDeliverableAddress(result: AddressVerificationResult): boolean;
export declare function verifyAddressForMailing(address: PostalAddress, provider: AddressVerificationProvider): Promise<AddressVerificationResult>;
export * from "./address-verification.js";
export * from "./fulfillment-event.js";
export * from "./mailing-order.js";
export * from "./recipient-resolution.js";
//# sourceMappingURL=index.d.ts.map