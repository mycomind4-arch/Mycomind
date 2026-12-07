export type LiveService = 'trigger' | 'docling' | 'model' | 'mcp' | 'fulfillment' | 'telemetry';
export type LiveStatus = 'pass' | 'fail' | 'unconfigured' | 'skipped';
export interface LiveCheck {
    service: LiveService;
    status: LiveStatus;
    latencyMs?: number;
    message?: string;
}
export interface LiveSmokeResult {
    checkedAt: string;
    checks: LiveCheck[];
    green: boolean;
}
export interface HealthProbe {
    service: LiveService;
    probe(): Promise<{
        ok: boolean;
        message?: string;
    }>;
}
export declare function runLiveSmoke(probes: readonly HealthProbe[], now?: string): Promise<LiveSmokeResult>;
//# sourceMappingURL=live-smoke.d.ts.map