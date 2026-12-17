// Mastery bar (spec specs/ADW-001-practice-level.md): which questions have a bar,
// how the level is counted from stored answers, and the "To master" list.
import assert from 'node:assert/strict';
import { GRADE_ONE_MISSION_SKILLS } from '../math/practice/generators';
import { G6_MISSION_PRACTICE } from '../math/practice/missionSkills';
import { addMasteryStep, masteryFromAttempts, MASTERY_STEPS, parseMastery, practiceSkillFor, toMaster } from '../lib/mastery';

const g1 = 'G01-01-L01';
const g6 = Object.keys(G6_MISSION_PRACTICE)[0];
const right = (lessonId: string, checkIndex: number, source = 'practice') => ({ source, lessonId, checkIndex, correct: true });

// Which questions have a bar: Grade 1 both questions, Grade 6 the "new numbers" one only.
assert.equal(practiceSkillFor(g1, 0), GRADE_ONE_MISSION_SKILLS[g1][0]);
assert.equal(practiceSkillFor(g1.toLowerCase(), 1), GRADE_ONE_MISSION_SKILLS[g1][1], 'Lesson ids are case-insensitive');
assert.equal(practiceSkillFor(g6, 0), G6_MISSION_PRACTICE[g6]);
assert.equal(practiceSkillFor(g6, 1), null, 'Grade 6: only the question with "new numbers"');
assert.equal(practiceSkillFor('G03-01-L01', 0), null, 'Grade 3 has no "new numbers" button');
assert.equal(practiceSkillFor('G08-07-L01', 0), null, 'Secundaria keeps its own model');
assert.equal(practiceSkillFor(g1, 2), null);

// D2/D3/D5/D7: right answers count (mission and practice), wrong ones do not, capped at 5.
const map = masteryFromAttempts([
  right(g1, 0, 'mission'),
  right(g1, 0),
  { source: 'practice', lessonId: g1, checkIndex: 0, correct: false },
  right(g1, 1),
  ...Array.from({ length: 7 }, () => right(g6, 0)),
  right('G03-01-L01', 0),
  right('G08-07-L01', 0, 'mission'),
  { source: 'game', lessonId: 'game:snake', checkIndex: null, correct: true },
  { source: 'practice', lessonId: null, checkIndex: null, correct: true },
]);
assert.deepEqual(map, { [`${g1}:0`]: 2, [`${g1}:1`]: 1, [`${g6}:0`]: MASTERY_STEPS });

// D2/D5: a step on the client, capped; questions without a bar are ignored.
assert.deepEqual(addMasteryStep({}, g1, 0), { [`${g1}:0`]: 1 });
assert.deepEqual(addMasteryStep({ [`${g6}:0`]: 5 }, g6, 0), { [`${g6}:0`]: 5 });
assert.deepEqual(addMasteryStep({}, 'G03-01-L01', 0), {});

// D6: a map from the server or storage is cleaned: unknown keys and bad numbers dropped.
assert.deepEqual(parseMastery({ [`${g1}:0`]: 3, [`${g6}:0`]: 9, 'G03-01-L01:0': 2, x: 1, [`${g1}:1`]: 'a' }), { [`${g1}:0`]: 3, [`${g6}:0`]: 5 });
assert.deepEqual(parseMastery(null), {});
assert.deepEqual(parseMastery([1]), {});

// D8: "To master" = started (level 1–4) questions, in course order.
assert.deepEqual(toMaster({ [`${g6}:0`]: 2, [`${g1}:1`]: 4, [`${g1}:0`]: 5 }).map((item) => item.key), [`${g1}:1`, `${g6}:0`]);
assert.deepEqual(toMaster({}), []);

console.log('PASS [mastery] bar questions, counting, cap, parsing and "To master" list');

// ---------- Browser store (scripts/masteryStore.ts): D2, D6, D11 ----------
{
  const storage = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  };
  (globalThis as any).window = { localStorage };
  (globalThis as any).document = { dispatchEvent: () => true, addEventListener: () => {}, querySelectorAll: () => [] };
  const { noteMasteryStep, readMastery, replaceMastery, MASTERY_KEY } = await import('../scripts/masteryStore');
  const { adoptSignedOutProgress, STUDENT_STORAGE_KEY } = await import('../scripts/activeStudent');

  noteMasteryStep(g1, 0);
  noteMasteryStep(g1, 0);
  noteMasteryStep('G03-01-L01', 0);
  assert.deepEqual(readMastery(), { [`${g1}:0`]: 2 }, 'Signed out: steps count on this device; no bar, no step');

  // D11: signing in moves the signed-out levels to the student, like the other scoped keys.
  adoptSignedOutProgress('kid-1');
  assert.equal(storage.get(MASTERY_KEY), undefined);
  localStorage.setItem('mundoki_token', 'test-token');
  localStorage.setItem('mundoki_user', JSON.stringify({ id: 'family-1' }));
  localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify({ accountId: 'family-1', student: { id: 'kid-1', name: 'Kid', grade: 'grade-1', hero: 'tomi', skin: 'light' } }));
  assert.deepEqual(readMastery(), { [`${g1}:0`]: 2 }, 'The student keeps the levels earned signed out');

  // D6: the server's levels replace the local copy (a rejected answer disappears).
  replaceMastery({ [`${g1}:0`]: 1, [`${g6}:0`]: 4 });
  assert.deepEqual(readMastery(), { [`${g1}:0`]: 1, [`${g6}:0`]: 4 });
  console.log('PASS [mastery] browser store: local steps, sign-in move, server replace');
}
