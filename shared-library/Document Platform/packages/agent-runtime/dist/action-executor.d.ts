import type { ToolDefinition, ToolRegistry } from './tools.js';
export interface ActionRequest<I = unknown> {
    tool: string;
    ownerId: string;
    actorId: string;
    caseId: string;
    runId: string;
    connectionId: string;
    idempotencyKey: string;
    input: I;
}
export interface ActionReview {
    tool: string;
    version: number;
    ownerId: string;
    actorId: string;
    caseId: string;
    runId: string;
    connectionId: string;
    idempotencyKey: string;
    requestSha256: string;
    requiresApproval: boolean;
    effect: NonNullable<ToolDefinition['actionPolicy']>['effect'];
}
export interface ActionApproval {
    id: string;
    ownerId: string;
    approvedBy: string;
    requestSha256: string;
    approvedAt: string;
    expiresAt: string;
    status: 'approved' | 'revoked';
}
export interface ActionAuthorization {
    /** Must check authenticated actor, owned case, and owner-bound provider connection. */
    authorize(request: Readonly<ActionRequest>): Promise<{
        scopes: readonly string[];
    }>;
    /** Load from trusted storage. Never accept an approval supplied by a tool caller. */
    loadApproval(ownerId: string, approvalId: string): Promise<ActionApproval | undefined>;
}
export type ActionState = 'running' | 'succeeded' | 'failed' | 'needs_review';
export interface ActionRecord {
    review: ActionReview;
    state: ActionState;
    revision: number;
    startedAt: string;
    updatedAt: string;
    approvalId?: string;
    output?: unknown;
    errorCode?: string;
}
export interface ActionExecutionStore {
    /** Atomic unique key (ownerId, idempotencyKey); return the winner of concurrent claims. */
    claim(record: ActionRecord): Promise<{
        created: boolean;
        record: ActionRecord;
    }>;
    /** Optimistic update; cannot change the owner/key/fingerprint identity. */
    finish(record: ActionRecord, expectedRevision: number): Promise<void>;
    loadOwned(ownerId: string, key: string): Promise<ActionRecord | undefined>;
}
/** Tests/development only. Hosts must inject a durable atomic store in production. */
export declare class MemoryActionExecutionStore implements ActionExecutionStore {
    private readonly records;
    private key;
    claim(record: ActionRecord): Promise<{
        created: boolean;
        record: ActionRecord;
    }>;
    finish(record: ActionRecord, expectedRevision: number): Promise<void>;
    loadOwned(ownerId: string, key: string): Promise<ActionRecord | undefined>;
}
/** Deterministic, bounded JSON. Reject lossy values so review and execution cannot diverge. */
export declare function canonicalActionJson(value: unknown, depth?: number): string;
export declare function actionSha256(value: unknown): Promise<string>;
export declare class GovernedActionExecutor {
    private readonly registry;
    private readonly store;
    private readonly authorization;
    private readonly now;
    constructor(registry: ToolRegistry, store: ActionExecutionStore, authorization: ActionAuthorization, now?: () => Date);
    private prepare;
    /** Side-effect-free review fingerprint for storage in the existing human-review boundary. */
    review(request: ActionRequest): Promise<ActionReview>;
    private authorize;
    invoke(request: ActionRequest, options?: {
        approvalId?: string;
        signal?: AbortSignal;
    }): Promise<ActionRecord>;
}
//# sourceMappingURL=action-executor.d.ts.map