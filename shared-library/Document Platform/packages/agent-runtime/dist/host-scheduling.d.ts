export type HostTaskKind = 'workflow_resume' | 'deadline_scan' | 'notification_delivery' | 'provider_reconciliation' | 'maintenance' | 'custom';
export interface HostTaskInput {
    kind: HostTaskKind;
    dedupeKey: string;
    payload: unknown;
    ownerId?: string;
    matterId?: string;
    workflowId?: string;
}
export interface ScheduleHostTaskInput extends HostTaskInput {
    runAt: string;
}
export interface ScheduledHostTask extends HostTaskInput {
    id: string;
    runAt: string;
    createdAt: string;
    status: 'scheduled' | 'cancelled';
}
export interface QueuedHostTask extends HostTaskInput {
    id: string;
    enqueuedAt: string;
    status: 'queued';
}
export interface HostTaskScheduler {
    /**
     * Schedule one future execution. Implementations must treat dedupeKey as
     * idempotent within their persistence boundary.
     */
    schedule(input: ScheduleHostTaskInput): Promise<ScheduledHostTask>;
    cancel(id: string): Promise<ScheduledHostTask>;
    get(id: string): Promise<ScheduledHostTask | undefined>;
}
export interface HostTaskQueue {
    /**
     * Enqueue work for execution as soon as the host can accept it.
     * Implementations must treat dedupeKey as idempotent.
     */
    enqueue(input: HostTaskInput): Promise<QueuedHostTask>;
    get(id: string): Promise<QueuedHostTask | undefined>;
}
export declare function validateScheduledRunAt(runAt: string): string;
/**
 * Test/dev scheduler only. Production hosts should provide a durable adapter
 * backed by Trigger.dev, Temporal, a cloud queue, or equivalent infrastructure.
 */
export declare class MemoryHostTaskScheduler implements HostTaskScheduler {
    private readonly byId;
    private readonly byDedupeKey;
    schedule(input: ScheduleHostTaskInput): Promise<ScheduledHostTask>;
    cancel(id: string): Promise<ScheduledHostTask>;
    get(id: string): Promise<ScheduledHostTask | undefined>;
}
/**
 * Test/dev queue only. Production implementations must persist idempotency
 * before handing work to a provider.
 */
export declare class MemoryHostTaskQueue implements HostTaskQueue {
    private readonly byId;
    private readonly byDedupeKey;
    enqueue(input: HostTaskInput): Promise<QueuedHostTask>;
    get(id: string): Promise<QueuedHostTask | undefined>;
}
//# sourceMappingURL=host-scheduling.d.ts.map