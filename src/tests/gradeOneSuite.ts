import assert from 'node:assert/strict';
import { GRADE_ONE_LESSONS, GRADE_ONE_PACKAGES } from '../content/grade1';
import { GRADE_ONE_ASSESSMENTS, hasGradeOneEvidence } from '../content/grade1/assessments';
import { buildGradeOneLessonUrl } from '../i18n/routes';
import { getGradeById } from '../math/curriculum';
import { GRADE_ONE_ADVENTURES } from '../content/grade1/adventures';
import { getGradeOneHints } from '../content/grade1/hints';
import { moveOnMap, PYRAMID, storySceneHtml } from '../lib/storyScene';
import { evaluate } from '../scripts/dayCalculator';
import { DAY_MISSION_ICONS, DAY_PLACES } from '../content/grade1/day';
import { generatePractice, GRADE_ONE_MISSION_SKILLS } from '../math/practice/generators';
import { resolveMissionAttempt } from '../lib/server/missionAttempts';
import { dayAnswerHtml, hasWords } from '../lib/dayAnswers';
import { afterAnswer, countDue, pickReview, REVIEW_SIZE, type ReviewSchedule } from '../lib/review';

export function runGradeOneTests() {
  const counts = [3, 4, 3, 3, 5, 3, 5, 3, 2, 2, 3, 3, 2, 2];
  assert.equal(GRADE_ONE_LESSONS.length, 43);
  assert.equal(new Set(GRADE_ONE_LESSONS.map(l => l.id)).size, 43);
  assert.equal(GRADE_ONE_PACKAGES.length, 14);
  assert.equal(getGradeById('grade-1').lessons.length, 43);
  // The day map covers every mission once, in order.
  assert.deepEqual(DAY_PLACES.map(p => p.range), DAY_PLACES.map((p, i) => [i === 0 ? 0 : DAY_PLACES[i - 1].range[1], p.range[1]]));
  assert.equal(DAY_PLACES.at(-1)!.range[1], GRADE_ONE_LESSONS.length);
  assert.equal(DAY_MISSION_ICONS.length, GRADE_ONE_LESSONS.length);
  for (const [index, pack] of GRADE_ONE_PACKAGES.entries()) {
    const lessons = GRADE_ONE_LESSONS.filter(l => l.packageId === pack.id);
    assert.equal(lessons.length, counts[index], `Plan coverage for ${pack.id}`);
    for (const prerequisite of pack.prerequisites) {
      assert(GRADE_ONE_PACKAGES.slice(0, index).some(p => p.id === prerequisite), 'Prerequisites must exist and be acyclic');
    }
    const assessment = GRADE_ONE_ASSESSMENTS[pack.id];
    assert.equal(assessment.length, 5);
    assert.equal(new Set(assessment.map(q => q.prompt['en-US'])).size, 5);
    const guided = new Set(lessons.flatMap(l => l.checks.map(q => q.prompt['en-US'])));
    for (const item of assessment) assert(!guided.has(item.prompt['en-US']), 'Assessment must use a fresh prompt');
  }
  const checks = [...GRADE_ONE_LESSONS.flatMap(l => l.checks), ...Object.values(GRADE_ONE_ASSESSMENTS).flat()];
  assert.equal(checks.length, 156);
  for (const check of checks) {
    const where = check.prompt['en-US'];
    // Two options can be passed by pressing both: a number is typed, anything else has 3 options.
    if (check.input === 'number') {
      assert.equal(check.options.length, 0, `${where}: a typed answer has no options`);
      assert(Number.isInteger(check.answer) && check.answer >= 0 && check.answer <= 100, `${where}: typed answer in range`);
    } else {
      assert.equal(check.input, undefined, `${where}: Grade 1 types whole numbers only`);
      assert.equal(check.options.length, 3, `${where}: three options, each wrong one a typical error`);
      assert(Number.isInteger(check.answer) && check.answer >= 0 && check.answer < check.options.length);
    }
    for (const locale of ['es-AR', 'en-US'] as const) {
      assert.equal(new Set(check.options.map(o => o[locale])).size, check.options.length);
      // Options are drawn without the hero component, so they cannot name the hero.
      for (const option of check.options) assert(!option[locale].includes('{name}'), `${where}: options cannot use {name}`);
    }
  }
  // A child who cannot read yet can hear every option that has words.
  for (const lesson of GRADE_ONE_LESSONS) {
    for (const check of lesson.checks.filter(c => !c.input)) {
      for (const locale of ['es-AR', 'en-US'] as const) {
        const texts = check.options.map(o => o[locale]);
        const html = dayAnswerHtml({ options: texts }, locale, 'q');
        const listens = (html.match(/data-speak=/g) ?? []).length;
        assert.equal(listens, hasWords(texts) ? texts.length : 0, `${lesson.id}: one listen button per option with words`);
        if (lesson.id === 'G01-05-L05') assert(listens > 0, 'Coins are read aloud in both languages');
      }
    }
  }
  // The right option must not always sit in the same place.
  const positions = checks.filter(check => !check.input).map(check => check.answer);
  for (const position of [0, 1, 2]) assert(positions.filter(p => p === position).length >= positions.length / 6, `Answer position ${position} is too rare`);
  // Every challenge has a generator: a wrong answer brings a version with new numbers.
  for (const lesson of GRADE_ONE_LESSONS) {
    const skills = GRADE_ONE_MISSION_SKILLS[lesson.id];
    assert(skills, `${lesson.id}: both challenges need a generator`);
    lesson.checks.forEach((check, index) => {
      for (let seed = 1; seed <= 40; seed++) {
        const version = generatePractice(skills[index], seed);
        assert(version.scene, `${lesson.id} #${index}: a version redraws the picture`);
        assert.equal(version.input === 'number', check.input === 'number', `${lesson.id} #${index}: versions answer the same way as the mission (${skills[index]})`);
        assert.equal(Boolean(version.build), Boolean(check.build), `${lesson.id} #${index}: versions build when the mission builds (${skills[index]})`);
      }
      // The server re-creates a version from (skill, seed) and checks a typed number or an option.
      const version = generatePractice(skills[index], 7);
      const attempt = (userAnswer: string) => resolveMissionAttempt({ source: 'practice', skill: skills[index], seed: 7, userAnswer, lessonId: lesson.id, checkIndex: index }, 'u-test');
      assert.equal(attempt(String(version.answerIndex))?.isCorrect, true, `${lesson.id} #${index}: the server accepts the right answer`);
      const wrong = version.input === 'number' ? String(version.answerIndex + 1) : String((version.answerIndex + 1) % 3);
      assert.equal(attempt(wrong)?.isCorrect, false, `${lesson.id} #${index}: the server rejects a wrong answer`);
      if (version.input !== 'number') assert.equal(attempt('7'), null, `${lesson.id} #${index}: no option 7`);
      // The authored question is checked from the answer key (typed number or option index).
      const authored = resolveMissionAttempt({ source: 'mission', lessonId: lesson.id, checkIndex: index, userAnswer: String(check.answer) }, 'u-test');
      assert.equal(authored?.isCorrect, true, `${lesson.id} #${index}: the authored answer is accepted`);
    });
  }
  const visit = (value: unknown) => {
    if (!value || typeof value !== 'object') return;
    if ('es-AR' in value || 'en-US' in value) {
      for (const locale of ['es-AR', 'en-US']) {
        assert(typeof value[locale] === 'string' && value[locale].trim().length > 0, `Missing ${locale}`);
        assert(!value[locale].includes('|'), 'Unparsed localization separator');
      }
    }
    for (const child of Object.values(value)) visit(child);
  };
  visit(GRADE_ONE_LESSONS);
  visit(GRADE_ONE_ASSESSMENTS);
  visit(GRADE_ONE_ADVENTURES);
  assert.deepEqual(GRADE_ONE_ADVENTURES.map(a => a.id), GRADE_ONE_LESSONS.map(l => l.id), 'Every lesson has exactly one ordered story');
  for (const adventure of GRADE_ONE_ADVENTURES) {
    const id = adventure.id;
    assert(adventure.intro, `${id}: every mission says what the hero needs`);
    for (const step of adventure.steps) {
      if (step.kind === 'track') {
        assert(step.track, `${id}: a page track needs its start and target`);
        const { start, target, direction } = step.track!;
        assert((target - start) * direction > 0, `${id}: the marker moves towards its target`);
        assert(target >= 0 && target < step.rows[0].items.length);
      }
      if (step.spread) assert(step.after, `${id}: spreading out needs the spread arrangement`);
      if (step.kind === 'route') {
        assert(step.route, `${id}: a map needs its start and goal`);
        assert.equal(step.rows[0].items[step.route!.start]['en-US'], '🏠', `${id}: the walk starts at the house`);
      }
      if (step.kind === 'calendar') assert(step.track, `${id}: a calendar walk needs its start and target`);
    }
  }
  for (const adventure of GRADE_ONE_ADVENTURES) {
    const hints = getGradeOneHints(adventure.id);
    assert.equal(hints.length, adventure.steps.length, 'Each story question needs an action hint');
    visit(hints);
    const lesson = GRADE_ONE_LESSONS.find(item => item.id === adventure.id)!;
    hints.forEach((hint, index) => {
      for (const locale of ['es-AR', 'en-US'] as const) {
        assert.notEqual(hint[locale], lesson.checks[index].explanation[locale], 'Hints must be separate from worked answers');
      }
    });
    assert.equal(adventure.steps.length, 2);
    const lessonChecks = GRADE_ONE_LESSONS.find(item => item.id === adventure.id)!.checks;
    for (const [stepIndex, step] of adventure.steps.entries()) {
      // A "build N" challenge may draw no picture: its pile and target are the picture.
      assert(step.rows.length > 0 || lessonChecks[stepIndex].build, `${adventure.id}: a picture for every challenge`);
      if (step.kind === 'route') assert.equal(step.rows[0].items.length, 9);
      if (step.kind === 'track') {
        const numbers = step.rows[0].items.map(i => Number(i['en-US']));
        assert(numbers.every(Number.isFinite));
        assert(numbers.every((n, i) => i === 0 || n > numbers[i - 1]), 'Track must increase from left to right');
      }
      // A "?" revealed by the change (a missing number or the next piece) is not a rearrangement.
      const reveals = step.rows.some(r => r.items.some(i => i['en-US'] === '?'));
      if (['sorting', 'people', 'cards'].includes(step.kind) && step.after && !reveals && !adventure.id.startsWith('G01-08')) {
        const values = (rows: typeof step.rows) => rows.flatMap(r => r.items.map(i => i['en-US'])).sort();
        assert.deepEqual(values(step.rows), values(step.after), 'Rearranging must preserve objects');
      }
    }
  }
  // Numbers: within 20 at home and with the friends; up to 100 from the park on (CABA
  // first grade reads numbers to about 100). Tens up to 100 still comes late in the day.
  const tensAt = GRADE_ONE_LESSONS.findIndex(l => l.id === 'G01-02-L03');
  assert(tensAt > GRADE_ONE_LESSONS.findIndex(l => l.id === 'G01-14-L01'), 'Tens up to 100 comes after adding and subtracting');
  assert.deepEqual(GRADE_ONE_LESSONS.map(l => l.order), GRADE_ONE_LESSONS.map((_, i) => i + 1), 'Lesson order follows the day');
  const biggest = (texts: string[]) => Math.max(0, ...texts.flatMap(t => (t.match(/\d+/g) ?? []).map(Number)));
  const parkAt = DAY_PLACES.find(p => p.id === 'park')!.range[0];
  for (const [position, lesson] of GRADE_ONE_LESSONS.entries()) {
    const limit = position < parkAt ? 20 : 100;
    const authored = lesson.checks.flatMap(check => [check.prompt['es-AR'], String(check.answer)]);
    assert(biggest(authored) <= limit, `${lesson.id}: numbers within ${limit}`);
    const adventure = GRADE_ONE_ADVENTURES.find(a => a.id === lesson.id)!;
    assert(biggest(adventure.steps.flatMap(step => [...step.rows, ...(step.after ?? [])].flatMap(r => r.items.map(i => i['es-AR'])))) <= limit, `${lesson.id}: pictures within ${limit}`);
    for (const skill of GRADE_ONE_MISSION_SKILLS[lesson.id]) {
      for (let seed = 1; seed <= 300; seed++) {
        const version = generatePractice(skill, seed);
        const items = [...(version.scene?.rows ?? []), ...(version.scene?.after ?? [])].flatMap(r => r.items.map(i => typeof i === 'string' ? i : i['es-AR']));
        // Wrong options may show a typical slip beyond 20 (writing fifteen as 51).
        const texts = [version.prompt['es-AR'], ...items, version.input === 'number' ? String(version.answerIndex) : ''];
        assert(biggest(texts) <= limit, `${skill} seed ${seed}: numbers within ${limit}`);
      }
    }
  }
  for (const route of [['up','up','right','right'], ['right','right','up','up']]) {
    assert.equal(route.reduce(moveOnMap, 6), 2, 'Both routes reach the same garden');
  }
  for (let position = 0; position < 9; position++) {
    for (const direction of ['up','down','left','right']) {
      const next = moveOnMap(position, direction);
      assert(next >= 0 && next < 9);
      assert(Math.abs(Math.floor(next / 3) - Math.floor(position / 3)) + Math.abs(next % 3 - position % 3) <= 1, 'No wrapping across map edges');
    }
  }
  for (const lesson of GRADE_ONE_LESSONS) {
    assert.equal(lesson.steps.length, 3);
    assert.equal(lesson.checks.length, 2);
    assert(lesson.scene.items.length > 0);
    assert.equal(buildGradeOneLessonUrl('es-AR', lesson.id), `/es-ar/matematicas/grado/1-grado/${lesson.id.toLowerCase()}/`);
    assert.equal(buildGradeOneLessonUrl('en-US', lesson.id), `/en-us/mathematics/grade/grade-1/${lesson.id.toLowerCase()}/`);
  }
  // Clock emoji are drawn as a face with its 12 numbers, the short hand on the hour.
  const clock = storySceneHtml({ kind: 'groups', rows: [{ label: 'Reloj', items: ['🕔'] }] }, 'es-AR');
  assert.equal((clock.match(/<text /g) ?? []).length, 12, 'A clock shows its 12 numbers');
  assert(clock.includes('mk-scene__clock-short'), 'A clock has its short hand');
  // The pyramid has no emoji: the scene draws it.
  assert(storySceneHtml({ kind: 'groups', rows: [{ label: 'Objeto', items: [PYRAMID] }] }, 'es-AR').includes('mk-scene__solid'), 'A pyramid is drawn');
  // The checking calculator: whole numbers, + and −, left to right.
  assert.equal(evaluate('11 − 4'), 7);
  assert.equal(evaluate('8 + 2 + 3'), 13);
  assert.equal(evaluate('13 - 5'), 8);
  assert.equal(evaluate('7 +'), null);
  assert.equal(evaluate('+ 3'), null);
  assert(GRADE_ONE_ADVENTURES.find(a => a.id === 'G01-14-L02')!.steps.every(step => step.calculator), 'The checking mission has a calculator');
  // "Let's review": spaced steps of 1, 3, 7, 14 days; a mistake brings a challenge back at once.
  const DAY = 24 * 60 * 60 * 1000;
  const now = 1_000 * DAY;
  let entry = afterAnswer(undefined, true, now);
  assert.equal(entry.due, now + DAY);
  entry = afterAnswer(entry, true, now); assert.equal(entry.due, now + 3 * DAY);
  entry = afterAnswer(entry, true, now); assert.equal(entry.due, now + 7 * DAY);
  entry = afterAnswer(entry, true, now); assert.equal(entry.due, now + 14 * DAY);
  entry = afterAnswer(entry, true, now); assert.equal(entry.due, now + 14 * DAY, 'Steps stop at 14 days');
  entry = afterAnswer(entry, false, now); assert.deepEqual(entry, { due: now, streak: 0, misses: 1 });
  const solvedKeys = ['G01-01-L01:0', 'G01-01-L01:1', 'G01-03-L01:0', 'G01-05-L01:0', 'G01-06-L01:1', 'G01-07-L02:0', 'G01-08-L01:0'];
  const schedule: ReviewSchedule = {
    'G01-01-L01:0': { due: now + DAY, streak: 1, misses: 0 },
    'G01-01-L01:1': { due: now + 5 * DAY, streak: 2, misses: 0 },
    'G01-03-L01:0': { due: now - 2 * DAY, streak: 1, misses: 0 },
    'G01-05-L01:0': { due: now, streak: 0, misses: 2 },
    'G01-06-L01:1': { due: now + 2 * DAY, streak: 1, misses: 0 },
  };
  const picked = pickReview(solvedKeys, schedule, now);
  const countDueKeys = solvedKeys.filter((key) => (schedule[key]?.due ?? 0) <= now);
  assert.equal(picked.length, REVIEW_SIZE);
  assert.equal(picked[0], 'G01-05-L01:0', 'Mistakes come first');
  assert.deepEqual(picked.slice(1, 4), ['G01-03-L01:0', 'G01-07-L02:0', 'G01-08-L01:0'], 'Then the oldest due, then never-reviewed ones');
  assert.equal(picked[4], 'G01-01-L01:0', 'A short session fills up with the ones due soonest');
  assert.equal(countDue(solvedKeys, schedule, now), 4);
  assert.deepEqual(pickReview([], schedule, now), [], 'Nothing solved, nothing to review');
  assert(pickReview(['G01-01-L01:0'], {}, now).every(key => solvedKeys.includes(key)));
  // Mastery bar (specs/ADW-001-practice-level.md, D9): due ones always first; within due
  // and within later ones, unfilled bars first, same order inside each group.
  const full = { 'G01-05-L01:0': 5, 'G01-03-L01:0': 5, 'G01-07-L02:0': 2, 'G01-01-L01:0': 5 };
  const byBar = pickReview(solvedKeys, schedule, now, REVIEW_SIZE, full);
  assert.deepEqual(byBar, ['G01-07-L02:0', 'G01-08-L01:0', 'G01-05-L01:0', 'G01-03-L01:0', 'G01-06-L01:1'], 'Due ones keep their place; unfilled bars first inside each group');
  assert.deepEqual(byBar.filter((key) => countDueKeys.includes(key)).length, countDue(solvedKeys, schedule, now), 'Every due challenge the card counts is in the session');
  for (const key of solvedKeys) {
    const [lessonId, check] = key.split(':');
    assert(GRADE_ONE_MISSION_SKILLS[lessonId]?.[Number(check)], `${key}: a review needs a generator`);
  }
  assert(hasGradeOneEvidence([true, true, false, true, true]));
  assert(!hasGradeOneEvidence([true, true, true, true, false]), 'Reasoning cannot be skipped');
  assert(!hasGradeOneEvidence([true, true, true, false, true]), 'Transfer cannot be skipped');
  assert(!hasGradeOneEvidence([false, false, true, true, true]), 'Three correct is below the threshold');
  assert(!hasGradeOneEvidence([]));
  console.log('PASS [Grade 1] 43 lessons, 14 packages, 156 bilingual checks (typed or 3 options), generators for every challenge, prerequisites, routes, and assessment threshold');
}
