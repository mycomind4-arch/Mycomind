/**
 * Canonical provider status normalization for MailMyPDF communication
 * responses. Unknown provider values fail closed rather than being silently
 * mapped into a misleading successful state.
 */
export function normalizeMailMyPDFStatus(status) {
    switch (status) {
        case "created":
        case "submitted": return "submitted";
        case "rendered":
        case "processed":
        case "printed": return "provider_processing";
        case "mailed":
        case "sent": return "mailed";
        case "in_transit":
        case "in-transit": return "in_transit";
        case "delivered": return "delivered";
        case "returned":
        case "returned_to_sender": return "returned";
        case "undelivered": return "undeliverable";
        case "refused": return "refused";
        case "failed":
        case "error": return "failed";
        case "cancelled":
        case "canceled": return "cancelled";
        case "refunded": return "refunded";
        default: throw new Error(`Unknown MailMyPDF fulfillment status: ${String(status)}`);
    }
}
export function preflightPostalAddress(address) {
    const errors = [];
    const warnings = [];
    for (const field of ["name", "line1", "city", "state", "postal"]) {
        if (!String(address[field] ?? "").trim())
            errors.push(`Missing required field: ${field}`);
    }
    const country = (address.country ?? "US").toUpperCase();
    if (country === "US") {
        if (address.postal && !/^\d{5}(?:-\d{4})?$/.test(address.postal.trim()))
            warnings.push("US ZIP code should contain 5 digits or ZIP+4");
        if (address.state && !/^[A-Za-z]{2}$/.test(address.state.trim()))
            warnings.push("US state should be a 2-letter abbreviation");
    }
    return { valid: errors.length === 0, errors, warnings };
}
export function isDeliverableAddress(result) {
    return result.isDeliverable &&
        ["deliverable", "deliverable_missing_unit", "deliverable_unnecessary_unit"].includes(result.deliverability);
}
export async function verifyAddressForMailing(address, provider) {
    const preflight = preflightPostalAddress(address);
    if (!preflight.valid) {
        return {
            deliverability: "missing_information",
            isDeliverable: false,
            warnings: [...preflight.errors, ...preflight.warnings],
            provider: provider.name,
        };
    }
    const result = await provider.verify(address);
    if (![
        "deliverable",
        "deliverable_missing_unit",
        "deliverable_unnecessary_unit",
        "undeliverable",
        "missing_information",
    ].includes(result.deliverability)) {
        throw new Error("Address verification provider returned an unknown deliverability state");
    }
    return { ...result, warnings: [...preflight.warnings, ...result.warnings] };
}
export * from "./address-verification.js";
export * from "./fulfillment-event.js";
// Delivery providers are injected by consuming applications; no vendor is bundled.
export * from "./mailing-order.js";
export * from "./recipient-resolution.js";
//# sourceMappingURL=index.js.map