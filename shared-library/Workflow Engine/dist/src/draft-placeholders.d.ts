/**
 * Unresolved template placeholders in mailed correspondence.
 *
 * A draft that still reads `[YOUR NAME]` or `[DATE]` must never reach a
 * packet, an approval, or the mail. This exists because an unresolved
 * `[Your Name]` placeholder was once treated as a valid signature (see the
 * signature-placeholder entry in context/FACTORY_STATUS.md), so the check is
 * enforced server-side at the mailing gates rather than trusted to a UI.
 *
 * The pattern deliberately matches only bracketed ALL-CAPS tokens, which are
 * template markers rather than prose. Case-sensitive on purpose: `[Your Name]`
 * is caught by the mixed-case variant below, while ordinary bracketed asides a
 * customer might legitimately write are not all-caps template slots.
 */
/** Every distinct unresolved placeholder in `text`, in first-seen order. */
export declare function findUnresolvedPlaceholders(text: string): string[];
/** Human-readable reason a draft cannot be mailed, or null when it is clean. */
export declare function unresolvedPlaceholderMessage(text: string): string | null;
//# sourceMappingURL=draft-placeholders.d.ts.map