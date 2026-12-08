/**
 * MLOps Expo Chapter 7 — December 8, 2026
 * A single voting section. All times are in EST (UTC−5).
 */

const EVENT_DATE = '2026-12-08';

/** Convert an EST wall-clock time on the event day to a UTC Date. */
function est(hour: number, minute: number): Date {
  // EST = UTC − 5  →  UTC = EST + 5
  const utcHour = hour + 5;
  return new Date(
    `${EVENT_DATE}T${String(utcHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`,
  );
}

export const SCHEDULE = {
  /** The one and only voting window. */
  voting: { start: est(5, 0), end: est(13, 0), label: '9:00 AM – 1:00 PM EST' },
  /** Live leaderboard unlocks as soon as voting closes. */
  leaderboardAt: est(13, 0),
  eventDateLabel: 'December 8, 2026',
} as const;

// ── Phase ─────────────────────────────────────────────────────────────────────

export type Phase =
  | { kind: 'before_event' }
  | { kind: 'voting' }
  | { kind: 'post_voting'; leaderboardReady: boolean };

export function getPhase(now = new Date()): Phase {
  const { voting, leaderboardAt } = SCHEDULE;
  if (now < voting.start) return { kind: 'before_event' };
  if (now < voting.end)   return { kind: 'voting' };
  return { kind: 'post_voting', leaderboardReady: now >= leaderboardAt };
}

// ── Voting window ─────────────────────────────────────────────────────────────

/**
 * Returns true only while the single voting window is open.
 * Used both client-side (UI gating) and server-side (API gating).
 */
export function isVotingOpen(now = new Date()): boolean {
  const { voting } = SCHEDULE;
  return now >= voting.start && now < voting.end;
}
