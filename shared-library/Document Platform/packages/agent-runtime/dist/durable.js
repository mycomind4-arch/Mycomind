export function createDurableRun(id, tasks, now = new Date()) {
    if (!id)
        throw new Error('Durable run requires an id');
    if (tasks.length === 0)
        throw new Error('Durable run requires at least one task');
    const timestamp = now.toISOString();
    return {
        id,
        status: 'QUEUED',
        createdAt: timestamp,
        updatedAt: timestamp,
        taskIds: tasks.map((task) => task.id),
    };
}
//# sourceMappingURL=durable.js.map