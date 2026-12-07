import type { WorkflowManifest } from "./workflow-manifest.js";
export type WorkflowCertificationResult = {
    workflowId: string;
    valid: boolean;
    checks: readonly {
        id: string;
        passed: boolean;
        message: string;
    }[];
};
export declare function certifyWorkflowManifest(manifest: WorkflowManifest): WorkflowCertificationResult;
//# sourceMappingURL=workflow-certifier.d.ts.map