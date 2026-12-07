import { type CapabilityId, type CapabilityManifest } from "./capability-registry.js";
export type { CapabilityId } from "./capability-registry.js";
export type ConnectorCapabilityRequirement = {
    id: string;
    required?: boolean;
    version?: string;
    requiresOwnership?: boolean;
    requiresApproval?: boolean;
};
export type ConnectorBindingHealth = "healthy" | "unknown" | "unavailable";
export type ConnectorCapabilityContext = {
    actor: "anonymous" | "authenticated";
    ownership: "not-applicable" | "verified" | "unverified";
    approvedCapabilities?: readonly CapabilityId[];
    jurisdiction?: string;
    domain?: string;
    requireHealthyBindings?: boolean;
    bindingHealth?: Readonly<Record<string, ConnectorBindingHealth>>;
};
export type ConnectorReadinessCode = "UNKNOWN_CAPABILITY" | "VERSION_INCOMPATIBLE" | "AUTHENTICATION_REQUIRED" | "OWNERSHIP_REQUIRED" | "APPROVAL_REQUIRED" | "JURISDICTION_UNSUPPORTED" | "DOMAIN_UNSUPPORTED" | "BINDING_UNAVAILABLE";
export type ConnectorReadinessDiagnostic = {
    capability: string;
    code: ConnectorReadinessCode;
    severity: "error" | "warning";
    message: string;
};
export type ConnectorCapabilityAssessment = {
    requested: readonly string[];
    resolved: readonly CapabilityId[];
    required: readonly CapabilityId[];
    diagnostics: readonly ConnectorReadinessDiagnostic[];
    ready: boolean;
};
export declare function isRegisteredConnectorCapability(id: string): id is CapabilityId;
export declare function connectorCapabilityVersion(id: string): string | undefined;
/** Exact requirements match exactly. Caret requirements accept a version at
 * or above the requested floor within the same semantic major. */
export declare function isCapabilityVersionCompatible(requested: string, available: string): boolean;
export declare function assessConnectorCapabilities(requirements: readonly ConnectorCapabilityRequirement[], context: ConnectorCapabilityContext): ConnectorCapabilityAssessment;
export type ConnectorDryRun = {
    workflowId: string;
    ready: boolean;
    sideEffectsPerformed: false;
    manifest: CapabilityManifest | null;
    diagnostics: readonly ConnectorReadinessDiagnostic[];
};
export declare function dryRunConnectorPlan(input: {
    workflowId: string;
    required: readonly ConnectorCapabilityRequirement[];
    optional?: readonly ConnectorCapabilityRequirement[];
    context: ConnectorCapabilityContext;
}): ConnectorDryRun;
export type ConnectorCapabilityCoverage = {
    id: CapabilityId;
    bindingImplemented: boolean;
    acceptanceFixturePresent: boolean;
    certificationEvidencePresent: boolean;
    gaps: readonly string[];
};
export type ConnectorAcceptanceCoverage = {
    capabilities: readonly ConnectorCapabilityCoverage[];
    complete: boolean;
};
export declare function buildConnectorAcceptanceCoverage(ids: readonly CapabilityId[]): ConnectorAcceptanceCoverage;
//# sourceMappingURL=connector-readiness.d.ts.map