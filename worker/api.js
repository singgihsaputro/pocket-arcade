// POST /api/player {email, page}: records a visit, and the player on their first visit.
// POST /api/play {email, game}: records that a player started a game.
// POST /api/feedback {kind, message, ...}: keeps a copy of a feedback message for /analytics.
// The feedback page also emails it to the developer through FormSubmit.
import { database, validEmail, validGame, sameOrigin, readJson, country, now, empty } from './store.js';

const emailOf = body => (body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '');

export async function savePlayer(request, env) {
  if (!sameOrigin(request)) return empty(403);
  const email = emailOf(await readJson(request));
  if (!validEmail(email)) return empty(400);
  const db = await database(env);
  const at = now();
  await db.prepare(
    `INSERT INTO players (email, first_seen, last_seen, visits, country) VALUES (?1, ?2, ?2, 1, ?3)
     ON CONFLICT (email) DO UPDATE SET last_seen = ?2, visits = visits + 1, country = COALESCE(?3, country)`
  ).bind(email, at, country(request)).run();
  return empty(204);
}

export async function savePlay(request, env) {
  if (!sameOrigin(request)) return empty(403);
  const body = await readJson(request);
  const email = emailOf(body), game = body && body.game;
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

const KINDS = ['Suggestion', 'Bug report', 'Game request', 'Other'];
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export async function saveFeedback(request, env) {
  if (!sameOrigin(request)) return empty(403);
  const body = await readJson(request, 24576);
  if (!body || typeof body !== 'object') return empty(400);
  if (body._honey) return empty(204); // filled in by a bot
  const message = clip(body.message, 4000);
  if (message.length < 5) return empty(400);
  const email = clip(body.email, 254).toLowerCase();
  const rating = Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 5 ? body.rating : null;
  const db = await database(env);
  await db.prepare(
    `INSERT INTO feedback (at, kind, rating, game, name, email, message, lang, country)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
  ).bind(
    now(), KINDS.includes(body.kind) ? body.kind : 'Other', rating, clip(body.game, 60) || null,
    clip(body.name, 80) || null, validEmail(email) ? email : null, message,
    body.lang === 'id' ? 'id' : 'en', country(request),
  ).run();
  return empty(204);
}
