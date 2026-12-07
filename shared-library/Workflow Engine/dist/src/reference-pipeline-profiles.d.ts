import type { PipelineStage } from "./gold-standard-pipeline.js";
import type { PipelineId } from "./pipeline-registry.js";
export type ReferencePipelineProfile = {
    id: PipelineId;
    name: string;
    enabledSpecialistStages: readonly PipelineStage[];
    representativeWorkflows: readonly string[];
};
export declare const REFERENCE_PIPELINE_PROFILES: Readonly<Record<PipelineId, ReferencePipelineProfile>>;
export declare function referenceStages(id: PipelineId): readonly PipelineStage[];
//# sourceMappingURL=reference-pipeline-profiles.d.ts.map