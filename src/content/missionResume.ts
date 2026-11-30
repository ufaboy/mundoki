// Tokens for "done" marks and "continue where you left off" links (see
// scripts/missionResume.ts). A token is `LESSONID:checks`: a mission is done
// when every one of its questions is in the student's solved list.
// Server-side only (it reads the course catalogue); pages put the tokens in
// data attributes:
//   data-mission="G03-01-L02:2"            a mission link, marked when done
//   data-resume="G03-01-L01:2 G03-01-L02:2" a link sent to the first unfinished one
import { SCHOOL_COURSES } from './schoolCourses';
import { SECONDARY_COURSES, lessonItems } from './secondary';
import type { GradeId } from '../math/core/types';

const CHECKS = new Map<string, number>([
  ...SCHOOL_COURSES.flatMap((course) =>
    (course.lessons as readonly { id: string; checks: readonly unknown[] }[]).map((lesson) => [lesson.id, lesson.checks.length] as const)),
  ...SECONDARY_COURSES.flatMap((course) => course.packages.flatMap((pack) => pack.lessons.map((lesson) => [lesson.id, lessonItems(lesson).length] as const))),
]);

const GRADE_LESSONS = new Map<string, string[]>([
  ...SCHOOL_COURSES.map((course) => [course.gradeId, (course.lessons as readonly { id: string }[]).map((lesson) => lesson.id)] as const),
  ...SECONDARY_COURSES.map((course) => [course.gradeId, course.packages.flatMap((pack) => pack.lessons.map((lesson) => lesson.id))] as const),
]);

export function missionToken(lessonId: string): string {
  const id = lessonId.toUpperCase();
  return `${id}:${CHECKS.get(id) ?? 0}`;
}

export function resumeTokens(lessonIds: readonly string[]): string {
  return lessonIds.map(missionToken).join(' ');
}

/** Every mission of a grade, in course order. */
export function gradeResumeTokens(gradeId: GradeId | string): string {
  return resumeTokens(GRADE_LESSONS.get(gradeId) ?? []);
}
