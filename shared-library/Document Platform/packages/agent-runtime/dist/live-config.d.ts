/**
 * Live integration configuration gate.
 *
 * This intentionally checks configuration only. It never treats the presence
 * of an environment variable as proof that an external service is healthy.
 * A live smoke test must verify each configured service separately.
 */
export interface LiveIntegrationConfig {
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
    };
    mcp?: {
        endpoint: string;
    };
    fulfillment?: {
        provider: string;
        apiKey: string;
    };
    telemetry?: {
        endpoint: string;
    };
}
export declare function readLiveIntegrationConfig(env?: NodeJS.ProcessEnv): LiveIntegrationConfig;
export interface ConfigurationGate {
    name: string;
    configured: boolean;
}
export declare function configurationGates(config: LiveIntegrationConfig): ConfigurationGate[];
export declare function configuredIntegrationNames(config: LiveIntegrationConfig): string[];
//# sourceMappingURL=live-config.d.ts.map