// Child profiles in a family account: input rules, the 4-child limit, family
// isolation, edits, deletion confirmed by name, and progress kept per child.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Import the local store only after isolating its working directory. No real credentials or data.
const root = process.cwd();
process.chdir(mkdtempSync(path.join(tmpdir(), 'mundoki-children-')));
for (const key of ['DB', 'BETTER_AUTH_SECRET']) delete process.env[key];
process.env.BETTER_AUTH_SECRET = 'isolated-test-secret-with-at-least-32-characters';
const store = await import('../lib/db/d1Store');
const childInput = await import('../lib/server/childInput');
const childrenApi = await import('../pages/api/children/index');
const childApi = await import('../pages/api/children/[id]');
const { POST: sync } = await import('../pages/api/progress/sync');
const { generatePractice } = await import('../math/practice/generators');

// ---------- Input rules ----------
assert.equal(childInput.cleanChildName('  Lola   María '), 'Lola María');
assert.equal(childInput.cleanChildName(''), null);
assert.equal(childInput.cleanChildName('   '), null);
assert.equal(childInput.cleanChildName('x'.repeat(25)), null);
assert.equal(childInput.cleanChildName('Tomi\u0007'), 'Tomi');
assert.equal(childInput.cleanChildName(42), null);
assert.deepEqual(childInput.parseNewChild({ name: 'Tomi', grade: 'grade-13', hero: 'tomi', skin: 'light' }), { invalid: 'grade' });
assert.deepEqual(childInput.parseNewChild({ name: 'Tomi', grade: 'grade-3', hero: 'pepe', skin: 'light' }), { invalid: 'hero' });
assert.deepEqual(childInput.parseNewChild({ name: 'Tomi', grade: 'grade-3', hero: 'tomi', skin: 'green' }), { invalid: 'skin' });
assert.deepEqual(childInput.parseChildChanges({ grade: 'grade-12' }), { changes: { grade: 'grade-12' } });
assert.equal(childInput.confirmsChildName(' lola ', 'Lola'), true);
assert.equal(childInput.confirmsChildName('Tomi', 'Lola'), false);
console.log('PASS [Child input] names cleaned and limited, grade/hero/skin checked, deletion confirmed by name');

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

assert.equal((await call(childrenApi.GET, req('GET', '/api/children', null))).status, 401);
assert.equal((await call(childrenApi.POST, req('POST', '/api/children', 'u1', { name: '', grade: 'grade-3', hero: 'lola', skin: 'brown' }))).status, 400);

const created: string[] = [];
for (const name of ['Lola', 'Tomi', 'Ana', 'Beto']) {
  const result = await call(childrenApi.POST, req('POST', '/api/children', 'u1', kid(name)));
  assert.equal(result.status, 201);
  assert.equal(result.data.child.name, name);
  created.push(result.data.child.id);
}
const fifth = await call(childrenApi.POST, req('POST', '/api/children', 'u1', kid('Quinto')));
assert.equal(fifth.status, 409, 'a family holds at most 4 children');
assert.deepEqual((await call(childrenApi.GET, req('GET', '/api/children', 'u1'))).data.children.map((c: any) => c.name), ['Lola', 'Tomi', 'Ana', 'Beto']);
assert.deepEqual((await call(childrenApi.GET, req('GET', '/api/children', 'u2'))).data.children, [], 'another family sees none of them');

const [lola, tomi] = created;
const otherFamilyKid = (await call(childrenApi.POST, req('POST', '/api/children', 'u2', kid('Zoe', 'grade-5')))).data.child.id;

// Edits: only valid fields, only own children.
const renamed = await call(childApi.PATCH, req('PATCH', `/api/children/${lola}`, 'u1', { name: 'Lolita', grade: 'grade-4' }), { id: lola });
assert.equal(renamed.status, 200);
assert.equal(renamed.data.child.name, 'Lolita');
assert.equal(renamed.data.child.grade, 'grade-4');
assert.equal((await call(childApi.PATCH, req('PATCH', `/api/children/${lola}`, 'u1', { hero: 'nobody' }), { id: lola })).status, 400);
assert.equal((await call(childApi.PATCH, req('PATCH', `/api/children/${otherFamilyKid}`, 'u1', { name: 'Hack' }), { id: otherFamilyKid })).status, 404);

// Progress is per child: the same mission question earns credit once for each child.
const skill = 'add-with-carry';
const seed = 4242;
const exercise = generatePractice(skill, seed);
const practice = (attemptId: string) => ({ attemptId, source: 'practice', skill, seed, userAnswer: String(exercise.answerIndex), isCorrect: true });
const syncAs = (user: string, childId: string, attempts: unknown[]) => call(sync, req('POST', '/api/progress/sync', user, { childId, attempts }));

const forLola = await syncAs('u1', lola, [practice('lola-1')]);
assert.equal(forLola.status, 200);
assert.equal(forLola.data.gameState.totalSolved, 1);
const forTomi = await syncAs('u1', tomi, [practice('tomi-1')]);
assert.equal(forTomi.data.gameState.totalSolved, 1, 'a sibling earns its own credit for the same exercise');
assert.equal((await syncAs('u1', lola, [practice('lola-2')])).data.gameState.totalSolved, 1, 'the same child earns it once');
assert.equal((await syncAs('u1', otherFamilyKid, [practice('steal')])).status, 404, 'cannot write into another family’s child');
assert.equal((await syncAs('u1', '', [practice('none')])).status, 404, 'a child is required');

// Deletion: confirmed by name, removes the child and its progress.
assert.equal((await call(childApi.DELETE, req('DELETE', `/api/children/${tomi}`, 'u1', { confirmName: 'Lola' }), { id: tomi })).status, 400);
assert.equal((await call(childApi.DELETE, req('DELETE', `/api/children/${otherFamilyKid}`, 'u1', { confirmName: 'Zoe' }), { id: otherFamilyKid })).status, 404);
const removed = await call(childApi.DELETE, req('DELETE', `/api/children/${tomi}`, 'u1', { confirmName: ' tomi ' }), { id: tomi });
assert.equal(removed.status, 200);
assert.deepEqual(removed.data.children.map((c: any) => c.name), ['Lolita', 'Ana', 'Beto']);
assert.equal(store.loadDb().gameStates[tomi], undefined, 'the child’s progress is gone too');
assert.equal((await call(childrenApi.POST, req('POST', '/api/children', 'u1', kid('Nuevo')))).status, 201, 'a freed place can be used again');
console.log('PASS [Child profiles API] 4-child limit, family isolation, edits, per-child credit, sync needs own child, deletion by name');

// ---------- Same rules on SQLite through the real D1 statements ----------
const sqlite = new DatabaseSync(':memory:');
for (const migration of ['0000_initial.sql', '0001_child_profiles.sql']) sqlite.exec(readFileSync(path.join(root, 'drizzle', migration), 'utf8'));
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
for (const name of ['Uno', 'Dos', 'Tres', 'Cuatro']) sqlKids.push(await store.createChildInStore('s1', kid(name), env));
await assert.rejects(store.createChildInStore('s1', kid('Cinco'), env), store.ChildLimitError);
assert.equal((await store.listChildrenInStore('s1', env)).length, 4);
const target = sqlKids[1].id;
assert.equal((await store.getGameStateFromStore(target, env)).stars, 1, 'a new child starts with a fresh game state');
await store.saveGameStateInStore(target, { ...(await store.getGameStateFromStore(target, env)), stars: 9 }, env, [{
  attemptId: 'sql-attempt', exerciseId: 'x', topicId: 'addition-subtraction', seed: 1, difficulty: 1, userAnswer: '1', isCorrect: true,
  timestamp: '2026-11-30T00:00:00.000Z', syncedToServer: true, source: 'mission', lessonId: 'G03-01-L01', checkIndex: 0,
}], await store.getGameStateRevision(target, env));
const stored = sqlite.prepare('SELECT child_id, source, lesson_id, check_index FROM exercise_attempts').get() as any;
assert.deepEqual({ ...stored }, { child_id: target, source: 'mission', lesson_id: 'G03-01-L01', check_index: 0 }, 'answers keep their child, source and mission');
assert.equal(await store.deleteChildInStore('s1', target, env), true);
for (const table of ['children', 'child_game_state', 'exercise_attempts', 'child_progress', 'child_rewards']) {
  const column = table === 'children' ? 'id' : 'child_id';
  assert.equal((sqlite.prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE ${column} = ?`).get(target) as any).count, 0, `${table} emptied`);
}
assert.equal((await store.listChildrenInStore('s1', env)).length, 3);
console.log('PASS [Child profiles D1] limit enforced in SQL, fresh state per child, answers tagged with mission, deletion clears every table');
