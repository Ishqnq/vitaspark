/**
 * Cosmetic display-name helpers.
 *
 * The ONE source of truth is `AppState.displayName` (on-device, persisted, NOT
 * linked to auth/backend). These pure helpers only DERIVE presentation forms from
 * it — they never store anything, so the sign-in field and the Profile field can
 * never drift apart. When no name is set, callers fall back to a neutral default
 * ("You" / a bare greeting) rather than any dummy persona name.
 */

/** First word of the name (for greetings). Empty string when unset. */
export function firstNameOf(name: string): string {
  return name.trim().split(/\s+/).filter(Boolean)[0] ?? '';
}

/** Up-to-two-letter initials for the avatar; 🙂 when no name is set. */
export function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '🙂';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
  return (first + last).toUpperCase();
}
