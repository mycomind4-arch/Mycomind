export type CapabilityStatus = 'green' | 'yellow' | 'red';
export interface CapabilityCheck {
    name: string;
    status: CapabilityStatus;
    evidence: string[];
    notes?: string;
}
export declare function auditCapabilities(checks: CapabilityCheck[]): {
    green: number;
    yellow: number;
    red: number;
    allGreen: boolean;
};
//# sourceMappingURL=green-audit.d.ts.map