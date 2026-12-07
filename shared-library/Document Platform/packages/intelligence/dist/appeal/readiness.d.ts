import type { Decision } from "./decision.js";
import type { AppealGround } from "./ground.js";
import type { Evidence } from "./evidence.js";
import type { StressTestResult } from "./stress-test.js";
import type { XRayResult } from "./xray.js";
export type ReadinessCheckId = "missing_deadline" | "missing_recipient" | "unsupported_claims" | "missing_evidence" | "inconsistent_dates" | "nonexistent_exhibits" | "missing_outcome" | "incomplete_instructions" | "missing_signature" | "unlinked_evidence" | "contradictory_statements" | "incomplete_packet" | "deadline_expired" | "deadline_urgent" | "no_grounds" | "weak_grounds";
export interface ReadinessCheck {
    id: ReadinessCheckId;
    label: string;
    description: string;
    status: "pass" | "warning" | "fail";
    detail?: string;
}
export interface ReadinessReview {
    score: number;
    checks: ReadinessCheck[];
    issuesRequiringAttention: number;
    blockers: ReadinessCheckId[];
    generatedAt: string;
}
export interface AppealRecipient {
    name: string;
    address1: string;
    city: string;
    state: string;
    zip: string;
}
export interface ReadinessReviewInput {
    decision: Decision;
    grounds: AppealGround[];
    evidence: Evidence[];
    draft: string;
    recipient?: AppealRecipient;
    exhibitCount: number;
    hasSignature: boolean;
    xrayResult?: XRayResult | null;
    stressTest?: StressTestResult | null;
}
export declare function runReadinessReview(input: ReadinessReviewInput): ReadinessReview;
//# sourceMappingURL=readiness.d.ts.map