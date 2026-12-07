export type PdfFormField = {
    name: string;
    kind: "text" | "checkbox" | "dropdown" | "radio" | "unsupported";
    value: string;
    options: string[];
};
/** Inspect standard AcroForm fields without changing the source document. */
export declare function inspectFormFields(bytes: Uint8Array): Promise<PdfFormField[]>;
/** Apply supplied values to supported AcroForm fields and return a new PDF byte array. */
export declare function fillFormFields(bytes: Uint8Array, values: Record<string, string>): Promise<Uint8Array>;
//# sourceMappingURL=forms.d.ts.map