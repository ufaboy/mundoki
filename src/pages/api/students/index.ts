import type { APIRoute } from 'astro';
import {
  StudentLimitError,
  createStudentInStore,
  getAuthenticatedSessionUser,
  jsonResponse,
  listStudentsInStore,
  MAX_STUDENTS,
} from '../../../lib/db/d1Store';
import { parseNewStudent } from '../../../lib/server/studentInput';
import { getRuntimeEnv } from '../../../lib/server/runtimeEnv';

export const prerender = false;

/** GET /api/students — the signed-in family's students. */
export const GET: APIRoute = async ({ request }) => {
  const env = await getRuntimeEnv();
  const user = await getAuthenticatedSessionUser(request, env);
  if (!user) return jsonResponse({ error: 'Authentication required.' }, 401);
  return jsonResponse({ students: await listStudentsInStore(user.id, env), max: MAX_STUDENTS });
};

/** POST /api/students — add a student: { name, grade, hero, skin }. Up to MAX_STUDENTS per family. */
export const POST: APIRoute = async ({ request }) => {
  const env = await getRuntimeEnv();
  const user = await getAuthenticatedSessionUser(request, env);
  if (!user) return jsonResponse({ error: 'Authentication required.' }, 401);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }
  if (!body || typeof body !== 'object') return jsonResponse({ error: 'Invalid body' }, 400);

  const parsed = parseNewStudent(body);
  if ('invalid' in parsed) return jsonResponse({ error: 'Invalid student', field: parsed.invalid }, 400);

  try {
    const student = await createStudentInStore(user.id, parsed.student, env);
    return jsonResponse({ student, students: await listStudentsInStore(user.id, env) }, 201);
  } catch (error) {
    if (error instanceof StudentLimitError) {
      return jsonResponse({ error: 'Student limit reached', max: MAX_STUDENTS }, 409);
    }
    throw error;
  }
};
