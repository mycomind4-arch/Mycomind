export function canExecute(action) { return action.status === 'planned' && !action.requiresApproval; }
export function attachProof(action, proof) { return { ...action, proof, status: proof.outcome === 'success' ? 'completed' : 'failed' }; }
//# sourceMappingURL=fulfillment.js.map