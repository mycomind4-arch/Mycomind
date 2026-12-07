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
import { createId, confidence as mkConfidence, validateNonEmpty, validateMaxLength, validateRange, ok, err, ValidationError, } from "@mailmypdf/core";
import { createProvenance } from "./provenance.js";
export const MAX_TRIGGER_EVENT_TYPE = 100;
export const MAX_DAYS = 3650; // 10 years max
export function createTemporalConstraint(input) {
    const triggerCheck = validateNonEmpty(input.triggerEventType, "triggerEventType");
    if (!triggerCheck.ok)
        throw triggerCheck.error;
    const triggerLen = validateMaxLength(input.triggerEventType, "triggerEventType", MAX_TRIGGER_EVENT_TYPE);
    if (!triggerLen.ok)
        throw triggerLen.error;
    if (input.calendarType !== "calendar" && input.calendarType !== "business") {
        throw new Error(`Invalid calendar type: ${input.calendarType}`);
    }
    const daysCheck = validateRange(input.days, "days", 1, MAX_DAYS);
    if (!daysCheck.ok)
        throw daysCheck.error;
    return {
        triggerEventType: input.triggerEventType,
        days: input.days,
        calendarType: input.calendarType,
        holidayCalendarId: input.holidayCalendarId,
    };
}
export function validateTemporalConstraint(c) {
    if (!c.triggerEventType || c.triggerEventType.trim().length === 0) {
        return err(new ValidationError("TemporalConstraint triggerEventType must not be empty"));
    }
    if (c.calendarType !== "calendar" && c.calendarType !== "business") {
        return err(new ValidationError(`Invalid calendar type: ${c.calendarType}`));
    }
    if (c.days < 1 || c.days > MAX_DAYS) {
        return err(new ValidationError(`TemporalConstraint days must be between 1 and ${MAX_DAYS}`));
    }
    return ok(undefined);
}
export const MAX_RULE_NAME = 100;
export const MAX_RULE_DESCRIPTION = 500;
export const MAX_AUTHORITY = 200;
export const MAX_VERSION = 20;
export function createDeadlineRule(input) {
    const nameCheck = validateNonEmpty(input.name, "name");
    if (!nameCheck.ok)
        throw nameCheck.error;
    const nameLen = validateMaxLength(input.name, "name", MAX_RULE_NAME);
    if (!nameLen.ok)
        throw nameLen.error;
    const descCheck = validateNonEmpty(input.description, "description");
    if (!descCheck.ok)
        throw descCheck.error;
    const descLen = validateMaxLength(input.description, "description", MAX_RULE_DESCRIPTION);
    if (!descLen.ok)
        throw descLen.error;
    const authorityCheck = validateNonEmpty(input.authority, "authority");
    if (!authorityCheck.ok)
        throw authorityCheck.error;
    const authorityLen = validateMaxLength(input.authority, "authority", MAX_AUTHORITY);
    if (!authorityLen.ok)
        throw authorityLen.error;
    const versionCheck = validateNonEmpty(input.version, "version");
    if (!versionCheck.ok)
        throw versionCheck.error;
    const versionLen = validateMaxLength(input.version, "version", MAX_VERSION);
    if (!versionLen.ok)
        throw versionLen.error;
    // Ensure duration trigger matches the rule's trigger event
    if (input.duration.triggerEventType !== input.triggerEventType) {
        throw new Error("Duration triggerEventType must match rule triggerEventType");
    }
    const constraintCheck = validateTemporalConstraint(input.duration);
    if (!constraintCheck.ok)
        throw constraintCheck.error;
    const prov = createProvenance(input.provenance);
    const now = new Date().toISOString();
    const conf = mkConfidence(input.confidence ?? 0.8);
    const id = createId(input.id ?? crypto.randomUUID());
    return {
        id,
        name: input.name,
        description: input.description,
        triggerEventType: input.triggerEventType,
        duration: input.duration,
        deadlineEventType: input.deadlineEventType,
        authority: input.authority,
        version: input.version,
        provenance: prov,
        confidence: conf,
        verified: prov.level === "human_verified",
        createdAt: now,
        updatedAt: now,
    };
}
export function validateDeadlineRule(r) {
    if (!r.name || r.name.trim().length === 0) {
        return err(new ValidationError("DeadlineRule name must not be empty"));
    }
    if (!r.authority || r.authority.trim().length === 0) {
        return err(new ValidationError("DeadlineRule authority must not be empty"));
    }
    if (r.duration.triggerEventType !== r.triggerEventType) {
        return err(new ValidationError("Duration triggerEventType must match rule triggerEventType"));
    }
    const constraintCheck = validateTemporalConstraint(r.duration);
    if (!constraintCheck.ok)
        return constraintCheck;
    return ok(undefined);
}
// ═══════════════════════════════════════════════════════════════════════════════
// DEADLINE CALCULATOR
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * Compute a deadline from a trigger event + a deadline rule.
 *
 * For calendar days: simply adds N days to the trigger date.
 * For business days: adds N business days, skipping weekends and holidays.
 *
 * The holiday calendar is optional — if not provided, only weekends are skipped
 * for business-day calculations.
 */
export function computeDeadline(triggerEvent, rule, holidayCalendar) {
    if (!triggerEvent.date) {
        throw new Error("Trigger event must have a date");
    }
    if (triggerEvent.eventType !== rule.triggerEventType) {
        throw new Error(`Trigger event type "${triggerEvent.eventType}" does not match rule trigger "${rule.triggerEventType}"`);
    }
    const triggerDate = new Date(triggerEvent.date + "T00:00:00Z");
    let deadlineDate;
    let holidaysExcluded = 0;
    if (rule.duration.calendarType === "calendar") {
        deadlineDate = new Date(triggerDate);
        deadlineDate.setUTCDate(deadlineDate.getUTCDate() + rule.duration.days);
    }
    else {
        // Business days: skip weekends and holidays
        deadlineDate = new Date(triggerDate);
        let daysAdded = 0;
        while (daysAdded < rule.duration.days) {
            deadlineDate.setUTCDate(deadlineDate.getUTCDate() + 1);
            const dayOfWeek = deadlineDate.getUTCDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const dateStr = deadlineDate.toISOString().slice(0, 10);
            const isHol = holidayCalendar ? holidayCalendar.isHoliday(dateStr) : false;
            if (isWeekend || isHol) {
                if (isHol)
                    holidaysExcluded++;
                continue;
            }
            daysAdded++;
        }
    }
    const dateStr = deadlineDate.toISOString().slice(0, 10);
    return {
        date: dateStr,
        ruleId: rule.id,
        ruleName: rule.name,
        triggerEventId: triggerEvent.id,
        triggerDate: triggerEvent.date,
        holidaysExcluded,
        constraint: rule.duration,
        provenance: createProvenance({
            level: "rule_derived",
            ruleId: rule.id,
            sourceRefs: triggerEvent.provenance.sourceRefs,
        }),
    };
}
/**
 * Compute all applicable deadlines for a timeline.
 * For each event that matches a rule's trigger event type, compute the deadline.
 */
export function computeAllDeadlines(events, rules, holidayCalendar) {
    const results = [];
    for (const event of events) {
        if (event.status !== "active" || !event.date)
            continue;
        for (const rule of rules) {
            if (event.eventType === rule.triggerEventType) {
                try {
                    results.push(computeDeadline(event, rule, holidayCalendar));
                }
                catch {
                    // Skip events that don't match
                }
            }
        }
    }
    return results;
}
export function getDeadlineStatus(deadline, currentDate, approachingDays = 7) {
    const deadlineDate = new Date(deadline.date + "T00:00:00Z");
    const now = new Date(currentDate + "T00:00:00Z");
    const daysRemaining = Math.round((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysRemaining < 0)
        return "missed";
    if (daysRemaining <= approachingDays)
        return "approaching";
    return "pending";
}
// ═══════════════════════════════════════════════════════════════════════════════
// SERIALIZATION HELPERS
// ═══════════════════════════════════════════════════════════════════════════════
export function deadlineResultToTimelineEvent(result, caseId) {
    // This creates a TimelineEvent from a computed deadline, preserving the link back
    return {
        id: createId(crypto.randomUUID()),
        caseId,
        eventType: result.constraint.triggerEventType === result.constraint.triggerEventType
            ? "deadline_computed"
            : "deadline_computed",
        date: result.date,
        datePrecision: "inferred",
        integrity: "inferred",
        description: `Computed deadline: ${result.ruleName} (${result.constraint.days} ${result.constraint.calendarType} days from ${result.triggerDate})`,
        provenance: result.provenance,
        confidence: mkConfidence(0.8),
        verified: false,
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
}
//# sourceMappingURL=deadline.js.map