// The "Let's review" schedule of the active student, kept in this browser
// (per student on a shared device, like the solved-challenge list). Rules: lib/review.ts.
// If storage is blocked, reviews still work; they just do not remember the schedule.

import { afterAnswer, type ReviewSchedule } from '../lib/review';
import { studentScopedKey } from './activeStudent';

export const REVIEW_KEY = 'mundoki_review_v1';

export function readReviewSchedule(): ReviewSchedule {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(studentScopedKey(REVIEW_KEY)) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const schedule: ReviewSchedule = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const entry = value as { due?: unknown; streak?: unknown; misses?: unknown };
      if (/^G01-\d{2}-L\d{2}:\d$/.test(key) && typeof entry?.due === 'number' && typeof entry.streak === 'number' && typeof entry.misses === 'number') {
        schedule[key] = { due: entry.due, streak: entry.streak, misses: entry.misses };
      }
    }
    return schedule;
  } catch {
    return {};
  }
}

function save(schedule: ReviewSchedule): void {
  try {
    window.localStorage.setItem(studentScopedKey(REVIEW_KEY), JSON.stringify(schedule));
  } catch {
    // Storage blocked: the schedule lasts for this visit only.
  }
}

/** Records how a Grade 1 challenge went (in a mission or in a review). */
export function noteReviewAnswer(lessonId: string, checkIndex: number, rightFirstTry: boolean): void {
  const schedule = readReviewSchedule();
  const key = `${lessonId}:${checkIndex}`;
  schedule[key] = afterAnswer(schedule[key], rightFirstTry, Date.now());
  save(schedule);
}
