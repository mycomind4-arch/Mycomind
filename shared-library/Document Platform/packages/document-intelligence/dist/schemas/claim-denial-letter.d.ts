/**
 * Canonical extraction schema for insurance/benefit claim-denial documents.
 *
 * The field set is promoted from the mature Appeal Mail insurance document
 * pack. Every non-null extracted value requires source evidence by default;
 * fields that are not present in the source stay null rather than being
 * inferred from general insurance knowledge.
 */
export declare const claimDenialLetterSchema: Readonly<import("../extraction-schema.js").DocumentExtractionSchema>;
export declare const CLAIM_DENIAL_EXTRACTION_SCHEMA_ID: string;
