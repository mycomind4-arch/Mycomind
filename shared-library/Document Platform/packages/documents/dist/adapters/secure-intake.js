import { computeRetentionUntil, intakeDocumentToQuarantine, } from "../index.js";
export class SecureDocumentIntakeError extends Error {
    cause;
    constructor(message, cause) {
        super(message);
        this.cause = cause;
        this.name = "SecureDocumentIntakeError";
    }
}
/**
 * Shared application adapter around the canonical quarantine intake primitive.
 *
 * The package core remains responsible for consent sequencing, filename/MIME/
 * byte validation, owner-scoped paths, hashing, quarantine status, retention,
 * and cleanup. Deployments only provide storage and registry persistence.
 */
export async function intakeSecureDocument(input, context) {
    const bytes = new Uint8Array(await input.file.arrayBuffer());
    const retentionDays = context.retentionDays ?? 30;
    let registered = null;
    try {
        await intakeDocumentToQuarantine({
            ownerId: context.ownerId,
            workflowId: input.workflowId,
            purpose: input.purpose,
            consent: input.consent,
            filename: input.file.name,
            mimeType: input.file.type,
            bytes,
            retentionUntil: computeRetentionUntil(retentionDays),
        }, {
            consents: {
                recordConsent: (consent) => context.persistence.recordConsent(consent),
            },
            storage: {
                put: (path, data, contentType) => context.persistence.putQuarantineObject(path, data, contentType),
                remove: (path) => context.persistence.removeQuarantineObject(path),
            },
            registry: {
                async register(document) {
                    registered = await context.persistence.registerDocument({
                        ...document,
                        originalFilename: input.file.name,
                    });
                    return document;
                },
            },
        });
    }
    catch (error) {
        if (error instanceof SecureDocumentIntakeError)
            throw error;
        throw new SecureDocumentIntakeError(error instanceof Error ? error.message : "Secure document intake failed", error);
    }
    if (!registered)
        throw new SecureDocumentIntakeError("Secure document was not registered");
    return registered;
}
