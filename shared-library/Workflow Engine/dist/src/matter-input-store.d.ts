export interface ConfirmedMatterInput<T extends Record<string, unknown> = Record<string, unknown>> {
    version: number;
    input: T;
    confirmedBy: string;
    createdAt: string;
}
export interface MatterInputPersistence<T extends Record<string, unknown>> {
    loadLatest(ownerId: string, matterId: string): Promise<ConfirmedMatterInput<T> | null>;
    append(input: {
        ownerId: string;
        matterId: string;
        version: number;
        value: T;
        confirmedBy: string;
        createdAt: string;
    }): Promise<ConfirmedMatterInput<T>>;
}
/**
 * Stores user/workflow-confirmed facts in their own immutable version chain.
 * Extracted document data must not be written through this interface.
 */
export declare function saveConfirmedMatterInput<T extends Record<string, unknown>>(input: {
    ownerId: string;
    matterId: string;
    actorId: string;
    value: unknown;
    validate(value: unknown): T;
    persistence: MatterInputPersistence<T>;
    now?: () => string;
}): Promise<ConfirmedMatterInput<T>>;
//# sourceMappingURL=matter-input-store.d.ts.map