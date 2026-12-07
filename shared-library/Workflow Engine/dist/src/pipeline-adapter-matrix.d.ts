import type { AdapterId } from "./adapter-registry.js";
import type { PipelineId } from "./pipeline-registry.js";
/**
 * Supported primary pipeline/domain-adapter pairings.
 * A workflow may add secondary adapters through adapter composition rules.
 */
export declare const PIPELINE_ADAPTER_MATRIX: Readonly<Record<PipelineId, readonly AdapterId[]>>;
export declare function isAdapterCompatible(pipeline: PipelineId, adapter: AdapterId): boolean;
export declare function invalidAdapterPairings(pipeline: PipelineId, adapters: readonly AdapterId[]): AdapterId[];
//# sourceMappingURL=pipeline-adapter-matrix.d.ts.map