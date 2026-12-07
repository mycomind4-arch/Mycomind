export interface ApprovalCardElementOptions {
    title: string;
    description?: string;
    details?: string;
    timestamp?: string;
    approveLabel?: string;
    rejectLabel?: string;
    onApprove: () => void | Promise<void>;
    onReject: () => void | Promise<void>;
}
export declare class ApprovalCardElement extends HTMLElement {
    private options?;
    configure(options: ApprovalCardElementOptions): void;
    connectedCallback(): void;
    private render;
}
declare global {
    interface HTMLElementTagNameMap {
        "mycomind-approval-card": ApprovalCardElement;
    }
}
