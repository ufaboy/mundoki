// Server-side check of answers given inside a mission, for POST /api/progress/sync.
// Two kinds arrive from the client:
//   source "practice"  a generated "new numbers" exercise — re-created here from (skill, seed)
//   source "mission"   the mission's own question — looked up in the answer key, or, for a
//                      Grade 2, 3 or 4 version shown after a wrong answer, re-created from
//                      (lesson, check, variantSeed)
//   source "game"      a round of a training game — re-created from (game, level, seed)
// Nothing the client says about correctness is used.

import type { TopicId } from '../../math/core/types';
import { findMissionCheck } from '../../content/missionChecks';
import { practiceSkillFor } from '../mastery';
import { findSecondaryItem } from '../../content/secondary';
import { checkSecondaryAnswer, MAX_SECONDARY_ANSWER } from '../../math/core/secondaryAnswer';
import { SECONDARY_LESSON_ID } from '../../game/core/gameState';
import { generatePractice, isPracticeSkill, PRACTICE_TOPIC } from '../../math/practice/generators';
import { GRADE_TWO_GENERATORS, gradeTwoVariant } from '../../content/grade2/variants';
import { GRADE_THREE_GENERATORS, gradeThreeVariant, MAX_VARIANT_SEED } from '../../content/grade3/variants';
import { GRADE_FOUR_GENERATORS, gradeFourVariant } from '../../content/grade4/variants';
import {
  evaluateSkillAnswer,
  evaluateSkillXYAnswer,
  GAME_TOPIC,
  generateSkillChallenge,
  SKILL_GAMES_META,
  type SkillDifficulty,
  type SkillGameId,
} from '../../math/arcade/skillGames';

interface ExpectedAnswer { answer: number; input?: 'number' | 'rational'; value?: string }

/** Versions shown after a wrong answer, per grade: rebuilt here from (lesson, check, seed). */
const VARIANT_SOURCES: { prefix: string; has: (lessonId: string, checkIndex: number) => boolean; build: (lessonId: string, checkIndex: number, seed: number) => ExpectedAnswer }[] = [
  { prefix: 'G02-', has: (l, c) => Boolean(GRADE_TWO_GENERATORS[l]?.[c]), build: gradeTwoVariant },
  { prefix: 'G03-', has: (l, c) => Boolean(GRADE_THREE_GENERATORS[l]?.[c]), build: gradeThreeVariant },
  { prefix: 'G04-', has: (l, c) => Boolean(GRADE_FOUR_GENERATORS[l]?.[c]), build: gradeFourVariant },
];

function buildVariant(lessonId: string, checkIndex: number, seed: number): ExpectedAnswer | null {
  const source = VARIANT_SOURCES.find((item) => lessonId.startsWith(item.prefix));
  if (!source || !source.has(lessonId, checkIndex)) return null;
  try {
    const variant = source.build(lessonId, checkIndex, seed);
    return { answer: variant.answer, input: variant.input, value: variant.value };
  } catch {
    return null;
  }
}

/** Secundaria lesson ids: G08-07-L01 … G12-xx-Lxx. */
export function isSecondaryLessonId(value: unknown): boolean {
  return typeof value === 'string' && SECONDARY_LESSON_ID.test(value);
}

export interface ResolvedMissionAttempt {
  source: 'practice' | 'mission';
  isCorrect: boolean;
  topicId: TopicId;
  exerciseId: string;
  seed: number;
  /**
   * Id a correct answer is stored under. It is the same for every repeat of the
   * same exercise by the same student, so one exercise earns credit only once.
   */
  creditId: string;
  skill?: string;
  lessonId?: string;
  checkIndex?: number;
}

/**
 * Results bucket for secundaria lessons (Grades 8–12). It reuses the old linear-equations
 * topic id (a row in the D1 `topics` table, so no migration is needed); that trainer topic
 * is gone, so the bucket holds secundaria answers only, and applyExerciseOutcome gives
 * them no world rewards (ships, guardians, outfits, planets).
 * A dedicated topic id would need a `topics` row first: every progress save upserts
 * user_progress for each topic, so deploying it before the migration would break saving.
 */
export const SECONDARY_TOPIC: TopicId = 'linear-equations';

/** Returns null when the payload is malformed or names an unknown skill, lesson or question. */
export function resolveMissionAttempt(item: Record<string, unknown>, studentId: string): ResolvedMissionAttempt | null {
  const answerText = String(item.userAnswer ?? '');

  // Secundaria lessons: typed answers (a number or an "x;y" pair) or a choice index.
  if (item.source === 'mission' && isSecondaryLessonId(item.lessonId)) {
    const lessonId = String(item.lessonId).toUpperCase();
    const checkIndex = Number(item.checkIndex);
    if (answerText.length > MAX_SECONDARY_ANSWER) return null;
    // Bounds come from the lesson itself: an index without an item resolves to null.
    const secondary = findSecondaryItem(lessonId, checkIndex);
    if (!secondary) return null;
    const verdict = checkSecondaryAnswer(secondary.answer, answerText);
    if (verdict === 'invalid') return null;
    return {
      source: 'mission',
      isCorrect: verdict === 'correct',
      topicId: SECONDARY_TOPIC,
      exerciseId: `mission-${lessonId}-c${checkIndex}`,
      seed: checkIndex,
      creditId: `mission:${studentId}:${lessonId}:${checkIndex}`,
      lessonId,
      checkIndex,
    };
  }

  if (item.source === 'practice') {
    // An option index (0–2), or a typed whole number for exercises that ask to type it (Grade 1).
    if (!/^\d{1,4}$/.test(answerText)) return null;
    const answer = Number(answerText);
    const skill = item.skill;
    const seed = Number(item.seed);
    if (!isPracticeSkill(skill) || !Number.isSafeInteger(seed) || seed <= 0) return null;
    const exercise = generatePractice(skill, seed);
    if (exercise.input !== 'number' && (answerText.length > 1 || answer >= exercise.options.length)) return null;
    // The mission it was shown in, to place it in the family report and on the mastery bar (never for credit).
    const lessonId = String(item.lessonId ?? '');
    const checkIndex = Number(item.checkIndex);
    // A question with a mastery bar takes only its own skill's exercises (lib/mastery.ts).
    const ownSkill = Number.isInteger(checkIndex) ? practiceSkillFor(lessonId, checkIndex) : null;
    const place = Number.isInteger(checkIndex) && findMissionCheck(lessonId, checkIndex) && (ownSkill === null || ownSkill === skill) ? { lessonId, checkIndex } : {};
    return {
      source: 'practice',
      isCorrect: answer === exercise.answerIndex,
      topicId: PRACTICE_TOPIC[skill],
      exerciseId: `practice-${skill}-s${exercise.seed}`,
      seed: exercise.seed,
      creditId: `practice:${studentId}:${skill}:${exercise.seed}`,
      skill,
      ...place,
    };
  }

  if (item.source === 'mission') {
    const lessonId = String(item.lessonId ?? '');
    const checkIndex = Number(item.checkIndex);
    if (!/^[A-Za-z0-9-]{3,32}$/.test(lessonId) || !Number.isInteger(checkIndex) || checkIndex < 0 || checkIndex > 20) return null;
    const key = findMissionCheck(lessonId, checkIndex);
    if (!key) return null;
    // A version shown after a wrong answer (Grades 2–4) is rebuilt from its seed.
    const variantSeed = item.variantSeed === undefined || item.variantSeed === null ? 0 : Number(item.variantSeed);
    if (!Number.isSafeInteger(variantSeed) || variantSeed < 0 || variantSeed >= MAX_VARIANT_SEED) return null;
    let expected: ExpectedAnswer = { answer: key.answer, input: key.input, value: key.value };
    if (variantSeed > 0) {
      const variant = buildVariant(lessonId, checkIndex, variantSeed);
      if (!variant) return null;
      expected = variant;
    }
    let isCorrect: boolean;
    if (expected.input === 'rational') {
      // An exact typed value (Grade 4): equal values count, as on the page.
      const verdict = checkSecondaryAnswer({ kind: 'number', value: expected.value ?? '' }, answerText);
      if (verdict === 'invalid') return null;
      isCorrect = verdict === 'correct';
    } else {
      // A typed number (up to 10,000) or a single option index.
      if (!(expected.input === 'number' ? /^\d{1,5}$/ : /^\d$/).test(answerText)) return null;
      isCorrect = Number(answerText) === expected.answer;
    }
    return {
      source: 'mission',
      isCorrect,
      topicId: key.topicId,
      exerciseId: `mission-${lessonId}-c${checkIndex}${variantSeed ? `-v${variantSeed}` : ''}`,
      seed: variantSeed || checkIndex,
      creditId: `mission:${studentId}:${lessonId}:${checkIndex}`,
      lessonId,
      checkIndex,
    };
  }

  return null;
}

export interface ResolvedGameRound {
  game: SkillGameId;
  level: SkillDifficulty;
  seed: number;
  isCorrect: boolean;
  topicId: TopicId;
}

/**
 * A training game round: { game, level, seed, answer } where answer is "n" or "x;y" (Sea Cannon).
 * The round is rebuilt from (game, level, seed). Null when malformed.
 */
export function resolveGameRound(item: Record<string, unknown>): ResolvedGameRound | null {
  const game = String(item.game ?? '') as SkillGameId;
  const meta = SKILL_GAMES_META.find((entry) => entry.id === game);
  const level = Number(item.level);
  const seed = Number(item.seed);
  const answer = String(item.userAnswer ?? '').trim();
  if (!meta || ![1, 2, 3].includes(level) || !Number.isSafeInteger(seed) || seed < 0 || answer.length > 32) return null;
  const challenge = generateSkillChallenge(game, level as SkillDifficulty, seed);
  let isCorrect: boolean;
  if (meta.inputMode === 'xy') {
    const [x, y] = answer.split(';');
    const verdict = evaluateSkillXYAnswer(challenge, x ?? '', y ?? '');
    if (!verdict.valid) return null;
    isCorrect = verdict.isCorrect;
  } else {
    const verdict = evaluateSkillAnswer(challenge, answer);
    if (!verdict.valid) return null;
    isCorrect = verdict.isCorrect;
  }
  return { game, level: level as SkillDifficulty, seed, isCorrect, topicId: GAME_TOPIC[game] };
}
