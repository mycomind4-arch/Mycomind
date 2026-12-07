import type { AppealGround } from "./ground.js";
import type { Evidence } from "./evidence.js";
import type { Confidence, XRayResult } from "./xray.js";
export interface GroundAttack {
    id: string;
    groundId: string;
    groundClaim: string;
    challenge: string;
    whatWouldDefeat: string;
    evidenceNeeded: {
        strong: string;
        moderate: string;
        weak: string;
    };
    status: "open" | "mitigated" | "unmitigated";
    severity: "critical" | "serious" | "moderate";
    createdAt: string;
}
export type ComponentStatus = "strong" | "moderate" | "needs_verification" | "gap" | "clear";
export interface StrengthComponent {
    label: string;
    status: ComponentStatus;
    detail: string;
}
export interface GroundStrengthProfile {
    groundId: string;
    groundClaim: string;
    score: number;
    components: StrengthComponent[];
    assessment: "well_supported" | "needs_clarification" | "potentially_vulnerable";
    whatCouldChangeIt: string;
}
export interface WeakestLink {
    title: string;
    description: string;
    relatedGroundId?: string;
    relatedGapId?: string;
    relatedFindingId?: string;
    severity: "critical" | "serious" | "moderate";
    fixAction: string;
    fixTarget: "evidence" | "grounds" | "draft" | "timeline";
}
export interface AssessmentSensitivity {
    findingId: string;
    currentAssessment: string;
    whatCouldChangeIt: string;
    confidence: Confidence;
}
export type DraftVulnType = "exaggeration" | "unsupported_claim" | "factual_error" | "missing_qualifier" | "contradiction";
export interface DraftVulnerability {
    id: string;
    type: DraftVulnType;
    quote: string;
    issue: string;
    whyItMatters: string;
    recommendedRevision: string;
    status: "pending" | "applied" | "dismissed";
}
export interface StressTestResult {
    id: string;
    groundAttacks: GroundAttack[];
    strengthProfiles: GroundStrengthProfile[];
    weakestLink: WeakestLink | null;
    assessmentSensitivities: AssessmentSensitivity[];
    draftVulnerabilities: DraftVulnerability[];
    summary: {
        totalArguments: number;
        wellSupported: number;
        needClarification: number;
        vulnerable: number;
        overallScore: number;
    };
    testedAt: string;
}
export declare function runStressTest(grounds: AppealGround[], evidence: Evidence[], draft: string, xrayResult: XRayResult | null): StressTestResult;
export declare function updateAttackStatus(result: StressTestResult, attackId: string, status: GroundAttack["status"]): StressTestResult;
export declare function updateDraftVulnerability(result: StressTestResult, vulnerabilityId: string, status: "applied" | "dismissed"): StressTestResult;
export declare function applyDraftRevision(draft: string, vulnerability: DraftVulnerability): string;
export declare function applyAllRevisions(draft: string, vulnerabilities: DraftVulnerability[]): string;
//# sourceMappingURL=stress-test.d.ts.map