export interface SmokeReport {
    planned: boolean;
    agentSucceeded: boolean;
    toolSucceeded: boolean;
    fulfillmentAllowed: boolean;
}
/** Deterministic local smoke harness; live providers are validated separately at deployment. */
export declare function runProductionSmoke(): Promise<SmokeReport>;
//# sourceMappingURL=production-smoke.d.ts.map