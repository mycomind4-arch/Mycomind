export type DocumentSourceKind = "local_upload" | "conversation_attachment" | "google_drive" | "mailmypdf_library" | "external_provider";
export type DocumentUseRole = "primary" | "supporting";
export interface DocumentSourceDescriptor {
    kind: DocumentSourceKind;
    role: DocumentUseRole;
    sourceId: string;
    provider: string | null;
    fileName: string;
    mimeType: string | null;
    importedAt: string;
}
export declare function normalizeDocumentSource(input: {
    kind: DocumentSourceKind;
    role: DocumentUseRole;
    sourceId: string;
    provider?: string | null;
    fileName: string;
    mimeType?: string | null;
    importedAt?: string;
    metadata?: Readonly<Record<string, unknown>>;
}): DocumentSourceDescriptor;
export declare function documentSourceProvenance(source: DocumentSourceDescriptor): {
    sourceType: "upload" | "external";
    sourceId: string;
    provider: string | null;
    sourceKind: DocumentSourceKind;
    role: DocumentUseRole;
    originalFilename: string;
    importedAt: string;
};
//# sourceMappingURL=document-source.d.ts.map