/**
 * Geographic Jurisdiction Identification
 *
 * Determines: state, county, municipality, agency, department, program, property type
 * with confidence scoring and jurisdictional validation.
 *
 * CRITICAL: Do NOT automatically assume that "McKinleyville" determines the exact
 * enforcing jurisdiction. McKinleyville is unincorporated — it could be
 * Humboldt County, an incorporated city, another agency, or another governing body.
 *
 * If the jurisdiction cannot be confidently resolved: STOP jurisdiction-specific conclusions.
 */
export type JurisdictionLevel = 'state' | 'county' | 'municipality' | 'special_district' | 'unknown';
export interface GeographicJurisdiction {
    state: string;
    county?: string;
    municipality?: string;
    agency: string;
    department?: string;
    program?: string;
    level: JurisdictionLevel;
    isIncorporated: boolean;
    resolved: boolean;
    confidence: number;
    reason?: string;
}
export declare function identifyGeographicJurisdiction(input: {
    locationName?: string;
    countyName?: string;
    agencyName?: string;
    noticeText?: string;
}): GeographicJurisdiction;
export declare function canMakeJurisdictionalConclusions(jurisdiction: GeographicJurisdiction): boolean;
export declare function validateJurisdictionForCodeEnforcement(jurisdiction: GeographicJurisdiction): {
    valid: boolean;
    blockers: string[];
    warnings: string[];
};
//# sourceMappingURL=geographic-jurisdiction.d.ts.map