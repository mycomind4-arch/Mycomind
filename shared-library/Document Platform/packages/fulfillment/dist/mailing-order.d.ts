import type { CanonicalMailingStatus, MailingClass, PostalAddress } from "./index.js";
export interface MailingOrderDraft {
    workflowId: string;
    matterId: string;
    documentId: string;
    recipient: PostalAddress;
    mailingClass: MailingClass;
    paymentId?: string;
    providerOrderId?: string;
    idempotencyKey: string;
    metadata?: Record<string, unknown>;
}
export interface MailingOrderState {
    draft: MailingOrderDraft;
    status: CanonicalMailingStatus;
    trackingNumber?: string;
    providerOrderId?: string;
    updatedAt: string;
}
export declare function validateMailingOrderDraft(draft: MailingOrderDraft): void;
export declare function createMailingOrderDraft(input: MailingOrderDraft): MailingOrderDraft;
export declare function createMailingOrderState(draft: MailingOrderDraft, now?: string): MailingOrderState;
export declare function advanceMailingOrder(state: MailingOrderState, update: {
    status: CanonicalMailingStatus;
    providerOrderId?: string;
    trackingNumber?: string;
    updatedAt?: string;
}): MailingOrderState;
//# sourceMappingURL=mailing-order.d.ts.map