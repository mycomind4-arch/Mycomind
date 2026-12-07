export type ConnectorOperationKind = "ingest_document" | "save_matter_input" | "analyze_matter" | "generate_draft" | "save_draft" | "preview_packet" | "approve_packet" | "prepare_checkout" | "mailing";
export type ConnectorOperationState = "queued" | "running" | "waiting_for_user" | "succeeded" | "failed" | "cancelled";
export type ConnectorOperationError = {
    code: string;
    message: string;
    retryable: boolean;
};
export type ConnectorOperation<TResult = unknown> = {
    id: string;
    kind: ConnectorOperationKind;
    ownerId: string;
    matterId: string;
    idempotencyKey: string;
    requestSha256: string;
    state: ConnectorOperationState;
    revision: number;
    createdAt: string;
    updatedAt: string;
    requiredAction?: string;
    result?: TResult;
    error?: ConnectorOperationError;
};
export type CreateConnectorOperationInput = {
    id: string;
    kind: ConnectorOperationKind;
    ownerId: string;
    matterId: string;
    idempotencyKey: string;
    requestSha256: string;
    now: string;
};
export interface ConnectorOperationRepository {
    /** Atomically create the operation or return the existing idempotent row. */
    create(operation: ConnectorOperation): Promise<{
        operation: ConnectorOperation;
        created: boolean;
    }>;
    /** Return an operation only when it belongs to the supplied owner. */
    loadOwned(ownerId: string, operationId: string): Promise<ConnectorOperation | null>;
    /** Persist exactly one optimistic revision transition. */
    save(operation: ConnectorOperation, expectedRevision: number): Promise<ConnectorOperation>;
}
export declare class ConnectorOperationIdempotencyConflict extends Error {
    readonly code = "CONNECTOR_OPERATION_IDEMPOTENCY_CONFLICT";
}
export declare function createConnectorOperation(input: CreateConnectorOperationInput): ConnectorOperation;
export declare function transitionConnectorOperation<TResult = unknown>(operation: ConnectorOperation<TResult>, nextState: ConnectorOperationState, update: {
    now: string;
    requiredAction?: string;
    result?: TResult;
    error?: ConnectorOperationError;
}): ConnectorOperation<TResult>;
/**
 * Begins a durable operation without allowing a retry to create a second
 * external effect. The repository owns the atomic uniqueness guarantee.
 */
export declare function beginConnectorOperation(repository: ConnectorOperationRepository, input: CreateConnectorOperationInput): Promise<{
    operation: ConnectorOperation;
    created: boolean;
}>;
export declare function loadOwnedConnectorOperation(repository: ConnectorOperationRepository, ownerId: string, operationId: string): Promise<ConnectorOperation | null>;
export declare function transitionStoredConnectorOperation<TResult = unknown>(repository: ConnectorOperationRepository, operation: ConnectorOperation<TResult>, nextState: ConnectorOperationState, update: {
    now: string;
    requiredAction?: string;
    result?: TResult;
    error?: ConnectorOperationError;
}): Promise<ConnectorOperation<TResult>>;
//# sourceMappingURL=connector-operation.d.ts.map