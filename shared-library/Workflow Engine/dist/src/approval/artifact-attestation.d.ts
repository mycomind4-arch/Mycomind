export type AttestationMethod = "checkbox" | "typed_name" | "external_signature";
export type AttestationArtifactBinding = {
    kind: "draft" | "form" | "packet" | "other";
    id: string;
    sha256: string;
};
export type AttestationSigner = {
    userId: string;
    role: "owner" | "claimant" | "representative" | "authorized_signer";
    typedName?: string;
};
export type ArtifactAttestation = {
    id: string;
    ownerId: string;
    matterId: string;
    workflowId: string;
    statementId: string;
    statementVersion: string;
    statement: string;
    method: AttestationMethod;
    signer: AttestationSigner;
    artifact: AttestationArtifactBinding;
    acceptedAt: string;
    externalSignatureId?: string;
    metadata?: Readonly<Record<string, unknown>>;
};
export type CreateArtifactAttestationInput = Omit<ArtifactAttestation, "id" | "acceptedAt"> & {
    id?: string;
    acceptedAt?: string;
};
export declare function createArtifactAttestation(input: CreateArtifactAttestationInput): ArtifactAttestation;
export declare function attestationMatchesArtifact(attestation: ArtifactAttestation, artifact: AttestationArtifactBinding): boolean;
export type RequiredAttestation = {
    statementId: string;
    statementVersion: string;
    artifactKind: AttestationArtifactBinding["kind"];
};
export declare function missingRequiredAttestations(attestations: readonly ArtifactAttestation[], required: readonly RequiredAttestation[], artifact: AttestationArtifactBinding): RequiredAttestation[];
export declare function hasRequiredAttestations(attestations: readonly ArtifactAttestation[], required: readonly RequiredAttestation[], artifact: AttestationArtifactBinding): boolean;
export declare function assertRequiredAttestations(attestations: readonly ArtifactAttestation[], required: readonly RequiredAttestation[], artifact: AttestationArtifactBinding): void;
//# sourceMappingURL=artifact-attestation.d.ts.map