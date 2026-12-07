import type { ToolInvocation, ToolRegistry } from './tools.js';
export interface ToolExecutionRecord<O = unknown> {
    invocation: ToolInvocation;
    tool: string;
    startedAt: string;
    completedAt: string;
    status: 'SUCCEEDED' | 'FAILED' | 'BLOCKED';
    output?: O;
    error?: string;
}
export interface ToolApproval {
    invocationKey: string;
    approved: boolean;
    approvedBy?: string;
    approvedAt?: string;
}
export interface ToolExecutionStore {
    get(invocationKey: string): Promise<ToolExecutionRecord | undefined>;
    put(record: ToolExecutionRecord): Promise<void>;
}
export declare class InMemoryToolExecutionStore implements ToolExecutionStore {
    private readonly records;
    get(invocationKey: string): Promise<ToolExecutionRecord | undefined>;
    put(record: ToolExecutionRecord): Promise<void>;
}
export declare class GovernedToolExecutor {
    private readonly registry;
    private readonly store;
    constructor(registry: ToolRegistry, store?: ToolExecutionStore);
    invoke<I, O>(invocation: ToolInvocation<I>, input: I, options?: {
        approved?: boolean;
        actorId?: string;
        signal?: AbortSignal;
    }): Promise<ToolExecutionRecord<O>>;
}
//# sourceMappingURL=tool-executor.d.ts.map