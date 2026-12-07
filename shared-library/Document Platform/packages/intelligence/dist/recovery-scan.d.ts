/** Deterministic screening of explicitly authorized transaction data, not an entitlement decision. */
export interface RecoveryTransaction {
    id: string;
    accountId: string;
    merchant: string;
    amountMinor: number;
    currency: string;
    postedAt: string;
    state: 'settled' | 'pending' | 'reversed';
    kind: 'debit' | 'credit';
    /** Set only from a verified invoice/receipt, never guessed from the amount. */
    invoiceId?: string;
    /** Explicit provider/evidence link; never infer a refund from amount alone. */
    reversesTransactionId?: string;
}
export interface RecoveryCandidate {
    id: string;
    type: 'possible-duplicate-charge';
    merchant: string;
    accountId: string;
    amountMinor: number;
    currency: string;
    confidence: 'strong-evidence' | 'needs-review';
    transactionIds: readonly string[];
    duplicateTransactionIds: readonly string[];
    reason: string;
    nextStep: string;
}
export interface RecoveryScan {
    candidates: readonly RecoveryCandidate[];
    /** Candidate ceiling by currency; this is neither money owed nor guaranteed recovery. */
    potentialByCurrency: Readonly<Record<string, number>>;
    considered: number;
    excluded: number;
}
export declare function scanRecoveryTransactions(transactions: readonly RecoveryTransaction[], options?: {
    duplicateWindowHours?: number;
}): RecoveryScan;
//# sourceMappingURL=recovery-scan.d.ts.map