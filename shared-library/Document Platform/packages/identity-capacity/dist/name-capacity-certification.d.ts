import { type Finding } from "@mailmypdf/intelligence";
import type { AuthoritativeNameResolution } from "./authoritative-name.js";
import type { EntityClassification, EntityClassificationResult } from "./entity-classification.js";
import type { Capacity, CapacityResolutionResult } from "./capacity-resolution.js";
import type { JurisdictionResolutionResult, ResolvedJurisdiction } from "./jurisdiction-resolution.js";
export type NameCapacityCertificationStatus = "certified" | "certified-with-limits" | "human-review-required" | "insufficient-evidence";
export type CertificationSearchRequirement = "none" | "supporting" | "complete";
export interface CertificationSearchCoverage {
    readonly complete: boolean;
    readonly sourceIds: readonly string[];
    readonly searchedNames: readonly string[];
    readonly totalRecords: number;
    readonly warnings: readonly string[];
}
export interface NameCapacityCertificationPolicy {
    readonly id: string;
    readonly purpose: string;
    readonly minimumNameConfidence: number;
    readonly minimumEntityConfidence: number;
    readonly minimumCapacityConfidence: number;
    readonly requireCapacity: boolean;
    readonly requireJurisdiction: boolean;
    readonly searchRequirement: CertificationSearchRequirement;
    readonly requiredSearchSourceIds?: readonly string[] | undefined;
    readonly allowedEntityTypes?: readonly EntityClassification[] | undefined;
    readonly requiredCapacities?: readonly Capacity[] | undefined;
    readonly allowWeakNameConflicts?: boolean | undefined;
}
export interface CertificationCheck {
    readonly id: string;
    readonly status: "pass" | "warning" | "fail";
    readonly message: string;
    readonly humanReviewRequired: boolean;
}
export interface NameCapacityCertification {
    readonly policyId: string;
    readonly purpose: string;
    readonly status: NameCapacityCertificationStatus;
    readonly certifiedName?: string | undefined;
    readonly entityType?: EntityClassification | undefined;
    readonly capacities: readonly Capacity[];
    readonly jurisdictions: readonly ResolvedJurisdiction[];
    readonly confidence: number;
    readonly checks: readonly CertificationCheck[];
    readonly blockers: readonly string[];
    readonly limitations: readonly string[];
    readonly certifiedAt?: string | undefined;
}
export declare function validateNameCapacityCertificationPolicy(policy: NameCapacityCertificationPolicy): void;
export declare function certifyNameAndCapacity(input: {
    policy: NameCapacityCertificationPolicy;
    name: AuthoritativeNameResolution;
    entity: EntityClassificationResult;
    capacity: CapacityResolutionResult;
    jurisdiction?: JurisdictionResolutionResult;
    searchCoverage?: CertificationSearchCoverage;
    now?: string;
}): NameCapacityCertification;
export declare function nameCapacityCertificationToFinding(result: NameCapacityCertification): Finding;
//# sourceMappingURL=name-capacity-certification.d.ts.map