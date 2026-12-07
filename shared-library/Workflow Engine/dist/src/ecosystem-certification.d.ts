export type EcosystemStatus = "catalog" | "domain-ready" | "executable" | "gold";
export type EcosystemCertification = {
    repo: string;
    workflow: string;
    engine: "document-action" | "dispute" | "records" | "appeal" | "jurisdictional";
    status: EcosystemStatus;
    executableCapabilities: readonly string[];
    blockedBy: readonly string[];
    evidence: readonly string[];
};
export declare const ECOSYSTEM_CERTIFICATIONS: readonly EcosystemCertification[];
export declare function getEcosystemCertification(repo: string, workflow: string): EcosystemCertification | undefined;
export declare function isEcosystemExecutable(entry: EcosystemCertification): boolean;
export declare function isEcosystemGold(entry: EcosystemCertification): boolean;
export type CertificationInvariant = {
    repo: string;
    workflow: string;
    valid: boolean;
    reasons: string[];
};
/**
 * Validate the ledger itself. This prevents certification metadata from
 * becoming less trustworthy than the underlying workflow evidence.
 */
export declare function validateEcosystemCertificationLedger(entries?: readonly EcosystemCertification[]): CertificationInvariant[];
//# sourceMappingURL=ecosystem-certification.d.ts.map