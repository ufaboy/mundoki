// "Let's review" on the Grade 1 day map: a short session of challenges the
// student already solved, with new numbers. Mistakes and long-unreviewed ones come
// first (lib/review.ts); each answer updates the schedule (reviewStore.ts) and,
// when right, earns stars like "new numbers" (re-checked on the server).

import type { Locale } from '../math/core/types';
import { DEFAULT_HERO, isHeroId, personalize } from '../content/heroes';
import { localizeScene, storySceneHtml, wireStoryScene } from '../lib/storyScene';
import { dayAnswerHtml } from '../lib/dayAnswers';
import { countDue, pickReview, REVIEW_SIZE } from '../lib/review';
import { generatePractice, GRADE_ONE_MISSION_SKILLS, PRACTICE_TOPIC, type PracticeExercise } from '../math/practice/generators';
import { readCounted, recordPracticeAnswer } from './missionProgress';
import { showStars } from './missionPractice';
import { bindDayAnswers, setDayAnswersDisabled } from './dayAnswerControls';
import { noteReviewAnswer, readReviewSchedule } from './reviewStore';
import { readMastery } from './masteryStore';
import { initListenButtons } from './speech';

const PAUSE_MS = 1600;

function heroText(template: string): string {
  const hero = document.documentElement.dataset.hero;
  return personalize(template, isHeroId(hero) ? hero : DEFAULT_HERO.hero);
}

/** Solved Grade 1 challenges that have a generator. */
function solvedChallenges(): string[] {
  return readCounted().filter((key) => {
    const [lessonId, check] = key.split(':');
    return lessonId.startsWith('G01-') && Boolean(GRADE_ONE_MISSION_SKILLS[lessonId]?.[Number(check)]);
  });
}

document.querySelectorAll<HTMLElement>('[data-day-review]').forEach((root) => {
  const locale: Locale = root.dataset.locale === 'en-US' ? 'en-US' : 'es-AR';
  const es = locale === 'es-AR';
  const get = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-review-${name}]`)!;
  const status = get('status');
  const stage = get('stage');
  const start = get<HTMLButtonElement>('start');
  const next = get<HTMLButtonElement>('next');
  const steps = [...get('progress').querySelectorAll<HTMLElement>('li')];

  let picks: string[] = [];
  let current = 0;
  let exercise: PracticeExercise | null = null;
  let firstTry = true;
  let paused = false;
  let listening = false;

  const showDue = () => {
    const due = countDue(solvedChallenges(), readReviewSchedule(), Date.now());
    const chip = get('due');
    chip.hidden = due === 0;
    chip.textContent = es ? `Para hoy: ${due}` : `Due today: ${due}`;
  };

  const showProgress = () => {
    steps.forEach((step, index) => {
      step.hidden = index >= picks.length;
      step.classList.toggle('is-done', index < current);
      step.classList.toggle('is-now', index === current);
    });
  };

  /** A new version of the current challenge (new numbers, picture, answers). */
  const show = (withHint: boolean) => {
    const [lessonId, check] = picks[current].split(':');
    exercise = generatePractice(GRADE_ONE_MISSION_SKILLS[lessonId][Number(check)], 1 + Math.floor(Math.random() * 2_000_000_000));
    get('title').textContent = heroText(exercise.prompt[locale]);
    get('step-text').textContent = exercise.scene?.intro ? heroText(exercise.scene.intro[locale]) : '';
    const drawn = exercise.scene && exercise.scene.rows.some((row) => row.items.length > 0);
    const sceneHolder = get('scene');
    sceneHolder.innerHTML = drawn && exercise.scene ? storySceneHtml(localizeScene(exercise.scene, locale), locale) : '';
    const scene = sceneHolder.querySelector<HTMLElement>('[data-mk-scene]');
    if (scene) wireStoryScene(scene, locale);
    const build = exercise.build && { ...exercise.build, from: exercise.build.from[locale], to: exercise.build.to[locale] };
    const answers = get('answers');
    answers.innerHTML = dayAnswerHtml(
      { options: exercise.options.map((option) => heroText(option[locale])), input: exercise.input, unit: exercise.unit?.[locale], build },
      locale,
      'review-question'
    );
    bindDayAnswers(answers, locale, { onAnswer: answer, onNotice: (text) => { status.textContent = text; } });
    void initListenButtons(answers);
    get('hint-text').textContent = heroText(exercise.hint[locale]);
    get('hint').hidden = !withHint;
    get('explanation').hidden = true;
    next.hidden = true;
    showProgress();
    get('title').focus();
  };

  function answer(value: number, chosen: HTMLElement) {
    if (paused || !exercise) return;
    const [lessonId, check] = picks[current].split(':');
    const checkIndex = Number(check);
    const isCorrect = value === exercise.answerIndex;
    showStars(root, recordPracticeAnswer({
      skill: exercise.skill, seed: exercise.seed, optionIndex: value, isCorrect,
      topicId: PRACTICE_TOPIC[exercise.skill], lessonId, checkIndex,
    }));
    setDayAnswersDisabled(get('answers'), true);
    if (isCorrect) {
      chosen.classList.add('is-correct');
      // A miss was already noted: it stays due; only a first-try answer moves it on.
      if (firstTry) noteReviewAnswer(lessonId, checkIndex, true);
      get('hint').hidden = true;
      get('explanation-text').textContent = heroText(exercise.explanation[locale]);
      get('explanation').hidden = false;
      status.textContent = es ? '¡Bien!' : 'Well done!';
      next.textContent = current < picks.length - 1 ? (es ? 'Siguiente' : 'Next') : (es ? 'Terminar' : 'Finish');
      next.hidden = false;
      next.focus();
      return;
    }
    chosen.classList.add('is-retry');
    if (firstTry) noteReviewAnswer(lessonId, checkIndex, false);
    firstTry = false;
    paused = true;
    status.textContent = es ? 'Casi. Átomo trae otros números.' : 'Almost. Átomo brings new numbers.';
    window.setTimeout(() => {
      paused = false;
      show(true);
      status.textContent = get('hint-text').textContent ?? '';
    }, PAUSE_MS);
  }

  const finish = () => {
    stage.hidden = true;
    start.hidden = false;
    start.textContent = es ? 'Repasar otra vez' : 'Review again';
    status.textContent = es
      ? `¡Repasaste ${picks.length} ${picks.length === 1 ? 'desafío' : 'desafíos'}! Volvé mañana: los que costaron vuelven primero.`
      : `You reviewed ${picks.length} ${picks.length === 1 ? 'challenge' : 'challenges'}! Come back tomorrow: the hard ones come back first.`;
    showDue();
  };

  next.addEventListener('click', () => {
    current += 1;
    firstTry = true;
    status.textContent = '';
    if (current >= picks.length) finish();
    else show(false);
  });

  start.addEventListener('click', () => {
    picks = pickReview(solvedChallenges(), readReviewSchedule(), Date.now(), REVIEW_SIZE, readMastery());
    if (!picks.length) {
      status.textContent = es
        ? 'Primero resolvé una misión del día. Después vas a poder repasarla acá.'
        : 'First solve a mission of the day. Then you can review it here.';
      return;
    }
    current = 0;
    firstTry = true;
    start.hidden = true;
    stage.hidden = false;
    status.textContent = '';
    if (!listening) {
      listening = true;
      void initListenButtons(stage.querySelector('.mk-day__ask') ?? stage);
    }
    show(false);
  });

  showDue();
  document.addEventListener('mundoki:progress-updated', showDue);
});
