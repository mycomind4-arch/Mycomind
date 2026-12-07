import type { ToolRegistry } from '../tools.js';
export declare const GMAIL_SCOPES: {
    readonly read: "https://www.googleapis.com/auth/gmail.readonly";
    readonly compose: "https://www.googleapis.com/auth/gmail.compose";
    readonly send: "https://www.googleapis.com/auth/gmail.send";
};
export interface GmailConnection {
    id: string;
    ownerId: string;
    email: string;
    accessToken: string;
    scopes: readonly string[];
}
export interface GmailActionsConfig {
    /** Retrieve token from encrypted server storage; refresh externally when needed. */
    loadConnection(ownerId: string, connectionId: string): Promise<GmailConnection | undefined>;
    fetch?: typeof fetch;
}
export interface EmailMessageInput {
    to: readonly string[];
    subject: string;
    body: string;
}
/** Native Gmail REST actions. Register only on the governed action path, never as bare MCP handlers. */
export declare function registerGmailActions(registry: ToolRegistry, config: GmailActionsConfig): void;
//# sourceMappingURL=gmail.d.ts.map