import type { PostalAddress } from "./index";
export type SubmissionMethod = "postal_mail" | "fax" | "portal" | "email" | "in_person";
export type Jurisdiction = {
    country: string;
    state?: string;
    county?: string;
    city?: string;
};
export type RecipientAuthoritySource = {
    authority: string;
    url: string;
    revision?: string;
    effectiveDate?: string;
    retrievedAt?: string;
};
export type RecipientDestination = {
    id: string;
    agency: string;
    office?: string;
    workflowIds: readonly string[];
    jurisdiction: Jurisdiction;
    methods: readonly SubmissionMethod[];
    postalAddress?: PostalAddress;
    source: RecipientAuthoritySource;
    effectiveFrom?: string;
    effectiveTo?: string;
};
export type RecipientResolutionInput = {
    workflowId: string;
    jurisdiction: Jurisdiction;
    method: SubmissionMethod;
    agency?: string;
    onDate?: string;
};
export declare function createRecipientDirectory<const Entries extends readonly RecipientDestination[]>(entries: Entries): Entries;
export declare function resolveRecipientDestination(directory: readonly RecipientDestination[], input: RecipientResolutionInput): RecipientDestination;
//# sourceMappingURL=recipient-resolution.d.ts.map