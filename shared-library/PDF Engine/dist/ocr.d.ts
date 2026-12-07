export type OcrOptions = {
    workerSrc: string;
    assetsBaseUrl?: string;
    language?: string;
    scale?: number;
    workerPath?: string;
    corePath?: string;
    langPath?: string;
};
/** Rasterize one PDF page and recognize its text locally with Tesseract.js. */
export declare function ocrPageText(bytes: Uint8Array, pageIndex: number, options: OcrOptions): Promise<string>;
//# sourceMappingURL=ocr.d.ts.map