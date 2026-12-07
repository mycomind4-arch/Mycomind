export async function executePlan(tasks, runtime) {
    const results = [];
    for (const task of tasks) {
        const result = await runtime.execute(task);
        results.push(result);
        if (result.status === 'FAILED')
            break;
    }
    return results;
}
//# sourceMappingURL=execution-plan.js.map