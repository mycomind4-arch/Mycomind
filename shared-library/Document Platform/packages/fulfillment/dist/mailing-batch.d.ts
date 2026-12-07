export type MailingBatchMode = "identical" | "personalized";
export interface MailingBatchAddress {
    name: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    postal: string;
}
export interface MailingBatchRecipient {
    id: string;
    address: MailingBatchAddress;
    packetSha256: string;
    pageCount: number;
    metadata?: Readonly<Record<string, string | number | boolean | null>>;
}
export interface MailingBatchManifest {
    id: string;
    ownerId: string;
    mode: MailingBatchMode;
    mailClass: "standard" | "certified" | "registered";
    color: boolean;
    sender: MailingBatchAddress;
    recipients: readonly MailingBatchRecipient[];
    createdAt: string;
}
export declare function createMailingBatchManifest(input: {
    id: string;
    ownerId: string;
    mode: MailingBatchMode;
    mailClass: "standard" | "certified" | "registered";
    color: boolean;
    sender: MailingBatchAddress;
    recipients: readonly MailingBatchRecipient[];
    createdAt?: string;
}): MailingBatchManifest;
export declare function hashMailingBatchManifest(manifest: MailingBatchManifest): Promise<string>;
//# sourceMappingURL=mailing-batch.d.ts.map