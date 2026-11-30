// The child playing on this device. A family account holds up to 4 children;
// the device remembers the last one (per account), and everything the browser
// keeps about play — game state, counted mission answers — is stored under
// that child. Signed out, the browser has one unnamed child and its keys have
// no suffix; on sign-up that progress moves to the first named child.
import { HERO_STORAGE_KEY } from '../content/heroes';
import { GRADE_STORAGE_KEY } from '../content/savedGrade';

export interface ActiveChild {
  id: string;
  name: string;
  grade: string;
  hero: string;
  skin: string;
}

export const CHILD_STORAGE_KEY = 'mundoki_child';
/** Browser keys that hold a child's play; see childScopedKey. */
export const CHILD_SCOPED_KEYS = ['mundoki_game_state_v1', 'mundoki_mission_checks_v1'] as const;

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

function isChild(value: unknown): value is ActiveChild {
  if (!value || typeof value !== 'object') return false;
  const child = value as Record<string, unknown>;
  return ['id', 'name', 'grade', 'hero', 'skin'].every((field) => typeof child[field] === 'string' && child[field] !== '');
}

/** The child chosen on this device for the signed-in account; null when signed out or not chosen yet. */
export function readActiveChild(): ActiveChild | null {
  const account = signedInAccountId();
  if (!account) return null;
  try {
    const saved: unknown = JSON.parse(read(CHILD_STORAGE_KEY) ?? 'null');
    if (!saved || typeof saved !== 'object') return null;
    const { accountId, child } = saved as { accountId?: unknown; child?: unknown };
    return accountId === account && isChild(child) ? child : null;
  } catch {
    return null;
  }
}

/** Remembers the child and makes its hero and grade the ones the pages use. */
export function setActiveChild(child: ActiveChild): void {
  const account = signedInAccountId();
  if (!account) return;
  const clean: ActiveChild = { id: child.id, name: child.name, grade: child.grade, hero: child.hero, skin: child.skin };
  write(CHILD_STORAGE_KEY, JSON.stringify({ accountId: account, child: clean }));
  write(HERO_STORAGE_KEY, JSON.stringify({ hero: clean.hero, skin: clean.skin }));
  write(GRADE_STORAGE_KEY, clean.grade);
}

export function clearActiveChild(): void {
  write(CHILD_STORAGE_KEY, null);
}

/** The browser key for a piece of play data: per child when signed in, plain when signed out. */
export function childScopedKey(base: string): string {
  const child = readActiveChild();
  return child ? `${base}:${child.id}` : base;
}

/**
 * Moves what was played signed out on this browser to a child (once): the
 * unnamed child's game state and counted answers become this child's, and the
 * answers still pending go to the server with the next sync.
 */
export function adoptSignedOutProgress(childId: string): void {
  for (const base of CHILD_SCOPED_KEYS) {
    const signedOut = read(base);
    if (signedOut === null) continue;
    if (read(`${base}:${childId}`) === null) write(`${base}:${childId}`, signedOut);
    write(base, null);
  }
}
