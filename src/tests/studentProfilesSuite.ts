// Student profiles in a family account: input rules, the 4-student limit, family
// isolation, edits, deletion confirmed by name, and progress kept per student.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Import the local store only after isolating its working directory. No real credentials or data.
const root = process.cwd();
process.chdir(mkdtempSync(path.join(tmpdir(), 'mundoki-students-')));
for (const key of ['DB', 'BETTER_AUTH_SECRET']) delete process.env[key];
process.env.BETTER_AUTH_SECRET = 'isolated-test-secret-with-at-least-32-characters';
const store = await import('../lib/db/d1Store');
const studentInput = await import('../lib/server/studentInput');
const studentsApi = await import('../pages/api/students/index');
const studentApi = await import('../pages/api/students/[id]');
const { POST: sync } = await import('../pages/api/progress/sync');
const { generatePractice } = await import('../math/practice/generators');

// ---------- Input rules ----------
assert.equal(studentInput.cleanStudentName('  Lola   María '), 'Lola María');
assert.equal(studentInput.cleanStudentName(''), null);
assert.equal(studentInput.cleanStudentName('   '), null);
assert.equal(studentInput.cleanStudentName('x'.repeat(25)), null);
assert.equal(studentInput.cleanStudentName('Tomi\u0007'), 'Tomi');
assert.equal(studentInput.cleanStudentName(42), null);
assert.deepEqual(studentInput.parseNewStudent({ name: 'Tomi', grade: 'grade-13', hero: 'tomi', skin: 'light' }), { invalid: 'grade' });
assert.deepEqual(studentInput.parseNewStudent({ name: 'Tomi', grade: 'grade-3', hero: 'pepe', skin: 'light' }), { invalid: 'hero' });
assert.deepEqual(studentInput.parseNewStudent({ name: 'Tomi', grade: 'grade-3', hero: 'tomi', skin: 'green' }), { invalid: 'skin' });
assert.deepEqual(studentInput.parseStudentChanges({ grade: 'grade-12' }), { changes: { grade: 'grade-12' } });
assert.equal(studentInput.confirmsStudentName(' lola ', 'Lola'), true);
assert.equal(studentInput.confirmsStudentName('Tomi', 'Lola'), false);
console.log('PASS [Student input] names cleaned and limited, grade/hero/skin checked, deletion confirmed by name');

// ---------- API with the local store ----------
const db = store.loadDb();
for (const id of ['u1', 'u2']) {
  db.users.push({ id, email: `${id}@example.invalid`, name: id, emailVerified: true } as any);
  db.sessions.push({ token: `session-${id}`, userId: id, expiresAt: '2099-01-01T00:00:00Z' });
}
store.saveDb(db);

const req = (method: string, url: string, user: string | null, body?: unknown) => new Request(`http://localhost:3333${url}`, {
  method,
  headers: { 'Content-Type': 'application/json', ...(user ? { authorization: `Bearer session-${user}` } : {}) },
  body: body === undefined ? undefined : JSON.stringify(body),
});
const call = async (handler: Function, request: Request, params: Record<string, string> = {}) => {
  const response = (await handler({ request, params })) as Response;
  return { status: response.status, data: await response.json() };
};
const kid = (name: string, grade = 'grade-3') => ({ name, grade, hero: 'lola', skin: 'brown' });

assert.equal((await call(studentsApi.GET, req('GET', '/api/students', null))).status, 401);
assert.equal((await call(studentsApi.POST, req('POST', '/api/students', 'u1', { name: '', grade: 'grade-3', hero: 'lola', skin: 'brown' }))).status, 400);

const created: string[] = [];
for (const name of ['Lola', 'Tomi', 'Ana', 'Beto']) {
  const result = await call(studentsApi.POST, req('POST', '/api/students', 'u1', kid(name)));
  assert.equal(result.status, 201);
  assert.equal(result.data.student.name, name);
  created.push(result.data.student.id);
}
const fifth = await call(studentsApi.POST, req('POST', '/api/students', 'u1', kid('Quinto')));
assert.equal(fifth.status, 409, 'a family holds at most 4 students');
assert.deepEqual((await call(studentsApi.GET, req('GET', '/api/students', 'u1'))).data.students.map((c: any) => c.name), ['Lola', 'Tomi', 'Ana', 'Beto']);
assert.deepEqual((await call(studentsApi.GET, req('GET', '/api/students', 'u2'))).data.students, [], 'another family sees none of them');

const [lola, tomi] = created;
const otherFamilyKid = (await call(studentsApi.POST, req('POST', '/api/students', 'u2', kid('Zoe', 'grade-5')))).data.student.id;

// Edits: only valid fields, only own students.
const renamed = await call(studentApi.PATCH, req('PATCH', `/api/students/${lola}`, 'u1', { name: 'Lolita', grade: 'grade-4' }), { id: lola });
assert.equal(renamed.status, 200);
assert.equal(renamed.data.student.name, 'Lolita');
assert.equal(renamed.data.student.grade, 'grade-4');
assert.equal((await call(studentApi.PATCH, req('PATCH', `/api/students/${lola}`, 'u1', { hero: 'nobody' }), { id: lola })).status, 400);
assert.equal((await call(studentApi.PATCH, req('PATCH', `/api/students/${otherFamilyKid}`, 'u1', { name: 'Hack' }), { id: otherFamilyKid })).status, 404);

// Progress is per student: the same mission question earns credit once for each student.
const skill = 'add-with-carry';
const seed = 4242;
const exercise = generatePractice(skill, seed);
const practice = (attemptId: string) => ({ attemptId, source: 'practice', skill, seed, userAnswer: String(exercise.answerIndex), isCorrect: true });
const syncAs = (user: string, studentId: string, attempts: unknown[]) => call(sync, req('POST', '/api/progress/sync', user, { studentId, attempts }));

const forLola = await syncAs('u1', lola, [practice('lola-1')]);
assert.equal(forLola.status, 200);
assert.equal(forLola.data.gameState.totalSolved, 1);
const forTomi = await syncAs('u1', tomi, [practice('tomi-1')]);
assert.equal(forTomi.data.gameState.totalSolved, 1, 'a sibling earns its own credit for the same exercise');
assert.equal((await syncAs('u1', lola, [practice('lola-2')])).data.gameState.totalSolved, 1, 'the same student earns it once');
assert.equal((await syncAs('u1', otherFamilyKid, [practice('steal')])).status, 404, 'cannot write into another family’s student');
assert.equal((await syncAs('u1', '', [practice('none')])).status, 404, 'a student is required');

// Deletion: confirmed by name, removes the student and its progress.
assert.equal((await call(studentApi.DELETE, req('DELETE', `/api/students/${tomi}`, 'u1', { confirmName: 'Lola' }), { id: tomi })).status, 400);
assert.equal((await call(studentApi.DELETE, req('DELETE', `/api/students/${otherFamilyKid}`, 'u1', { confirmName: 'Zoe' }), { id: otherFamilyKid })).status, 404);
const removed = await call(studentApi.DELETE, req('DELETE', `/api/students/${tomi}`, 'u1', { confirmName: ' tomi ' }), { id: tomi });
assert.equal(removed.status, 200);
assert.deepEqual(removed.data.students.map((c: any) => c.name), ['Lolita', 'Ana', 'Beto']);
assert.equal(store.loadDb().gameStates[tomi], undefined, 'the student’s progress is gone too');
assert.equal((await call(studentsApi.POST, req('POST', '/api/students', 'u1', kid('Nuevo')))).status, 201, 'a freed place can be used again');
console.log('PASS [Student profiles API] 4-student limit, family isolation, edits, per-student credit, sync needs own student, deletion by name');

// ---------- Same rules on SQLite through the real D1 statements ----------
const sqlite = new DatabaseSync(':memory:');
for (const migration of ['0000_initial.sql']) sqlite.exec(readFileSync(path.join(root, 'drizzle', migration), 'utf8'));
sqlite.exec("INSERT INTO users(id,email,name,created_at,updated_at) VALUES('s1','sql@example.invalid','SQL','2026','2026')");
class Statement {
  constructor(private query: string, private params: any[] = []) {}
  bind(...params: any[]) { return new Statement(this.query, params); }
  async all() { return { results: sqlite.prepare(this.query).all(...this.params), success: true, meta: {} }; }
  async raw() { const stmt = sqlite.prepare(this.query); stmt.setReturnArrays(true); return stmt.all(...this.params); }
  async run() { const info = sqlite.prepare(this.query).run(...this.params); return { results: [], success: true, meta: { changes: Number(info.changes) } }; }
}
const env = { DB: { prepare: (query: string) => new Statement(query), batch: async (statements: Statement[]) => {
  sqlite.exec('BEGIN');
  try { const result = []; for (const stmt of statements) result.push(await stmt.all()); sqlite.exec('COMMIT'); return result; }
  catch (error) { sqlite.exec('ROLLBACK'); throw error; }
} } } as any;
const sqlKids = [];
for (const name of ['Uno', 'Dos', 'Tres', 'Cuatro']) sqlKids.push(await store.createStudentInStore('s1', kid(name), env));
await assert.rejects(store.createStudentInStore('s1', kid('Cinco'), env), store.StudentLimitError);
assert.equal((await store.listStudentsInStore('s1', env)).length, 4);
const target = sqlKids[1].id;
assert.equal((await store.getGameStateFromStore(target, env)).stars, 1, 'a new student starts with a fresh game state');
await store.saveGameStateInStore(target, { ...(await store.getGameStateFromStore(target, env)), stars: 9 }, env, [{
  attemptId: 'sql-attempt', exerciseId: 'x', topicId: 'addition-subtraction', seed: 1, difficulty: 1, userAnswer: '1', isCorrect: true,
  timestamp: '2026-11-30T00:00:00.000Z', syncedToServer: true, source: 'mission', lessonId: 'G03-01-L01', checkIndex: 0,
}], await store.getGameStateRevision(target, env));
const stored = sqlite.prepare('SELECT student_id, source, lesson_id, check_index FROM exercise_attempts').get() as any;
assert.deepEqual({ ...stored }, { student_id: target, source: 'mission', lesson_id: 'G03-01-L01', check_index: 0 }, 'answers keep their student, source and mission');
assert.equal(await store.deleteStudentInStore('s1', target, env), true);
for (const table of ['students', 'student_game_state', 'exercise_attempts', 'student_progress', 'student_rewards']) {
  const column = table === 'students' ? 'id' : 'student_id';
  assert.equal((sqlite.prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE ${column} = ?`).get(target) as any).count, 0, `${table} emptied`);
}
assert.equal((await store.listStudentsInStore('s1', env)).length, 3);
console.log('PASS [Student profiles D1] limit enforced in SQL, fresh state per student, answers tagged with mission, deletion clears every table');
