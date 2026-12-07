export interface ExhibitIndexInput {
    evidenceId: string;
    label: string;
    pageRef?: string;
    description?: string;
    include?: boolean;
}
export interface ExhibitIndexEntry {
    number: string;
    evidenceId: string;
    label: string;
    pageRef?: string;
    description?: string;
}
export declare function buildExhibitIndex(items: readonly ExhibitIndexInput[]): ExhibitIndexEntry[];
export declare function renderExhibitIndex(index: readonly ExhibitIndexEntry[]): string;
export interface PacketPlanAttachment {
    documentId: string;
    evidenceId?: string;
    label: string;
    sha256?: string;
    position: number;
}
export interface CorrespondencePacketPlan {
    matterId: string;
    workflowId: string;
    letterDocumentId: string;
    recipient: {
        name: string;
        line1: string;
        line2?: string;
        city: string;
        state: string;
        postal: string;
    };
    mailingClass: "standard" | "certified" | "registered";
    exhibits: ExhibitIndexEntry[];
    attachments: PacketPlanAttachment[];
}
export declare function createCorrespondencePacketPlan(input: {
    matterId: string;
    workflowId: string;
    letterDocumentId: string;
    recipient: CorrespondencePacketPlan["recipient"];
    mailingClass: CorrespondencePacketPlan["mailingClass"];
    exhibits: readonly ExhibitIndexInput[];
    attachments: readonly Omit<PacketPlanAttachment, "position">[];
}): CorrespondencePacketPlan;
//# sourceMappingURL=exhibit-index.d.ts.map