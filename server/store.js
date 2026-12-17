// Player records for the Cloudflare Pages Functions in functions/.
// Needs a D1 database bound to the Pages project as DB. The tables are created on first use.

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (
     email TEXT PRIMARY KEY,
     first_seen TEXT NOT NULL,
     last_seen TEXT NOT NULL,
     visits INTEGER NOT NULL DEFAULT 0,
     plays INTEGER NOT NULL DEFAULT 0,
     country TEXT)`,
  `CREATE TABLE IF NOT EXISTS plays (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     email TEXT NOT NULL,
     game TEXT NOT NULL,
     at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS plays_at ON plays (at)`,
  `CREATE INDEX IF NOT EXISTS plays_game ON plays (game)`,
];

let ready;
export function database(env) {
  const db = env.DB;
  if (!db) throw new Error('No D1 database is bound as DB');
  ready ??= db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(e => { ready = undefined; throw e; });
  return ready.then(() => db);
}

export const validEmail = v => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const validGame = v => typeof v === 'string' && /^[a-z0-9-]{1,40}$/.test(v);

// Only the site's own pages may write records.
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  return !origin || origin === new URL(request.url).origin;
}

export async function readJson(request) {
  if (Number(request.headers.get('content-length') || 0) > 2048) return null;
  try { return await request.json(); } catch { return null; }
}

export const country = request => (request.cf && typeof request.cf.country === 'string' ? request.cf.country.slice(0, 2) : null);
export const now = () => new Date().toISOString();
export const empty = status => new Response(null, { status, headers: { 'cache-control': 'no-store' } });
