export function createAgentRun(id, tasks) { if (!id || tasks.length === 0)
    throw new Error('Agent run requires an id and at least one task'); return { id, tasks, status: 'queued' }; }
export function allSucceeded(results) { return results.length > 0 && results.every((result) => result.status === 'succeeded'); }
export * from './execution-plan.js';
export * from './durable.js';
export * from './durable-store.js';
export * from './approval.js';
export * from './case-agent.js';
export * from './intelligence-tools.js';
export * from './tools.js';
export * from './tool-executor.js';
export * from './trigger-adapter.js';
export * from './host-scheduling.js';
export * from './memory.js';
export * from './model-routing.js';
export * from './telemetry.js';
export * from './fulfillment.js';
export * from './case-pipeline.js';
export * from './security.js';
export * from './green-audit.js';
export * from './production-smoke.js';
export * from './live-config.js';
export * from './live-smoke.js';
export * from './live-probes.js';
export * from './action-executor.js';
export * from './integrations/gmail.js';
export * from './case-goal.js';
export * from './trigger-http-client.js';
//# sourceMappingURL=index.js.map