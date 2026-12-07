/** Credential-bearing requests never follow redirects or expose provider error bodies. */
export declare function providerJsonRequest(url: URL, init: RequestInit, limits?: {
    timeoutMs?: number;
    maxBytes?: number;
    fetch?: typeof fetch;
}): Promise<Record<string, unknown>>;
//# sourceMappingURL=provider-http.d.ts.map