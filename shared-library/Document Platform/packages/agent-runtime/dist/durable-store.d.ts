import type { DurableRun, RunCheckpoint } from './durable.js';
/**
 * Persistence boundary for durable agent runs.
 * Production adapters may target D1, Postgres, Trigger.dev metadata, or
 * another durable store without leaking storage details into the runtime.
 */
export interface DurableRunStore {
    createRun(run: DurableRun): Promise<void>;
    getRun(runId: string): Promise<DurableRun | undefined>;
    updateRun(run: DurableRun): Promise<void>;
    putCheckpoint(checkpoint: RunCheckpoint): Promise<void>;
    getCheckpoint(runId: string): Promise<RunCheckpoint | undefined>;
}
export declare class MemoryDurableRunStore implements DurableRunStore {
    private readonly runs;
    private readonly checkpoints;
    createRun(run: DurableRun): Promise<void>;
    getRun(runId: string): Promise<DurableRun | undefined>;
    updateRun(run: DurableRun): Promise<void>;
    putCheckpoint(checkpoint: RunCheckpoint): Promise<void>;
    getCheckpoint(runId: string): Promise<RunCheckpoint | undefined>;
}
export declare function createDurableRunStore(): DurableRunStore;
//# sourceMappingURL=durable-store.d.ts.map