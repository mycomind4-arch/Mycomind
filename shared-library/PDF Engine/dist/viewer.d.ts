export type PdfAnnotationTool = "select" | "highlight" | "text" | "ink" | "stamp";
export interface PdfViewerMountOptions {
    container: HTMLDivElement;
    viewerElement: HTMLDivElement;
    bytes: Uint8Array;
    workerSrc: string;
    assetsBaseUrl?: string;
    onChange?: () => void;
    onError?: (error: Error) => void;
    onSearchResults?: (count: {
        current: number;
        total: number;
    }) => void;
}
export interface PdfViewerController {
    readonly pageCount: number;
    setTool(tool: PdfAnnotationTool): void;
    undo(): void;
    redo(): void;
    find(query: string, options?: {
        caseSensitive?: boolean;
        entireWord?: boolean;
        highlightAll?: boolean;
    }): void;
    findNext(backward?: boolean): void;
    save(): Promise<Uint8Array>;
    destroy(): Promise<void>;
}
/** Mount Mozilla PDF.js's native viewer and annotation editor without coupling it to a UI framework. */
export declare function mountPdfViewer(options: PdfViewerMountOptions): Promise<PdfViewerController>;
//# sourceMappingURL=viewer.d.ts.map