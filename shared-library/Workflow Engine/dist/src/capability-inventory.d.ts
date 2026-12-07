import { type CapabilityCategory, type CapabilityCertificationState, type CapabilityId, type CapabilityRegistry, type CapabilityStatus } from "./capability-registry.js";
export type CapabilityInventoryGap = {
    capability: CapabilityId;
    gaps: readonly string[];
};
export type CapabilityInventory = {
    registryVersion: string;
    total: number;
    ids: readonly CapabilityId[];
    byStatus: Readonly<Record<CapabilityStatus, number>>;
    byCertification: Readonly<Record<CapabilityCertificationState, number>>;
    byCategory: Readonly<Record<CapabilityCategory, number>>;
    adapterPackages: readonly `@mailmypdf/${string}`[];
    implemented: readonly CapabilityId[];
    certified: readonly CapabilityId[];
    planned: readonly CapabilityId[];
    gaps: readonly CapabilityInventoryGap[];
    validationErrors: readonly string[];
};
export declare function buildCapabilityInventory(registry?: CapabilityRegistry): CapabilityInventory;
export declare function renderCapabilityInventoryMarkdown(registry?: CapabilityRegistry): string;
//# sourceMappingURL=capability-inventory.d.ts.map