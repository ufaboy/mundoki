import type { LocalizedText } from '../math/core/types';
import type { BuildSpec } from '../math/practice/generators';

export const text = (value: string): LocalizedText => {
  const [es, en] = value.split('|');
  if (!es || !en) throw new Error(`Missing translation: ${value}`);
  return { 'es-AR': es, 'en-US': en };
};

export interface GradeOneCheck {
  prompt: LocalizedText;
  /** Choice options; empty when the learner types a number (`input: 'number'`). */
  options: LocalizedText[];
  /** Index of the right option, or the expected number when `input` is 'number'; unused (0) for 'rational'. */
  answer: number;
  explanation: LocalizedText;
  /**
   * Typed answer instead of choosing an option. 'number': a whole number in `answer`
   * (Grades 2–3). 'rational': an exact value in `value` — a whole number, a fraction
   * («3/4») or a decimal («2,08») — checked with the same rules as secundaria answers,
   * so equal values count (2/4 = 1/2) and «2.08» or «2,08» both read (Grade 4).
   */
  input?: 'number' | 'rational';
  /** Expected value of a 'rational' answer, as authored: «700000», «3/4», «2,08». */
  value?: string;
  /** Unit shown after the typed number, e.g. "cm" or "gemas". */
  unit?: LocalizedText;
  /** Grade 1 "build N": with input 'number', the child moves objects instead of typing. */
  build?: BuildSpec;
}

// Alternate the answer position; the author always supplies the correct option first.
export function check(prompt: string, correct: string, wrong: string, explanation: string): GradeOneCheck {
  const options = [text(correct), text(wrong)];
  const answer = prompt.length % 2;
  if (answer === 1) options.reverse();
  return { prompt: text(prompt), options, answer, explanation: text(explanation) };
}

// Challenge builders shared by the primary grades. A two-option question can be
// passed by pressing both buttons, so a check is either:
//   choice() — three or four options, each wrong one a typical error;
//   entry()  — the child types the number.
const hash = (value: string) => {
  let h = 2166136261;
  for (const char of value) h = Math.imul(h ^ char.codePointAt(0)!, 16777619) >>> 0;
  return h;
};

/** Options: the correct one first, then 2–3 typical errors. Its position is spread by a prompt hash. */
export function choice(prompt: string, correct: string, wrong: string[], explanation: string): GradeOneCheck {
  if (wrong.length < 2 || wrong.length > 3) throw new Error(`Choices need 3 or 4 options: ${prompt}`);
  const options = wrong.map(text);
  const answer = hash(prompt) % (wrong.length + 1);
  options.splice(answer, 0, text(correct));
  return { prompt: text(prompt), options, answer, explanation: text(explanation) };
}

/** Typed answer: `value` is the number the child must write; `unit` is shown after the box. */
export function entry(prompt: string, value: number, explanation: string, unit?: string): GradeOneCheck {
  if (!Number.isInteger(value) || value < 0 || value > 1000) throw new Error(`Typed answers are whole numbers to 1,000: ${prompt}`);
  return { prompt: text(prompt), options: [], answer: value, explanation: text(explanation), input: 'number', ...(unit ? { unit: text(unit) } : {}) };
}

export interface GradeOneLesson {
  id: string;
  packageId: string;
  order: number;
  title: LocalizedText;
  objective: LocalizedText;
  warmup: LocalizedText;
  story: LocalizedText;
  steps: LocalizedText[];
  scene: { kind: 'tokens' | 'cards'; items: string[]; caption: LocalizedText; layout?: 'row' | 'aligned' };
  misconception: LocalizedText;
  exit: LocalizedText;
  checks: GradeOneCheck[];
}

export function createLessonFactory(grade: number) {
return function lesson(
  packageNumber: number, lessonNumber: number, title: string, objective: string,
  warmup: string, story: string, steps: string[], items: string[], caption: string,
  misconception: string, exit: string, checks: GradeOneCheck[],
  kind: 'tokens' | 'cards' = 'cards',
): GradeOneLesson {
  const packageId = `G${String(grade).padStart(2, '0')}-${String(packageNumber).padStart(2, '0')}`;
  return {
    id: `${packageId}-L${String(lessonNumber).padStart(2, '0')}`, packageId,
    order: packageNumber * 10 + lessonNumber,
    title: text(title), objective: text(objective), warmup: text(warmup), story: text(story),
    steps: steps.map(text), scene: { kind, items, caption: text(caption) },
    misconception: text(misconception), exit: text(exit), checks,
  };
}

}
export const lesson = createLessonFactory(1);

/** "Build N" (Grade 1): the child moves `value` objects from the pile into the target. */
export function build(prompt: string, value: number, explanation: string, spec: BuildSpec): GradeOneCheck {
  if (spec.pile.length < value) throw new Error(`The pile needs at least ${value} objects: ${prompt}`);
  return { ...entry(prompt, value, explanation), build: spec };
}
