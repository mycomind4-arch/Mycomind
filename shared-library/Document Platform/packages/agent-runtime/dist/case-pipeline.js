export async function executeCasePipeline(input, agent, fulfillment) {
    const results = [];
    for (const task of input.tasks)
        results.push(await agent.execute(task));
    const failed = results.some((r) => r.status === 'failed' || r.status === 'blocked');
    if (failed || !input.action || !fulfillment)
        return { caseId: input.caseId, agentResults: results, actionStatus: input.action?.status };
    const completed = await fulfillment.execute(input.action);
    return { caseId: input.caseId, agentResults: results, actionStatus: completed.status };
}
//# sourceMappingURL=case-pipeline.js.map