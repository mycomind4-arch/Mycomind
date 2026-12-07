import { canTransition } from '@mailmypdf/documents';
import { computeCaseAssessment, computeRiskAssessment, detectContradictions, evaluateEvidence, } from '@mailmypdf/intelligence';
export const documentTransitionTool = {
    name: 'document_transition_allowed',
    description: 'Validate a document lifecycle transition before changing document state.',
    risk: 'LOW',
    requiresApproval: false,
    reversible: true,
    idempotent: true,
    async execute(input) { return { allowed: canTransition(input.from, input.to) }; },
};
export const evidenceEvaluationTool = {
    name: 'evaluate_evidence',
    description: 'Evaluate evidence direction, quality, contradictions, and gaps.',
    risk: 'LOW',
    requiresApproval: false,
    reversible: true,
    idempotent: true,
    async execute(input) { return evaluateEvidence(input.packet); },
};
export const contradictionDetectionTool = {
    name: 'detect_contradictions',
    description: 'Detect conflicting facts using the deterministic contradiction engine.',
    risk: 'LOW',
    requiresApproval: false,
    reversible: true,
    idempotent: true,
    async execute(input) { return detectContradictions(input.facts, input.provenance); },
};
export const riskAssessmentTool = {
    name: 'compute_risk_assessment',
    description: 'Compute an explainable deterministic risk assessment from case intelligence.',
    risk: 'MEDIUM',
    requiresApproval: false,
    reversible: true,
    idempotent: true,
    async execute(input) { return computeRiskAssessment(input); },
};
export const caseAssessmentTool = {
    name: 'assess_case',
    description: 'Synthesize case intelligence into recommended actions and readiness.',
    risk: 'MEDIUM',
    requiresApproval: false,
    reversible: true,
    idempotent: true,
    async execute(input) { return computeCaseAssessment(input); },
};
export function createIntelligenceToolRegistry() {
    return [documentTransitionTool, evidenceEvaluationTool, contradictionDetectionTool, riskAssessmentTool, caseAssessmentTool];
}
//# sourceMappingURL=intelligence-tools.js.map