export type ToolRisk = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export interface ToolContext {
    runId: string;
    caseId?: string;
    actorId?: string;
    signal?: AbortSignal;
    /** Present only after the action executor has verified server-side ownership. */
    ownerId?: string;
    connectionId?: string;
    idempotencyKey?: string;
}
export interface ToolDefinition<I = unknown, O = unknown> {
    name: string;
    description: string;
    risk: ToolRisk;
    requiresApproval: boolean;
    reversible: boolean;
    idempotent: boolean;
    inputSchema?: unknown;
    /** Versioned external-action policy. Legacy tools must opt in before action execution. */
    actionPolicy?: {
        version: number;
        provider: string;
        effect: 'none' | 'email' | 'browser' | 'payment' | 'mailing' | 'storage';
        scopes: readonly string[];
        maxInputBytes: number;
    };
    execute(input: I, context: ToolContext): Promise<O>;
}
export interface ToolInvocation<I = unknown> {
    tool: string;
    input: I;
    runId: string;
    caseId?: string;
    idempotencyKey: string;
}
export declare class ToolRegistry {
    private readonly tools;
    register<I, O>(tool: ToolDefinition<I, O>): void;
    get(name: string): ToolDefinition | undefined;
    list(): ToolDefinition[];
    assertCanInvoke(name: string, approved: boolean): ToolDefinition;
}
//# sourceMappingURL=tools.d.ts.map