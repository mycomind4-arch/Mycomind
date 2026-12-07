export type ExecutionStatus = 'QUEUED' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
export interface RuntimeTask {
    id: string;
    role: string;
    objective: string;
    modelClass: string;
}
export interface RuntimeResult {
    taskId: string;
    status: ExecutionStatus;
    output?: unknown;
    error?: string;
}
export interface AgentRuntimeAdapter {
    execute(task: RuntimeTask): Promise<RuntimeResult>;
}
export declare function executePlan(tasks: readonly RuntimeTask[], runtime: AgentRuntimeAdapter): Promise<RuntimeResult[]>;
//# sourceMappingURL=execution-plan.d.ts.map