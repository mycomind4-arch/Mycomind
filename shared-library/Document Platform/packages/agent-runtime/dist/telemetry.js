export function finishTelemetry(event, status, endedAt, error) {
    const durationMs = Math.max(0, new Date(endedAt).getTime() - new Date(event.startedAt).getTime());
    return { ...event, status, endedAt, durationMs, ...(error ? { error } : {}) };
}
export function createTraceId(prefix = 'trace') {
    return `${prefix}-${crypto.randomUUID()}`;
}
//# sourceMappingURL=telemetry.js.map