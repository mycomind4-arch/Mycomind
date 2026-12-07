export declare function pageCount(bytes: Uint8Array): Promise<number>;
export declare function deletePages(bytes: Uint8Array, indexes: number[]): Promise<Uint8Array>;
export declare function rotatePages(bytes: Uint8Array, indexes: number[], delta: number): Promise<Uint8Array>;
/** Moves the page at `from` so that it ends up at index `to`. */
export declare function movePage(bytes: Uint8Array, from: number, to: number): Promise<Uint8Array>;
/** Moves a set of pages (kept in their relative order) so the block starts at `to`
 *  measured in the document *after* removal of the moved pages. */
export declare function movePages(bytes: Uint8Array, indexes: number[], to: number): Promise<Uint8Array>;
export declare function insertBlankPage(bytes: Uint8Array, index: number): Promise<Uint8Array>;
/** Inserts all pages of `other` into `bytes` at `index` (defaults to the end). */
export declare function insertPdf(bytes: Uint8Array, other: Uint8Array, index?: number): Promise<Uint8Array>;
/** Creates a new document containing only the given pages, in the given order. */
export declare function extractPages(bytes: Uint8Array, indexes: number[]): Promise<Uint8Array>;
/** Reorders the document so page `order[k]` becomes page k. `order` must be a permutation. */
export declare function reorderPages(bytes: Uint8Array, order: number[]): Promise<Uint8Array>;
/** Splits every page into its own single-page document. */
export declare function splitPages(bytes: Uint8Array, onProgress?: (done: number, total: number) => void): Promise<Uint8Array[]>;
/** Merge multiple PDF documents in order, preserving supported page structures and form fields. */
export type MergePdfsOptions = {
    maxTotalBytes?: number;
};
export declare function mergePdfs(documents: readonly Uint8Array[], options?: MergePdfsOptions): Promise<Uint8Array>;
//# sourceMappingURL=pages.d.ts.map