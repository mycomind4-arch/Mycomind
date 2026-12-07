export type ValidatedPdf = {
    pageCount: number;
};
export declare class PdfValidationError extends Error {
    constructor(message: string);
}
export declare function findUnsafePdfFeature(bytes: Uint8Array): string | null;
/**
 * Strict runtime validation for any PDF that can enter a mailed packet.
 *
 * Trusted application-owned PDFs that arrive from publishers with malformed
 * object graphs or permission encryption must be normalized before deployment
 * and committed as static mail-ready assets. Runtime validation deliberately
 * has no bypass for those conditions, so user uploads and bundled assets meet
 * the same final packet safety contract.
 */
export declare function validatePdfForMailing(bytes: Uint8Array): Promise<ValidatedPdf>;
//# sourceMappingURL=pdf-validation.d.ts.map