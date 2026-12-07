import { type SourceRef } from "@mailmypdf/documents";
import { type TimelineEvent as CoreTimelineEvent } from "../timeline.js";
import { type DeadlineResult } from "../deadline.js";
import type { Decision } from "./decision.js";
import type { GroundType } from "./ground.js";
import type { XRayFinding } from "./xray.js";
/** Appeal-specific interpretation layered on the shared timeline engine. */
export type AppealEventCategory = "application" | "submission" | "correspondence" | "hearing" | "decision" | "deadline" | "agency_action" | "user_action" | "other";
export declare const APPEAL_EVENT_CATEGORY_LABELS: Record<AppealEventCategory, string>;
export interface AppealTimelineDocument {
    id: string;
    name: string;
    text: string;
    pageCount: number;
    isDecision: boolean;
    role: "decision" | "evidence" | "correspondence" | "supporting" | "unknown";
}
export interface AppealTimelineEvent extends CoreTimelineEvent {
    readonly category: AppealEventCategory;
    readonly sources: readonly SourceRef[];
    readonly quote?: string;
    readonly relatedFindingId?: string;
    readonly userConfirmed: boolean;
    readonly isDeadline: boolean;
}
export interface AppealTimelineConflict {
    id: string;
    title: string;
    eventIds: string[];
    claims: Array<{
        source: SourceRef;
        text: string;
        date: string;
    }>;
    whyItMatters: string;
    suggestedGroundType: GroundType;
    suggestedClaim: string;
    status: "open" | "resolved" | "added_to_appeal";
    alternativeExplanations: string[];
    relatedFindingId?: string;
    createdAt: string;
}
export interface AppealTimelineGap {
    fromDate: string;
    toDate: string;
    daysUnaccounted: number;
    significance: "high" | "medium" | "low";
    potentiallyUsefulRecords: string[];
}
export interface AppealDeadlineAssessment {
    deadlineDate: string | null;
    source: "document_extracted" | "user_provided" | "rule_derived" | "unknown";
    daysRemaining: number | null;
    hasPassed: boolean;
    isReliable: boolean;
    warning?: string;
    statedAppealPeriod?: string;
    computed?: DeadlineResult;
    conflictingDates: string[];
}
export interface AppealTimelineResult {
    caseId: string;
    events: AppealTimelineEvent[];
    conflicts: AppealTimelineConflict[];
    gaps: AppealTimelineGap[];
    deadline: AppealDeadlineAssessment;
    summary: {
        totalEvents: number;
        documented: number;
        userReported: number;
        inferred: number;
        conflictingGroups: number;
        totalGaps: number;
        dateRangeStart: string | null;
        dateRangeEnd: string | null;
    };
    builtAt: string;
}
export interface BuildAppealTimelineInput {
    caseId: string;
    documents: AppealTimelineDocument[];
    decision: Decision;
    xrayFindings?: XRayFinding[];
    userEvents?: Array<{
        date?: string;
        description: string;
        category?: AppealEventCategory;
    }>;
    today?: string;
}
export declare function buildAppealTimeline(input: BuildAppealTimelineInput): AppealTimelineResult;
export declare function explainAppealTimelineConflict(conflict: AppealTimelineConflict): string[];
export declare function appealTimelineConflictToGround(conflict: AppealTimelineConflict): {
    type: GroundType;
    claim: string;
    source: string;
};
//# sourceMappingURL=timeline.d.ts.map