export declare const WORKFLOW_RUNTIME_CHAT_CONTRACT_VERSION: "mailmypdf.workflow-runtime-contract/v1";
export type WorkflowRuntimeChatInputField = Readonly<{
    id: string;
    required: boolean;
}>;
export type WorkflowRuntimeChatConnectorField = Readonly<{
    id: string;
    required: boolean;
    toolName: string;
    argumentName: string;
}>;
export type WorkflowRuntimeChatContract = Readonly<{
    schemaVersion: typeof WORKFLOW_RUNTIME_CHAT_CONTRACT_VERSION;
    sourceDocument: "required" | "optional" | "none";
    inputFields: readonly WorkflowRuntimeChatInputField[];
    connectorFields?: readonly WorkflowRuntimeChatConnectorField[];
    enforcedGateIds: readonly string[];
}>;
export declare function defineWorkflowRuntimeChatContract(input: Omit<WorkflowRuntimeChatContract, "schemaVersion">): WorkflowRuntimeChatContract;
//# sourceMappingURL=workflow-chat-contract.d.ts.map