import { type DocumentStatus } from '@mailmypdf/documents';
import { computeCaseAssessment, computeRiskAssessment, detectContradictions, evaluateEvidence, type CaseAssessmentInput, type RiskAssessmentInput, type Fact, type EvidencePacket, type ProvenanceLevel } from '@mailmypdf/intelligence';
import type { ToolDefinition } from './tools.js';
export declare const documentTransitionTool: ToolDefinition<{
    from: DocumentStatus;
    to: DocumentStatus;
}, {
    allowed: boolean;
}>;
export declare const evidenceEvaluationTool: ToolDefinition<{
    packet: EvidencePacket;
}, ReturnType<typeof evaluateEvidence>>;
export declare const contradictionDetectionTool: ToolDefinition<{
    facts: readonly Fact[];
    provenance: {
        level: ProvenanceLevel;
        ruleId?: string;
    };
}, ReturnType<typeof detectContradictions>>;
export declare const riskAssessmentTool: ToolDefinition<RiskAssessmentInput, ReturnType<typeof computeRiskAssessment>>;
export declare const caseAssessmentTool: ToolDefinition<CaseAssessmentInput, ReturnType<typeof computeCaseAssessment>>;
export declare function createIntelligenceToolRegistry(): readonly [ToolDefinition<{
    from: DocumentStatus;
    to: DocumentStatus;
}, {
    allowed: boolean;
}>, ToolDefinition<{
    packet: EvidencePacket;
}, import("@mailmypdf/intelligence").EvidenceEvaluation>, ToolDefinition<{
    facts: readonly Fact[];
    provenance: {
        level: ProvenanceLevel;
        ruleId?: string;
    };
}, import("@mailmypdf/intelligence").Contradiction[]>, ToolDefinition<RiskAssessmentInput, import("@mailmypdf/intelligence").RiskAssessment>, ToolDefinition<CaseAssessmentInput, import("@mailmypdf/intelligence").CaseAssessment>];
//# sourceMappingURL=intelligence-tools.d.ts.map