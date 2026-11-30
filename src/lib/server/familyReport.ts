// The family report for one student (Familia hub), built on the server from the
// student's checked answers. Decisions (2026-11-30): all time; progress per grade
// the student has answers in (profile grade first); locked chapters shown without
// numbers; weak spot = a chapter with ≥5 answers and <70% right; regularity in
// days only (no minutes); training games reported separately.
import type { GradeId, Locale } from '../../math/core/types';
import { GRADES_CATALOG } from '../../math/curriculum';
import { SCHOOL_COURSES } from '../../content/schoolCourses';
import { SECONDARY_COURSES, lessonItems } from '../../content/secondary';
import { isFreeLesson } from '../../content/premiumAccess';
import { SKILL_GAMES_META } from '../../math/arcade/skillGames';
import { buildSchoolLessonUrl } from '../../i18n/routes';
import type { StudentProfile, StoredAttempt } from '../db/d1Store';

export const WEAK_MIN_ANSWERS = 5;
export const WEAK_MAX_ACCURACY = 0.7;
/** Buenos Aires is UTC−3 all year (no daylight saving). */
const LOCAL_OFFSET_MS = -3 * 60 * 60 * 1000;

export interface MissionReport { id: string; title: string; done: boolean; url: string }
export interface ChapterReport {
  id: string;
  title: string;
  locked: boolean;
  missionsDone: number;
  missionsTotal: number;
  status: 'done' | 'progress' | 'new';
  missions: MissionReport[];
}
export interface GradeReport {
  gradeId: GradeId;
  label: string;
  isProfileGrade: boolean;
  secondary: boolean;
  missionsDone: number;
  missionsTotal: number;
  chapters: ChapterReport[];
}
export interface WeakSpot { chapterId: string; title: string; gradeLabel: string; accuracy: number; answers: number; url: string }
export interface GameReport { id: string; title: string; rounds: number; accuracy: number | null; bestLevel: number | null }
export interface FamilyReport {
  student: StudentProfile;
  summary: {
    missionsDone: number;
    answers: number;
    rightAnswers: number;
    accuracy: number | null;
    daysPractised: number;
    bestStreak: number;
    lastDay: string | null;
  };
  grades: GradeReport[];
  weakSpots: WeakSpot[];
  training: GameReport[];
}

interface CatalogLesson { id: string; title: string; checks: number }
interface CatalogChapter { id: string; title: string; lessons: CatalogLesson[] }
interface CatalogGrade { gradeId: GradeId; secondary: boolean; chapters: CatalogChapter[] }

/** Every grade's chapters and missions, in the student's language. */
function catalog(locale: Locale): CatalogGrade[] {
  const primary = SCHOOL_COURSES.map((course) => {
    const lessons = course.lessons as readonly { id: string; packageId: string; title: Record<Locale, string>; checks: readonly unknown[] }[];
    return {
      gradeId: course.gradeId as GradeId,
      secondary: false,
      chapters: course.packages.map((pack) => ({
        id: pack.id,
        title: pack.title[locale],
        lessons: lessons.filter((lesson) => lesson.packageId === pack.id).map((lesson) => ({ id: lesson.id, title: lesson.title[locale], checks: lesson.checks.length })),
      })),
    };
  });
  const secondary = SECONDARY_COURSES.map((course) => ({
    gradeId: course.gradeId,
    secondary: true,
    chapters: course.packages.map((pack) => ({
      id: pack.id,
      title: pack.title[locale],
      lessons: pack.lessons.map((lesson) => ({ id: lesson.id, title: lesson.title[locale], checks: lessonItems(lesson).length })),
    })),
  }));
  return [...primary, ...secondary];
}

/** The local calendar day (Buenos Aires) of an answer. */
function localDay(iso: string): string | null {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? new Date(time + LOCAL_OFFSET_MS).toISOString().slice(0, 10) : null;
}

/** Longest run of consecutive days among sorted YYYY-MM-DD strings. */
function bestStreak(days: string[]): number {
  let best = 0;
  let run = 0;
  let previous = 0;
  for (const day of days) {
    const value = Date.parse(`${day}T00:00:00Z`) / 86_400_000;
    run = value - previous === 1 ? run + 1 : 1;
    previous = value;
    best = Math.max(best, run);
  }
  return best;
}

const ratio = (right: number, total: number) => (total ? right / total : null);

export function buildFamilyReport(student: StudentProfile, attempts: StoredAttempt[], isPremium: boolean, locale: Locale): FamilyReport {
  const grades = catalog(locale);
  const gradeLabel = (gradeId: string) => GRADES_CATALOG.find((grade) => grade.id === gradeId)?.labelShort[locale].replace('.°', '.º') ?? gradeId;

  // Mission answers (the mission's own questions and their "new numbers") placed in a mission.
  const placed = attempts.filter((a) => (a.source === 'mission' || a.source === 'practice') && a.lessonId && !a.lessonId.startsWith('game:'));
  const solved = new Set(placed.filter((a) => a.correct && a.checkIndex !== null).map((a) => `${a.lessonId!.toUpperCase()}:${a.checkIndex}`));
  const lessonsWithAnswers = new Set(placed.map((a) => a.lessonId!.toUpperCase()));

  const lessonDone = (lesson: CatalogLesson) => lesson.checks > 0 && Array.from({ length: lesson.checks }, (_, i) => solved.has(`${lesson.id}:${i}`)).every(Boolean);

  const gradeReports: GradeReport[] = [];
  for (const grade of grades) {
    const touched = grade.chapters.some((chapter) => chapter.lessons.some((lesson) => lessonsWithAnswers.has(lesson.id)));
    const isProfileGrade = grade.gradeId === student.grade;
    if (!touched && !isProfileGrade) continue;
    const chapters = grade.chapters.map((chapter): ChapterReport => {
      const missions = chapter.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        done: lessonDone(lesson),
        url: buildSchoolLessonUrl(locale, grade.gradeId, lesson.id),
      }));
      const missionsDone = missions.filter((mission) => mission.done).length;
      const started = chapter.lessons.some((lesson) => lessonsWithAnswers.has(lesson.id));
      const locked = !isPremium && chapter.lessons.length > 0 && !isFreeLesson(chapter.lessons[0].id);
      return {
        id: chapter.id,
        title: chapter.title,
        locked,
        missionsDone,
        missionsTotal: missions.length,
        status: missions.length > 0 && missionsDone === missions.length ? 'done' : started ? 'progress' : 'new',
        missions,
      };
    });
    gradeReports.push({
      gradeId: grade.gradeId,
      label: gradeLabel(grade.gradeId),
      isProfileGrade,
      secondary: grade.secondary,
      missionsDone: chapters.reduce((sum, chapter) => sum + chapter.missionsDone, 0),
      missionsTotal: chapters.reduce((sum, chapter) => sum + chapter.missionsTotal, 0),
      chapters,
    });
  }
  // The profile grade first, then the others in school order.
  gradeReports.sort((a, b) => Number(b.isProfileGrade) - Number(a.isProfileGrade) || Number(a.gradeId.slice(6)) - Number(b.gradeId.slice(6)));

  // Weak spots: chapters with enough answers and too few right.
  const weakSpots: WeakSpot[] = [];
  for (const grade of grades) {
    for (const chapter of grade.chapters) {
      const ids = new Set(chapter.lessons.map((lesson) => lesson.id));
      const answers = placed.filter((a) => ids.has(a.lessonId!.toUpperCase()));
      const right = answers.filter((a) => a.correct).length;
      if (answers.length < WEAK_MIN_ANSWERS || right / answers.length >= WEAK_MAX_ACCURACY) continue;
      const target = chapter.lessons.find((lesson) => !lessonDone(lesson)) ?? chapter.lessons[0];
      weakSpots.push({
        chapterId: chapter.id,
        title: chapter.title,
        gradeLabel: gradeLabel(grade.gradeId),
        accuracy: right / answers.length,
        answers: answers.length,
        url: buildSchoolLessonUrl(locale, grade.gradeId, target.id),
      });
    }
  }
  weakSpots.sort((a, b) => a.accuracy - b.accuracy);

  // Training games, separately.
  const training = SKILL_GAMES_META.map((game): GameReport => {
    const rounds = attempts.filter((a) => a.source === 'game' && a.lessonId === `game:${game.id}`);
    const right = rounds.filter((a) => a.correct);
    return {
      id: game.id,
      title: game.title[locale],
      rounds: rounds.length,
      accuracy: ratio(right.length, rounds.length),
      bestLevel: right.length ? Math.max(...right.map((a) => a.difficulty)) : null,
    };
  });

  const days = [...new Set(attempts.map((a) => localDay(a.createdAt)).filter((day): day is string => day !== null))].sort();
  const rightAnswers = attempts.filter((a) => a.correct).length;
  return {
    student,
    summary: {
      missionsDone: gradeReports.reduce((sum, grade) => sum + grade.missionsDone, 0),
      answers: attempts.length,
      rightAnswers,
      accuracy: ratio(rightAnswers, attempts.length),
      daysPractised: days.length,
      bestStreak: bestStreak(days),
      lastDay: days.at(-1) ?? null,
    },
    grades: gradeReports,
    weakSpots,
    training,
  };
}

/** A made-up student and answers for the signed-out preview of the report (never stored). */
export function sampleFamilyReport(locale: Locale): FamilyReport {
  const student: StudentProfile = { id: 'sample', name: locale === 'es-AR' ? 'Lola' : 'Lola', grade: 'grade-3', hero: 'lola', skin: 'brown' };
  const course = SCHOOL_COURSES.find((item) => item.gradeId === 'grade-3')!;
  const lessons = course.lessons as readonly { id: string; packageId: string; checks: readonly unknown[] }[];
  const attempts: StoredAttempt[] = [];
  const day = (n: number) => new Date(Date.UTC(2026, 10, 2 + n, 18)).toISOString();
  // Chapter 1 finished, chapter 2 half done with a few misses in chapter 2.
  lessons.slice(0, 5).forEach((lesson, i) => {
    lesson.checks.forEach((_, check) => attempts.push({ topicId: 'multiplication-division', source: 'mission', lessonId: lesson.id, checkIndex: check, difficulty: 1, correct: true, createdAt: day(i) }));
  });
  for (let i = 0; i < 4; i++) attempts.push({ topicId: 'multiplication-division', source: 'mission', lessonId: lessons[3].id, checkIndex: 0, difficulty: 1, correct: false, createdAt: day(3) });
  for (let i = 0; i < 12; i++) attempts.push({ topicId: 'addition-subtraction', source: 'game', lessonId: 'game:addition', checkIndex: null, difficulty: 1, correct: i % 4 !== 0, createdAt: day(6 + (i % 3)) });
  for (let i = 0; i < 5; i++) attempts.push({ topicId: 'multiplication-division', source: 'game', lessonId: 'game:multiplication', checkIndex: null, difficulty: 1, correct: i % 2 === 0, createdAt: day(9) });
  return buildFamilyReport(student, attempts, false, locale);
}
