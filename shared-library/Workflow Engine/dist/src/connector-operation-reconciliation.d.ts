import { type ConnectorOperation, type ConnectorOperationError } from "./connector-operation.js";
export type ConnectorOperationReconciliationDecision<TResult = unknown> = {
    outcome: "confirmed_succeeded";
    result: TResult;
} | {
    outcome: "confirmed_failed";
    error: ConnectorOperationError;
} | {
    outcome: "requires_review";
    requiredAction: string;
};
export type ConnectorOperationReconciliationResolver = (operation: ConnectorOperation) => Promise<ConnectorOperationReconciliationDecision>;
export interface ConnectorOperationReconciliationRepository {
    listStaleRunning(input: {
        updatedBefore: string;
        limit: number;
    }): Promise<readonly ConnectorOperation[]>;
    /** Returns null when another process changed the optimistic revision first. */
    saveIfRevision(operation: ConnectorOperation, expectedRevision: number): Promise<ConnectorOperation | null>;
}
export type ConnectorOperationReconciliationSummary = {
    scanned: number;
    succeeded: number;
    failed: number;
    waitingForReview: number;
    conflicts: number;
    errors: number;
};
export declare const STALE_CONNECTOR_OPERATION_ACTION = "MailMyPDF could not confirm whether this action completed after an interrupted request. Check the matter's current state before starting a new attempt; do not automatically repeat the action.";
/**
 * Reconciles stale operations from observable evidence only. The resolver has
 * no execution callback, so this service cannot repeat the original effect.
 */
export declare function reconcileStaleConnectorOperations(input: {
    repository: ConnectorOperationReconciliationRepository;
    resolve: ConnectorOperationReconciliationResolver;
    updatedBefore: string;
    limit: number;
    now: string;
}): Promise<ConnectorOperationReconciliationSummary>;
/** Safe fallback until an operation kind has a receipt-backed resolver. */
export declare function requireReviewForStaleConnectorOperation(): Promise<ConnectorOperationReconciliationDecision>;
//# sourceMappingURL=connector-operation-reconciliation.d.ts.map