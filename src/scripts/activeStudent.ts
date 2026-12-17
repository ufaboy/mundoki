// The student playing on this device. A family account holds up to 4 students;
// the device remembers the last one (per account), and everything the browser
// keeps about play — game state, counted mission answers — is stored under
// that student. Signed out, the browser has one unnamed student and its keys have
// no suffix; on sign-up that progress moves to the first named student.
import { HERO_STORAGE_KEY } from '../content/heroes';
import { GRADE_STORAGE_KEY } from '../content/savedGrade';

export interface ActiveStudent {
  id: string;
  name: string;
  grade: string;
  hero: string;
  skin: string;
}

export const STUDENT_STORAGE_KEY = 'mundoki_student';
/** Browser keys that hold a student's play; see studentScopedKey. */
export const STUDENT_SCOPED_KEYS = ['mundoki_game_state_v1', 'mundoki_mission_checks_v1', 'mundoki_review_v1', 'mundoki_mastery_v1'] as const;

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
}

/** The signed-in account id, or null when signed out. */
export function signedInAccountId(): string | null {
  if (!read('mundoki_token')) return null;
  try {
    const user: unknown = JSON.parse(read('mundoki_user') ?? 'null');
    const id = user && typeof user === 'object' ? (user as { id?: unknown }).id : undefined;
    return typeof id === 'string' && id ? id : null;
  } catch {
    return null;
  }
}

function isStudent(value: unknown): value is ActiveStudent {
  if (!value || typeof value !== 'object') return false;
  const student = value as Record<string, unknown>;
  return ['id', 'name', 'grade', 'hero', 'skin'].every((field) => typeof student[field] === 'string' && student[field] !== '');
}

/** The student chosen on this device for the signed-in account; null when signed out or not chosen yet. */
export function readActiveStudent(): ActiveStudent | null {
  const account = signedInAccountId();
  if (!account) return null;
  try {
    const saved: unknown = JSON.parse(read(STUDENT_STORAGE_KEY) ?? 'null');
    if (!saved || typeof saved !== 'object') return null;
    const { accountId, student } = saved as { accountId?: unknown; student?: unknown };
    return accountId === account && isStudent(student) ? student : null;
  } catch {
    return null;
  }
}

/** Remembers the student and makes its hero and grade the ones the pages use. */
export function setActiveStudent(student: ActiveStudent): void {
  const account = signedInAccountId();
  if (!account) return;
  const clean: ActiveStudent = { id: student.id, name: student.name, grade: student.grade, hero: student.hero, skin: student.skin };
  write(STUDENT_STORAGE_KEY, JSON.stringify({ accountId: account, student: clean }));
  write(HERO_STORAGE_KEY, JSON.stringify({ hero: clean.hero, skin: clean.skin }));
  write(GRADE_STORAGE_KEY, clean.grade);
}

export function clearActiveStudent(): void {
  write(STUDENT_STORAGE_KEY, null);
}

/** The browser key for a piece of play data: per student when signed in, plain when signed out. */
export function studentScopedKey(base: string): string {
  const student = readActiveStudent();
  return student ? `${base}:${student.id}` : base;
}

/**
 * Moves what was played signed out on this browser to a student (once): the
 * unnamed student's game state and counted answers become this student's, and the
 * answers still pending go to the server with the next sync.
 */
export function adoptSignedOutProgress(studentId: string): void {
  for (const base of STUDENT_SCOPED_KEYS) {
    const signedOut = read(base);
    if (signedOut === null) continue;
    if (read(`${base}:${studentId}`) === null) write(`${base}:${studentId}`, signedOut);
    write(base, null);
  }
}
