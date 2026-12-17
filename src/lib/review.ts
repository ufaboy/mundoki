// "Let's review" (Grade 1): which solved challenges come back, and when.
// Spaced repetition with fixed steps: a challenge answered right on the first try
// comes back after 1, 3, 7, then 14 days; a mistake (in a mission or in a review)
// brings it back at once and starts the steps again. Pure functions: the browser
// keeps the schedule (scripts/dayReview.ts), the tests check the rules.

import { MASTERY_STEPS, type MasteryMap } from './mastery';

const DAY_MS = 24 * 60 * 60 * 1000;
/** Days until the next review after 1, 2, 3, 4+ right answers in a row. */
export const REVIEW_STEPS_DAYS = [1, 3, 7, 14] as const;
/** Challenges in one review session. */
export const REVIEW_SIZE = 5;

export interface ReviewEntry {
  /** When it is due again (ms since epoch). */
  due: number;
  /** Right answers in a row (0 after a mistake). */
  streak: number;
  /** Mistakes so far, to bring weak spots first. */
  misses: number;
}

/** Keyed by `LESSONID:checkIndex`, like the solved-challenge list. */
export type ReviewSchedule = Record<string, ReviewEntry>;

export function afterAnswer(entry: ReviewEntry | undefined, rightFirstTry: boolean, now: number): ReviewEntry {
  const misses = entry?.misses ?? 0;
  if (!rightFirstTry) return { due: now, streak: 0, misses: misses + 1 };
  const streak = (entry?.streak ?? 0) + 1;
  const days = REVIEW_STEPS_DAYS[Math.min(streak, REVIEW_STEPS_DAYS.length) - 1];
  return { due: now + days * DAY_MS, streak, misses };
}

/**
 * Up to `size` solved challenges for one session: first the ones due (mistakes
 * before never-reviewed ones, then the oldest due), then — so a session is never
 * empty — the ones due soonest. A challenge never solved is never picked.
 * Within the due ones and within the later ones, challenges whose mastery bar is
 * not full come first (lib/mastery.ts); a due challenge always comes before a later one.
 */
export function pickReview(solved: readonly string[], schedule: ReviewSchedule, now: number, size = REVIEW_SIZE, mastery: MasteryMap = {}): string[] {
  const unique = [...new Set(solved)];
  const rank = (key: string) => {
    const entry = schedule[key];
    // Never reviewed: due now, after the mistakes.
    return { key, due: entry?.due ?? now, misses: entry?.misses ?? 0, order: unique.indexOf(key) };
  };
  const all = unique.map(rank);
  const isDue = (item: ReturnType<typeof rank>) => item.due <= now;
  const due = all.filter(isDue).sort((a, b) => b.misses - a.misses || a.due - b.due || a.order - b.order);
  const later = all.filter((item) => !isDue(item)).sort((a, b) => a.due - b.due || a.order - b.order);
  const isFull = (item: ReturnType<typeof rank>) => (mastery[item.key] ?? 0) >= MASTERY_STEPS;
  const unfilledFirst = (items: ReturnType<typeof rank>[]) => [...items.filter((item) => !isFull(item)), ...items.filter(isFull)];
  return [...unfilledFirst(due), ...unfilledFirst(later)].slice(0, size).map((item) => item.key);
}

/** How many solved challenges are due now (shown on the "Let's review" card). */
export function countDue(solved: readonly string[], schedule: ReviewSchedule, now: number): number {
  return [...new Set(solved)].filter((key) => (schedule[key]?.due ?? now) <= now).length;
}
