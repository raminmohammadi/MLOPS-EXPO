/**
 * Email eligibility rules for MLOps Expo voting.
 *
 * Pure, dependency-free module so it can be imported from both client
 * components (for UI hints) and server code (the authoritative gate).
 */

/** Only Northeastern addresses may vote. */
export const ALLOWED_EMAIL_DOMAINS = ['northeastern.edu', 'neu.edu'] as const;

/** Human-readable list, e.g. "@northeastern.edu or @neu.edu". */
export const ALLOWED_EMAIL_DOMAINS_LABEL = ALLOWED_EMAIL_DOMAINS.map(
  (d) => `@${d}`,
).join(' or ');

/**
 * True only for a well-formed address whose domain is one of the allowed
 * Northeastern domains (case-insensitive).
 */
export function isAllowedEmail(email: string): boolean {
  const normalised = email.trim().toLowerCase();
  const at = normalised.lastIndexOf('@');
  if (at <= 0 || at === normalised.length - 1) return false;

  const local = normalised.slice(0, at);
  const domain = normalised.slice(at + 1);
  if (local.includes('@') || /\s/.test(normalised)) return false;

  return (ALLOWED_EMAIL_DOMAINS as readonly string[]).includes(domain);
}
