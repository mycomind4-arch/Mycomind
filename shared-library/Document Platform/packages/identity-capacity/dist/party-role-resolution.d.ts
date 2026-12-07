import { type Finding } from "@mailmypdf/intelligence";
import type { ObligationResolutionResult } from "./obligation-resolution.js";
import type { OwnershipRightsResult } from "./ownership-rights.js";
import type { CapacityResolutionResult } from "./capacity-resolution.js";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type PartyRole = "creditor" | "obligor" | "debtor" | "secured-party" | "owner" | "collateral-owner" | "guarantor" | "assignor" | "assignee" | "principal" | "agent" | "claimant" | "respondent" | "trustee" | "executor" | "administrator" | "manager" | "member" | "officer" | "other";
export type PartyRoleEffect = "supports" | "contradicts";
export type PartyRoleResolutionDisposition = "resolved" | "resolved-multiple-roles" | "resolved-with-conflict" | "human-review-required" | "insufficient-evidence";
export interface PartyRoleClaim {
    readonly id: string;
    readonly subjectEntityId: string;
    readonly role: PartyRole;
    readonly domain: string;
    readonly relatedObjectId?: string | undefined;
    readonly effect: PartyRoleEffect;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly reason?: string | undefined;
}
export interface EvaluatedPartyRoleClaim {
    readonly claim: PartyRoleClaim;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
}
export interface ResolvedPartyRole {
    readonly subjectEntityId: string;
    readonly role: PartyRole;
    readonly domain: string;
    readonly relatedObjectId?: string | undefined;
    readonly confidence: number;
    readonly supportingClaimIds: readonly string[];
    readonly contradictingClaimIds: readonly string[];
}
export interface PartyRoleResolutionResult {
    readonly subjectEntityId: string;
    readonly domain: string;
    readonly relatedObjectId?: string | undefined;
    readonly disposition: PartyRoleResolutionDisposition;
    readonly roles: readonly ResolvedPartyRole[];
    readonly evaluatedClaims: readonly EvaluatedPartyRoleClaim[];
    readonly conflicts: readonly string[];
    readonly reasons: readonly string[];
    readonly ruleIds: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const PARTY_ROLE_RULES: readonly SourceAuthorityRule[];
export declare function resolvePartyRoles(input: {
    subjectEntityId: string;
    domain: string;
    relatedObjectId?: string;
    claims: readonly PartyRoleClaim[];
    rules?: readonly SourceAuthorityRule[];
    strongEvidenceThreshold?: number;
}): PartyRoleResolutionResult;
export declare function partyRoleClaimsFromObligation(result: ObligationResolutionResult, domain?: string): PartyRoleClaim[];
export declare function partyRoleClaimsFromOwnership(result: OwnershipRightsResult, domain?: string): PartyRoleClaim[];
export declare function partyRoleClaimsFromCapacity(result: CapacityResolutionResult, domain?: string): PartyRoleClaim[];
export declare function partyRoleResolutionToFinding(result: PartyRoleResolutionResult): Finding;
//# sourceMappingURL=party-role-resolution.d.ts.map