// Mastery bar ("Dominio" / "Mastery"): how many times a student answered a mission
// question right — the question itself or "new numbers" of it (in Grade 1 also in
// "Let's review"). Any 5 right answers fill it; it unlocks nothing.
// It is a simplified practice measure, not the A–D mastery model of
// docs/lesson-creation-plan.md. The level is counted on the server from verified,
// credited answers (each mission question once, each generated exercise once);
// the browser keeps a copy so the bar moves at once. Pure functions.

import type { PracticeSkillId } from '../math/practice/generators';
import { G6_MISSION_PRACTICE, GRADE_ONE_MISSION_SKILLS, MISSION_PRACTICE_CHECK } from '../math/practice/missionSkills';

export const MASTERY_STEPS = 5;

/** Level (1–5) per mission question, keyed `LESSONID:checkIndex`. Missing = 0. */
export type MasteryMap = Record<string, number>;

/**
 * The generator a question's "new numbers" use, or null when the question has no
 * "new numbers" button (and so no bar): Grade 1 both questions, Grade 6 one per mission.
 */
export function practiceSkillFor(lessonId: string, checkIndex: number): PracticeSkillId | null {
  const id = lessonId.toUpperCase();
  const gradeOne = GRADE_ONE_MISSION_SKILLS[id];
  if (gradeOne) return gradeOne[checkIndex] ?? null;
  if (checkIndex === MISSION_PRACTICE_CHECK && G6_MISSION_PRACTICE[id]) return G6_MISSION_PRACTICE[id];
  return null;
}

export function masteryKey(lessonId: string, checkIndex: number): string {
  return `${lessonId.toUpperCase()}:${checkIndex}`;
}

function hasBar(key: string): boolean {
  const [lessonId, check] = key.split(':');
  return Boolean(lessonId) && /^\d{1,2}$/.test(check ?? '') && practiceSkillFor(lessonId, Number(check)) !== null;
}

/** A stored answer, as listed for a student on the server. */
export interface CountedAnswer {
  source: string | null;
  lessonId: string | null;
  checkIndex: number | null;
  correct: boolean;
}

/** Levels from a student's stored answers: right mission and practice answers placed at a question with a bar. */
export function masteryFromAttempts(attempts: readonly CountedAnswer[]): MasteryMap {
  const map: MasteryMap = {};
  for (const attempt of attempts) {
    if (!attempt.correct || (attempt.source !== 'mission' && attempt.source !== 'practice')) continue;
    if (!attempt.lessonId || attempt.checkIndex === null) continue;
    const key = masteryKey(attempt.lessonId, attempt.checkIndex);
    if (!hasBar(key)) continue;
    map[key] = Math.min(MASTERY_STEPS, (map[key] ?? 0) + 1);
  }
  return map;
}

/** One more right answer on this device (the server's count replaces it on the next pull). */
export function addMasteryStep(map: MasteryMap, lessonId: string, checkIndex: number): MasteryMap {
  const key = masteryKey(lessonId, checkIndex);
  if (!hasBar(key)) return map;
  return { ...map, [key]: Math.min(MASTERY_STEPS, (map[key] ?? 0) + 1) };
}

/** A map from the server or from storage, keeping only questions with a bar and levels 1–5. */
export function parseMastery(value: unknown): MasteryMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const map: MasteryMap = {};
  for (const [key, level] of Object.entries(value as Record<string, unknown>)) {
    if (typeof level !== 'number' || !Number.isInteger(level) || level < 1 || !hasBar(key.toUpperCase())) continue;
    map[key.toUpperCase()] = Math.min(MASTERY_STEPS, level);
  }
  return map;
}

/** Started questions with an unfilled bar, in course order (lesson id, then question). */
export function toMaster(map: MasteryMap): { key: string; level: number }[] {
  return Object.entries(map)
    .filter(([key, level]) => level >= 1 && level < MASTERY_STEPS && hasBar(key))
    .map(([key, level]) => ({ key, level }))
    .sort((a, b) => a.key.localeCompare(b.key, 'en', { numeric: true }));
}
