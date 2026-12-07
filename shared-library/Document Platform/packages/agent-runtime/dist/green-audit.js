export function auditCapabilities(checks) {
    const counts = { green: 0, yellow: 0, red: 0 };
    for (const check of checks)
        counts[check.status]++;
    return { ...counts, allGreen: counts.yellow === 0 && counts.red === 0 };
}
//# sourceMappingURL=green-audit.js.map