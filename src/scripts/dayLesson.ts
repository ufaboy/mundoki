// Grade 1 mission flow ("A day with {name}"): two challenges, each solved on a
// picture the child can touch. The child taps one of three answers or types the
// number on a pad. A right answer shows the explanation, the story reward in the
// hero's bubble, and counts towards the child's stars.
// A wrong answer never leaves the same question to be guessed again: after a short
// pause Átomo brings a version with new numbers (question, picture, answers) and
// its hint. "New numbers" brings another version for more practice.
// Versions come from GRADE_ONE_MISSION_SKILLS (math/practice), re-created on the
// server from (skill, seed) before an answer counts.

import type { Locale, TopicId } from '../math/core/types';
import { DEFAULT_HERO, isHeroId, personalize } from '../content/heroes';
import { localizeScene, storySceneHtml, wireStoryScene, type WiredScene } from '../lib/storyScene';
import { dayAnswerHtml } from '../lib/dayAnswers';
import { bindDayAnswers, setDayAnswersDisabled } from './dayAnswerControls';
import { noteReviewAnswer } from './reviewStore';
import { initDayCalculators } from './dayCalculator';
import { generatePractice, isPracticeSkill } from '../math/practice/generators';
import { readCounted, recordMissionCheck, recordMissionMiss, recordPracticeAnswer } from './missionProgress';
import { showStars } from './missionPractice';
import { initListenButtons } from './speech';

/** Time to read "Almost" before the new version appears. */
const PAUSE_MS = 1600;

function heroText(template: string): string {
  const hero = document.documentElement.dataset.hero;
  return personalize(template, isHeroId(hero) ? hero : DEFAULT_HERO.hero);
}

function freshSeed(previous: number): number {
  let seed = previous;
  while (seed === previous) seed = 1 + Math.floor(Math.random() * 2_000_000_000);
  return seed;
}

document.querySelectorAll<HTMLElement>('[data-day-lesson]').forEach((root) => {
  const locale: Locale = root.dataset.locale === 'en-US' ? 'en-US' : 'es-AR';
  const es = locale === 'es-AR';
  const questions = [...root.querySelectorAll<HTMLElement>('[data-day-question]')];
  const progress = [...root.querySelectorAll<HTMLElement>('[data-day-step]')];
  const speech = root.querySelector<HTMLElement>('[data-day-speech]')!;
  const retry = root.querySelector<HTMLElement>('[data-day-retry]')!;
  const status = root.querySelector<HTMLElement>('[data-day-status]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-day-next]')!;
  const finish = root.querySelector<HTMLAnchorElement>('[data-day-finish]')!;
  const mission = { lessonId: root.dataset.lessonId!, topicId: root.dataset.topicId as TopicId };

  let current = 0;
  let paused = false;
  /** A challenge counts as done once answered right, even if new numbers come after. */
  const done = questions.map(() => false);
  const scenes: WiredScene[] = [];

  const say = (template: string) => {
    speech.textContent = heroText(template);
  };
  const part = <T extends HTMLElement>(question: HTMLElement, name: string) => question.querySelector<T>(`[data-day-${name}]`)!;
  const setDisabled = (question: HTMLElement, disabled: boolean) => setDayAnswersDisabled(part(question, 'answers'), disabled);

  const wireScene = (question: HTMLElement, index: number) => {
    const scene = part(question, 'scene').querySelector<HTMLElement>('[data-mk-scene]');
    if (scene) scenes[index] = wireStoryScene(scene, locale);
  };

  const showProgress = () => {
    // The place picture grows with each right answer (see DayScene.astro).
    root.querySelector<HTMLElement>('[data-day-place-scene]')?.setAttribute('data-steps', String(done.filter(Boolean).length));
    progress.forEach((step, index) => {
      step.classList.toggle('is-done', done[index]);
      step.classList.toggle('is-now', index === current && !done[index]);
    });
  };

  const showControls = () => {
    next.hidden = !(done[current] && current < questions.length - 1);
    finish.hidden = !done.every(Boolean);
  };

  /** Counts the answer (the server re-checks it). Returns the new star total, or null. */
  const record = (question: HTMLElement, index: number, value: number, isCorrect: boolean): number | null => {
    const skill = question.dataset.skill;
    const seed = Number(question.dataset.practiceSeed);
    if (seed && isPracticeSkill(skill)) {
      return recordPracticeAnswer({ skill, seed, optionIndex: value, isCorrect, topicId: mission.topicId, lessonId: mission.lessonId, checkIndex: index });
    }
    const report = { ...mission, checkIndex: index, answer: String(value) };
    if (!isCorrect) {
      recordMissionMiss(report);
      return null;
    }
    return recordMissionCheck(report);
  };

  const succeed = (question: HTMLElement, index: number, chosen: HTMLElement) => {
    question.dataset.solved = 'true';
    // "Let's review": right on the first try comes back in a day; a mistake, at once.
    if (question.dataset.missed !== 'true') noteReviewAnswer(mission.lessonId, index, true);
    chosen.classList.add('is-correct');
    setDisabled(question, true);
    retry.hidden = true;
    part(question, 'hint').hidden = true;
    part(question, 'explanation').hidden = false;
    scenes[index]?.finish();
    say(question.dataset.reward ?? '');
    done[index] = true;
    showProgress();
    showControls();
    status.textContent = heroText(question.dataset.reward ?? '');
  };

  /** Puts a fresh version of the challenge in place: new numbers, picture, and answers. */
  const showVersion = (question: HTMLElement, index: number, withHint: boolean) => {
    const skill = question.dataset.skill;
    if (!isPracticeSkill(skill)) return;
    const exercise = generatePractice(skill, freshSeed(Number(question.dataset.practiceSeed) || 0));
    question.dataset.practiceSeed = String(exercise.seed);
    question.dataset.answer = String(exercise.answerIndex);
    delete question.dataset.solved;

    part(question, 'title').textContent = heroText(exercise.prompt[locale]);
    const build = exercise.build && { ...exercise.build, from: exercise.build.from[locale], to: exercise.build.to[locale] };
    part(question, 'answers').innerHTML = dayAnswerHtml(
      { options: exercise.options.map((option) => heroText(option[locale])), input: exercise.input, unit: exercise.unit?.[locale], build },
      locale,
      `day-question-${index}`
    );
    bindAnswers(question, index);
    // The new options have their own "listen" buttons.
    void initListenButtons(part(question, 'answers'));
    part(question, 'hint-text').textContent = heroText(exercise.hint[locale]);
    part(question, 'explanation-text').textContent = heroText(exercise.explanation[locale]);
    part(question, 'hint').hidden = !withHint;
    part(question, 'explanation').hidden = true;
    if (exercise.scene) {
      // A "build N" version may have no picture of its own: the pile and target are the picture.
      const drawn = exercise.scene.rows.some((row) => row.items.length > 0);
      part(question, 'scene').innerHTML = drawn ? storySceneHtml(localizeScene(exercise.scene, locale), locale) : '';
      delete scenes[index];
      if (drawn) wireScene(question, index);
      if (exercise.scene.intro) part(question, 'step-text').textContent = heroText(exercise.scene.intro[locale]);
      if (exercise.scene.reward) question.dataset.reward = exercise.scene.reward[locale];
    }
    showControls();
    part(question, 'title').focus();
  };

  const fail = (question: HTMLElement, index: number, chosen: HTMLElement) => {
    paused = true;
    if (question.dataset.missed !== 'true') noteReviewAnswer(mission.lessonId, index, false);
    question.dataset.missed = 'true';
    chosen.classList.add('is-retry');
    setDisabled(question, true);
    retry.hidden = false;
    status.textContent = es ? 'Casi. Átomo trae otros números.' : 'Almost. Átomo brings new numbers.';
    window.setTimeout(() => {
      paused = false;
      showVersion(question, index, true);
      status.textContent = heroText(part(question, 'hint-text').textContent ?? '');
    }, PAUSE_MS);
  };

  const answer = (question: HTMLElement, index: number, value: number, chosen: HTMLElement) => {
    if (paused || index !== current || question.dataset.solved === 'true') return;
    const isCorrect = value === Number(question.dataset.answer);
    showStars(root, record(question, index, value, isCorrect));
    if (isCorrect) succeed(question, index, chosen);
    else fail(question, index, chosen);
  };

  function bindAnswers(question: HTMLElement, index: number) {
    bindDayAnswers(part(question, 'answers'), locale, {
      onAnswer: (value, chosen) => answer(question, index, value, chosen),
      onNotice: (text) => { status.textContent = text; },
    });
  }

  questions.forEach((question, index) => {
    wireScene(question, index);
    bindAnswers(question, index);
    part<HTMLButtonElement>(question, 'new-numbers').addEventListener('click', () => {
      if (paused) return;
      retry.hidden = true;
      // Practice by choice starts clean for "Let's review".
      delete question.dataset.missed;
      showVersion(question, index, false);
      say(root.dataset.intro ?? '');
    });
  });

  next.addEventListener('click', () => {
    if (!done[current] || current >= questions.length - 1) return;
    current += 1;
    questions.forEach((question, index) => {
      question.hidden = index !== current;
    });
    retry.hidden = true;
    status.textContent = '';
    showProgress();
    showControls();
    // An "at a glance" picture starts its moment when the challenge appears.
    part(questions[current], 'scene').querySelector<HTMLButtonElement>('[data-mk-scene-peek]')?.click();
    part(questions[current], 'title').focus();
  });

  root.querySelector('[data-day-help]')?.addEventListener('click', () => {
    const question = questions[current];
    if (question.dataset.solved === 'true') return;
    part(question, 'hint').hidden = false;
    status.textContent = part(question, 'hint-text').textContent ?? '';
  });

  // "To master" links (Estrellas page) can open a mission at a later question (?q=N);
  // the questions before it must already be solved by this student.
  const start = Number(new URLSearchParams(window.location.search).get('q'));
  const solvedBefore = new Set(readCounted().map((key) => key.toUpperCase()));
  const lessonKey = mission.lessonId.toUpperCase();
  if (Number.isInteger(start) && start > 0 && start < questions.length && questions.slice(0, start).every((_, i) => solvedBefore.has(`${lessonKey}:${i}`))) {
    for (let i = 0; i < start; i += 1) done[i] = true;
    current = start;
    questions.forEach((question, index) => {
      question.hidden = index !== current;
    });
    showControls();
  }

  showProgress();
  initDayCalculators(root);
  void initListenButtons(root);
});
