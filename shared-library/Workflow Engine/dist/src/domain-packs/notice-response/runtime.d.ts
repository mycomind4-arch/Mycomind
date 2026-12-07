export declare const NOTICE_RESPONSE_STEPS: readonly [{
    readonly id: "notice";
    readonly label: "Notice";
}, {
    readonly id: "analysis";
    readonly label: "Analysis";
}, {
    readonly id: "response";
    readonly label: "Response facts";
}, {
    readonly id: "evidence";
    readonly label: "Supporting documents";
}, {
    readonly id: "draft";
    readonly label: "Response draft";
}, {
    readonly id: "review";
    readonly label: "Review";
}, {
    readonly id: "mail";
    readonly label: "Pay & mail";
}];
export type NoticeResponseStepId = (typeof NOTICE_RESPONSE_STEPS)[number]["id"];
export declare function completedNoticeResponseSteps(input: {
    hasCleanNotice: boolean;
    hasAnalysis: boolean;
    hasResponseFacts: boolean;
    hasEvidenceReview: boolean;
    hasDraft: boolean;
    hasApproval: boolean;
}): NoticeResponseStepId[];
//# sourceMappingURL=runtime.d.ts.map