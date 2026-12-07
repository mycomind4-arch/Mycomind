import type { AgentResult, AgentTask } from './index.js';
import { type DurableAgentExecutor, type DurableExecutionOptions, type DurableRun, type RunCheckpoint } from './durable.js';
export interface TriggerTaskHandle {
    id: string;
}
export interface TriggerTaskClient {
    trigger(taskId: string, payload: unknown, options?: {
        idempotencyKey?: string;
    }): Promise<TriggerTaskHandle>;
}
export interface TriggerRunStore {
    saveRun(run: DurableRun): Promise<void>;
    loadRun(runId: string): Promise<DurableRun | undefined>;
    saveCheckpoint(checkpoint: RunCheckpoint): Promise<void>;
    loadCheckpoint(runId: string): Promise<RunCheckpoint | undefined>;
}
/**
 * Vendor-neutral adapter shape for Trigger.dev.
 *
 * The actual @trigger.dev/sdk dependency belongs in the application/deployment
 * package. Keeping this package dependent only on the small client/store
 * contracts prevents Trigger-specific types from leaking into the platform.
 */
export declare class TriggerDurableExecutor implements DurableAgentExecutor {
    private readonly client;
    private readonly store;
    private readonly executeLocal;
    constructor(client: TriggerTaskClient, store: TriggerRunStore, executeLocal: <I, O>(task: AgentTask<I>, runId: string) => Promise<AgentResult<O>>);
    start(tasks: readonly AgentTask[], options: DurableExecutionOptions): Promise<DurableRun>;
    resume(runId: string): Promise<DurableRun>;
    pause(runId: string, reason: string): Promise<DurableRun>;
    cancel(runId: string, reason?: string): Promise<DurableRun>;
    getRun(runId: string): Promise<DurableRun | undefined>;
    getCheckpoint(runId: string): Promise<RunCheckpoint | undefined>;
    checkpoint(checkpoint: RunCheckpoint): Promise<void>;
    executeTask<I, O>(runId: string, task: AgentTask<I>): Promise<AgentResult<O>>;
}
//# sourceMappingURL=trigger-adapter.d.ts.map