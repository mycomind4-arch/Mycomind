/**
 * Deterministic name normalization.
 *
 * IMPORTANT: this module compares NAME FORMS. It does not establish that two
 * records describe the same legal person or entity.
 */
export type NameKindHint = "person" | "organization" | "unknown";
export type NameComparisonDisposition = "same-normalized-form" | "likely-name-variant" | "possible-name-variant" | "different-name" | "insufficient";
export interface NormalizedName {
    readonly raw: string;
    readonly displayForm: string;
    readonly primaryName: string;
    readonly legalForm: string;
    readonly comparisonKey: string;
    readonly tokens: readonly string[];
    readonly suffix?: string | undefined;
    readonly organizationDesignator?: string | undefined;
    readonly capacityHints: readonly string[];
    readonly tradeName?: string | undefined;
    readonly kindHint: NameKindHint;
    readonly searchVariants: readonly string[];
}
export interface NameComparison {
    readonly disposition: NameComparisonDisposition;
    readonly confidence: number;
    readonly reasons: readonly string[];
    readonly left: NormalizedName;
    readonly right: NormalizedName;
}
export declare function normalizeName(raw: string): NormalizedName;
export declare function compareNormalizedNames(leftInput: string | NormalizedName, rightInput: string | NormalizedName): NameComparison;
//# sourceMappingURL=name-normalization.d.ts.map