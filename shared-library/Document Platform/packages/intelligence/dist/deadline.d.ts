/**
 * @mailmypdf/intelligence — Deadline Engine.
 *
 * Deadlines are NOT a separate subsystem. They are:
 *   Fact (has_deadline = 2026-09-15)
 *   + TimelineEvent (deadline_expires on 2026-09-15, inferred)
 *   + Rule (60-day appeal deadline from notice date)
 *   + TemporalConstraint (must respond by N days from event X)
 *   + Provenance (rule_derived, ruleId = "60-day-appeal-rule")
 *
 * Architecture boundary:
 *   Platform: Event + Date + Temporal Constraint + Rule Evaluation + Provenance
 *   Vertical: Jurisdiction + Statute/Policy + Rule Definition + Domain interpretation
 *
 * The platform provides the MACHINERY. Verticals provide the RULES.
 * No vertical-specific logic lives here.
 */
import { type PlatformId, type Result, ValidationError } from "@mailmypdf/core";
import type { SourceRef } from "@mailmypdf/documents";
import type { ProvenanceLevel, ProvenanceRecord } from "./provenance.js";
import type { IntelligenceObject } from "./provenance.js";
import type { TimelineEvent } from "./timeline.js";
export type CalendarType = "calendar" | "business";
/**
 * Holiday calendar interface. The platform defines this interface.
 * Verticals provide concrete implementations with jurisdiction-specific holidays.
 * The platform does NOT hardcode any holidays.
 */
export interface HolidayCalendar {
    readonly id: string;
    isHoliday(date: string): boolean;
    holidaysInRange(start: string, end: string): string[];
}
export interface TemporalConstraint {
    /** The event type that triggers the deadline */
    readonly triggerEventType: string;
    /** Number of days from the trigger event */
    readonly days: number;
    /** Calendar type: calendar days or business days */
    readonly calendarType: CalendarType;
    /** Optional holiday calendar ID (vertical-specific) */
    readonly holidayCalendarId?: string | undefined;
}
export declare const MAX_TRIGGER_EVENT_TYPE = 100;
export declare const MAX_DAYS = 3650;
export interface CreateTemporalConstraintInput {
    triggerEventType: string;
    days: number;
    calendarType: CalendarType;
    holidayCalendarId?: string;
}
export declare function createTemporalConstraint(input: CreateTemporalConstraintInput): TemporalConstraint;
export declare function validateTemporalConstraint(c: TemporalConstraint): Result<void, ValidationError>;
export interface DeadlineRule extends IntelligenceObject {
    /** Rule name (e.g., "60-day-appeal-deadline") */
    readonly name: string;
    /** Human-readable description */
    readonly description: string;
    /** The trigger event that starts the clock */
    readonly triggerEventType: string;
    /** Duration from trigger */
    readonly duration: TemporalConstraint;
    /** The resulting deadline event type */
    readonly deadlineEventType: string;
    /** Who defined this rule (vertical/jurisdiction) */
    readonly authority: string;
    /** Rule version */
    readonly version: string;
}
export declare const MAX_RULE_NAME = 100;
export declare const MAX_RULE_DESCRIPTION = 500;
export declare const MAX_AUTHORITY = 200;
export declare const MAX_VERSION = 20;
export interface CreateDeadlineRuleInput {
    id?: string;
    name: string;
    description: string;
    triggerEventType: string;
    duration: TemporalConstraint;
    deadlineEventType: string;
    authority: string;
    version: string;
    provenance: {
        level: ProvenanceLevel;
        sourceRefs?: readonly SourceRef[];
        verifiedBy?: string;
        ruleId?: string;
    };
    confidence?: number;
}
export declare function createDeadlineRule(input: CreateDeadlineRuleInput): DeadlineRule;
export declare function validateDeadlineRule(r: DeadlineRule): Result<void, ValidationError>;
export interface DeadlineResult {
    /** The computed deadline date (ISO 8601) */
    readonly date: string;
    /** The rule that produced this deadline */
    readonly ruleId: PlatformId;
    /** The rule name */
    readonly ruleName: string;
    /** The trigger event that started the clock */
    readonly triggerEventId: PlatformId;
    /** The trigger date */
    readonly triggerDate: string;
    /** Number of holidays excluded (if business-day calendar) */
    readonly holidaysExcluded: number;
    /** The temporal constraint applied */
    readonly constraint: TemporalConstraint;
    /** Provenance (rule_derived) */
    readonly provenance: ProvenanceRecord;
}
/**
 * Compute a deadline from a trigger event + a deadline rule.
 *
 * For calendar days: simply adds N days to the trigger date.
 * For business days: adds N business days, skipping weekends and holidays.
 *
 * The holiday calendar is optional — if not provided, only weekends are skipped
 * for business-day calculations.
 */
export declare function computeDeadline(triggerEvent: TimelineEvent, rule: DeadlineRule, holidayCalendar?: HolidayCalendar): DeadlineResult;
/**
 * Compute all applicable deadlines for a timeline.
 * For each event that matches a rule's trigger event type, compute the deadline.
 */
export declare function computeAllDeadlines(events: readonly TimelineEvent[], rules: readonly DeadlineRule[], holidayCalendar?: HolidayCalendar): DeadlineResult[];
export type DeadlineStatus = "pending" | "approaching" | "expired" | "missed";
export declare function getDeadlineStatus(deadline: DeadlineResult, currentDate: string, approachingDays?: number): DeadlineStatus;
export declare function deadlineResultToTimelineEvent(result: DeadlineResult, caseId: string): TimelineEvent;
//# sourceMappingURL=deadline.d.ts.map