export type CapabilityOwner = "platform" | "vertical" | "hybrid";
/**
 * Capability maturity, from least to most evidence:
 * - foundation: the capability is declared and has a canonical package, but
 *   the implementation is a contract/stub only, or is materially incomplete.
 * - partial: real logic exists but is known to be missing a required piece
 *   (e.g. no tests yet, or a required production adapter is confirmed absent).
 * - implemented: the canonical package has real, working logic for this
 *   capability (dependencies resolve, tests exist where applicable), but
 *   there is no confirmed live production runtime/adapter binding yet — the
 *   deployment host has not wired this capability into a running system.
 * - production: implemented, AND there is confirmed evidence of a live
 *   production adapter/runtime binding, and — for consequential capabilities
 *   — the required safety gating (human review / blocking gate reachability)
 *   is in force, not merely declared.
 *
 * This field must never be assumed true by omission. Every capability
 * declares it explicitly (see the `capability()` helper below, which has no
 * default). Certification (capability-certification.ts) treats only
 * "production" as satisfying a production-workflow's required capabilities;
 * "implemented" is not silently accepted as production-ready.
 */
export type CapabilityStatus = "foundation" | "partial" | "implemented" | "production";
export type CapabilityCertificationState = "planned" | "implemented" | "certified";
export type CapabilityCompositionMode = "plan" | "execute" | "production";
export type CapabilityCategory = "identity" | "documents" | "intelligence" | "ai" | "workflow" | "commerce" | "fulfillment" | "proof" | "operations";
export type CapabilityId = "identity" | "matterState" | "security" | "secureUpload" | "documentSourceImport" | "documentStorage" | "documentScanning" | "officialForms" | "piiDetection" | "privacyRelease" | "secureSharing" | "legalHold" | "retention" | "classification" | "extraction" | "visionAnalysis" | "aiExecution" | "understand" | "facts" | "provenance" | "timeline" | "deadlines" | "findings" | "contradictions" | "discrepancies" | "requirements" | "evidence" | "auditTrail" | "uccSearch" | "titleLienSearch" | "identityVerification" | "research" | "risk" | "strategy" | "draft" | "draftProvenance" | "validation" | "blockingGate" | "humanReview" | "approval" | "signature" | "notarization" | "efiling" | "uccFiling" | "pdfGeneration" | "packetAssembly" | "pricing" | "payment" | "savedPayment" | "addressVerification" | "mailing" | "scheduledMailing" | "batchMailing" | "tracking" | "notifications" | "proofAudit" | "archive" | "resilience" | "observability" | "acceptanceTesting" | "taxNoticeClassification" | "taxDocumentExtraction" | "taxDeadlineAnalysis" | "taxResponse" | "dealStructure" | "amortization" | "attachmentAnalysis" | "perfectionAnalysis" | "translation" | "templateSimilarity";
/** JSON-Schema-shaped metadata kept deliberately structural so manifests can
 * be consumed by the factory without bringing a schema validator into the
 * shared workflow package. Runtime validators remain package-owned. */
export type CapabilitySchema = {
    type: "object" | "array" | "string" | "number" | "integer" | "boolean" | "null" | "unknown";
    title?: string;
    description?: string;
    properties?: Readonly<Record<string, CapabilitySchema>>;
    items?: CapabilitySchema;
    required?: readonly string[];
    additionalProperties?: boolean;
    format?: string;
};
export type CapabilityRequirement = {
    kind: "capability";
    capability: CapabilityId;
    reason: string;
} | {
    kind: "security" | "configuration" | "jurisdiction" | "human";
    key: string;
    reason: string;
};
export type CapabilitySecurityPosture = {
    dataClass: "public" | "account" | "matter" | "sensitive" | "regulated";
    reads: readonly string[];
    writes: readonly string[];
    externalEffects: readonly ("none" | "ai" | "payment" | "mailing" | "notification" | "registry")[];
    requiresOwnership: boolean;
    requiresApproval: boolean;
    failClosed: boolean;
};
export type CapabilityApplicability = {
    jurisdictions: readonly string[];
    domains: readonly string[];
    limitations: readonly string[];
};
export type CapabilityFailureMode = {
    code: string;
    behavior: "block" | "retry" | "warn" | "degrade";
    description: string;
};
export type CapabilityFixture = {
    id: string;
    kind: "unit" | "integration" | "acceptance";
    path: string;
    status: "present" | "missing";
};
export type CapabilityCertification = {
    state: CapabilityCertificationState;
    evidence: readonly string[];
    gaps: readonly string[];
    reviewedAt?: string;
};
export type CapabilityRuntimeBinding = {
    kind: "package-export" | "adapter" | "service";
    package: `@mailmypdf/${string}`;
    exportPath: string;
    status: "implemented" | "planned";
    notes?: string;
};
export type CapabilityImplementationSource = {
    origin: "workspace" | "public-repository" | "external-service";
    package: `@mailmypdf/${string}`;
    repository?: string;
    revision?: string;
    license?: string;
    reviewState: "not-required" | "pending" | "approved";
};
export type CapabilityDefinition = {
    id: CapabilityId;
    name: string;
    owner: CapabilityOwner;
    category: CapabilityCategory;
    description: string;
    /** Canonical package that owns the reusable implementation or contract. */
    implementation: `@mailmypdf/${string}`;
    status: CapabilityStatus;
    version: string;
    inputSchema: CapabilitySchema;
    outputSchema: CapabilitySchema;
    requirements: readonly CapabilityRequirement[];
    security: CapabilitySecurityPosture;
    applicability: CapabilityApplicability;
    failureModes: readonly CapabilityFailureMode[];
    fixtures: readonly CapabilityFixture[];
    certification: CapabilityCertification;
    runtimeBindings: readonly CapabilityRuntimeBinding[];
    /** Provenance for the implementation. Public code never becomes trusted by
     * merely appearing here; it must retain its immutable revision and review. */
    sources: readonly CapabilityImplementationSource[];
    /** Consequential capabilities must not run before explicit review/approval gates. */
    consequential?: boolean;
    dependencies?: readonly CapabilityId[];
};
export declare const CAPABILITIES: Readonly<Record<CapabilityId, CapabilityDefinition>>;
export declare const CAPABILITY_REGISTRY_VERSION = "2.0.0";
export declare const capabilityIds: CapabilityId[];
export type CapabilityQuery = {
    ids?: readonly string[];
    category?: CapabilityCategory;
    owner?: CapabilityOwner;
    status?: CapabilityStatus;
    certification?: CapabilityCertificationState;
    domain?: string;
    jurisdiction?: string;
    consequential?: boolean;
};
export type CapabilityCompositionRequest = {
    required: readonly string[];
    optional?: readonly string[];
    notApplicable?: readonly string[];
    jurisdiction?: string;
    domain?: string;
    mode?: CapabilityCompositionMode;
    /** Exact or caret semantic-version requirements keyed by capability ID. */
    versionRequirements?: Readonly<Record<string, string>>;
    /** Non-capability requirement keys already satisfied by the host. These are
     * enforced for execute/production composition, never guessed by the factory. */
    satisfiedRequirements?: readonly string[];
};
export type CapabilityRegistryIssueCode = "INVALID_DEFINITION" | "UNKNOWN_DEPENDENCY" | "DEPENDENCY_CYCLE" | "MISSING_GATE_DEPENDENCY" | "INVALID_CERTIFICATION" | "INVALID_BINDING" | "INVALID_FIXTURE" | "INVALID_SOURCE" | "UNKNOWN_CAPABILITY" | "VERSION_INCOMPATIBLE" | "NOT_APPLICABLE" | "UNSUPPORTED_DOMAIN" | "UNSUPPORTED_JURISDICTION" | "UNSATISFIED_REQUIREMENT" | "CAPABILITY_NOT_IMPLEMENTED" | "CAPABILITY_NOT_CERTIFIED" | "RUNTIME_BINDING_UNAVAILABLE";
export type CapabilityRegistryIssue = {
    code: CapabilityRegistryIssueCode;
    severity: "error" | "warning";
    capability?: CapabilityId;
    message: string;
};
export type CapabilityComposition = {
    mode: CapabilityCompositionMode;
    requested: readonly CapabilityId[];
    versionRequirements: Readonly<Partial<Record<CapabilityId, string>>>;
    resolved: readonly CapabilityId[];
    required: readonly CapabilityId[];
    optional: readonly CapabilityId[];
    issues: readonly CapabilityRegistryIssue[];
    diagnostics: readonly string[];
    executable: boolean;
};
export type CapabilityDependencyResolution = {
    ordered: readonly CapabilityId[];
    errors: readonly string[];
};
/** Exact requirements match exactly. Caret requirements accept compatible
 * versions using standard major-zero semantics. */
export declare function satisfiesCapabilityVersion(requested: string, available: string): boolean;
export declare class CapabilityRegistry {
    readonly definitions: Readonly<Record<CapabilityId, CapabilityDefinition>>;
    constructor(definitions?: Readonly<Record<CapabilityId, CapabilityDefinition>>);
    ids(): readonly CapabilityId[];
    has(id: string): id is CapabilityId;
    get(id: string): CapabilityDefinition | undefined;
    getOrThrow(id: string): CapabilityDefinition;
    dependencies(id: CapabilityId): readonly CapabilityId[];
    dependents(id: CapabilityId, transitive?: boolean): readonly CapabilityId[];
    /** Stable topological order for compiler-facing manifests. Dependencies are
     * emitted before consumers, including dependencies declared later in source. */
    resolve(ids: readonly string[]): CapabilityDependencyResolution;
    validateSelection(ids: readonly CapabilityId[]): readonly string[];
    audit(): readonly CapabilityRegistryIssue[];
    discover(query?: CapabilityQuery): readonly CapabilityDefinition[];
    compose(request: CapabilityCompositionRequest): CapabilityComposition;
    compileManifest(input: {
        workflowId: string;
        workflowVersion?: number;
        composition: CapabilityComposition;
    }): CapabilityManifest;
}
export declare const capabilityRegistry: CapabilityRegistry;
/** Explicit name for compiler and connector consumers. This is an alias, not
 * a second registry or architecture. */
export declare const masterCapabilityRegistry: CapabilityRegistry;
export declare function hasCapability(id: string): id is CapabilityId;
export declare function capabilityDependencies(id: CapabilityId): readonly CapabilityId[];
export declare function isConsequentialCapability(id: CapabilityId): boolean;
export declare function assertCapabilityDependencies(ids: readonly CapabilityId[]): string[];
export declare function resolveCapabilityDependencies(ids: readonly CapabilityId[]): CapabilityDependencyResolution;
/** CI-safe compatibility API. Use auditCapabilityRegistry() when warnings and
 * structured codes are needed. */
export declare function validateCapabilityRegistry(): string[];
export declare function auditCapabilityRegistry(): readonly CapabilityRegistryIssue[];
export type CapabilityManifestEntry = {
    id: CapabilityId;
    version: string;
    status: CapabilityStatus;
    inputSchema: CapabilitySchema;
    outputSchema: CapabilitySchema;
    requirements: readonly CapabilityRequirement[];
    dependencies: readonly CapabilityId[];
    security: CapabilitySecurityPosture;
    applicability: CapabilityApplicability;
    failureModes: readonly CapabilityFailureMode[];
    fixtures: readonly CapabilityFixture[];
    certification: CapabilityCertification;
    bindings: readonly CapabilityRuntimeBinding[];
    sources: readonly CapabilityImplementationSource[];
};
export type CapabilityManifest = {
    schemaVersion: "mailmypdf.capabilities/v2";
    registryVersion: string;
    mode: CapabilityCompositionMode;
    workflow: {
        id: string;
        version: number;
    };
    requested: readonly CapabilityId[];
    versionRequirements: Readonly<Partial<Record<CapabilityId, string>>>;
    required: readonly CapabilityId[];
    optional: readonly CapabilityId[];
    resolved: readonly CapabilityId[];
    capabilities: Readonly<Partial<Record<CapabilityId, CapabilityManifestEntry>>>;
    /** Compatibility projection for existing hosts. New compilers should read
     * the binding data from capabilities. */
    bindings: Readonly<Partial<Record<CapabilityId, readonly CapabilityRuntimeBinding[]>>>;
};
/** Compiles a validated registry composition into the factory's stable input.
 * The compiler consumes this artifact; it never infers capabilities from code. */
export declare function compileCapabilityManifest(input: {
    workflowId: string;
    workflowVersion?: number;
    composition: CapabilityComposition;
}): CapabilityManifest;
//# sourceMappingURL=capability-registry.d.ts.map