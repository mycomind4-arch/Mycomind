import type { WorkflowMatterDocument } from "./matter-runtime-client.js";
export interface MatterAttachmentInput {
    documentId: string;
    role: "subject_notice" | "evidence";
    evidenceKind?: string | null;
    position?: number;
}
export declare function validateMatterAttachment(input: MatterAttachmentInput): void;
/**
 * Applies the old secure-core attachment semantics to the generic matter model:
 * one source notice, evidence enclosed by default, source excluded by default.
 */
export declare function attachMatterDocument(existing: readonly WorkflowMatterDocument[], described: Omit<WorkflowMatterDocument, "id" | "documentId" | "role" | "evidenceKind" | "included" | "position">, input: MatterAttachmentInput, id: string): WorkflowMatterDocument[];
export declare function setMatterDocumentIncluded(documents: readonly WorkflowMatterDocument[], documentId: string, included: boolean): WorkflowMatterDocument[];
export declare function reorderMatterDocument(documents: readonly WorkflowMatterDocument[], documentId: string, position: number): WorkflowMatterDocument[];
//# sourceMappingURL=matter-document-policy.d.ts.map