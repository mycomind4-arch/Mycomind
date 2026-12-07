import type { WorkflowManifest, WorkflowMaturity } from "../../workflow-manifest.js";
import type { NoticeResponseWorkflowProfile } from "./profiles.js";
export interface NoticeResponseManifestOptions {
    profile: NoticeResponseWorkflowProfile;
    route?: string;
    maturity?: WorkflowMaturity;
}
export declare function createNoticeResponseManifest(options: NoticeResponseManifestOptions): WorkflowManifest;
//# sourceMappingURL=manifest.d.ts.map