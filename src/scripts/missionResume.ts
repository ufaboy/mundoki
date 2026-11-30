// "Done" marks on mission links and "continue" links (tokens from content/missionResume.ts).
// Reads the student's solved questions on this device (synced with the server on
// a pull), so it works signed out too. Runs on every page and again whenever the
// solved list changes (event "mundoki:progress-updated").
import { studentScopedKey } from './activeStudent';

const COUNTED_KEY = 'mundoki_mission_checks_v1';

function solvedSet(): Set<string> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(studentScopedKey(COUNTED_KEY)) ?? '[]');
    return new Set(Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string').map((item) => item.toUpperCase()) : []);
  } catch {
    return new Set();
  }
}

/** True when every question of the mission (`ID:checks`) is solved. */
export function isMissionDone(token: string, solved: Set<string>): boolean {
  const [id, count] = token.split(':');
  const checks = Number(count);
  if (!id || !Number.isInteger(checks) || checks < 1) return false;
  for (let i = 0; i < checks; i++) if (!solved.has(`${id}:${i}`)) return false;
  return true;
}

/** The first unfinished mission id among the tokens, or null when all are done (or the list is empty). */
export function nextMission(tokens: string[], solved: Set<string>): string | null {
  const next = tokens.find((token) => !isMissionDone(token, solved));
  return next ? next.split(':')[0] : null;
}

function apply(): void {
  const solved = solvedSet();
  document.querySelectorAll<HTMLElement>('[data-mission]').forEach((link) => {
    const done = isMissionDone(link.dataset.mission ?? '', solved);
    link.dataset.done = String(done);
    // Screen readers hear it too (the check mark is drawn by CSS).
    let note = link.querySelector<HTMLElement>('.mk-done-sr');
    if (done && !note) {
      note = document.createElement('span');
      note.className = 'mk-done-sr';
      note.textContent = document.documentElement.lang.startsWith('es') ? ' · listo' : ' · done';
      link.append(note);
    } else if (!done) note?.remove();
  });
  document.querySelectorAll<HTMLAnchorElement>('a[data-resume]').forEach((link) => {
    const tokens = (link.dataset.resume ?? '').split(/\s+/).filter(Boolean);
    if (!tokens.length) return;
    link.dataset.resumeHref ??= link.getAttribute('href') ?? '';
    const original = link.dataset.resumeHref;
    const started = tokens.some((token) => isMissionDone(token, solved));
    const next = nextMission(tokens, solved);
    // Nothing done yet: keep the page's own link (the first mission, or the grade map).
    if (!started || !next) {
      link.setAttribute('href', original);
      return;
    }
    // Mission URLs end in the lesson id; a base given by data-resume-base is used as is.
    const base = link.dataset.resumeBase ?? original.replace(/[^/]+\/?$/, '');
    link.setAttribute('href', `${base}${next.toLowerCase()}/`);
  });
}

export function initMissionResume(): void {
  apply();
  document.addEventListener('mundoki:progress-updated', apply);
  window.addEventListener('pageshow', apply);
}
