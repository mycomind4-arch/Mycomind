import type { CapabilitySchema } from "./capability-registry.js";
export type CapabilityContractIssue = {
    path: string;
    code: "type" | "required" | "unknown_property" | "format";
    message: string;
};
/** Small, dependency-free boundary validator for capability contracts. It is
 * intentionally conservative and leaves domain-specific validation to the
 * owning package. */
export declare function validateCapabilityValue(schema: CapabilitySchema, value: unknown, path?: string): readonly CapabilityContractIssue[];
export declare function assertCapabilityValue(schema: CapabilitySchema, value: unknown, label?: string): void;
//# sourceMappingURL=capability-contract-validation.d.ts.map