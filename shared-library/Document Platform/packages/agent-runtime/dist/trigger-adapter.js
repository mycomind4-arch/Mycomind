import { createDurableRun } from './durable.js';
/**
 * Vendor-neutral adapter shape for Trigger.dev.
 *
 * The actual @trigger.dev/sdk dependency belongs in the application/deployment
 * package. Keeping this package dependent only on the small client/store
 * contracts prevents Trigger-specific types from leaking into the platform.
 */
export class TriggerDurableExecutor {
    client;
    store;
    executeLocal;
    constructor(client, store, executeLocal) {
        this.client = client;
        this.store = store;
        this.executeLocal = executeLocal;
    }
    async start(tasks, options) {
        const run = createDurableRun(options.runId, tasks);
        await this.store.saveRun(run);
        await Promise.all(tasks.map((task) => this.client.trigger(task.id, { runId: run.id, task }, { idempotencyKey: `${options.idempotencyKey}:${task.id}` })));
        return { ...run, status: 'RUNNING', updatedAt: new Date().toISOString() };
    }
    async resume(runId) {
        const run = await this.store.loadRun(runId);
        if (!run)
            throw new Error(`Durable run not found: ${runId}`);
        if (run.status !== 'PAUSED')
            return run;
        return { ...run, status: 'RUNNING', updatedAt: new Date().toISOString() };
    }
    async pause(runId, reason) {
        const run = await this.store.loadRun(runId);
        if (!run)
            throw new Error(`Durable run not found: ${runId}`);
        const paused = { ...run, status: 'PAUSED', error: reason, updatedAt: new Date().toISOString() };
        await this.store.saveRun(paused);
        return paused;
    }
    async cancel(runId, reason = 'Cancelled') {
        const run = await this.store.loadRun(runId);
        if (!run)
            throw new Error(`Durable run not found: ${runId}`);
        const cancelled = { ...run, status: 'CANCELLED', error: reason, updatedAt: new Date().toISOString() };
        await this.store.saveRun(cancelled);
        return cancelled;
    }
    getRun(runId) {
        return this.store.loadRun(runId);
    }
    getCheckpoint(runId) {
        return this.store.loadCheckpoint(runId);
    }
    checkpoint(checkpoint) {
        return this.store.saveCheckpoint(checkpoint);
    }
    executeTask(runId, task) {
        return this.executeLocal(task, runId);
    }
}
//# sourceMappingURL=trigger-adapter.js.map