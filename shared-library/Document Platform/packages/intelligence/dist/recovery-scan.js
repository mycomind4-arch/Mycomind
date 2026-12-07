function required(value) {
    if (typeof value !== 'string' || !value.trim() || value.length > 512)
        throw new Error('RECOVERY_TRANSACTION_INVALID');
    return value.trim();
}
function merchantKey(value) {
    return required(value).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export function scanRecoveryTransactions(transactions, options = {}) {
    if (!Array.isArray(transactions) || transactions.length > 50_000)
        throw new Error('RECOVERY_SCAN_TOO_LARGE');
    const windowHours = options.duplicateWindowHours ?? 48;
    if (!Number.isSafeInteger(windowHours) || windowHours < 1 || windowHours > 168)
        throw new Error('RECOVERY_WINDOW_INVALID');
    const windowMs = windowHours * 3_600_000;
    const identities = new Set();
    const byId = new Map();
    for (const transaction of transactions) {
        required(transaction.id);
        required(transaction.accountId);
        required(transaction.merchant);
        if (identities.has(transaction.id))
            throw new Error('RECOVERY_DUPLICATE_SOURCE_ID');
        identities.add(transaction.id);
        if (!Number.isSafeInteger(transaction.amountMinor) || transaction.amountMinor <= 0 || !/^[A-Z]{3}$/.test(transaction.currency)
            || typeof transaction.postedAt !== 'string' || !Number.isFinite(Date.parse(transaction.postedAt)) || !['settled', 'pending', 'reversed'].includes(transaction.state)
            || !['debit', 'credit'].includes(transaction.kind))
            throw new Error('RECOVERY_TRANSACTION_INVALID');
        if (transaction.invoiceId !== undefined)
            required(transaction.invoiceId);
        if (transaction.reversesTransactionId !== undefined)
            required(transaction.reversesTransactionId);
        byId.set(transaction.id, transaction);
    }
    const refunds = new Map();
    for (const transaction of transactions) {
        if (transaction.kind !== 'credit' || transaction.state !== 'settled' || !transaction.reversesTransactionId)
            continue;
        const original = byId.get(transaction.reversesTransactionId);
        if (!original || original.kind !== 'debit' || original.accountId !== transaction.accountId || original.currency !== transaction.currency)
            continue;
        const total = (refunds.get(original.id) ?? 0) + transaction.amountMinor;
        if (!Number.isSafeInteger(total))
            throw new Error('RECOVERY_AMOUNT_OVERFLOW');
        refunds.set(original.id, total);
    }
    const eligible = transactions.filter((transaction) => transaction.kind === 'debit' && transaction.state === 'settled'
        && (refunds.get(transaction.id) ?? 0) < transaction.amountMinor);
    const buckets = new Map();
    for (const transaction of eligible) {
        const merchant = merchantKey(transaction.merchant);
        if (!merchant)
            throw new Error('RECOVERY_MERCHANT_INVALID');
        const key = JSON.stringify([transaction.accountId, merchant, transaction.currency, transaction.amountMinor, transaction.invoiceId ?? null]);
        const bucket = buckets.get(key) ?? [];
        bucket.push(transaction);
        buckets.set(key, bucket);
    }
    const candidates = [];
    const totals = {};
    const emit = (group) => {
        if (group.length < 2)
            return;
        const first = group[0];
        const duplicates = group.slice(1);
        const remaining = group.reduce((sum, item) => sum + item.amountMinor - (refunds.get(item.id) ?? 0), 0);
        if (!Number.isSafeInteger(remaining))
            throw new Error('RECOVERY_AMOUNT_OVERFLOW');
        const amountMinor = Math.max(0, remaining - first.amountMinor);
        if (amountMinor === 0)
            return;
        if (!Number.isSafeInteger(amountMinor) || !Number.isSafeInteger((totals[first.currency] ?? 0) + amountMinor))
            throw new Error('RECOVERY_AMOUNT_OVERFLOW');
        totals[first.currency] = (totals[first.currency] ?? 0) + amountMinor;
        const strong = Boolean(first.invoiceId);
        candidates.push({
            id: `duplicate:${encodeURIComponent(first.id)}`, type: 'possible-duplicate-charge', merchant: first.merchant,
            accountId: first.accountId, amountMinor, currency: first.currency,
            confidence: strong ? 'strong-evidence' : 'needs-review', transactionIds: group.map((item) => item.id), duplicateTransactionIds: duplicates.map((item) => item.id),
            reason: strong ? 'Multiple settled charges reference the same verified invoice, merchant, account, currency, and amount.'
                : 'Multiple settled charges share a merchant, account, currency, and amount within the review window; separate purchases remain possible.',
            nextStep: 'Review invoices, purchases, and refund evidence before creating a recovery case. Do not send a dispute automatically.',
        });
    };
    for (const bucket of buckets.values()) {
        bucket.sort((a, b) => Date.parse(a.postedAt) - Date.parse(b.postedAt) || a.id.localeCompare(b.id));
        let group = [];
        for (const transaction of bucket) {
            // Invoice identity is stronger than timing. No invoice: anchor windows to avoid transitive chains.
            if (group.length && !transaction.invoiceId && Date.parse(transaction.postedAt) - Date.parse(group[0].postedAt) > windowMs) {
                emit(group);
                group = [];
            }
            group.push(transaction);
        }
        emit(group);
    }
    candidates.sort((a, b) => a.currency.localeCompare(b.currency) || b.amountMinor - a.amountMinor || a.id.localeCompare(b.id));
    return { candidates, potentialByCurrency: totals, considered: eligible.length, excluded: transactions.length - eligible.length };
}
//# sourceMappingURL=recovery-scan.js.map