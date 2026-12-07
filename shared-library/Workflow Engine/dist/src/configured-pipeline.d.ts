import { type PipelineId } from "./pipeline-registry.js";
import type { DomainPack, GoldStandardInput, PipelineResult, PipelineStage } from "./gold-standard-pipeline.js";
export declare function runConfiguredPipeline(workflowId: string, pipelineId: PipelineId, pack: DomainPack, input: GoldStandardInput, enabledOptionalStages?: readonly PipelineStage[]): Promise<PipelineResult>;
export declare function configuredPipelineStages(pipelineId: PipelineId, enabledOptionalStages?: readonly PipelineStage[]): readonly PipelineStage[];
//# sourceMappingURL=configured-pipeline.d.ts.map