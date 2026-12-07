import { type RuntimePolicyFamily, type WorkflowDefinition } from "./canonical-workflow-registry.js";
import type { WorkflowStartTemplate } from "./workflow-materialization.js";
export type FactoryFamilyId = "records-request" | "notice-response" | "ssa-reconsideration" | "insurance-appeal" | "appeal-mail-general" | "benefits-appeal" | "claim-proof" | "code-enforcement" | "dispute-mail" | "immigration-mail" | "insurance-claims" | "legal-defense" | "permit-reply" | "private-office" | "small-business" | "tenant-reply" | "secured-transactions";
export type FactoryFamilyReadiness = "factory-ready" | "review-gated" | "orchestrator-gap" | "materializer-gap" | "adapter-gap";
export type CatalogProductionDisposition = "complete" | "ready-now" | "review-required" | "orchestrator-required" | "materializer-required" | "adapter-required";
export type FactoryFamilyAdapter = Readonly<{
    id: FactoryFamilyId;
    label: string;
    sections: readonly string[];
    readiness: FactoryFamilyReadiness;
    runtimePolicyFamily: RuntimePolicyFamily | null;
    startTemplate: WorkflowStartTemplate | null;
    note: string;
}>;
export type CatalogWorkflowProductionPlan = Readonly<{
    workflowId: string;
    label: string;
    sectionId: string;
    maturity: WorkflowDefinition["maturity"];
    familyId: FactoryFamilyId;
    familyLabel: string;
    familyReadiness: FactoryFamilyReadiness;
    disposition: CatalogProductionDisposition;
}>;
export type CatalogFamilyProductionSummary = Readonly<{
    familyId: FactoryFamilyId;
    label: string;
    readiness: FactoryFamilyReadiness;
    total: number;
    complete: number;
    unfinished: number;
    readyNow: number;
    reviewRequired: number;
    orchestratorRequired: number;
    materializerRequired: number;
    adapterRequired: number;
    unlockCount: number;
}>;
export type CanonicalCatalogProductionPlan = Readonly<{
    total: number;
    complete: number;
    unfinished: number;
    readyNow: number;
    reviewRequired: number;
    orchestratorRequired: number;
    materializerRequired: number;
    adapterRequired: number;
    workflows: readonly CatalogWorkflowProductionPlan[];
    families: readonly CatalogFamilyProductionSummary[];
}>;
export declare const FACTORY_FAMILY_ADAPTERS: readonly FactoryFamilyAdapter[];
export declare function factoryFamilyForWorkflow(workflow: WorkflowDefinition): FactoryFamilyAdapter;
export declare function planCanonicalCatalogProduction(workflows?: readonly WorkflowDefinition[]): CanonicalCatalogProductionPlan;
//# sourceMappingURL=factory-family-registry.d.ts.map