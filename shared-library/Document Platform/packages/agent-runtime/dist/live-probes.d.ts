import type { HealthProbe, LiveService } from './live-smoke.js';
export interface HttpProbeOptions {
    service: LiveService;
    url: string;
    headers?: Record<string, string>;
    timeoutMs?: number;
}
export declare function httpHealthProbe(options: HttpProbeOptions): HealthProbe;
export declare function buildConfiguredProbes(config: {
    trigger?: {
        endpoint: string;
        apiKey: string;
    };
    docling?: {
        endpoint: string;
        apiKey?: string;
    };
    model?: {
        provider: string;
        apiKey: string;
        healthEndpoint?: string;
    };
    mcp?: {
        endpoint: string;
    };
    fulfillment?: {
        provider: string;
        apiKey: string;
        healthEndpoint?: string;
    };
    telemetry?: {
        endpoint: string;
    };
}): HealthProbe[];
//# sourceMappingURL=live-probes.d.ts.map