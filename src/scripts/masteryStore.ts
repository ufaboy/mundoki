// The mastery bars of the active student, kept in this browser (per student on a
// shared device, like the solved-question list). Rules: lib/mastery.ts.
// A right answer moves the bar at once here; the server re-checks every answer and,
// on the next pull, its count replaces this copy (so a rejected answer is undone).
// Bars on a page are elements with `data-mastery-key="LESSONID:check"` (MasteryBar.astro).

import { addMasteryStep, MASTERY_STEPS, parseMastery, type MasteryMap } from '../lib/mastery';
import { studentScopedKey } from './activeStudent';

export const MASTERY_KEY = 'mundoki_mastery_v1';

export function readMastery(): MasteryMap {
  try {
    return parseMastery(JSON.parse(window.localStorage.getItem(studentScopedKey(MASTERY_KEY)) ?? '{}'));
  } catch {
    return {};
  }
}

function save(map: MasteryMap): void {
  try {
    window.localStorage.setItem(studentScopedKey(MASTERY_KEY), JSON.stringify(map));
  } catch {
    // Storage blocked: the bar moves for this visit only.
  }
  document.dispatchEvent(new CustomEvent('mundoki:progress-updated'));
}

/** One more right answer to this question (no-op for a question without a bar). */
export function noteMasteryStep(lessonId: string, checkIndex: number): void {
  const before = readMastery();
  const after = addMasteryStep(before, lessonId, checkIndex);
  if (after !== before) save(after);
}

/** The server's levels, sent with a pull (nothing was pending, so they are complete). */
export function replaceMastery(value: unknown): void {
  save(parseMastery(value));
}

/** Draws every bar on the page from the stored levels. */
export function renderMasteryBars(root: ParentNode = document): void {
  const map = readMastery();
  root.querySelectorAll<HTMLElement>('[data-mastery-key]').forEach((bar) => {
    const level = map[(bar.dataset.masteryKey ?? '').toUpperCase()] ?? 0;
    bar.dataset.level = String(level);
    bar.querySelectorAll<HTMLElement>('[data-mastery-step]').forEach((step, index) => step.classList.toggle('is-on', index < level));
    const label = (bar.dataset.masteryLabel ?? '{n}/{max}').replace('{n}', String(level)).replace('{max}', String(MASTERY_STEPS));
    bar.setAttribute('aria-label', label);
    bar.title = label;
  });
}

let wired = false;

/** Draws the bars now and again whenever progress changes. Safe to call more than once. */
export function initMasteryBars(): void {
  renderMasteryBars();
  if (wired) return;
  wired = true;
  document.addEventListener('mundoki:progress-updated', () => renderMasteryBars());
}
