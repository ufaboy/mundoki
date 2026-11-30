import type { APIRoute } from 'astro';
import {
  ChildLimitError,
  createChildInStore,
  getAuthenticatedSessionUser,
  jsonResponse,
  listChildrenInStore,
  MAX_CHILDREN,
} from '../../../lib/db/d1Store';
import { parseNewChild } from '../../../lib/server/childInput';
import { getRuntimeEnv } from '../../../lib/server/runtimeEnv';

export const prerender = false;

/** GET /api/children — the signed-in family's children. */
export const GET: APIRoute = async ({ request }) => {
  const env = await getRuntimeEnv();
  const user = await getAuthenticatedSessionUser(request, env);
  if (!user) return jsonResponse({ error: 'Authentication required.' }, 401);
  return jsonResponse({ children: await listChildrenInStore(user.id, env), max: MAX_CHILDREN });
};

/** POST /api/children — add a child: { name, grade, hero, skin }. Up to MAX_CHILDREN per family. */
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

  const parsed = parseNewChild(body);
  if ('invalid' in parsed) return jsonResponse({ error: 'Invalid child', field: parsed.invalid }, 400);

  try {
    const child = await createChildInStore(user.id, parsed.child, env);
    return jsonResponse({ child, children: await listChildrenInStore(user.id, env) }, 201);
  } catch (error) {
    if (error instanceof ChildLimitError) {
      return jsonResponse({ error: 'Child limit reached', max: MAX_CHILDREN }, 409);
    }
    throw error;
  }
};
