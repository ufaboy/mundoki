// How a Grade 1 child answers a mission challenge: three choice buttons, or a
// box with a big number pad when the answer is a number they count or work out.
// One renderer for the server page and for the versions with new numbers shown
// in the browser, so both look and behave the same. Styles: .mk-choices and
// .mk-day__entry in design-system.css. Flow: scripts/dayLesson.ts.
import type { Locale } from '../math/core/types';

export interface DayAnswerSpec {
  /** Option texts in one language (already personalized); empty for a typed answer. */
  options: string[];
  input?: 'number';
  /** Word after the typed number, e.g. "bloques". */
  unit?: string;
  /** "Build N": the number is answered by moving objects from a pile into a target. */
  build?: { pile: string[]; placed?: string[]; slots?: number; from: string; to: string };
}

const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  retry: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5',
  sound: 'M4 10v4h4l5 4V6l-5 4zM16.5 9a4 4 0 0 1 0 6',
};

function escape(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

const icon = (name: 'check' | 'retry' | 'sound', className: string) =>
  `<svg class="mk-icon ${className}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}" /></svg>`;

/** Long options (phrases, calculations) go one per row in text size. */
export const isLongAnswer = (options: string[]) => options.some((option) => option.length > 7);

/**
 * Options with words get their own "listen" button: a child who cannot read yet
 * hears each answer before choosing. Numbers, shapes and calculations need none;
 * amounts of money ("$5, $2 y $1") get one too.
 */
export const hasWords = (options: string[]) => options.some((option) => /\p{L}{2}|\$/u.test(option));

export function dayAnswerHtml(spec: DayAnswerSpec, locale: Locale, labelledBy: string): string {
  const es = locale === 'es-AR';
  if (spec.input === 'number' && spec.build) {
    // No counter on purpose: the child counts the objects they move.
    const { pile, placed = [], slots, from, to } = spec.build;
    const pieces = pile.map((item) =>
      `<button type="button" class="mk-day__piece" data-day-piece aria-label="${es ? 'Mover' : 'Move'} ${escape(item)}">${escape(item)}</button>`).join('');
    const fixed = placed.map((item) => `<span class="mk-day__piece is-fixed" aria-hidden="true">${escape(item)}</span>`).join('');
    const empty = Math.max(0, (slots ?? 0) - placed.length);
    const holes = Array.from({ length: empty }, () => '<span class="mk-day__slot" data-day-slot aria-hidden="true">□</span>').join('');
    return `<form class="mk-day__build" data-day-build autocomplete="off" aria-labelledby="${labelledBy}">`
      + `<p class="mk-label">${escape(from)}</p><div class="mk-day__pile" data-day-pile>${pieces}</div>`
      + `<p class="mk-label">${escape(to)}</p><div class="mk-day__target${slots ? ' mk-day__target--slots' : ''}" data-day-target>${fixed}${holes}</div>`
      + `<div class="mk-day__entry-box">${icon('check', 'mk-icon--correct')}${icon('retry', 'mk-icon--retry')}`
      + `<button type="submit" class="mk-btn mk-btn--go">${es ? 'Listo' : 'Done'}</button></div>`
      + '</form>';
  }
  if (spec.input === 'number') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0']
      .map((key) => key === 'back'
        ? `<button type="button" class="mk-btn mk-day__key" data-day-key="back" aria-label="${es ? 'Borrar' : 'Delete'}">⌫</button>`
        : `<button type="button" class="mk-btn mk-day__key" data-day-key="${key}">${key}</button>`)
      .join('');
    return `<form class="mk-day__entry" data-day-entry autocomplete="off" aria-labelledby="${labelledBy}">`
      + `<div class="mk-day__entry-box"><input class="mk-input mk-input--answer" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-day-entry-input aria-label="${es ? 'Tu respuesta' : 'Your answer'}" />`
      + (spec.unit ? `<span class="mk-day__unit">${escape(spec.unit)}</span>` : '')
      + `${icon('check', 'mk-icon--correct')}${icon('retry', 'mk-icon--retry')}</div>`
      + `<div class="mk-day__keypad" role="group" aria-label="${es ? 'Teclado de números' : 'Number pad'}">${keys}`
      + `<button type="submit" class="mk-btn mk-btn--go mk-day__key">${es ? 'Listo' : 'Done'}</button></div>`
      + '</form>';
  }
  const long = isLongAnswer(spec.options);
  const speak = hasWords(spec.options);
  const buttons = spec.options.map((option, index) => {
    const choice = `<button type="button" class="mk-choice${long ? ' mk-choice--text' : ''}" data-day-answer="${index}">`
      + `<span data-day-option>${escape(option)}</span>${icon('check', 'mk-icon--correct')}${icon('retry', 'mk-icon--retry')}</button>`;
    if (!speak) return choice;
    const listen = `<button type="button" class="mk-btn mk-btn--icon mk-day__listen" data-speak="${escape(option)}" aria-label="${es ? 'Escuchar' : 'Listen to'}: ${escape(option)}">${icon('sound', '')}</button>`;
    return `<div class="mk-day__option">${choice}${listen}</div>`;
  }).join('');
  return `<div class="mk-choices${long ? ' mk-choices--stack' : ''}" role="group" aria-labelledby="${labelledBy}">${buttons}</div>`;
}
