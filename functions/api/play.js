// POST /api/play {email, game}: records that a player started a game.
import { database, validEmail, validGame, sameOrigin, readJson, country, now, empty } from '../../server/store.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return empty(403);
  const body = await readJson(request);
  const email = body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const game = body && body.game;
  if (!validEmail(email) || !validGame(game)) return empty(400);
  const db = await database(env);
  const at = now();
  await db.batch([
    db.prepare('INSERT INTO plays (email, game, at) VALUES (?1, ?2, ?3)').bind(email, game, at),
    db.prepare(
      `INSERT INTO players (email, first_seen, last_seen, visits, plays, country) VALUES (?1, ?2, ?2, 0, 1, ?3)
       ON CONFLICT (email) DO UPDATE SET last_seen = ?2, plays = plays + 1`
    ).bind(email, at, country(request)),
  ]);
  return empty(204);
}
