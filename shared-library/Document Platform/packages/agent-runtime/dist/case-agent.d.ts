import { type CaseAssessment, type CaseAssessmentInput } from '@mailmypdf/intelligence';
import type { AgentTask, ModelClass } from './index.js';
export interface CaseAgentPlan {
    assessment: CaseAssessment;
    tasks: readonly AgentTask[];
}
export interface CaseAgentPlannerOptions {
    modelClass?: ModelClass;
    role?: string;
}
/**
 * Turns the platform's deterministic case assessment into an executable agent
 * plan. The intelligence engine remains the source of truth for what needs to
 * happen; the agent runtime is responsible for executing those actions.
 */
export declare function planCaseAgent(input: CaseAssessmentInput, options?: CaseAgentPlannerOptions): CaseAgentPlan;
//# sourceMappingURL=case-agent.d.ts.map