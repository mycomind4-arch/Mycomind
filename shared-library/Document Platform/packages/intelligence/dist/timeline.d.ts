/**
 * @mailmypdf/intelligence — Timeline Engine.
 *
 * A TimelineEvent is a temporal projection of existing intelligence.
 * It adds the temporal dimension: when things happened, how precisely
 * we know the date, and whether sources conflict.
 *
 * Architecture:
 *   Source Document → SourceRef → Fact → TimelineEvent → Timeline
 *
 * TimelineEvent is NOT a copy of Fact. It links to the underlying fact
 * via factId and adds temporal metadata: date precision, ordering, and
 * integrity classification that Fact alone doesn't provide.
 *
 * Two orthogonal dimensions:
 *   datePrecision: how precisely do we know the DATE? (exact, approximate, range, unknown, inferred)
 *   integrity: how trustworthy is the SOURCE? (documented, user_reported, inferred, conflicting, unknown)
 *
 * These are intentionally separate:
 *   - A document can say "hearing was in early March" → approximate + documented
 *   - An AI can infer "hearing was likely on March 20" → exact + inferred
 *   - A user can report "hearing was March 20" → exact + user_reported
 *
 * The system NEVER forces uncertain dates into false precision.
 * Unknown dates stay unknown. Approximate dates stay approximate.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
export type DatePrecision = "exact" | "approximate" | "range" | "unknown" | "inferred";
export declare const ALL_DATE_PRECISIONS: readonly DatePrecision[];
export type EventIntegrity = "documented" | "user_reported" | "inferred" | "conflicting" | "unknown";
export declare const ALL_EVENT_INTEGRITIES: readonly EventIntegrity[];
export declare const INTEGRITY_STRENGTH: Readonly<Record<EventIntegrity, number>>;
export interface TimelineEvent extends IntelligenceObject {
    /** The case or entity this event belongs to */
    readonly caseId: string;
    /** What happened (open-ended — verticals define their own) */
    readonly eventType: string;
    /** Primary date (ISO 8601, or empty if unknown) */
    readonly date: string;
    /** End date for ranges (only used when datePrecision = "range") */
    readonly dateEnd?: string | undefined;
    /** How precisely do we know the date? */
    readonly datePrecision: DatePrecision;
    /** How trustworthy is the source? */
    readonly integrity: EventIntegrity;
    /** Optional human-readable description */
    readonly description?: string | undefined;
    /** Reference to the Fact this event was derived from */
    readonly factId?: PlatformId | undefined;
    /** If conflicting, reference to the Contradiction that records the date conflict */
    readonly contradictionId?: PlatformId | undefined;
    readonly status: "active" | "retracted";
}
export declare const MAX_EVENT_TYPE_LENGTH = 100;
export declare const MAX_DESCRIPTION_LENGTH = 2000;
export declare const MAX_CASE_ID_LENGTH = 200;
export declare const MAX_EVENTS_FOR_TIMELINE = 500;
export declare const MAX_DATE_LENGTH = 30;
export interface CreateTimelineEventInput {
    id?: string;
    caseId: string;
    eventType: string;
    date?: string;
    dateEnd?: string;
    datePrecision?: DatePrecision;
    integrity?: EventIntegrity;
    description?: string;
    factId?: string;
    contradictionId?: string;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        modelId?: string;
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export declare function createTimelineEvent(input: CreateTimelineEventInput): TimelineEvent;
export declare function verifyTimelineEvent(event: TimelineEvent, verifiedBy: string): TimelineEvent;
export declare function retractTimelineEvent(event: TimelineEvent): TimelineEvent;
export declare function validateTimelineEvent(e: TimelineEvent): Result<void, ValidationError>;
/**
 * Deterministic event identity hash.
 *
 * Two events are considered potential duplicates if they share the same
 * (caseId + eventType + date + dateEnd) tuple. Description is intentionally
 * excluded — the same event may be described differently across sources.
 *
 * This is a probabilistic identity: same hash does NOT guarantee they are
 * the same event (different events of the same type can happen on the same
 * day). Consumers must use human review for final deduplication decisions.
 *
 * Migration path: future versions may incorporate document/source identity
 * or entity references into the hash for stronger deduplication.
 */
export declare function eventIdentityHash(e: TimelineEvent): string;
/**
 * Find potential duplicate events (same identity hash).
 * Returns groups of events that MAY be duplicates.
 * Does NOT auto-merge — human review is required.
 */
export declare function findDuplicateEvents(events: readonly TimelineEvent[]): TimelineEvent[][];
export interface Timeline {
    readonly caseId: string;
    readonly events: readonly TimelineEvent[];
}
export declare function createTimeline(caseId: string, events: readonly TimelineEvent[]): Timeline;
export declare function activeEvents(timeline: Timeline): TimelineEvent[];
/**
 * Sort events chronologically. Ordering is deterministic and stable:
 *   1. Known dates sorted by ISO date string comparison
 *   2. Date ranges sorted by start date
 *   3. Unknown dates go last
 *   4. Same-date events sorted by eventType for stability
 *
 * Does NOT invent ordering when evidence can't establish it.
 * Events with unknown dates remain in their original relative order at the end.
 */
export declare function sortedByDate(timeline: Timeline): TimelineEvent[];
export declare function eventsByType(timeline: Timeline, eventType: string): TimelineEvent[];
export declare function eventsOfType(timeline: Timeline, types: readonly string[]): TimelineEvent[];
export interface TimelineGap {
    readonly startDate: string;
    readonly endDate: string;
    readonly daysBetween: number;
}
export declare function detectGaps(timeline: Timeline, maxGapDays?: number): TimelineGap[];
/**
 * Detect events of the same type with different dates.
 * Returns groups of conflicting events. Both sides are preserved.
 *
 * Consumers should link these to the Contradiction model for formal tracking.
 */
export declare function conflictingDates(timeline: Timeline): TimelineEvent[][];
export declare function sortByIntegrity(events: readonly TimelineEvent[]): TimelineEvent[];
export declare function sortByPrecision(events: readonly TimelineEvent[]): TimelineEvent[];
//# sourceMappingURL=timeline.d.ts.map