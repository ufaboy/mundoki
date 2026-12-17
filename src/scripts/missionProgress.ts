// Counts answers given inside a mission towards the student's results ("Estrellas").
// They go into the same local game state as the "Jugar" trainer and, for a
// signed-in family, are sent to POST /api/progress/sync, where the server
// re-checks every answer itself before it counts.

import { applyExerciseOutcome, type AttemptRecord } from '../game/core/gameState';
import { reconcileSyncedState } from '../game/core/syncState';
import type { TopicId } from '../math/core/types';
import { loadLocalGameState, saveLocalGameState } from './gameStateStorage';
import { studentScopedKey, readActiveStudent } from './activeStudent';
import { noteMasteryStep, replaceMastery } from './masteryStore';

// Authored mission questions never change, so each one counts once per student
// (once per browser while signed out). Siblings sharing a device each have their own list.
const COUNTED_KEY = 'mundoki_mission_checks_v1';

function isPremium(): boolean {
  try {
    return window.localStorage.getItem('mundoki_premium') === 'true';
  } catch {
    return false;
  }
}

/** Mission questions (`lessonId:checkIndex`) this student (or this signed-out browser) answered right. */
export function readCounted(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(studentScopedKey(COUNTED_KEY)) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/** Adds questions the server knows this student solved (from another device, for example). */
export function mergeCounted(keys: unknown[]): void {
  const counted = new Set(readCounted());
  const before = counted.size;
  for (const key of keys) if (typeof key === 'string' && /^[A-Z0-9-]{3,32}:\d{1,2}$/.test(key)) counted.add(key);
  if (counted.size === before) return;
  try {
    window.localStorage.setItem(studentScopedKey(COUNTED_KEY), JSON.stringify([...counted]));
  } catch {
    // Storage blocked: the marks come back with the next pull.
  }
  document.dispatchEvent(new CustomEvent('mundoki:progress-updated'));
}

/** Marks a question as counted; false when it already was. */
function markCounted(lessonId: string, checkIndex: number): boolean {
  const key = `${lessonId}:${checkIndex}`;
  const counted = readCounted();
  if (counted.includes(key)) return false;
  try {
    window.localStorage.setItem(studentScopedKey(COUNTED_KEY), JSON.stringify([...counted, key]));
  } catch {
    // Storage blocked: count it for this visit anyway.
  }
  return true;
}

function newAttemptId(): string {
  return `att_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

let syncing = false;

/**
 * Sends answers still waiting for the server for the student playing now, and takes the
 * server's verified state back. Safe to call any time; does nothing when signed out or
 * before a student is chosen. `pull` asks for the student's state even with nothing to send.
 */
export async function syncNow(options: { pull?: boolean } = {}): Promise<boolean> {
  const sent = await syncOnce(options);
  // The server returns solved questions and mastery levels only to a pull that sends
  // nothing; when a pull also carried waiting answers, ask once more.
  if (sent === 'without-state') return (await syncOnce({ pull: true })) !== 'failed';
  return sent !== 'failed';
}

async function syncOnce(options: { pull?: boolean }): Promise<'failed' | 'with-state' | 'without-state'> {
  if (syncing) return 'failed';
  let token: string | null = null;
  try {
    token = window.localStorage.getItem('mundoki_token');
  } catch {
    return 'failed';
  }
  const student = readActiveStudent();
  const pending = loadLocalGameState().pendingSyncAttempts;
  if (!token || !student || (!pending.length && !options.pull)) return 'failed';

  syncing = true;
  try {
    const response = await fetch('/api/progress/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ studentId: student.id, attempts: pending }),
    });
    if (!response.ok) return 'failed';
    const data = await response.json();
    if (Array.isArray(data.solvedChecks) && readActiveStudent()?.id === student.id) mergeCounted(data.solvedChecks);
    // Levels arrive only with a pull; an answer given while it was in flight keeps its local step.
    if (data.mastery && readActiveStudent()?.id === student.id && !loadLocalGameState().pendingSyncAttempts.length) replaceMastery(data.mastery);
    if (data.gameState && readActiveStudent()?.id === student.id) {
      // Re-read: the student may have answered again while the request was in flight.
      const merged = reconcileSyncedState(loadLocalGameState(), data.gameState, data.syncedAttemptIds || [], Boolean(data.isPremiumEntitled));
      saveLocalGameState(merged);
    }
    return options.pull && pending.length && !data.mastery ? 'without-state' : 'with-state';
  } catch {
    // Offline or server error: the answers stay pending and go with the next one.
    return 'failed';
  } finally {
    syncing = false;
  }
}

/** Most answers a browser keeps waiting for the server; report-only ones stop being queued beyond it. */
const MAX_PENDING = 300;

/** Queues an answer kept only for the family report: it never changes stars or the game state. */
function queueLogged(attempt: AttemptRecord): void {
  const state = loadLocalGameState();
  if (state.pendingSyncAttempts.length >= MAX_PENDING) return;
  saveLocalGameState({ ...state, pendingSyncAttempts: [...state.pendingSyncAttempts, attempt] });
  void syncNow();
}

function record(attempt: AttemptRecord): number {
  const { nextState } = applyExerciseOutcome(loadLocalGameState(), attempt, isPremium());
  saveLocalGameState(nextState);
  void syncNow();
  return nextState.stars;
}

/** A generated "new numbers" exercise. Returns the student's star total. */
export function recordPracticeAnswer(input: {
  skill: string;
  seed: number;
  /** The chosen option, or (for an exercise that asks to type it) the typed number. */
  optionIndex: number;
  isCorrect: boolean;
  topicId: TopicId;
  /** The mission it was shown in, so the family report can place it. */
  lessonId?: string;
  checkIndex?: number;
}): number {
  // A right "new numbers" answer solves that mission question too (as in the family report).
  if (input.isCorrect && input.lessonId && input.checkIndex !== undefined) {
    mergeCounted([`${input.lessonId.toUpperCase()}:${input.checkIndex}`]);
    noteMasteryStep(input.lessonId, input.checkIndex);
  }
  return record({
    attemptId: newAttemptId(),
    exerciseId: `practice-${input.skill}-s${input.seed}`,
    topicId: input.topicId,
    seed: input.seed,
    difficulty: 1,
    userAnswer: String(input.optionIndex),
    isCorrect: input.isCorrect,
    timestamp: new Date().toISOString(),
    syncedToServer: false,
    source: 'practice',
    skill: input.skill,
    ...(input.lessonId ? { lessonId: input.lessonId, checkIndex: input.checkIndex } : {}),
  });
}

/**
 * A wrong answer to a mission's own question (or to a version of it). It earns nothing;
 * the server checks it and keeps it for the family report (weak spots).
 */
export function recordMissionMiss(input: {
  lessonId: string;
  checkIndex: number;
  optionIndex?: number;
  answer?: string;
  variantSeed?: number;
  topicId: TopicId;
}): void {
  queueLogged({
    attemptId: newAttemptId(),
    exerciseId: `mission-${input.lessonId}-c${input.checkIndex}${input.variantSeed ? `-v${input.variantSeed}` : ''}`,
    topicId: input.topicId,
    seed: input.checkIndex,
    difficulty: 1,
    userAnswer: input.answer ?? String(input.optionIndex),
    ...(input.variantSeed ? { variantSeed: input.variantSeed } : {}),
    isCorrect: false,
    timestamp: new Date().toISOString(),
    syncedToServer: false,
    source: 'mission',
    lessonId: input.lessonId,
    checkIndex: input.checkIndex,
  });
}

/** A training-game round (right or wrong). Kept for the family report only. */
export function recordGameRound(input: { game: string; level: number; seed: number; answer: string; isCorrect: boolean; topicId: TopicId }): void {
  queueLogged({
    attemptId: newAttemptId(),
    exerciseId: `game-${input.game}-l${input.level}-s${input.seed}`,
    topicId: input.topicId,
    seed: input.seed,
    difficulty: input.level as 1 | 2 | 3,
    userAnswer: input.answer,
    isCorrect: input.isCorrect,
    timestamp: new Date().toISOString(),
    syncedToServer: false,
    source: 'game',
    game: input.game,
    level: input.level,
  } as AttemptRecord);
}

/**
 * A secundaria lesson item answered correctly: `answer` is the typed text (a number,
 * an "x;y" pair) or the chosen option index. The server re-checks it. Returns the
 * star total, or null when this item was already counted for this account.
 */
export function recordSecondaryAnswer(input: { lessonId: string; checkIndex: number; answer: string; topicId: TopicId }): number | null {
  if (!markCounted(input.lessonId, input.checkIndex)) return null;
  return record({
    attemptId: newAttemptId(),
    exerciseId: `mission-${input.lessonId}-c${input.checkIndex}`,
    topicId: input.topicId,
    seed: input.checkIndex,
    difficulty: 1,
    userAnswer: input.answer,
    isCorrect: true,
    timestamp: new Date().toISOString(),
    syncedToServer: false,
    source: 'mission',
    lessonId: input.lessonId,
    checkIndex: input.checkIndex,
  });
}

/**
 * The mission's own question, answered correctly. Returns the star total, or
 * null when this question was already counted in this browser.
 * `optionIndex` is the chosen option; Grade 3 sends `answer` instead (an option
 * index or a typed number) and, for a generated version, its `variantSeed`.
 */
export function recordMissionCheck(input: {
  lessonId: string;
  checkIndex: number;
  optionIndex?: number;
  answer?: string;
  variantSeed?: number;
  topicId: TopicId;
}): number | null {
  if (!markCounted(input.lessonId, input.checkIndex)) return null;
  noteMasteryStep(input.lessonId, input.checkIndex);
  return record({
    attemptId: newAttemptId(),
    exerciseId: `mission-${input.lessonId}-c${input.checkIndex}${input.variantSeed ? `-v${input.variantSeed}` : ''}`,
    topicId: input.topicId,
    seed: input.checkIndex,
    difficulty: 1,
    userAnswer: input.answer ?? String(input.optionIndex),
    ...(input.variantSeed ? { variantSeed: input.variantSeed } : {}),
    isCorrect: true,
    timestamp: new Date().toISOString(),
    syncedToServer: false,
    source: 'mission',
    lessonId: input.lessonId,
    checkIndex: input.checkIndex,
  });
}
