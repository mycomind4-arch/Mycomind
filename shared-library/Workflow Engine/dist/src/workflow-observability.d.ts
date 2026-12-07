export type WorkflowTelemetryLevel = "info" | "warn" | "error";
export interface WorkflowTelemetryEvent {
    workflowId: string;
    matterId?: string;
    runId?: string;
    stage: string;
    event: string;
    level: WorkflowTelemetryLevel;
    occurredAt: string;
    durationMs?: number;
    metadata?: Record<string, string | number | boolean | null>;
}
export interface WorkflowTelemetrySink {
    emit(event: WorkflowTelemetryEvent): Promise<void> | void;
}
export declare function sanitizeWorkflowTelemetryMetadata(metadata: Record<string, unknown> | undefined): Record<string, string | number | boolean | null> | undefined;
export declare function emitWorkflowEvent(sink: WorkflowTelemetrySink, input: Omit<WorkflowTelemetryEvent, "occurredAt" | "metadata"> & {
    occurredAt?: string;
    metadata?: Record<string, unknown>;
}): Promise<void>;
//# sourceMappingURL=workflow-observability.d.ts.map