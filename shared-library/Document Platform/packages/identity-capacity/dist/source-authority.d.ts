import type { ProvenanceLevel, SourceRef } from "@mailmypdf/intelligence";
export type SourceAuthorityTier = "authoritative" | "strong" | "supporting" | "weak" | "unusable";
export type SourceType = "public-organic-record" | "official-registry-record" | "government-issued-id" | "recorded-title" | "court-order" | "organizational-document" | "executed-contract" | "tax-record" | "bank-record" | "agency-notice" | "correspondence" | "invoice" | "website" | "user-statement" | "ai-inference" | "other";
export interface AuthoritySource {
    readonly id: string;
    readonly sourceType: SourceType;
    readonly provenanceLevel: ProvenanceLevel;
    readonly issuer?: string | undefined;
    readonly jurisdiction?: string | undefined;
    readonly effectiveAt?: string | undefined;
    readonly sourceRefs?: readonly SourceRef[] | undefined;
}
export interface SourceAuthorityContext {
    readonly purpose: string;
    readonly jurisdiction?: string | undefined;
    readonly entityType?: string | undefined;
    readonly asOf?: string | undefined;
}
export interface SourceAuthorityRule {
    readonly id: string;
    readonly purpose: string;
    readonly sourceTypes: readonly SourceType[];
    readonly score: number;
    readonly jurisdictions?: readonly string[] | undefined;
    readonly entityTypes?: readonly string[] | undefined;
    readonly reason: string;
}
export interface SourceAuthorityEvaluation {
    readonly sourceId: string;
    readonly score: number;
    readonly tier: SourceAuthorityTier;
    readonly matchedRuleId?: string | undefined;
    readonly reasons: readonly string[];
    readonly requiresHumanReview: boolean;
}
export declare const DEFAULT_SOURCE_AUTHORITY_RULES: readonly SourceAuthorityRule[];
export declare function evaluateSourceAuthority(input: {
    source: AuthoritySource;
    context: SourceAuthorityContext;
    rules?: readonly SourceAuthorityRule[];
}): SourceAuthorityEvaluation;
//# sourceMappingURL=source-authority.d.ts.map