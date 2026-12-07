import { type CapabilityDefinition, type CapabilityId, type CapabilityRegistry, type CapabilityRuntimeBinding } from "./capability-registry.js";
export type CapabilityBoundRuntimeBinding = CapabilityRuntimeBinding & {
    capability: CapabilityId;
};
/** Runtime adapter inventory derived from the canonical definitions. Binding
 * metadata is deliberately not hand-copied here; capability-registry.ts is the
 * single source of truth consumed by both the compiler and runtime planner. */
export type CapabilityPackageAdapter = {
    package: `@mailmypdf/${string}`;
    capabilities: readonly CapabilityId[];
    bindings: readonly CapabilityBoundRuntimeBinding[];
    status: "implemented" | "planned";
};
/** Packages can contribute policy, data, or domain logic without being the
 * canonical executor for a capability. This preserves the real shared-package
 * architecture without pretending every contributor is a runtime binding. */
export type CapabilityPackageContribution = {
    package: `@mailmypdf/${string}`;
    capabilities: readonly CapabilityId[];
    role: "canonical-owner" | "supporting";
    notes?: string;
};
export declare const CAPABILITY_PACKAGE_CONTRIBUTIONS: readonly CapabilityPackageContribution[];
export declare function buildCapabilityPackageAdapters(definitions?: Readonly<Record<CapabilityId, CapabilityDefinition>>): readonly CapabilityPackageAdapter[];
export declare const CAPABILITY_PACKAGE_ADAPTERS: readonly CapabilityPackageAdapter[];
export declare function adaptersForCapability(id: CapabilityId): readonly CapabilityPackageAdapter[];
export declare function contributionsForCapability(id: CapabilityId): readonly CapabilityPackageContribution[];
export declare function validateCapabilityAdapters(registry?: CapabilityRegistry): string[];
//# sourceMappingURL=capability-adapters.d.ts.map