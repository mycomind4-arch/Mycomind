import { type Finding } from "@mailmypdf/intelligence";
import { type AuthoritySource, type SourceAuthorityEvaluation, type SourceAuthorityRule } from "./source-authority.js";
export type AssetInterestType = "exclusive-owner" | "co-owner" | "recorded-owner" | "beneficial-owner" | "rights-holder" | "lessee" | "possessor" | "controller" | "custodian" | "secured-interest-holder" | "other";
export type OwnershipClaimEffect = "supports" | "contradicts";
export type OwnershipRightsDisposition = "resolved" | "resolved-multiple-interests" | "resolved-with-conflict" | "human-review-required" | "insufficient-evidence";
export interface AssetInterestClaim {
    readonly id: string;
    readonly assetId: string;
    readonly holderEntityId: string;
    readonly interestType: AssetInterestType;
    readonly effect: OwnershipClaimEffect;
    readonly source: AuthoritySource;
    readonly confidence?: number | undefined;
    readonly share?: number | undefined;
    readonly effectiveAt?: string | undefined;
    readonly reason?: string | undefined;
}
export interface EvaluatedAssetInterestClaim {
    readonly claim: AssetInterestClaim;
    readonly sourceAuthority: SourceAuthorityEvaluation;
    readonly combinedScore: number;
    readonly issues: readonly string[];
}
export interface ResolvedAssetInterest {
    readonly assetId: string;
    readonly holderEntityId: string;
    readonly interestType: AssetInterestType;
    readonly confidence: number;
    readonly share?: number | undefined;
    readonly supportingClaimIds: readonly string[];
    readonly contradictingClaimIds: readonly string[];
}
export interface OwnershipRightsResult {
    readonly assetId: string;
    readonly disposition: OwnershipRightsDisposition;
    readonly interests: readonly ResolvedAssetInterest[];
    readonly evaluatedClaims: readonly EvaluatedAssetInterestClaim[];
    readonly conflicts: readonly string[];
    readonly reasons: readonly string[];
    readonly ruleIds: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const OWNERSHIP_RIGHTS_RULES: readonly SourceAuthorityRule[];
export declare function resolveOwnershipRights(input: {
    assetId: string;
    claims: readonly AssetInterestClaim[];
    rules?: readonly SourceAuthorityRule[];
    strongEvidenceThreshold?: number;
}): OwnershipRightsResult;
export declare function ownershipRightsToFinding(result: OwnershipRightsResult): Finding;
//# sourceMappingURL=ownership-rights.d.ts.map