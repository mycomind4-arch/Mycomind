import { type Finding } from "@mailmypdf/intelligence";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type Capacity = "individual" | "trustee" | "executor" | "administrator" | "personal-representative" | "manager" | "member" | "officer" | "agent" | "guarantor" | "custodian" | "other";
export type CapacityResolutionDisposition = "resolved-single" | "resolved-multiple" | "human-review-required" | "insufficient-evidence";
export interface CapacityClaim {
    readonly id: string;
    readonly actorId: string;
    readonly capacity: Capacity;
    readonly principalEntityId?: string | undefined;
    readonly actionTypes?: readonly string[] | undefined;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly reason?: string | undefined;
}
export interface EvaluatedCapacityClaim {
    readonly claim: CapacityClaim;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
    readonly issues: readonly string[];
}
export interface ResolvedCapacity {
    readonly capacity: Capacity;
    readonly principalEntityId?: string | undefined;
    readonly confidence: number;
    readonly claimIds: readonly string[];
}
export interface CapacityResolutionResult {
    readonly actorId: string;
    readonly actionType?: string | undefined;
    readonly principalEntityId?: string | undefined;
    readonly disposition: CapacityResolutionDisposition;
    readonly primaryCapacity?: ResolvedCapacity | undefined;
    readonly supportedCapacities: readonly ResolvedCapacity[];
    readonly evaluatedClaims: readonly EvaluatedCapacityClaim[];
    readonly reasons: readonly string[];
    readonly ruleIds: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const CAPACITY_RESOLUTION_RULES: readonly SourceAuthorityRule[];
export declare function resolveCapacity(input: {
    actorId: string;
    claims: readonly CapacityClaim[];
    actionType?: string;
    principalEntityId?: string;
    rules?: readonly SourceAuthorityRule[];
    minimumResolutionScore?: number;
}): CapacityResolutionResult;
export declare function capacityResolutionToFinding(result: CapacityResolutionResult): Finding;
//# sourceMappingURL=capacity-resolution.d.ts.map