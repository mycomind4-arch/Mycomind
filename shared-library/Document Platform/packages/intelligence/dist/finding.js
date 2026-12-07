/**
 * @mailmypdf/intelligence — Finding model.
 *
 * A Finding is a derived conclusion based on facts, evidence, contradictions,
 * and entities. It represents an interpretation, not raw data.
 *
 * Finding ≠ Fact: a fact asserts something; a finding derives a conclusion from facts.
 * Finding ≠ Evidence: evidence links claims to sources; a finding interprets evidence.
 * Finding ≠ Contradiction: a contradiction records a conflict; a finding may be
 *   weakened or motivated by that conflict.
 *
 * A Finding preserves its COMPLETE derivation chain:
 *   - factIds: which facts it was derived from
 *   - evidenceIds: which evidence supports it
 *   - contradictionIds: which contradictions affect it
 *   - entityIds: which entities it concerns
 *
 * AI may PROPOSE findings (provenance: ai_inferred) but must NOT establish them
 * as authoritative. Human review is required for verification.
 */
import { createId, confidence as mkConfidence, validateNonEmpty, validateMaxLength, ok, err, ValidationError, } from "@mailmypdf/core";
import { createProvenance, verifyProvenance } from "./provenance.js";
export const ALL_FINDING_SEVERITIES = [
    "critical",
    "major",
    "minor",
    "info",
];
export const FINDING_SEVERITY_WEIGHT = {
    critical: 4,
    major: 3,
    minor: 2,
    info: 1,
};
// ═══════════════════════════════════════════════════════════════════════════════
// RESOURCE LIMITS
// ═══════════════════════════════════════════════════════════════════════════════
export const MAX_FINDING_TYPE_LENGTH = 100;
export const MAX_FINDING_EXPLANATION_LENGTH = 3000;
export const MAX_RECOMMENDED_ACTION_LENGTH = 1000;
export const MAX_DERIVATION_REFS = 50;
export function createFinding(input) {
    const typeCheck = validateNonEmpty(input.findingType, "findingType");
    if (!typeCheck.ok)
        throw typeCheck.error;
    const typeLen = validateMaxLength(input.findingType, "findingType", MAX_FINDING_TYPE_LENGTH);
    if (!typeLen.ok)
        throw typeLen.error;
    if (!ALL_FINDING_SEVERITIES.includes(input.severity)) {
        throw new Error(`Invalid finding severity: ${input.severity}`);
    }
    if (input.explanation !== undefined) {
        const explLen = validateMaxLength(input.explanation, "explanation", MAX_FINDING_EXPLANATION_LENGTH);
        if (!explLen.ok)
            throw explLen.error;
    }
    if (input.recommendedAction !== undefined) {
        const actLen = validateMaxLength(input.recommendedAction, "recommendedAction", MAX_RECOMMENDED_ACTION_LENGTH);
        if (!actLen.ok)
            throw actLen.error;
    }
    // Limit derivation references to prevent resource exhaustion
    if (input.factIds && input.factIds.length > MAX_DERIVATION_REFS) {
        throw new Error(`Finding factIds exceeds ${MAX_DERIVATION_REFS} references`);
    }
    if (input.evidenceIds && input.evidenceIds.length > MAX_DERIVATION_REFS) {
        throw new Error(`Finding evidenceIds exceeds ${MAX_DERIVATION_REFS} references`);
    }
    if (input.contradictionIds && input.contradictionIds.length > MAX_DERIVATION_REFS) {
        throw new Error(`Finding contradictionIds exceeds ${MAX_DERIVATION_REFS} references`);
    }
    if (input.entityIds && input.entityIds.length > MAX_DERIVATION_REFS) {
        throw new Error(`Finding entityIds exceeds ${MAX_DERIVATION_REFS} references`);
    }
    const prov = createProvenance(input.provenance);
    const now = new Date().toISOString();
    const conf = mkConfidence(input.confidence ?? 0.6);
    const id = createId(input.id ?? crypto.randomUUID());
    return {
        id,
        findingType: input.findingType,
        severity: input.severity,
        status: "active",
        factIds: (input.factIds ?? []).map(createId),
        evidenceIds: (input.evidenceIds ?? []).map(createId),
        contradictionIds: (input.contradictionIds ?? []).map(createId),
        entityIds: (input.entityIds ?? []).map(createId),
        explanation: input.explanation,
        recommendedAction: input.recommendedAction,
        provenance: prov,
        confidence: conf,
        verified: prov.level === "human_verified",
        createdAt: now,
        updatedAt: now,
    };
}
// ── Verification ──────────────────────────────────────────────────────────────
export function verifyFinding(finding, verifiedBy) {
    return {
        ...finding,
        provenance: verifyProvenance(finding.provenance, verifiedBy),
        verified: true,
        updatedAt: new Date().toISOString(),
    };
}
// ── Supersession ──────────────────────────────────────────────────────────────
export function supersedeFinding(old, replacement) {
    if (old.findingType !== replacement.findingType) {
        throw new Error("Cannot supersede a finding with a different finding type");
    }
    return {
        old: {
            ...old,
            status: "superseded",
            supersededBy: replacement.id,
            updatedAt: new Date().toISOString(),
        },
        updated: replacement,
    };
}
// ── Retraction ────────────────────────────────────────────────────────────────
export function retractFinding(finding) {
    return { ...finding, status: "retracted", updatedAt: new Date().toISOString() };
}
// ── Validation ────────────────────────────────────────────────────────────────
export function validateFinding(f) {
    if (!f.findingType || f.findingType.trim().length === 0) {
        return err(new ValidationError("Finding findingType must not be empty"));
    }
    if (f.findingType.length > MAX_FINDING_TYPE_LENGTH) {
        return err(new ValidationError(`Finding findingType exceeds ${MAX_FINDING_TYPE_LENGTH} chars`));
    }
    if (!ALL_FINDING_SEVERITIES.includes(f.severity)) {
        return err(new ValidationError(`Invalid finding severity: ${f.severity}`));
    }
    if (f.explanation !== undefined && f.explanation.length > MAX_FINDING_EXPLANATION_LENGTH) {
        return err(new ValidationError(`Finding explanation exceeds ${MAX_FINDING_EXPLANATION_LENGTH} chars`));
    }
    if (f.recommendedAction !== undefined && f.recommendedAction.length > MAX_RECOMMENDED_ACTION_LENGTH) {
        return err(new ValidationError(`Finding recommendedAction exceeds ${MAX_RECOMMENDED_ACTION_LENGTH} chars`));
    }
    if (f.factIds.length > MAX_DERIVATION_REFS) {
        return err(new ValidationError(`Finding factIds exceeds ${MAX_DERIVATION_REFS} references`));
    }
    if (f.evidenceIds.length > MAX_DERIVATION_REFS) {
        return err(new ValidationError(`Finding evidenceIds exceeds ${MAX_DERIVATION_REFS} references`));
    }
    if (f.contradictionIds.length > MAX_DERIVATION_REFS) {
        return err(new ValidationError(`Finding contradictionIds exceeds ${MAX_DERIVATION_REFS} references`));
    }
    if (f.entityIds.length > MAX_DERIVATION_REFS) {
        return err(new ValidationError(`Finding entityIds exceeds ${MAX_DERIVATION_REFS} references`));
    }
    return ok(undefined);
}
// ── Queries ───────────────────────────────────────────────────────────────────
export function isFindingActive(f) { return f.status === "active"; }
export function isFindingSuperseded(f) { return f.status === "superseded"; }
export function isFindingRetracted(f) { return f.status === "retracted"; }
export function isFindingCritical(f) { return f.severity === "critical"; }
export function isFindingMajor(f) { return f.severity === "major"; }
export function isFindingMinor(f) { return f.severity === "minor"; }
export function isFindingInfo(f) { return f.severity === "info"; }
export function findingsForEntity(findings, entityId) {
    return findings.filter((f) => f.status === "active" && f.entityIds.includes(entityId));
}
export function findingsForFact(findings, factId) {
    return findings.filter((f) => f.status === "active" && f.factIds.includes(factId));
}
export function criticalFindings(findings) {
    return findings.filter((f) => f.severity === "critical" && f.status === "active");
}
export function unresolvedFindings(findings) {
    return findings.filter((f) => f.status === "active" && !f.verified);
}
// ── Sorting ──────────────────────────────────────────────────────────────────
export function sortFindingsBySeverity(findings) {
    return [...findings].sort((a, b) => FINDING_SEVERITY_WEIGHT[b.severity] - FINDING_SEVERITY_WEIGHT[a.severity]);
}
export function sortFindingsByConfidence(findings) {
    return [...findings].sort((a, b) => b.confidence - a.confidence);
}
//# sourceMappingURL=finding.js.map