export type WorkflowActionStatus = "pending" | "running" | "succeeded" | "failed";
export interface WorkflowRetryPolicy {
    maxAttempts: number;
    baseDelayMs: number;
    maxDelayMs: number;
    retryable?: (error: unknown) => boolean;
}
export declare const DEFAULT_WORKFLOW_RETRY_POLICY: WorkflowRetryPolicy;
export interface IdempotencyRecord<T = unknown> {
    key: string;
    status: WorkflowActionStatus;
    attempts: number;
    result?: T;
    error?: string;
    updatedAt: string;
}
export interface WorkflowIdempotencyStore {
    load<T>(key: string): Promise<IdempotencyRecord<T> | null>;
    claim(key: string, now: string): Promise<boolean>;
    succeed<T>(key: string, result: T, attempts: number, now: string): Promise<void>;
    fail(key: string, error: string, attempts: number, now: string): Promise<void>;
}
export declare function retryDelayMs(attempt: number, policy: WorkflowRetryPolicy): number;
/**
 * Canonical idempotent action runner for external/consequential workflow work.
 * Concurrent callers race on store.claim(); only one is allowed to execute.
 */
export declare function runIdempotentWorkflowAction<T>(input: {
    key: string;
    store: WorkflowIdempotencyStore;
    action: (attempt: number) => Promise<T>;
    policy?: WorkflowRetryPolicy;
    now?: () => string;
    sleep?: (ms: number) => Promise<void>;
}): Promise<{
    result: T;
    replayed: boolean;
    attempts: number;
}>;
//# sourceMappingURL=execution-reliability.d.ts.map