export type NoticeResponseMode = Readonly<{
    value: string;
    label: string;
}>;
export type NoticeEvidenceKind = Readonly<{
    value: string;
    label: string;
}>;
export interface NoticeResponseWorkflowProfile {
    workflowId: string;
    title: string;
    noticeLabel: string;
    primaryDocumentId: string;
    primaryDocumentLabel: string;
    extractionSchema: string;
    sourcePurpose: string;
    responseModeLabel: string;
    responseModes: readonly NoticeResponseMode[];
    evidenceKinds: readonly NoticeEvidenceKind[];
    explanationRequiredModes: readonly string[];
    explanationLabel: string;
    explanationHint: string;
    requestedActionDefault: string;
    analysisInstructions: string;
    draftInstructions: string;
}
export declare const cp14NoticeResponseProfile: NoticeResponseWorkflowProfile;
export declare const cp2000NoticeResponseProfile: NoticeResponseWorkflowProfile;
export declare const cp504NoticeResponseProfile: NoticeResponseWorkflowProfile;
export declare const irsBalanceDueNoticeResponseProfile: NoticeResponseWorkflowProfile;
export declare const irsPenaltyNoticeResponseProfile: NoticeResponseWorkflowProfile;
export declare const NOTICE_RESPONSE_WORKFLOW_PROFILES: readonly [NoticeResponseWorkflowProfile, NoticeResponseWorkflowProfile, NoticeResponseWorkflowProfile, NoticeResponseWorkflowProfile, NoticeResponseWorkflowProfile];
export type NoticeResponseWorkflowId = string;
export declare function getNoticeResponseWorkflowProfile(workflowId: string): NoticeResponseWorkflowProfile | null;
//# sourceMappingURL=profiles.d.ts.map