import { type DraftValidationResult } from "../../draft-validator.js";
import type { Cp2000AnalysisResult, Cp2000NoticeFacts } from "./cp2000-analysis.js";
export interface Cp2000DraftValidationInput {
    draft: string;
    notice: Cp2000NoticeFacts & {
        referenceNumber?: string | null;
        proposedInterest?: string | null;
    };
    analysis: Cp2000AnalysisResult;
    userFacts?: string | null;
    includedEvidenceKinds?: readonly string[];
    requireRequestedAction?: boolean;
}
/**
 * Validates a CP2000 response independently from the model that wrote it.
 * It checks factual grounding and response completeness without deciding which
 * income figure is correct or giving tax advice.
 */
export declare function validateCp2000Draft(input: Cp2000DraftValidationInput): DraftValidationResult;
//# sourceMappingURL=cp2000-validation.d.ts.map