import type { DomainPackManifest } from "../../domain-pack-contract.js";
import type { AppealDraftValidationPolicy } from "../../draft-validator.js";
/**
 * Reusable insurance-appeal configuration promoted from the legacy Appeal Mail
 * domain layer. This file configures the shared workflow engine; it does not
 * implement or duplicate the engine itself.
 */
export interface AppealDocumentPackConfig {
    name: string;
    acceptedTypes: readonly string[];
    classifierHints: readonly string[];
    extractionSchema: readonly string[];
    minConfidence: number;
}
export interface AppealDeadlinePackConfig {
    name: string;
    triggeringEvents: readonly string[];
    sourcePriority: readonly string[];
    jurisdictionDependent: boolean;
    computationRules: readonly string[];
}
export interface AppealEvidencePackConfig {
    name: string;
    evidenceTypes: readonly string[];
    sufficiencyRules: readonly string[];
    contradictionRules: readonly string[];
    missingEvidenceBehavior: string;
}
export interface AppealAnalysisPackConfig {
    name: string;
    orderedChecks: readonly string[];
    riskFactors: readonly string[];
    outputSections: readonly string[];
}
export interface AppealDraftPackConfig {
    name: string;
    draftType: string;
    requiredSections: readonly string[];
    prohibitedUnsupportedClaims: readonly string[];
    toneRules: readonly string[];
}
export interface AppealValidationPackConfig extends AppealDraftValidationPolicy {
    name: string;
    factualChecks: readonly string[];
    requirementChecks: readonly string[];
    unsupportedAssertionChecks: readonly string[];
    adversarialChecks: readonly string[];
}
export interface AppealSubmissionPackConfig {
    name: string;
    methods: readonly string[];
    recipientRules: readonly string[];
    supportsMailing: boolean;
    supportsTracking: boolean;
    proofRequirements: readonly string[];
}
export interface InsuranceAppealPackSet {
    engine: "appeal";
    document: AppealDocumentPackConfig;
    deadline: AppealDeadlinePackConfig;
    evidence: AppealEvidencePackConfig;
    analysis: AppealAnalysisPackConfig;
    draft: AppealDraftPackConfig;
    validation: AppealValidationPackConfig;
    submission: AppealSubmissionPackConfig;
}
export declare const insuranceDocumentPack: AppealDocumentPackConfig;
export declare const insuranceDeadlinePack: AppealDeadlinePackConfig;
export declare const insuranceEvidencePack: AppealEvidencePackConfig;
export declare const insuranceAnalysisPack: AppealAnalysisPackConfig;
export declare const insuranceDraftPack: AppealDraftPackConfig;
export declare const insuranceValidationPack: AppealValidationPackConfig;
export declare const insuranceSubmissionPack: AppealSubmissionPackConfig;
export declare const insuranceAppealPackSet: InsuranceAppealPackSet;
/**
 * Declares what a fully executable insurance appeal domain pack is expected to
 * provide to the canonical workflow engine. Configuration alone does not make
 * these capabilities executable; the engine still diagnoses actual handlers.
 */
export declare const insuranceAppealManifest: DomainPackManifest;
export declare const insurancePackSet: InsuranceAppealPackSet;
//# sourceMappingURL=insurance-packs.d.ts.map