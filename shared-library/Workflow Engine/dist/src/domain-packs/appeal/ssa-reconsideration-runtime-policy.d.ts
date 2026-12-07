import type { WorkflowRuntimePolicy } from "../../matter-runtime-server.js";
/**
 * Runtime policy for SSA reconsideration requests (SSDI and SSI denials).
 *
 * Both programs share the same appeal level, decision-basis classification
 * and official-form requirement; they differ only in which claimant facts are
 * collected. The appeal level and basis must come from the analysed notice,
 * never from the workflow name.
 */
export type SsaAppealStage = "reconsideration" | "hearing" | "appeals_council" | "unknown";
export type SsaDecisionBasis = "medical" | "nonmedical" | "unknown";
export type SsaReconsiderationProgram = "SSDI" | "SSI";
export declare const SSA_RECONSIDERATION_FORMS: readonly [{
    readonly kind: "ssa_561";
    readonly label: "SSA-561-U2 — Request for Reconsideration";
}, {
    readonly kind: "ssa_3441";
    readonly label: "SSA-3441 — Disability Report — Appeal";
}, {
    readonly kind: "ssa_827";
    readonly label: "SSA-827 — Authorization to Disclose Information";
}];
export type SsaReconsiderationFormKind = (typeof SSA_RECONSIDERATION_FORMS)[number]["kind"];
export type SsaReconsiderationWorkflowId = string;
export declare function requiredSsaReconsiderationFormKinds(basis: SsaDecisionBasis): readonly SsaReconsiderationFormKind[];
export declare function createSsaReconsiderationRuntimePolicy(workflowId: SsaReconsiderationWorkflowId): WorkflowRuntimePolicy;
export declare function getSsaReconsiderationRuntimePolicy(workflowId: string): WorkflowRuntimePolicy | null;
//# sourceMappingURL=ssa-reconsideration-runtime-policy.d.ts.map