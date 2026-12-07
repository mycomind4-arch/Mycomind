import type { DomainCapability } from "../../domain-pack-contract.js";
import { insuranceAppealManifest } from "./insurance-packs.js";
export interface AppealAuthoritySource {
    title: string;
    url: string;
    freshnessRule: "verify-before-use";
}
/**
 * A thin workflow-specific overlay on the reusable insurance appeal pack.
 * It carries only distinctions that actually vary by workflow. The shared
 * engine remains responsible for extraction, evidence, timeline, strategy,
 * drafting, validation, packet generation, mailing, tracking, and proof.
 * Pricing compatibility belongs exclusively to @mailmypdf/pricing.
 */
export interface InsuranceAppealWorkflowSpec {
    workflowId: string;
    title: string;
    lifecycle: "authority";
    baseDomainPackId: typeof insuranceAppealManifest.id;
    canonicalCapabilities: readonly DomainCapability[];
    specializedChecks: readonly string[];
    authorityRules: readonly string[];
    authoritySources: readonly AppealAuthoritySource[];
}
export declare const insuranceClaimDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const medicalInsuranceDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const priorAuthorizationDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const insuranceCoverageDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const medicalNecessityDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const outOfNetworkDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const dentalInsuranceDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const lifeInsuranceDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const carInsuranceClaimWorkflow: InsuranceAppealWorkflowSpec;
export declare const timelyFilingDenialWorkflow: InsuranceAppealWorkflowSpec;
export declare const insuranceAppealWorkflowSpecs: readonly [InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec, InsuranceAppealWorkflowSpec];
export declare function getInsuranceAppealWorkflowSpec(workflowId: string): InsuranceAppealWorkflowSpec | undefined;
//# sourceMappingURL=insurance-workflows.d.ts.map