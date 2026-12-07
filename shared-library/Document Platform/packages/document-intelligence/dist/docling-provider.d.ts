import type { DocumentExtractionRequest, DocumentIntelligenceProvider, ProviderExtractedDocument } from "./index.js";
export interface DoclingHttpProviderConfig {
    endpoint: string;
    /** Native Docling Serve v1 is the default; opt into the previous custom wrapper. */
    protocol?: "serve-v1" | "legacy";
    apiKey?: string;
    timeoutMs?: number;
    maxResponseBytes?: number;
    authorizationHeader?: string;
}
export declare class DoclingHttpProvider implements DocumentIntelligenceProvider {
    readonly name = "docling";
    private readonly endpoint;
    private readonly timeoutMs;
    private readonly maxResponseBytes;
    private readonly authorizationHeader?;
    private readonly protocol;
    private readonly apiKey?;
    constructor(config: DoclingHttpProviderConfig);
    extract(request: DocumentExtractionRequest): Promise<ProviderExtractedDocument>;
}
