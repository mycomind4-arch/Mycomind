export type DraftVersionSource = "template" | "ai_generated" | "user_edited" | "ai_assisted";
export interface DraftVersion {
    id: string;
    versionNumber: number;
    content: string;
    sha256: string;
    wordCount: number;
    source: DraftVersionSource;
    createdAt: string;
    validationPassed: boolean | null;
    unresolvedPlaceholders: readonly string[];
}
export interface DraftApprovalState {
    approvedVersionId: string | null;
    approvedDraftSha256: string | null;
    approvalTimestamp: string | null;
    approvedBy: string | null;
    isStale: boolean;
    staleReason: string | null;
}
export interface VersionedDraft {
    versions: readonly DraftVersion[];
    currentVersionId: string | null;
    approval: DraftApprovalState;
}
export declare function findDraftPlaceholders(text: string): readonly string[];
/**
 * Shared draft-history primitive recovered from the legacy Notice Respond
 * runtime. Approval is bound to the exact draft hash; any later content change
 * makes that approval stale and requires explicit re-approval.
 */
export declare function createVersionedDraft(): VersionedDraft;
export declare function addDraftVersion(versioned: VersionedDraft, content: string, source?: DraftVersionSource, options?: {
    id?: string;
    createdAt?: string;
}): Promise<VersionedDraft>;
export declare function getCurrentDraftVersion(versioned: VersionedDraft): DraftVersion | null;
export declare function approveCurrentDraftVersion(versioned: VersionedDraft, approvedBy: string, options?: {
    approvedAt?: string;
}): VersionedDraft;
export declare function isDraftApprovalValid(versioned: VersionedDraft): boolean;
export declare function setCurrentDraftValidation(versioned: VersionedDraft, passed: boolean): VersionedDraft;
export declare function hasDraftContentChanged(versioned: VersionedDraft, newContent: string): Promise<boolean>;
//# sourceMappingURL=draft-versioning.d.ts.map