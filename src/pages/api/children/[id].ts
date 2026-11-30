import type { APIRoute } from 'astro';
import {
  deleteChildInStore,
  getAuthenticatedSessionUser,
  getChildInStore,
  jsonResponse,
  listChildrenInStore,
  updateChildInStore,
} from '../../../lib/db/d1Store';
import { confirmsChildName, parseChildChanges } from '../../../lib/server/childInput';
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

/** PATCH /api/children/:id — change name, grade, hero or skin. */
export const PATCH: APIRoute = async ({ request, params }) => {
  const env = await getRuntimeEnv();
  const user = await getAuthenticatedSessionUser(request, env);
  if (!user) return jsonResponse({ error: 'Authentication required.' }, 401);
  const body = await readBody(request);
  if (!body) return jsonResponse({ error: 'Invalid JSON body' }, 400);

  const parsed = parseChildChanges(body);
  if ('invalid' in parsed) return jsonResponse({ error: 'Invalid child', field: parsed.invalid }, 400);

  const child = await updateChildInStore(user.id, String(params.id ?? ''), parsed.changes, env);
  if (!child) return jsonResponse({ error: 'Unknown child for this family.' }, 404);
  return jsonResponse({ child });
};

/** DELETE /api/children/:id — { confirmName } must repeat the child's name. Deletes all of its progress for good. */
export const DELETE: APIRoute = async ({ request, params }) => {
  const env = await getRuntimeEnv();
  const user = await getAuthenticatedSessionUser(request, env);
  if (!user) return jsonResponse({ error: 'Authentication required.' }, 401);
  const body = await readBody(request);
  if (!body) return jsonResponse({ error: 'Invalid JSON body' }, 400);

  const childId = String(params.id ?? '');
  const child = await getChildInStore(user.id, childId, env);
  if (!child) return jsonResponse({ error: 'Unknown child for this family.' }, 404);
  if (!confirmsChildName(body.confirmName, child.name)) {
    return jsonResponse({ error: 'Type the child’s name to confirm.', field: 'confirmName' }, 400);
  }

  await deleteChildInStore(user.id, childId, env);
  return jsonResponse({ deleted: childId, children: await listChildrenInStore(user.id, env) });
};
