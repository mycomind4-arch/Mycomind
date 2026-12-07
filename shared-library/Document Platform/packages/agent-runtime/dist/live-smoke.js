export async function runLiveSmoke(probes, now = new Date().toISOString()) {
    const checks = [];
    for (const probe of probes) {
        const started = Date.now();
        try {
            const result = await probe.probe();
            checks.push({ service: probe.service, status: result.ok ? 'pass' : 'fail', latencyMs: Date.now() - started, message: result.message });
        }
        catch (error) {
            checks.push({ service: probe.service, status: 'fail', latencyMs: Date.now() - started, message: error instanceof Error ? error.message : String(error) });
        }
    }
    return { checkedAt: now, checks, green: checks.length > 0 && checks.every((check) => check.status === 'pass') };
}
//# sourceMappingURL=live-smoke.js.map