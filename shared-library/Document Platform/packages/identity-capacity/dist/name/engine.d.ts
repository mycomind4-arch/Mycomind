export type NameKind = "person" | "organization" | "trust" | "estate" | "trade-name" | "unknown";
export type AuthorityLevel = "authoritative" | "official" | "supporting" | "user-provided" | "unknown";
export interface NameSourceMetadata {
    sourceId?: string;
    sourceType?: string;
    authorityLevel?: AuthorityLevel;
    jurisdiction?: string;
    observedAt?: string;
}
export type PersonSuffix = "JR" | "SR" | "II" | "III" | "IV" | "V";
export interface NormalizedName {
    /** Exact incoming value. */
    raw: string;
    /** Unicode/spacing normalized while preserving meaningful display form. */
    display: string;
    /** Primary party name after separating DBA and representative-capacity text. */
    primaryName: string;
    kind: NameKind;
    suffix?: PersonSuffix;
    /**
     * Textual capacity hints only.
     *
     * Example:
     * "John Smith, Trustee" -> ["trustee"]
     *
     * This DOES NOT establish that John is actually trustee.
     */
    capacityHints: string[];
    /**
     * Example:
     * "John Smith DBA Smith Welding"
     *
     * primaryName = "John Smith"
     * tradeName = "Smith Welding"
     */
    tradeName?: string;
    organizationDesignator?: string;
    /**
     * Conservative comparison key.
     *
     * This is NOT a legally authoritative name.
     */
    strictKey: string;
    /**
     * More permissive matching/search key.
     *
     * Never use this as a filing name.
     */
    relaxedKey: string;
    /**
     * Diacritic-insensitive key for discovery/search.
     */
    foldedKey: string;
    tokens: string[];
    source?: NameSourceMetadata;
}
export type NameSearchVariantReason = "source-preserved" | "normalized" | "punctuation-variant" | "middle-initial" | "middle-omitted" | "suffix-omitted" | "organization-designator" | "trade-name";
export interface NameSearchVariant {
    value: string;
    reason: NameSearchVariantReason;
    /**
     * Search variants must never automatically become filing names.
     */
    purpose: "search-only" | "source-preserved";
}
export type NameComparisonDisposition = "same-normalized-form" | "likely-name-variant" | "possible-name-variant" | "different-name" | "insufficient";
export interface NameComparison {
    disposition: NameComparisonDisposition;
    /**
     * Confidence in the NAME comparison only.
     *
     * This does not establish that two records identify
     * the same legal person or entity.
     */
    confidence: number;
    reasons: string[];
    left: NormalizedName;
    right: NormalizedName;
}
export declare function normalizeName(input: string, source?: NameSourceMetadata): NormalizedName;
export declare function compareNames(leftInput: string | NormalizedName, rightInput: string | NormalizedName): NameComparison;
export declare function generateSearchVariants(input: string | NormalizedName): NameSearchVariant[];
/**
 * Privacy-safe diagnostic object.
 *
 * Deliberately omits raw/display name.
 */
export declare function safeNameDebugSummary(name: NormalizedName): {
    kind: NameKind;
    tokenCount: number;
    hasSuffix: boolean;
    hasTradeName: boolean;
    organizationDesignator: string | null;
    capacityHints: string[];
    sourceType: string | null;
    authorityLevel: AuthorityLevel | null;
};
//# sourceMappingURL=engine.d.ts.map