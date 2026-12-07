export type PdfImageInput = {
    name: string;
    type: string;
    bytes: Uint8Array;
};
export type ImagesToPdfOptions = {
    maxTotalBytes?: number;
    maxDimension?: number;
};
/** Convert PNG/JPEG images into a multi-page PDF, preserving aspect ratio and source order. */
export declare function imagesToPdf(images: readonly PdfImageInput[], options?: ImagesToPdfOptions): Promise<Uint8Array>;
//# sourceMappingURL=images.d.ts.map