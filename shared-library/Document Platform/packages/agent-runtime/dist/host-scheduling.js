function requireText(value, label) {
    const normalized = value?.trim() ?? '';
    if (!normalized)
        throw new Error(`Host task requires ${label}.`);
    return normalized;
}
function normalizeTask(input) {
    return {
        ...input,
        dedupeKey: requireText(input.dedupeKey, 'dedupeKey'),
        ownerId: input.ownerId?.trim() || undefined,
        matterId: input.matterId?.trim() || undefined,
        workflowId: input.workflowId?.trim() || undefined,
    };
}
export function validateScheduledRunAt(runAt) {
    const value = requireText(runAt, 'runAt');
    const parsed = Date.parse(value);
    if (!Number.isFinite(parsed))
        throw new Error('Host task runAt must be a valid date.');
    return new Date(parsed).toISOString();
}
/**
 * Test/dev scheduler only. Production hosts should provide a durable adapter
 * backed by Trigger.dev, Temporal, a cloud queue, or equivalent infrastructure.
 */
export class MemoryHostTaskScheduler {
    byId = new Map();
    byDedupeKey = new Map();
    async schedule(input) {
        const normalized = normalizeTask(input);
        const priorId = this.byDedupeKey.get(normalized.dedupeKey);
        if (priorId) {
            const prior = this.byId.get(priorId);
            if (prior)
                return prior;
        }
        const task = Object.freeze({
            ...normalized,
            id: crypto.randomUUID(),
            runAt: validateScheduledRunAt(normalized.runAt),
            createdAt: new Date().toISOString(),
            status: 'scheduled',
        });
        this.byId.set(task.id, task);
        this.byDedupeKey.set(task.dedupeKey, task.id);
        return task;
    }
    async cancel(id) {
        const current = this.byId.get(id);
        if (!current)
            throw new Error(`Scheduled host task not found: ${id}`);
        if (current.status === 'cancelled')
            return current;
        const cancelled = Object.freeze({ ...current, status: 'cancelled' });
        this.byId.set(id, cancelled);
        return cancelled;
    }
    async get(id) {
        return this.byId.get(id);
    }
}
/**
 * Test/dev queue only. Production implementations must persist idempotency
 * before handing work to a provider.
 */
export class MemoryHostTaskQueue {
    byId = new Map();
    byDedupeKey = new Map();
    async enqueue(input) {
        const normalized = normalizeTask(input);
        const priorId = this.byDedupeKey.get(normalized.dedupeKey);
        if (priorId) {
            const prior = this.byId.get(priorId);
            if (prior)
                return prior;
        }
        const task = Object.freeze({
            ...normalized,
            id: crypto.randomUUID(),
            enqueuedAt: new Date().toISOString(),
            status: 'queued',
        });
        this.byId.set(task.id, task);
        this.byDedupeKey.set(task.dedupeKey, task.id);
        return task;
    }
    async get(id) {
        return this.byId.get(id);
    }
}
//# sourceMappingURL=host-scheduling.js.map