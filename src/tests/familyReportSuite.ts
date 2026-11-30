// Family report (Familia hub): what the server logs for it (mission misses,
// training-game rounds, Grade 2/4 versions) and how the report is computed.
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Import the local store only after isolating its working directory. No real credentials or data.
process.chdir(mkdtempSync(path.join(tmpdir(), 'mundoki-report-')));
for (const key of ['DB', 'BETTER_AUTH_SECRET']) delete process.env[key];
process.env.BETTER_AUTH_SECRET = 'isolated-test-secret-with-at-least-32-characters';
const store = await import('../lib/db/d1Store');
const { POST: sync } = await import('../pages/api/progress/sync');
const { buildFamilyReport, sampleFamilyReport, WEAK_MIN_ANSWERS } = await import('../lib/server/familyReport');
const { findMissionCheck } = await import('../content/missionChecks');
const { gradeTwoVariants } = await import('../content/grade2/variants');
const { gradeFourVariants } = await import('../content/grade4/variants');
const { generateSkillChallenge } = await import('../math/arcade/skillGames');

const db = store.loadDb();
db.users.push({ id: 'u1', email: 'u1@example.invalid', name: 'u1', emailVerified: true } as any);
db.sessions.push({ token: 'session-u1', userId: 'u1', expiresAt: '2099-01-01T00:00:00Z' });
db.students = [{ id: 'kid', userId: 'u1', name: 'Kid', grade: 'grade-2', hero: 'lola', skin: 'dark', createdAt: '2026', updatedAt: '2026' }];
store.saveDb(db);
const post = async (attempts: unknown[]) => {
  const response = (await sync({
    request: new Request('http://localhost:3333/api/progress/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authorization: 'Bearer session-u1' },
      body: JSON.stringify({ studentId: 'kid', attempts }),
    }),
  } as any)) as Response;
  assert.equal(response.status, 200);
  return response.json();
};
const logged = () => store.listStudentAttemptsInStore('kid', {});

// ---------- Training-game rounds: checked, logged, never change the game state ----------
const round = generateSkillChallenge('addition', 1, 99);
let result = await post([
  { attemptId: 'g1', source: 'game', game: 'addition', level: 1, seed: 99, userAnswer: String(round.answer) },
  { attemptId: 'g2', source: 'game', game: 'addition', level: 1, seed: 99, userAnswer: String(round.answer + 1) },
  { attemptId: 'g3', source: 'game', game: 'addition', level: 2, seed: 5, userAnswer: '7' },
  { attemptId: 'g4', source: 'game', game: 'not-a-game', level: 1, seed: 5, userAnswer: '7' },
  { attemptId: 'g5', source: 'game', game: 'addition', level: 1, seed: 99, userAnswer: 'seven' },
]);
assert.deepEqual(result.syncedAttemptIds, ['g1', 'g2'], 'level 2 needs Premium; unknown games and non-numbers are refused');
assert.equal(result.gameState.totalAttempts, 0, 'game rounds never change the game state');
const coords = generateSkillChallenge('sea-cannon', 1, 7);
result = await post([{ attemptId: 'g6', source: 'game', game: 'sea-cannon', level: 1, seed: 7, userAnswer: `${coords.targetX};${coords.targetY}` }]);
assert.deepEqual(result.syncedAttemptIds, ['g6']);
let log = await logged();
assert.deepEqual(log.map((a) => [a.lessonId, a.correct]), [['game:addition', true], ['game:addition', false], ['game:sea-cannon', true]]);
console.log('PASS [Report logging] game rounds rebuilt and checked, Premium levels refused, state untouched');

// ---------- Mission misses and Grade 2 / Grade 4 versions ----------
const g2 = 'G02-01-L01';
const g2Key = findMissionCheck(g2, 0)!;
const g2Wrong = g2Key.input === 'number' ? String(g2Key.answer + 1) : String((g2Key.answer + 1) % 3);
result = await post([{ attemptId: 'miss-1', source: 'mission', lessonId: g2, checkIndex: 0, userAnswer: g2Wrong }]);
assert.deepEqual(result.syncedAttemptIds, ['miss-1']);
assert.equal(result.gameState.totalAttempts, 0, 'a miss earns nothing and changes nothing');
const [g2Version] = gradeTwoVariants(g2, 0, 'none', 1, 1234);
assert.ok(g2Version.seed > 0 && g2Version.seed < 2 ** 31, 'Grade 2 versions carry a usable seed');
result = await post([
  { attemptId: 'v2-forged', source: 'mission', lessonId: g2, checkIndex: 0, variantSeed: g2Version.seed, userAnswer: String(g2Version.answer + 1) },
  { attemptId: 'v2-right', source: 'mission', lessonId: g2, checkIndex: 0, variantSeed: g2Version.seed, userAnswer: String(g2Version.answer) },
]);
assert.equal(result.gameState.totalSolved, 1, 'the right answer to a Grade 2 version counts, the wrong one does not');
const g4 = 'G04-01-L01';
const [g4Version] = gradeFourVariants(g4, 0, 'none', 1, 777);
assert.ok(g4Version.seed > 0, 'Grade 4 versions carry a usable seed');
const g4Answer = g4Version.input === 'rational' ? g4Version.value! : String(g4Version.answer);
result = await post([{ attemptId: 'v4-right', source: 'mission', lessonId: g4, checkIndex: 0, variantSeed: g4Version.seed, userAnswer: g4Answer }]);
assert.equal(result.gameState.totalSolved, 2, 'a Grade 4 version is rebuilt and checked on the server');
log = await logged();
assert.ok(log.some((a) => a.lessonId === g2 && a.checkIndex === 0 && !a.correct), 'the miss is kept for the report');
console.log('PASS [Report logging] mission misses logged only, Grade 2 and Grade 4 versions rebuilt from their seed');

// ---------- Report ----------
const student = { id: 'kid', name: 'Kid', grade: 'grade-2', hero: 'lola', skin: 'dark' };
const at = (iso: string, lessonId: string | null, checkIndex: number | null, correct: boolean, source = 'mission', difficulty = 1) =>
  ({ topicId: 'addition-subtraction', source, lessonId, checkIndex, difficulty, correct, createdAt: iso });
const attempts = [
  // G02-01-L01 fully solved (one check through "new numbers"), on two Buenos Aires days.
  at('2026-11-10T14:00:00.000Z', 'G02-01-L01', 0, true),
  at('2026-11-11T02:30:00.000Z', 'G02-01-L01', 1, true, 'practice'), // 23:30 on the 10th in Buenos Aires
  at('2026-11-11T15:00:00.000Z', 'G02-01-L02', 0, true),
  at('2026-11-13T15:00:00.000Z', 'G02-01-L02', 0, false),
  // Chapter 2 of Grade 3: 5 answers, 1 right → weak spot.
  ...[true, false, false, false, false].map((ok, i) => at(`2026-11-12T1${i}:00:00.000Z`, 'G03-02-L01', 0, ok)),
  // Grade 4: only 4 answers, all wrong → not enough for a weak spot.
  ...[0, 1, 2, 3].map((i) => at(`2026-11-12T1${i}:30:00.000Z`, 'G04-02-L01', 0, false)),
  at('2026-11-12T20:00:00.000Z', 'game:division', null, true, 'game', 2),
  at('2026-11-12T20:01:00.000Z', 'game:division', null, false, 'game', 3),
];
const free = buildFamilyReport(student, attempts, false, 'en-US');
assert.deepEqual(free.grades.map((g) => g.gradeId), ['grade-2', 'grade-3', 'grade-4'], 'profile grade first, then graded with answers');
const g2Report = free.grades[0];
assert.equal(g2Report.chapters[0].missions[0].done, true, 'a mission is done when every check was solved (practice counts)');
assert.equal(g2Report.chapters[0].missions[1].done, false, 'one of two checks is not enough');
assert.equal(g2Report.chapters[0].status, 'progress');
assert.equal(g2Report.chapters[0].locked, false, 'the first chapter is free');
assert.equal(g2Report.chapters[1].locked, true, 'later chapters are locked without Premium');
assert.equal(buildFamilyReport(student, attempts, true, 'en-US').grades[0].chapters[1].locked, false, 'Premium opens them');
assert.equal(free.summary.missionsDone, 1);
assert.deepEqual(free.weakSpots.map((w) => w.chapterId), ['G03-02'], `a weak spot needs ≥${WEAK_MIN_ANSWERS} answers and <70% right`);
assert.match(free.weakSpots[0].url, /\/grade-3\/g03-02-l01\/$/);
assert.equal(free.summary.daysPractised, 4, 'days follow Buenos Aires time (10, 11, 12, 13)');
assert.equal(free.summary.bestStreak, 4);
assert.equal(free.summary.lastDay, '2026-11-13');
const division = free.training.find((g) => g.id === 'division')!;
assert.deepEqual([division.rounds, division.accuracy, division.bestLevel], [2, 0.5, 2], 'best level counts only rounds won');
assert.equal(free.training.find((g) => g.id === 'addition')!.bestLevel, null);
const empty = buildFamilyReport({ ...student, grade: 'grade-8' }, [], false, 'es-AR');
assert.deepEqual(empty.grades.map((g) => [g.gradeId, g.secondary]), [['grade-8', true]], 'an empty report still shows the profile grade');
assert.equal(empty.summary.accuracy, null);
assert.equal(empty.weakSpots.length, 0);
const sample = sampleFamilyReport('es-AR');
assert.ok(sample.summary.missionsDone > 0 && sample.weakSpots.length === 1, 'the signed-out preview shows progress and one topic to review');
console.log('PASS [Family report] missions done, Premium locks, weak-spot threshold, Buenos Aires days and streak, games, secundaria, preview');

// ---------- Done marks and "continue" (scripts/missionResume.ts, content/missionResume.ts) ----------
const { isMissionDone, nextMission } = await import('../scripts/missionResume');
const { missionToken, gradeResumeTokens } = await import('../content/missionResume');
const pulled = await post([]);
assert.ok(Array.isArray(pulled.solvedChecks), 'a pull returns the solved questions');
assert.ok(pulled.solvedChecks.includes('G02-01-L01:0') && pulled.solvedChecks.includes('G04-01-L01:0'), 'solved mission questions are listed');
assert.ok(!pulled.solvedChecks.some((key: string) => key.startsWith('game:')), 'game rounds are not mission questions');
assert.equal((await post([{ attemptId: 'g7', source: 'game', game: 'addition', level: 1, seed: 1, userAnswer: '1' }])).solvedChecks, undefined, 'only a pull sends the list');
const token = missionToken('g03-01-l01');
assert.match(token, /^G03-01-L01:\d+$/);
const checks = Number(token.split(':')[1]);
const all = new Set(Array.from({ length: checks }, (_, i) => `G03-01-L01:${i}`));
assert.equal(isMissionDone(token, all), true);
assert.equal(isMissionDone(token, new Set(['G03-01-L01:0'])), checks === 1, 'every question must be solved');
assert.equal(isMissionDone('G99-01-L01:0', all), false, 'a mission without questions is never done');
const grade3 = gradeResumeTokens('grade-3').split(' ');
assert.ok(grade3.length > 30 && grade3[0].startsWith('G03-01-L01:'), 'grade tokens follow course order');
assert.equal(nextMission(grade3, all), grade3[1].split(':')[0], 'continue goes to the first unfinished mission');
assert.equal(nextMission([token], all), null, 'nothing left when all are done');
console.log('PASS [Continue] pull lists solved questions, missions done only when every question is, next unfinished mission found');
