import type { DocumentVisionProvider } from "./vision.js";
export interface AnthropicVisionProviderOptions {
    apiKey: string;
    model: string;
    apiUrl?: string;
    anthropicVersion?: string;
    maxTokens?: number;
    fetchImpl?: typeof fetch;
}
/**
 * Canonical Anthropic PDF/image adapter. Call through analyzeVisualDocument()
 * so hash verification, provider allowlisting, timeout, and output validation
 * remain enforced by the document-intelligence boundary.
 */
export declare function createAnthropicVisionProvider(options: AnthropicVisionProviderOptions): DocumentVisionProvider;
