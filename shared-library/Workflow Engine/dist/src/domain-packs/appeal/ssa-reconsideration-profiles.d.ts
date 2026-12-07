import type { SsaReconsiderationProgram } from "./ssa-reconsideration-runtime-policy.js";
export type SsaReconsiderationWorkflowProfile = Readonly<{
    workflowId: string;
    program: SsaReconsiderationProgram;
    title: string;
    primaryDocumentId: string;
    primaryDocumentLabel: string;
    extractionSchema: string;
}>;
export declare const CORE_SSA_RECONSIDERATION_WORKFLOW_PROFILES: readonly SsaReconsiderationWorkflowProfile[];
export declare const SSA_RECONSIDERATION_WORKFLOW_PROFILES: readonly Readonly<{
    workflowId: string;
    program: SsaReconsiderationProgram;
    title: string;
    primaryDocumentId: string;
    primaryDocumentLabel: string;
    extractionSchema: string;
}>[];
export declare function getSsaReconsiderationWorkflowProfile(workflowId: string): SsaReconsiderationWorkflowProfile | null;
//# sourceMappingURL=ssa-reconsideration-profiles.d.ts.map