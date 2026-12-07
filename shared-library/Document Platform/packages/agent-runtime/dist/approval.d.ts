export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'CANCELLED';
export interface ApprovalRequest {
    id: string;
    runId: string;
    action: string;
    reason: string;
    createdAt: string;
    status: ApprovalStatus;
    requestedBy?: string;
    decidedBy?: string;
    decidedAt?: string;
    decisionReason?: string;
    expiresAt?: string;
}
export interface ApprovalStore {
    create(request: ApprovalRequest): Promise<void>;
    get(id: string): Promise<ApprovalRequest | undefined>;
    decide(id: string, decision: 'APPROVED' | 'REJECTED', actor: string, reason?: string, now?: Date): Promise<ApprovalRequest>;
    cancel(id: string, actor: string, reason?: string, now?: Date): Promise<ApprovalRequest>;
}
export declare class MemoryApprovalStore implements ApprovalStore {
    private readonly requests;
    create(request: ApprovalRequest): Promise<void>;
    get(id: string): Promise<ApprovalRequest | undefined>;
    decide(id: string, decision: 'APPROVED' | 'REJECTED', actor: string, reason?: string, now?: Date): Promise<ApprovalRequest>;
    cancel(id: string, actor: string, reason?: string, now?: Date): Promise<ApprovalRequest>;
    private requireMutable;
}
export declare function createApprovalRequest(input: Omit<ApprovalRequest, 'status'>): ApprovalRequest;
//# sourceMappingURL=approval.d.ts.map