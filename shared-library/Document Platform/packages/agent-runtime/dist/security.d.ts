export interface SecurityContext {
    actorId: string;
    caseId?: string;
    roles: string[];
    scopes: string[];
}
export interface SecurityPolicy {
    requiredScope?: string;
    allowedRoles?: string[];
    maxInputBytes?: number;
}
export declare function authorize(context: SecurityContext, policy: SecurityPolicy): void;
export declare function enforceInputSize(input: unknown, maxBytes: number): void;
export declare function redactSecrets(value: string): string;
//# sourceMappingURL=security.d.ts.map