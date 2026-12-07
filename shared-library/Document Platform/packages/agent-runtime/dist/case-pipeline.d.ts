import type { AgentExecutor, AgentResult, AgentTask } from './index.js';
import type { FulfillmentAction, FulfillmentExecutor } from './fulfillment.js';
export interface CasePipelineInput {
    caseId: string;
    tasks: AgentTask[];
    action?: FulfillmentAction;
}
export interface CasePipelineResult {
    caseId: string;
    agentResults: AgentResult[];
    actionStatus?: FulfillmentAction['status'];
}
export declare function executeCasePipeline(input: CasePipelineInput, agent: AgentExecutor, fulfillment?: FulfillmentExecutor): Promise<CasePipelineResult>;
//# sourceMappingURL=case-pipeline.d.ts.map