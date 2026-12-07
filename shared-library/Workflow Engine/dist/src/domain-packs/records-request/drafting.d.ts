import type { RecordsRequestDraft, RecordsRequestDraftInput } from "./types.js";
export interface RecordsRequestDraftValidation {
    passed: boolean;
    errors: readonly string[];
}
export declare function validateRecordsRequestDraftInput(input: RecordsRequestDraftInput): RecordsRequestDraftValidation;
/**
 * Builds the grounded drafting instructions that an AI adapter may execute.
 * This module intentionally does not call a model directly; the shared AI
 * package owns model selection, tracing, retries, and provider credentials.
 */
export declare function buildRecordsRequestDraftPrompt(input: RecordsRequestDraftInput): string;
export declare function validateRecordsRequestDraft(draft: RecordsRequestDraft): RecordsRequestDraftValidation;
//# sourceMappingURL=drafting.d.ts.map