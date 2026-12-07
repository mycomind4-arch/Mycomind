export function validateMailingOrderDraft(draft) {
    for (const [name, value] of [
        ["workflowId", draft.workflowId],
        ["matterId", draft.matterId],
        ["documentId", draft.documentId],
        ["idempotencyKey", draft.idempotencyKey],
    ]) {
        if (!value.trim())
            throw new Error(`Mailing order requires ${name}`);
    }
    for (const field of ["name", "line1", "city", "state", "postal"]) {
        if (!String(draft.recipient[field] ?? "").trim())
            throw new Error(`Mailing recipient is missing ${field}`);
    }
    const country = (draft.recipient.country ?? "US").toUpperCase();
    if (country === "US") {
        if (!/^\d{5}(?:-\d{4})?$/.test(draft.recipient.postal.trim())) {
            throw new Error("US mailing recipient requires a valid ZIP or ZIP+4");
        }
        if (!/^[A-Za-z]{2}$/.test(draft.recipient.state.trim())) {
            throw new Error("US mailing recipient requires a 2-letter state abbreviation");
        }
    }
}
export function createMailingOrderDraft(input) {
    validateMailingOrderDraft(input);
    return {
        ...input,
        recipient: { ...input.recipient },
        metadata: input.metadata ? { ...input.metadata } : undefined,
    };
}
const TRANSITIONS = {
    draft: ["paid", "submitted", "cancelled"],
    paid: ["submitted", "cancelled", "refunded"],
    submitted: ["provider_processing", "mailed", "failed", "cancelled", "refunded"],
    provider_processing: ["mailed", "failed", "cancelled"],
    mailed: ["in_transit", "delivered", "returned", "undeliverable", "refused", "failed"],
    in_transit: ["delivered", "returned", "undeliverable", "refused", "failed"],
    delivered: [],
    returned: [],
    undeliverable: [],
    refused: [],
    failed: [],
    cancelled: ["refunded"],
    refunded: [],
};
export function createMailingOrderState(draft, now = new Date().toISOString()) {
    return { draft: createMailingOrderDraft(draft), status: "draft", updatedAt: now };
}
export function advanceMailingOrder(state, update) {
    if (state.status !== update.status && !TRANSITIONS[state.status].includes(update.status)) {
        throw new Error(`Invalid mailing order transition: ${state.status} -> ${update.status}`);
    }
    const providerOrderId = update.providerOrderId ?? state.providerOrderId ?? state.draft.providerOrderId;
    if (["submitted", "provider_processing", "mailed", "in_transit", "delivered"].includes(update.status) && !providerOrderId) {
        throw new Error(`${update.status} mailing order requires providerOrderId`);
    }
    return {
        ...state,
        status: update.status,
        ...(providerOrderId ? { providerOrderId } : {}),
        ...(update.trackingNumber ? { trackingNumber: update.trackingNumber } : {}),
        updatedAt: update.updatedAt ?? new Date().toISOString(),
    };
}
//# sourceMappingURL=mailing-order.js.map