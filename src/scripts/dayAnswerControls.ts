// Makes the answer area drawn by dayAnswerHtml (lib/dayAnswers.ts) work: choice
// buttons, the number pad, and "build N" (tap objects from the pile into the target).
// Shared by the Grade 1 mission page (dayLesson.ts) and "Let's review" (dayReview.ts).

import type { Locale } from '../math/core/types';

export interface DayAnswerHandlers {
  /** The child's answer: an option index, a typed number, or how many objects were moved. */
  onAnswer(value: number, chosen: HTMLElement): void;
  /** A short message for the child (nothing typed yet, nothing moved yet). */
  onNotice(text: string): void;
}

function bindBuild(form: HTMLFormElement, locale: Locale, handlers: DayAnswerHandlers): void {
  const es = locale === 'es-AR';
  const pile = form.querySelector<HTMLElement>('[data-day-pile]')!;
  const target = form.querySelector<HTMLElement>('[data-day-target]')!;
  const slotted = target.querySelector('[data-day-slot]') !== null;
  form.querySelectorAll<HTMLButtonElement>('[data-day-piece]').forEach((piece) => {
    piece.addEventListener('click', () => {
      form.classList.remove('is-retry');
      if (piece.parentElement === pile) {
        const slot = target.querySelector('[data-day-slot]');
        if (slotted && !slot) return; // the board is full
        if (slot) slot.replaceWith(piece);
        else target.append(piece);
      } else {
        pile.append(piece);
        if (slotted) target.insertAdjacentHTML('beforeend', '<span class="mk-day__slot" data-day-slot aria-hidden="true">□</span>');
      }
      piece.focus();
    });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const moved = target.querySelectorAll('[data-day-piece]').length;
    if (!moved) {
      handlers.onNotice(es ? 'Tocá los objetos de arriba para ponerlos abajo.' : 'Tap the objects at the top to put them below.');
      return;
    }
    handlers.onAnswer(moved, form);
  });
}

function bindEntry(form: HTMLFormElement, locale: Locale, handlers: DayAnswerHandlers): void {
  const es = locale === 'es-AR';
  const input = form.querySelector<HTMLInputElement>('[data-day-entry-input]')!;
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 3);
    form.classList.remove('is-retry');
  });
  form.querySelectorAll<HTMLButtonElement>('[data-day-key]').forEach((key) => {
    key.addEventListener('click', () => {
      const value = key.dataset.dayKey!;
      input.value = value === 'back' ? input.value.slice(0, -1) : (input.value + value).slice(0, 3);
    });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!input.value) {
      handlers.onNotice(es ? 'Escribí un número con las teclas.' : 'Type a number with the keys.');
      input.focus();
      return;
    }
    handlers.onAnswer(Number(input.value), form);
  });
}

export function bindDayAnswers(holder: HTMLElement, locale: Locale, handlers: DayAnswerHandlers): void {
  holder.querySelectorAll<HTMLButtonElement>('[data-day-answer]').forEach((button) => {
    button.addEventListener('click', () => handlers.onAnswer(Number(button.dataset.dayAnswer), button));
  });
  const builder = holder.querySelector<HTMLFormElement>('[data-day-build]');
  if (builder) bindBuild(builder, locale, handlers);
  const entry = holder.querySelector<HTMLFormElement>('[data-day-entry]');
  if (entry) bindEntry(entry, locale, handlers);
}

/** Answer controls only: an option's "listen" button keeps working after the answer. */
export function setDayAnswersDisabled(holder: HTMLElement, disabled: boolean): void {
  holder.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button:not([data-speak]), input').forEach((control) => {
    control.disabled = disabled;
  });
}
