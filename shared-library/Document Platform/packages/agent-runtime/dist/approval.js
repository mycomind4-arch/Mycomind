export class MemoryApprovalStore {
    requests = new Map();
    async create(request) {
        if (this.requests.has(request.id))
            throw new Error(`Approval already exists: ${request.id}`);
        this.requests.set(request.id, structuredClone(request));
    }
    async get(id) {
        const request = this.requests.get(id);
        return request ? structuredClone(request) : undefined;
    }
    async decide(id, decision, actor, reason, now = new Date()) {
        const request = this.requireMutable(id, now);
        request.status = decision;
        request.decidedBy = actor;
        request.decidedAt = now.toISOString();
        request.decisionReason = reason;
        this.requests.set(id, request);
        return structuredClone(request);
    }
    async cancel(id, actor, reason, now = new Date()) {
        const request = this.requireMutable(id, now);
        request.status = 'CANCELLED';
        request.decidedBy = actor;
        request.decidedAt = now.toISOString();
        request.decisionReason = reason;
        this.requests.set(id, request);
        return structuredClone(request);
    }
    requireMutable(id, now) {
        const request = this.requests.get(id);
        if (!request)
            throw new Error(`Approval not found: ${id}`);
        if (request.status !== 'PENDING')
            throw new Error(`Approval is already ${request.status}: ${id}`);
        if (request.expiresAt && new Date(request.expiresAt) <= now) {
            request.status = 'EXPIRED';
            this.requests.set(id, request);
            throw new Error(`Approval expired: ${id}`);
        }
        return structuredClone(request);
    }
}
export function createApprovalRequest(input) {
    if (!input.id || !input.runId || !input.action)
        throw new Error('Approval requires id, runId, and action');
    return { ...input, status: 'PENDING' };
}
//# sourceMappingURL=approval.js.map