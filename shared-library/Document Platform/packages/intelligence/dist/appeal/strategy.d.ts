import type { Decision } from "./decision.js";
import type { AppealGround } from "./ground.js";
import type { Evidence } from "./evidence.js";
import type { XRayFinding } from "./xray.js";
import type { StressTestResult } from "./stress-test.js";
export interface GroundStrategy {
    groundId: string;
    groundType: string;
    claim: string;
    priority: "primary" | "secondary" | "supporting";
    evidenceCount: number;
    evidenceLabels: string[];
    hasGaps: boolean;
    gapDescription: string;
    strengthScore: number;
    recommendedAction: string;
}
export interface AppealStrategy {
    grounds: GroundStrategy[];
    strongestGrounds: string[];
    weakerGrounds: string[];
    evidenceGaps: Array<{
        groundId: string;
        description: string;
    }>;
    recommendedOrganization: string[];
    risks: Array<{
        description: string;
        severity: "high" | "medium" | "low";
    }>;
    unresolvedQuestions: string[];
    overallAssessment: string;
    recommendedLength: string;
}
export declare function generateStrategy(decision: Decision, grounds: AppealGround[], evidence: Evidence[], xrayFindings: XRayFinding[], stressTest: StressTestResult | null): AppealStrategy;
//# sourceMappingURL=strategy.d.ts.map