export interface PostalAddress {
    name: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    postal: string;
    country?: string;
}
export type AddressValidationLevel = "deliverable" | "deliverable_missing_unit" | "deliverable_unnecessary_unit" | "undeliverable" | "missing_information" | "provider_unavailable";
export interface AddressCorrections {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postal?: string;
}
export interface VerifiedPostalAddress {
    line1: string | null;
    line2: string | null;
    city: string | null;
    state: string | null;
    postal: string | null;
}
export interface AddressValidationResult {
    level: AddressValidationLevel;
    isDeliverable: boolean;
    warnings: string[];
    corrections?: AddressCorrections | null;
    verifiedAddress?: VerifiedPostalAddress | null;
    provider?: string;
    providerSucceeded?: boolean;
    /** Optional provider evidence retained for proof/audit adapters. */
    rawResponse?: unknown;
}
export interface AddressVerifier {
    readonly name: string;
    verify(address: PostalAddress): Promise<AddressValidationResult>;
}
export declare function validatePostalAddressShape(address: PostalAddress): AddressValidationResult | null;
export declare function verifyMailingAddresses(recipient: PostalAddress, sender: PostalAddress, verifier: AddressVerifier): Promise<{
    recipient: AddressValidationResult;
    sender: AddressValidationResult;
    shouldBlock: boolean;
}>;
export interface LobAddressVerifierOptions {
    apiKey: string;
    apiBaseUrl?: string;
    timeoutMs?: number;
    maxAttempts?: number;
    retryDelayMs?: number;
    fetchImpl?: typeof fetch;
}
/**
 * Reusable Lob US-address verifier.
 * Provider outages remain advisory, but explicit undeliverable/missing verdicts fail closed.
 */
export declare function createLobAddressVerifier(options: LobAddressVerifierOptions): AddressVerifier;
//# sourceMappingURL=address-verification.d.ts.map