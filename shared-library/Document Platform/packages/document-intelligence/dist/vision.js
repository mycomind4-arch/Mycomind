export const MAX_VISUAL_DOCUMENT_BYTES = 24 * 1024 * 1024;
export const DEFAULT_DOCUMENT_VISION_POLICY = {
    maxBytes: MAX_VISUAL_DOCUMENT_BYTES,
    timeoutMs: 90_000,
};
async function withVisionTimeout(operation, timeoutMs) {
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0)
        throw new Error("Vision timeout must be positive");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await Promise.race([
            operation(controller.signal),
            new Promise((_, reject) => {
                controller.signal.addEventListener("abort", () => reject(new Error("VISION_ANALYSIS_TIMEOUT")), { once: true });
            }),
        ]);
    }
    finally {
        clearTimeout(timer);
    }
}
async function sha256Hex(bytes) {
    const stable = new Uint8Array(bytes.byteLength);
    stable.set(bytes);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", stable.buffer);
    return [...new Uint8Array(digest)].map((part) => part.toString(16).padStart(2, "0")).join("");
}
function validatePurpose(purpose) {
    const value = purpose.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(value)) {
        throw new Error("Vision-analysis purpose must be a 3-64 character purpose code");
    }
    return value;
}
/**
 * Provider-neutral visual/PDF analysis boundary.
 *
 * The caller must supply a document that has already cleared the secure vault.
 * The function re-verifies the byte hash before any provider receives content,
 * so stale or swapped bytes fail closed.
 */
export async function analyzeVisualDocument(document, request, provider, validateOutput, policy = DEFAULT_DOCUMENT_VISION_POLICY) {
    if (document.securityStatus !== "clean")
        throw new Error("Document has not cleared security scanning");
    if (!document.documentId.trim() || !document.fileName.trim())
        throw new Error("Document identity is incomplete");
    if (!Number.isFinite(policy.maxBytes) || policy.maxBytes <= 0 || policy.maxBytes > MAX_VISUAL_DOCUMENT_BYTES) {
        throw new Error("Vision maxBytes is outside the allowed range");
    }
    if (!document.bytes.byteLength || document.bytes.byteLength > policy.maxBytes) {
        throw new Error("Document is outside the supported visual-analysis size range");
    }
    if (!/^[0-9a-f]{64}$/i.test(document.sha256))
        throw new Error("Document SHA-256 is invalid");
    const actualHash = await sha256Hex(document.bytes);
    if (actualHash !== document.sha256.toLowerCase())
        throw new Error("Document bytes do not match the verified SHA-256");
    const purpose = validatePurpose(request.purpose);
    if (!request.instruction.trim())
        throw new Error("Vision-analysis instruction is required");
    if (!request.outputSchema.trim())
        throw new Error("Vision-analysis output schema is required");
    if (!request.promptVersion.trim())
        throw new Error("Vision-analysis prompt version is required");
    if (request.instruction.length > 20_000)
        throw new Error("Vision-analysis instruction is too large");
    if (request.outputSchema.length > 20_000)
        throw new Error("Vision-analysis output schema is too large");
    const result = await withVisionTimeout((signal) => provider.analyze({ document, request: { ...request, purpose }, signal }), policy.timeoutMs);
    if (policy.allowedProviders?.length && !policy.allowedProviders.includes(result.provider)) {
        throw new Error(`Vision-analysis provider is not allowed: ${result.provider}`);
    }
    if (!result.provider.trim() || !result.model.trim())
        throw new Error("Vision-analysis provider identity is incomplete");
    if (!validateOutput(result.output))
        throw new Error("Vision-analysis output failed schema validation");
    if (!Number.isFinite(result.confidence) || result.confidence < 0 || result.confidence > 1) {
        throw new Error("Vision-analysis confidence must be between 0 and 1");
    }
    return {
        ...result,
        output: result.output,
        source: {
            documentId: document.documentId,
            documentName: document.fileName,
            sha256: document.sha256.toLowerCase(),
            mimeType: document.mimeType,
        },
        purpose,
        promptVersion: request.promptVersion,
    };
}
