export function authorize(context, policy) {
    if (policy.requiredScope && !context.scopes.includes(policy.requiredScope))
        throw new Error('SECURITY_SCOPE_DENIED');
    if (policy.allowedRoles?.length && !policy.allowedRoles.some((role) => context.roles.includes(role)))
        throw new Error('SECURITY_ROLE_DENIED');
}
export function enforceInputSize(input, maxBytes) {
    const bytes = new TextEncoder().encode(JSON.stringify(input)).byteLength;
    if (bytes > maxBytes)
        throw new Error('SECURITY_INPUT_TOO_LARGE');
}
export function redactSecrets(value) { return value.replace(/(authorization|api[-_]?key|token|secret)\s*[:=]\s*[^\s,;]+/gi, '$1=[REDACTED]'); }
//# sourceMappingURL=security.js.map