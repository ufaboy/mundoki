// Checks what a family sends about a student (POST/PATCH /api/students). Only a
// first name or nickname, a grade and a hero are kept — nothing else about a student.
import { isHeroId, isHeroSkin } from '../../content/heroes';
import { GRADES_CATALOG } from '../../math/curriculum';

export interface StudentInput {
  name: string;
  grade: string;
  hero: string;
  skin: string;
}

export const STUDENT_NAME_MAX = 24;
const GRADE_IDS = new Set<string>(GRADES_CATALOG.map((grade) => grade.id));

/** A clean name: trimmed, inner spaces collapsed, no control characters, 1–24 characters. Null when unusable. */
export function cleanStudentName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  if (!name || [...name].length > STUDENT_NAME_MAX) return null;
  return name;
}

export function isGradeId(value: unknown): value is string {
  return typeof value === 'string' && GRADE_IDS.has(value);
}

/** All four fields for a new student, or the name of the first invalid field. */
export function parseNewStudent(body: Record<string, unknown>): { student: StudentInput } | { invalid: keyof StudentInput } {
  const name = cleanStudentName(body.name);
  if (!name) return { invalid: 'name' };
  if (!isGradeId(body.grade)) return { invalid: 'grade' };
  if (!isHeroId(body.hero)) return { invalid: 'hero' };
  if (!isHeroSkin(body.skin)) return { invalid: 'skin' };
  return { student: { name, grade: body.grade, hero: body.hero, skin: body.skin } };
}

/** Only the fields present in the body, each checked; or the name of the first invalid field. */
export function parseStudentChanges(body: Record<string, unknown>): { changes: Partial<StudentInput> } | { invalid: keyof StudentInput } {
  const changes: Partial<StudentInput> = {};
  if ('name' in body) {
    const name = cleanStudentName(body.name);
    if (!name) return { invalid: 'name' };
    changes.name = name;
  }
  if ('grade' in body) {
    if (!isGradeId(body.grade)) return { invalid: 'grade' };
    changes.grade = body.grade;
  }
  if ('hero' in body) {
    if (!isHeroId(body.hero)) return { invalid: 'hero' };
    changes.hero = body.hero;
  }
  if ('skin' in body) {
    if (!isHeroSkin(body.skin)) return { invalid: 'skin' };
    changes.skin = body.skin;
  }
  return { changes };
}

/** Deleting a student is confirmed by typing its name (case and outer spaces ignored). */
export function confirmsStudentName(typed: unknown, name: string): boolean {
  const clean = cleanStudentName(typed);
  return Boolean(clean) && clean!.toLocaleLowerCase('es') === name.toLocaleLowerCase('es');
}
