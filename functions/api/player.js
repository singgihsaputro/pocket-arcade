// POST /api/player {email, page}: records a visit, and the player on their first visit.
import { database, validEmail, sameOrigin, readJson, country, now, empty } from '../../server/store.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return empty(403);
  const body = await readJson(request);
  const email = body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!validEmail(email)) return empty(400);
  const db = await database(env);
  const at = now();
  await db.prepare(
    `INSERT INTO players (email, first_seen, last_seen, visits, country) VALUES (?1, ?2, ?2, 1, ?3)
     ON CONFLICT (email) DO UPDATE SET last_seen = ?2, visits = visits + 1, country = COALESCE(?3, country)`
  ).bind(email, at, country(request)).run();
  return empty(204);
}
