import { type WorkflowFactoryResult } from "./workflow-factory.js";
import type { WorkflowManifest, WorkflowMaturity } from "./workflow-manifest.js";
export declare class WorkflowRegistry {
    private readonly manifests;
    register(manifest: WorkflowManifest): void;
    upsert(manifest: WorkflowManifest): void;
    get(id: string): WorkflowManifest | undefined;
    list(): WorkflowManifest[];
    compose(id: string): WorkflowFactoryResult;
    byMaturity(maturity: WorkflowMaturity): WorkflowManifest[];
    executable(): WorkflowManifest[];
    productionVerified(): WorkflowManifest[];
    assertNoDuplicateRoutes(): void;
}
export declare const workflowRegistry: WorkflowRegistry;
//# sourceMappingURL=workflow-registry.d.ts.map