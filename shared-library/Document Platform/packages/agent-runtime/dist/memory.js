export function createMemoryRecord(input) {
    const now = input.now ?? new Date().toISOString();
    return { ...input, createdAt: now, updatedAt: now };
}
export function isEvidenceBacked(record) {
    return record.sourceRefs.length > 0 && Number.isFinite(record.confidence);
}
//# sourceMappingURL=memory.js.map