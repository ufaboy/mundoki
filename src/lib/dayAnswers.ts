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
}

const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  retry: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5',
};

function escape(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

const icon = (name: 'check' | 'retry', className: string) =>
  `<svg class="mk-icon ${className}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}" /></svg>`;

/** Long options (phrases, calculations) go one per row in text size. */
export const isLongAnswer = (options: string[]) => options.some((option) => option.length > 7);

export function dayAnswerHtml(spec: DayAnswerSpec, locale: Locale, labelledBy: string): string {
  const es = locale === 'es-AR';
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
  const buttons = spec.options.map((option, index) =>
    `<button type="button" class="mk-choice${long ? ' mk-choice--text' : ''}" data-day-answer="${index}">`
    + `<span data-day-option>${escape(option)}</span>${icon('check', 'mk-icon--correct')}${icon('retry', 'mk-icon--retry')}</button>`
  ).join('');
  return `<div class="mk-choices${long ? ' mk-choices--stack' : ''}" role="group" aria-labelledby="${labelledBy}">${buttons}</div>`;
}
