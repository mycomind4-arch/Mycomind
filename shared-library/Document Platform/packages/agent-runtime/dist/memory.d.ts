/** Evidence-backed memory boundary for agents. */
export type MemoryKind = 'fact' | 'preference' | 'decision' | 'observation' | 'task';
export interface MemoryRecord<T = unknown> {
    id: string;
    caseId: string;
    kind: MemoryKind;
    value: T;
    confidence: number;
    sourceRefs: string[];
    createdAt: string;
    updatedAt: string;
    supersedes?: string;
}
export interface AgentMemoryStore {
    put<T>(record: MemoryRecord<T>): Promise<void>;
    get(id: string): Promise<MemoryRecord | undefined>;
    list(caseId: string, kind?: MemoryKind): Promise<MemoryRecord[]>;
    supersede(id: string, replacement: MemoryRecord): Promise<void>;
}
export declare function createMemoryRecord<T>(input: Omit<MemoryRecord<T>, 'createdAt' | 'updatedAt'> & {
    now?: string;
}): MemoryRecord<T>;
export declare function isEvidenceBacked(record: MemoryRecord): boolean;
//# sourceMappingURL=memory.d.ts.map