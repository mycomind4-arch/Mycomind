/**
 * @mailmypdf/core — Stable primitives shared across the entire platform.
 *
 * Zero runtime dependencies. Framework-agnostic. Pure TypeScript.
 *
 * Every other platform package and every vertical depends on these types.
 * Breaking changes here break everything — highest bar for modifications.
 */
export type Brand<T, B extends string> = T & {
    readonly __brand: B;
};
export type PlatformId = Brand<string, "PlatformId">;
export declare function createId(value: string): PlatformId;
export type Confidence = Brand<number, "Confidence">;
export declare function confidence(value: number): Confidence;
export type Result<T, E = PlatformError> = {
    readonly ok: true;
    readonly value: T;
} | {
    readonly ok: false;
    readonly error: E;
};
export declare const ok: <T>(value: T) => Result<T, never>;
export declare const err: <E>(error: E) => Result<never, E>;
export declare function unwrap<T, E>(result: Result<T, E>): T;
export declare function mapResult<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E>;
export type ErrorCategory = "validation" | "not_found" | "unauthorized" | "forbidden" | "conflict" | "rate_limit" | "upstream" | "internal" | "security";
interface PlatformErrorOptions {
    category: ErrorCategory;
    code: string;
    retryable?: boolean | undefined;
    details?: Record<string, unknown> | undefined;
    cause?: unknown | undefined;
}
export declare class PlatformError extends Error {
    readonly category: ErrorCategory;
    readonly code: string;
    readonly retryable: boolean;
    readonly details: Record<string, unknown> | undefined;
    constructor(message: string, options: PlatformErrorOptions);
}
export declare class ValidationError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class NotFoundError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class UnauthorizedError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class ForbiddenError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class ConflictError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class RateLimitError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class UpstreamError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export declare class SecurityError extends PlatformError {
    constructor(message: string, details?: Record<string, unknown>);
}
export type ValidationResult = Result<void, ValidationError>;
export declare function validateNonEmpty(value: string, field: string): ValidationResult;
export declare function validateRange(value: number, field: string, min: number, max: number): ValidationResult;
export declare function validateOneOf<T>(value: T, field: string, allowed: readonly T[]): ValidationResult;
export declare function validateMaxLength(value: string, field: string, maxLen: number): ValidationResult;
export type ISODateString = Brand<string, "ISODate">;
export declare function toISODate(date: Date): ISODateString;
export declare function parseISODate(value: string): Result<ISODateString, ValidationError>;
export declare function daysBetween(from: string, to: string): Result<number, ValidationError>;
export declare function addDays(date: string, days: number): Result<string, ValidationError>;
export declare function isFuture(date: string): boolean;
export declare function isPast(date: string): boolean;
export interface Config {
    get(key: string): string | undefined;
    require(key: string): string;
    getBoolean(key: string): boolean;
    getNumber(key: string): number | undefined;
}
export declare function createConfig(source?: Record<string, string | undefined>): Config;
export type LogLevel = "debug" | "info" | "warn" | "error";
export interface Logger {
    debug(message: string, meta?: Record<string, unknown>): void;
    info(message: string, meta?: Record<string, unknown>): void;
    warn(message: string, meta?: Record<string, unknown>): void;
    error(message: string, meta?: Record<string, unknown>): void;
}
export declare const noopLogger: Logger;
export declare const consoleLogger: Logger;
export interface RetryOptions {
    maxAttempts?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
    backoffMultiplier?: number;
    jitter?: number;
    shouldRetry?: (error: unknown, attempt: number) => boolean;
    onRetry?: (info: {
        attempt: number;
        error: unknown;
        delayMs: number;
    }) => void;
}
export declare function isRetryableError(error: unknown): boolean;
export declare function withRetry<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T>;
export {};
//# sourceMappingURL=index.d.ts.map