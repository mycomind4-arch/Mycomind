import { type Decision } from "./decision.js";
import { type AppealGround } from "./ground.js";
import { type AppealEvidence } from "./evidence.js";
import { type AppealArgument } from "./argument.js";
export type AppealStatus = "draft" | "in_progress" | "ready" | "mailed" | "delivered" | "archived";
export type AppealMailingMethod = "standard" | "certified" | "registered";
export type AppealProofStatus = "assembled" | "mailed" | "in_transit" | "delivered" | "failed";
export interface AppealReadinessCheck {
    id: string;
    label: string;
    description: string;
    status: "pass" | "warning" | "fail";
    detail?: string;
}
export interface AppealReadinessReview {
    score: number;
    checks: AppealReadinessCheck[];
    issuesRequiringAttention: number;
    generatedAt: string;
}
export interface AppealExhibitEntry {
    number: string;
    evidenceId: string;
    label: string;
    pageRef?: string;
    description?: string;
}
export interface AppealPacket {
    id: string;
    appealId: string;
    finalLetter: string;
    attachmentIds: string[];
    exhibitIndex: AppealExhibitEntry[];
    recipientName: string;
    recipientAddress1: string;
    recipientAddress2?: string;
    recipientCity: string;
    recipientState: string;
    recipientZip: string;
    mailingMethod: AppealMailingMethod;
    pageCount: number;
    assembledAt: string;
}
export interface AppealProofPacket {
    id: string;
    appealId: string;
    packetId: string;
    finalAppealHash: string;
    attachmentHashes: string[];
    exhibitIndexHash?: string;
    recipientName: string;
    recipientAddress1: string;
    recipientCity: string;
    recipientState: string;
    recipientZip: string;
    mailingMethod: AppealMailingMethod;
    mailingTimestamp?: string;
    trackingNumber?: string;
    deliveryConfirmation?: string;
    transactionRecord?: string;
    providerOrderId?: string;
    status: AppealProofStatus;
    createdAt: string;
    sealedAt?: string;
}
export interface AppealTimelineEvent {
    id: string;
    date: string;
    description: string;
    source: "system" | "user" | "extraction";
}
export interface Appeal {
    id: string;
    workflowId: string;
    status: AppealStatus;
    decision: Decision;
    grounds: AppealGround[];
    evidence: AppealEvidence[];
    arguments: AppealArgument[];
    draft: string;
    review?: AppealReadinessReview;
    packet?: AppealPacket;
    proof?: AppealProofPacket;
    timeline: AppealTimelineEvent[];
    createdAt: string;
    updatedAt: string;
}
export declare const appealSchema: {
    parse(input: unknown): Appeal;
};
export declare function createAppeal(workflowId: string, decision: Decision): Appeal;
export declare function canPersistMailedStatus(appeal: Appeal): boolean;
export declare function updateAppeal(appeal: Appeal, updates: Partial<Appeal>): Appeal;
export declare function isReadyToMail(appeal: Appeal): boolean;
export declare function inferProgress(appeal: Appeal): number;
//# sourceMappingURL=appeal.d.ts.map