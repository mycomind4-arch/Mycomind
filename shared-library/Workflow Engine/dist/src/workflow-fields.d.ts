export type WorkflowFieldType = "text" | "textarea" | "date" | "money" | "integer" | "decimal" | "checkbox" | "select" | "person_name" | "postal_address" | "email" | "phone" | "reference";
export type WorkflowFieldOrigin = "user" | "extracted_confirmation" | "either";
export interface WorkflowFieldOption {
    value: string;
    label: string;
}
export interface WorkflowFieldManifest {
    id: string;
    label: string;
    type: WorkflowFieldType;
    required: boolean;
    origin: WorkflowFieldOrigin;
    hint?: string;
    placeholder?: string;
    sensitive?: boolean;
    maxLength?: number;
    min?: number;
    max?: number;
    options?: readonly WorkflowFieldOption[];
}
export declare function validateWorkflowField(field: WorkflowFieldManifest): string[];
export declare function validateWorkflowFields(fields: readonly WorkflowFieldManifest[]): string[];
type CommonFieldInput = {
    id: string;
    label: string;
    required?: boolean;
    origin?: WorkflowFieldOrigin;
    hint?: string;
    placeholder?: string;
    sensitive?: boolean;
};
export declare function personNameField(input: CommonFieldInput): WorkflowFieldManifest;
export declare function postalAddressField(input: CommonFieldInput): WorkflowFieldManifest;
export declare function dateField(input: CommonFieldInput): WorkflowFieldManifest;
export declare function moneyField(input: CommonFieldInput): WorkflowFieldManifest;
export declare function referenceNumberField(input: CommonFieldInput): WorkflowFieldManifest;
export declare function textField(input: CommonFieldInput & {
    maxLength?: number;
}): WorkflowFieldManifest;
export declare function longTextField(input: CommonFieldInput & {
    maxLength?: number;
}): WorkflowFieldManifest;
export declare function checkboxField(input: CommonFieldInput): WorkflowFieldManifest;
export declare function selectField(input: CommonFieldInput & {
    options: readonly WorkflowFieldOption[];
}): WorkflowFieldManifest;
export {};
//# sourceMappingURL=workflow-fields.d.ts.map