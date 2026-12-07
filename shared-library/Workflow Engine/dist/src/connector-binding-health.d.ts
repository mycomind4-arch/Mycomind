import type { CapabilityId } from "./capability-registry.js";
import type { ConnectorBindingHealth } from "./connector-readiness.js";
export type ConnectorBindingProbeOutcome = {
    health: ConnectorBindingHealth;
    message?: string;
};
export type ConnectorBindingProbe = {
    id: string;
    capabilities: readonly CapabilityId[];
    check(): Promise<ConnectorBindingProbeOutcome>;
};
export type ConnectorBindingProbeResult = {
    capability: CapabilityId;
    health: ConnectorBindingHealth;
    source: string;
    checkedAt: string;
    message?: string;
};
export type ConnectorBindingHealthReport = {
    bindingHealth: Readonly<Partial<Record<CapabilityId, ConnectorBindingHealth>>>;
    probes: readonly ConnectorBindingProbeResult[];
    checkedAt: string;
};
/** Runs each provider-family probe once and strips provider errors from output. */
export declare function probeConnectorBindings(capabilities: readonly CapabilityId[], probes: readonly ConnectorBindingProbe[], options?: {
    timeoutMs?: number;
    now?: () => string;
}): Promise<ConnectorBindingHealthReport>;
//# sourceMappingURL=connector-binding-health.d.ts.map