import type { APIRoute } from 'astro';
import {
  deleteStudentInStore,
  getAuthenticatedSessionUser,
  getStudentInStore,
  jsonResponse,
  listStudentsInStore,
  updateStudentInStore,
} from '../../../lib/db/d1Store';
import { confirmsStudentName, parseStudentChanges } from '../../../lib/server/studentInput';
import { getRuntimeEnv } from '../../../lib/server/runtimeEnv';

export const prerender = false;

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = (await request.json()) as unknown;
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** PATCH /api/students/:id — change name, grade, hero or skin. */
export const PATCH: APIRoute = async ({ request, params }) => {
  const env = await getRuntimeEnv();
  const user = await getAuthenticatedSessionUser(request, env);
  if (!user) return jsonResponse({ error: 'Authentication required.' }, 401);
  const body = await readBody(request);
  if (!body) return jsonResponse({ error: 'Invalid JSON body' }, 400);

  const parsed = parseStudentChanges(body);
  if ('invalid' in parsed) return jsonResponse({ error: 'Invalid student', field: parsed.invalid }, 400);

  const student = await updateStudentInStore(user.id, String(params.id ?? ''), parsed.changes, env);
  if (!student) return jsonResponse({ error: 'Unknown student for this family.' }, 404);
  return jsonResponse({ student });
};

/** DELETE /api/students/:id — { confirmName } must repeat the student's name. Deletes all of its progress for good. */
export const DELETE: APIRoute = async ({ request, params }) => {
  const env = await getRuntimeEnv();
  const user = await getAuthenticatedSessionUser(request, env);
  if (!user) return jsonResponse({ error: 'Authentication required.' }, 401);
  const body = await readBody(request);
  if (!body) return jsonResponse({ error: 'Invalid JSON body' }, 400);

  const studentId = String(params.id ?? '');
  const student = await getStudentInStore(user.id, studentId, env);
  if (!student) return jsonResponse({ error: 'Unknown student for this family.' }, 404);
  if (!confirmsStudentName(body.confirmName, student.name)) {
    return jsonResponse({ error: 'Type the student’s name to confirm.', field: 'confirmName' }, 400);
  }

  await deleteStudentInStore(user.id, studentId, env);
  return jsonResponse({ deleted: studentId, students: await listStudentsInStore(user.id, env) });
};
