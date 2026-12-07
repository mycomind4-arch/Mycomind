export class InMemoryToolExecutionStore {
    records = new Map();
    async get(invocationKey) { return this.records.get(invocationKey); }
    async put(record) { this.records.set(record.invocation.idempotencyKey, record); }
}
export class GovernedToolExecutor {
    registry;
    store;
    constructor(registry, store = new InMemoryToolExecutionStore()) {
        this.registry = registry;
        this.store = store;
    }
    async invoke(invocation, input, options = {}) {
        const existing = await this.store.get(invocation.idempotencyKey);
        if (existing)
            return existing;
        const tool = this.registry.assertCanInvoke(invocation.tool, options.approved === true);
        const startedAt = new Date().toISOString();
        const context = { runId: invocation.runId, caseId: invocation.caseId, actorId: options.actorId, signal: options.signal };
        try {
            const output = await tool.execute(input, context);
            const record = { invocation, tool: tool.name, startedAt, completedAt: new Date().toISOString(), status: 'SUCCEEDED', output };
            await this.store.put(record);
            return record;
        }
        catch (error) {
            const record = { invocation, tool: tool.name, startedAt, completedAt: new Date().toISOString(), status: 'FAILED', error: error instanceof Error ? error.message : String(error) };
            await this.store.put(record);
            return record;
        }
    }
}
//# sourceMappingURL=tool-executor.js.map