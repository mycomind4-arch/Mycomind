export type AttestationStatement = {
    id: string;
    text: string;
    required: boolean;
};
export type ArtifactBinding = {
    kind: "packet" | "form" | "draft" | "document" | "other";
    id: string;
    sha256: string;
};
export type WorkflowAttestation = {
    attestationId: string;
    matterId: string;
    workflowId: string;
    userId: string;
    acceptedStatementIds: readonly string[];
    statements: readonly AttestationStatement[];
    artifact?: ArtifactBinding;
    typedName?: string;
    method: "checkbox" | "typed_name" | "external_signature";
    attestedAt: string;
};
export declare function createWorkflowAttestation(input: {
    attestationId: string;
    matterId: string;
    workflowId: string;
    userId: string;
    statements: readonly AttestationStatement[];
    acceptedStatementIds: readonly string[];
    artifact?: ArtifactBinding;
    typedName?: string;
    method?: WorkflowAttestation["method"];
    attestedAt?: string;
}): WorkflowAttestation;
export declare function assertAttestationMatchesArtifact(attestation: WorkflowAttestation, artifact: ArtifactBinding): void;
//# sourceMappingURL=attestation.d.ts.map