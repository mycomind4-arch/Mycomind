import type { NameCandidateSource, NameResolutionContext, SourceAuthorityAssessment } from "./types";
/**
 * Generic contextual source-authority resolver.
 *
 * This is intentionally conservative.
 * Jurisdiction-specific rule packs may override these defaults.
 */
export declare function assessNameSourceAuthority(source: NameCandidateSource, context: NameResolutionContext): SourceAuthorityAssessment;
/**
 * Deterministic authority ordering utility.
 */
export declare function compareSourceAuthority(left: SourceAuthorityAssessment, right: SourceAuthorityAssessment): number;
/**
 * Returns the highest-ranked assessment.
 */
export declare function strongestSourceAuthority(assessments: SourceAuthorityAssessment[]): SourceAuthorityAssessment | undefined;
//# sourceMappingURL=source-authority.d.ts.map