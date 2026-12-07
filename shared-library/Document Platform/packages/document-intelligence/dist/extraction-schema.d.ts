export type ExtractionFieldType = "text" | "date" | "money" | "integer" | "decimal" | "boolean" | "text_list" | "postal_address";
export interface ExtractionFieldDefinition {
    id: string;
    label: string;
    type: ExtractionFieldType;
    description: string;
    required: boolean;
    sourceRequired?: boolean;
    allowedValues?: readonly string[];
    maxLength?: number;
}
export interface DocumentExtractionSchema {
    id: string;
    version: number;
    documentKinds: readonly string[];
    fields: readonly ExtractionFieldDefinition[];
    strict?: boolean;
}
export interface ExtractionFieldSource {
    page: number | null;
    excerpt: string;
}
export interface StructuredExtractionField {
    value: unknown;
    confidence: number;
    source?: ExtractionFieldSource | null;
}
export interface StructuredDocumentExtraction {
    schemaId: string;
    fields: Record<string, StructuredExtractionField>;
}
export interface ExtractionValidationIssue {
    fieldId: string | null;
    code: "invalid_schema" | "missing_field" | "unknown_field" | "invalid_field" | "invalid_confidence" | "missing_source" | "invalid_source";
    message: string;
}
export interface ExtractionValidationResult {
    valid: boolean;
    issues: readonly ExtractionValidationIssue[];
    value?: StructuredDocumentExtraction;
}
export declare function createDocumentExtractionSchema(schema: DocumentExtractionSchema): Readonly<DocumentExtractionSchema>;
export declare function validateStructuredExtraction(schema: DocumentExtractionSchema, input: unknown): ExtractionValidationResult;
export declare class ExtractionSchemaRegistry {
    private readonly schemas;
    register(schema: DocumentExtractionSchema): this;
    has(id: string): boolean;
    get(id: string): Readonly<DocumentExtractionSchema>;
    list(): readonly Readonly<DocumentExtractionSchema>[];
}
export declare function buildExtractionInstruction(schema: DocumentExtractionSchema): string;
