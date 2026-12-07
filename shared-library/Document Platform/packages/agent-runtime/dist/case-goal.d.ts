/** Private outcome lifecycle above existing workflow matters. A successful action is not a resolved case. */
export type CaseGoalState = 'intake' | 'active' | 'waiting' | 'resolved' | 'cancelled';
export interface CaseMoney {
    amountMinor: number;
    currency: string;
}
export interface CaseGoal {
    schema: 'mailmypdf.case-goal/v1';
    id: string;
    ownerId: string;
    objective: string;
    desiredOutcome: string;
    category: string;
    subject?: string;
    soughtValue?: CaseMoney;
    evidenceIds: readonly string[];
    matterIds: readonly string[];
    actionKeys: readonly string[];
    state: CaseGoalState;
    revision: number;
    createdAt: string;
    updatedAt: string;
    waiting?: {
        reason: string;
        dueAt?: string;
    };
    resolution?: {
        outcome: string;
        evidenceIds: readonly string[];
        recoveredValue?: CaseMoney;
        confirmedBy: string;
    };
}
export type CaseGoalEvent = {
    type: 'activate';
} | {
    type: 'attach-evidence';
    evidenceId: string;
} | {
    type: 'link-matter';
    matterId: string;
} | {
    type: 'record-action';
    actionKey: string;
} | {
    type: 'wait';
    reason: string;
    dueAt?: string;
} | {
    type: 'resume';
} | {
    type: 'resolve';
    outcome: string;
    evidenceIds: readonly string[];
    recoveredValue?: CaseMoney;
} | {
    type: 'cancel';
};
export declare function createCaseGoal(input: {
    id: string;
    ownerId: string;
    objective: string;
    desiredOutcome: string;
    category: string;
    subject?: string;
    soughtValue?: CaseMoney;
    now: string;
}): CaseGoal;
/** Caller must load an owned goal and authorize every linked evidence/matter/action separately. */
export declare function transitionCaseGoal(goal: CaseGoal, actorId: string, event: CaseGoalEvent, now: string): CaseGoal;
export interface CaseGoalRepository {
    /** Create atomically; reject duplicate ids. */
    create(goal: CaseGoal): Promise<void>;
    loadOwned(ownerId: string, id: string): Promise<CaseGoal | undefined>;
    /** Must enforce immutable identity, expected revision, and legal transition in durable storage. */
    save(goal: CaseGoal, expectedRevision: number): Promise<void>;
}
//# sourceMappingURL=case-goal.d.ts.map