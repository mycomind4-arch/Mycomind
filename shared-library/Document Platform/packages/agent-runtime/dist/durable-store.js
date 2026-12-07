export class MemoryDurableRunStore {
    runs = new Map();
    checkpoints = new Map();
    async createRun(run) {
        if (this.runs.has(run.id))
            throw new Error(`Durable run already exists: ${run.id}`);
        this.runs.set(run.id, structuredClone(run));
    }
    async getRun(runId) {
        const run = this.runs.get(runId);
        return run ? structuredClone(run) : undefined;
    }
    async updateRun(run) {
        if (!this.runs.has(run.id))
            throw new Error(`Durable run not found: ${run.id}`);
        this.runs.set(run.id, structuredClone(run));
    }
    async putCheckpoint(checkpoint) {
        const current = this.checkpoints.get(checkpoint.runId);
        if (current && checkpoint.sequence <= current.sequence)
            return;
        this.checkpoints.set(checkpoint.runId, structuredClone(checkpoint));
    }
    async getCheckpoint(runId) {
        const checkpoint = this.checkpoints.get(runId);
        return checkpoint ? structuredClone(checkpoint) : undefined;
    }
}
export function createDurableRunStore() {
    return new MemoryDurableRunStore();
}
//# sourceMappingURL=durable-store.js.map