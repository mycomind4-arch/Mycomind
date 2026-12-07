export type ScheduledMailingStatus = "scheduled" | "processing" | "cancelled" | "released" | "blocked";
export interface ScheduledMailingApprovalBinding {
    orderId: string;
    approvalId?: string | null;
    packetSha256: string;
    approvedMaxTotalCents: number;
}
export interface ScheduledMailing {
    id: string;
    ownerId: string;
    sendAt: string;
    timezone: string | null;
    status: ScheduledMailingStatus;
    approval: ScheduledMailingApprovalBinding;
    createdAt: string;
    updatedAt: string;
}
export type ScheduledMailingReleaseCode = "READY" | "SCHEDULE_NOT_ACTIVE" | "NOT_DUE" | "APPROVAL_STALE" | "PACKET_CHANGED" | "PRICE_INCREASE_REAPPROVAL" | "PAYMENT_NOT_READY" | "ADDRESS_REVIEW_REQUIRED";
export type ScheduledMailingReleaseAssessment = {
    ready: true;
    code: "READY";
    amountCents: number;
} | {
    ready: false;
    code: Exclude<ScheduledMailingReleaseCode, "READY">;
    message: string;
};
export declare function createScheduledMailing(input: {
    id: string;
    ownerId: string;
    sendAt: string;
    timezone?: string | null;
    approval: ScheduledMailingApprovalBinding;
    now?: string;
}): ScheduledMailing;
export declare function cancelScheduledMailing(schedule: ScheduledMailing, cancelledAt: string): ScheduledMailing;
export declare function assessScheduledMailingRelease(input: {
    schedule: ScheduledMailing;
    now: string;
    currentPacketSha256: string;
    currentTotalCents: number;
    approvalCurrent: boolean;
    paymentReady: boolean;
    addressesVerified: boolean;
}): ScheduledMailingReleaseAssessment;
//# sourceMappingURL=mailing-schedule.d.ts.map