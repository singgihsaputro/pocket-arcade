// Reborn has its own verified identities. Never merge with self-reported arcade emails.
const day = 86400;
const now = () => Math.floor(Date.now() / 1000);
const cutoff = () => now() - 30 * day;
const schema = [
  `CREATE TABLE IF NOT EXISTS reborn_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT, subject TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL, last_active INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS reborn_member_time ON reborn_members(last_active)',
  `CREATE TABLE IF NOT EXISTS reborn_activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT, member INTEGER NOT NULL REFERENCES reborn_members(id) ON DELETE CASCADE,
    at INTEGER NOT NULL, kind TEXT NOT NULL, stage INTEGER, shots INTEGER)`,
  'CREATE INDEX IF NOT EXISTS reborn_event_time ON reborn_activity(at)',
  'CREATE INDEX IF NOT EXISTS reborn_event_member ON reborn_activity(member, at DESC, id DESC)',
  `CREATE TABLE IF NOT EXISTS reborn_funnel (
    day TEXT NOT NULL, source TEXT NOT NULL, event TEXT NOT NULL, n INTEGER NOT NULL,
    PRIMARY KEY (day, source, event))`
];
const ready = new WeakMap();
async function setup(db) {
  if (!ready.has(db)) {
    ready.set(db, db.batch(schema.map(sql => db.prepare(sql))).catch(error => {
      ready.delete(db);
      throw error;
    }));
  }
  await ready.get(db);
}

// Called only after a successful authenticated operation. No credential, session ID,
// room code, input history or caller-provided identity is copied into the log.
export async function track(db, account, kind, stage = null, shots = null) {
  const time = now();
  try {
    await setup(db);
    await db.batch([
      db.prepare(`INSERT INTO reborn_members(subject, email, last_active) VALUES(?, ?, ?)
        ON CONFLICT(subject) DO UPDATE SET last_active = MAX(last_active, excluded.last_active),
        email = CASE WHEN ? = 'login' AND excluded.last_active >= last_active
                     THEN excluded.email ELSE email END`)
        .bind(account.subject, account.email, time, kind),
      db.prepare(`INSERT INTO reborn_activity(member, at, kind, stage, shots)
        SELECT id, ?, ?, ?, ? FROM reborn_members WHERE subject = ?`)
        .bind(time, kind, stage === null ? null : stage + 1, shots, account.subject)
    ]);
  } catch {
    // A failed metrics write must not invalidate an already committed save or shot.
    console.warn('Reborn activity write failed');
  }
}

export async function purgeActivity(db) {
  await setup(db);
  const since = cutoff();
  await db.batch([
    db.prepare('DELETE FROM reborn_activity WHERE at < ?').bind(since),
    db.prepare('DELETE FROM reborn_members WHERE last_active < ?').bind(since),
    db.prepare('DELETE FROM reborn_funnel WHERE day < ?').bind(jakartaDay(since))
  ]);
}

// The steps from a visit to a saved player, counted per Jakarta day with no identifier:
// visit (Reborn opened while signed out), play and win (as a guest), signin, claim (guest win saved),
// duel (a guest entered an online duel), share (a challenge link was sent) and challenge (one was opened).
// source is 'meta' for a visit that came from a Meta ad, otherwise 'other'.
export const FUNNEL = ['visit', 'play', 'win', 'signin', 'claim', 'duel', 'share', 'challenge'];
const jakartaDay = seconds => new Date((seconds + 7 * 3600) * 1000).toISOString().slice(0, 10);
export async function funnel(db, source, event) {
  try {
    await setup(db);
    await db.prepare(`INSERT INTO reborn_funnel(day, source, event, n) VALUES(?, ?, ?, 1)
      ON CONFLICT(day, source, event) DO UPDATE SET n = n + 1`).bind(jakartaDay(now()), source, event).run();
  } catch {
    // Counting must never fail the sign-in or save it belongs to.
    console.warn('Reborn funnel write failed');
  }
}
export async function funnelReport(db) {
  await setup(db);
  const { results } = await db.prepare(`SELECT day, source, event, n FROM reborn_funnel
    WHERE day >= ? ORDER BY day DESC, source`).bind(jakartaDay(cutoff())).all();
  const rows = new Map();
  for (const r of results) {
    const key = r.day + '|' + r.source;
    if (!rows.has(key)) rows.set(key, { day: r.day, source: r.source });
    rows.get(key)[r.event] = r.n;
  }
  return [...rows.values()];
}

export const pageSize = 50;
export async function report(db, member, page) {
  await setup(db);
  const since = cutoff();
  const today = Math.floor((now() + 7 * 3600) / day) * day - 7 * 3600;
  const filter = member ? ' AND a.member = ?' : '';
  const args = member ? [since, member] : [since];
  const [summary, accounts, events] = await db.batch([
    db.prepare(`SELECT COUNT(DISTINCT a.member) AS players,
      COUNT(DISTINCT CASE WHEN a.at >= ? THEN a.member END) AS today,
      SUM(a.kind = 'login') AS logins, SUM(a.kind = 'start') AS starts,
      SUM(a.kind = 'clear') AS wins, SUM(a.kind = 'duel') AS duels,
      SUM(a.kind = 'room-create') AS rooms, SUM(a.kind = 'room-fire') AS shots,
      SUM(a.kind = 'room-match') AS searches, SUM(a.kind = 'room-bot') AS bots,
      SUM(a.kind = 'mission') AS missions, SUM(a.kind = 'bonus') AS bonuses
      FROM reborn_activity a WHERE a.at >= ?${filter}`).bind(today, ...args),
    db.prepare(`SELECT m.id, m.email, m.last_active, MAX(CASE WHEN a.kind = 'login' THEN a.at END) AS last_login,
      SUM(a.kind = 'login') AS logins, SUM(a.kind = 'start') AS starts,
      SUM(a.kind = 'clear') AS wins, SUM(a.kind = 'duel') AS duels,
      SUM(a.kind = 'room-fire') AS shots
      FROM reborn_members m JOIN reborn_activity a ON a.member = m.id
      WHERE a.at >= ?${filter} GROUP BY m.id
      ORDER BY m.last_active DESC, m.id DESC LIMIT ? OFFSET ?`)
      .bind(...args, pageSize + 1, member ? 0 : page * pageSize),
    db.prepare(`SELECT m.id, m.email, a.at, a.kind, a.stage, a.shots
      FROM reborn_activity a JOIN reborn_members m ON m.id = a.member
      WHERE a.at >= ?${filter} ORDER BY a.at DESC, a.id DESC LIMIT ? OFFSET ?`)
      .bind(...args, pageSize + 1, page * pageSize)
  ]);
  return { totals: summary.results[0], players: accounts.results, events: events.results };
}
