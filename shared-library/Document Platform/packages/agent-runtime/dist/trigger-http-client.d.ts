import type { TriggerTaskClient, TriggerTaskHandle } from './trigger-adapter.js';
export interface TriggerHttpTaskClientConfig {
    /** One deployed generic task routes only reviewed platform tasks internally. */
    registeredTaskId: string;
    secretKey: string;
    endpoint?: string;
    timeoutMs?: number;
    fetch?: typeof fetch;
}
/** Real Trigger.dev REST binding for the existing vendor-neutral client contract. */
export declare class TriggerHttpTaskClient implements TriggerTaskClient {
    private readonly config;
    private readonly endpoint;
    constructor(config: TriggerHttpTaskClientConfig);
    trigger(taskId: string, payload: unknown, options?: {
        idempotencyKey?: string;
    }): Promise<TriggerTaskHandle>;
}
//# sourceMappingURL=trigger-http-client.d.ts.map