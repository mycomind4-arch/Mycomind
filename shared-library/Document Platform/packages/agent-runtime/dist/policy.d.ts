export interface ActionPolicy {
    consequential: boolean;
    requiresHumanApproval: boolean;
    reason: string;
}
export declare function evaluateActionPolicy(action: string): ActionPolicy;
//# sourceMappingURL=policy.d.ts.map