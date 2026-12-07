/**
 * Shared independent validator for generated correspondence.
 *
 * Promoted from the identical Benefits Appeal / Insurance Claims validators.
 * The writer and validator stay separate so generated text can be checked
 * deterministically before PDF generation, approval, payment, or mailing.
 */
export interface DraftValidationFinding {
    check: string;
    passed: boolean;
    detail: string;
    severity: "error" | "warning" | "info" | "block";
}
export interface DraftValidationResult {
    findings: DraftValidationFinding[];
    passed: boolean;
    errors: number;
    warnings: number;
    blocks: number;
}
export interface DraftValidationFacts {
    referenceNumber?: string;
    decisionDate?: string;
    deadline?: string;
    amount?: string;
    issuer?: string;
    recipient?: string;
    denialReasons?: string[];
    keyFacts?: string[];
}
export interface LetterDraftValidationPolicy {
    requiredSections?: string[];
    forbiddenPhrases?: string[];
    requiredFacts?: string[];
    minimumWords?: number;
}
export declare function validateLetterDraft(draft: string, facts: DraftValidationFacts, policy?: LetterDraftValidationPolicy): DraftValidationResult;
/**
 * Structural appeal types keep this shared workflow package independent from a
 * particular vertical package while still accepting the richer objects from
 * @mailmypdf/intelligence/appeal.
 */
export interface AppealDraftDecision {
    referenceNumber?: string;
    decisionDate?: string;
    deadline?: {
        date?: string;
    };
    agency?: string;
    facts?: readonly {
        value: string;
    }[];
}
export interface AppealDraftGround {
    id: string;
    type: string;
    claim: string;
}
export interface AppealDraftEvidence {
    groundIds: readonly string[];
}
export interface AppealDraftValidationPolicy {
    requiredSections?: readonly string[];
    prohibitedUnsupportedClaims?: readonly string[];
}
/**
 * Appeal-specific deterministic validation promoted from the legacy Appeal Mail
 * domain layer. It supplements `validateLetterDraft` with appeal grounding and
 * unsupported-assertion checks rather than replacing the generic validator.
 */
export declare function validateAppealDraft(draft: string, decision: AppealDraftDecision, grounds: readonly AppealDraftGround[], evidence: readonly AppealDraftEvidence[], policy?: AppealDraftValidationPolicy): DraftValidationResult;
//# sourceMappingURL=draft-validator.d.ts.map