// What a player earns by coming back: daily missions, the login bonus, coins for online duels and
// the weekly ranking. Every number here comes from a battle the Worker replayed itself.
// Days and weeks follow Jakarta time; a week starts on Monday.
import { hash } from './store.js';

const day = 86400;
const now = () => Math.floor(Date.now() / 1000);
export const jakartaDay = (seconds = now()) => new Date((seconds + 7 * 3600) * 1000).toISOString().slice(0, 10);
const dayNumber = () => Math.floor((now() + 7 * 3600) / day);
// Day 0 (1 January 1970) was a Thursday, so Monday is three days earlier in its week.
const weekday = () => (dayNumber() + 3) % 7;
const weekStart = () => jakartaDay(now() - weekday() * day);

const schema = [
  `CREATE TABLE IF NOT EXISTS reborn_days (
    subject TEXT NOT NULL, day TEXT NOT NULL, wins INTEGER NOT NULL, duels INTEGER NOT NULL,
    duelwins INTEGER NOT NULL, sunk INTEGER NOT NULL, ults INTEGER NOT NULL, quick INTEGER NOT NULL,
    points INTEGER NOT NULL, PRIMARY KEY (subject, day))`,
  'CREATE INDEX IF NOT EXISTS reborn_day_time ON reborn_days(day)',
];
const ready = new WeakMap();
async function setup(db) {
  if (!ready.has(db)) ready.set(db, db.batch(schema.map(sql => db.prepare(sql))).catch(error => { ready.delete(db); throw error; }));
  await ready.get(db);
}

// Players only ever see each other's nickname, drawn from a one-way hash. An email or name never leaves the account.
const nickA = ['Turbo', 'Kilat', 'Bara', 'Badai', 'Rimba', 'Nova', 'Guntur', 'Pixel', 'Madu', 'Raja', 'Ninja', 'Kabut', 'Comet', 'Jingga', 'Topan', 'Bintang'];
const nickB = ['Semut', 'Pip', 'Antena', 'Helm', 'Durian', 'Jamur', 'Roket', 'Meriam', 'Capit', 'Beri', 'Rayap', 'Koloni', 'Sarang', 'Daun', 'Kawah', 'Biji'];
export async function nickname(key) {
  const h = await hash('nickname:' + key), n = i => parseInt(h.slice(i, i + 2), 16);
  return nickA[n(0) % 16] + nickB[n(2) % 16] + (10 + n(4) % 90);
}

// One mission of each kind a day, the same three for everyone.
export const QUICK = 6;
const pool = [
  [['win2', 'wins', 2, 40], ['win3', 'wins', 3, 60], ['win5', 'wins', 5, 90]],
  [['sink2', 'sunk', 2, 50], ['ult2', 'ults', 2, 50], ['quick1', 'quick', 1, 60]],
  [['duel1', 'duels', 1, 40], ['duelwin1', 'duelwins', 1, 80], ['duel3', 'duels', 3, 90]],
];
export const missions = (n = dayNumber()) => pool.map((list, i) => {
  const [id, stat, goal, coins] = list[(n + i * 2 + Math.floor(n / 3) * i) % 3];
  return { id, stat, goal, coins };
});
const streakCoins = [25, 35, 45, 60, 75, 90, 150];
const bonusFor = streak => streakCoins[(streak - 1) % 7];
// Coins and ranking points for the first few of each a day, so replaying one easy battle all day pays little.
const DUELS = 10, WINS = 15;
export const winPoints = (stage, first) => (10 + stage + 1) * (first ? 2 : 1);
const MISSION_POINTS = 20;

const stats = ['wins', 'duels', 'duelwins', 'sunk', 'ults', 'quick'];
async function bump(db, subject, change, points) {
  try {
    await setup(db);
    await db.prepare(`INSERT INTO reborn_days(subject, day, ${stats.join(', ')}, points) VALUES(?, ?, ${stats.map(() => '?').join(', ')}, ?)
      ON CONFLICT(subject, day) DO UPDATE SET
      points = points + CASE WHEN excluded.wins > 0 AND wins >= ${WINS} OR excluded.duels > 0 AND duels >= ${DUELS} THEN 0 ELSE excluded.points END,
      ${stats.map(k => `${k} = ${k} + excluded.${k}`).join(', ')}`)
      .bind(subject, jakartaDay(), ...stats.map(k => change[k] || 0), points).run();
  } catch {
    // The battle is already saved. Losing one tick of a mission must not undo it.
    console.warn('Reborn progress write failed');
  }
}
export const won = (db, subject, stage, first, { shots, sunk, ults }) =>
  bump(db, subject, { wins: 1, sunk, ults, quick: shots <= QUICK ? 1 : 0 }, winPoints(stage, first));

const counts = async (db, subject) => {
  await setup(db);
  return await db.prepare('SELECT * FROM reborn_days WHERE subject = ? AND day = ?').bind(subject, jakartaDay()).first() || {};
};
// What a finished duel pays, decided before the result is stored so both players read the same.
export async function duelCoins(db, subject, victory) {
  return (await counts(db, subject)).duels >= DUELS ? 0 : victory ? 60 : 15;
}
export const dueled = (db, subject, victory) => bump(db, subject, { duels: 1, duelwins: victory ? 1 : 0 }, victory ? 40 : 10);

// Claims change the save they are given and return the coins, or nothing if there is nothing to claim.
const streakOf = save => save.daily?.day === jakartaDay() || save.daily?.day === jakartaDay(now() - day) ? save.daily.streak : 0;
export function claimBonus(save) {
  if (save.daily?.day === jakartaDay()) return;
  const streak = streakOf(save) + 1;
  save.daily = { day: jakartaDay(), streak };
  save.coins += bonusFor(streak);
  return bonusFor(streak);
}
const doneToday = save => save.missions?.day === jakartaDay() ? save.missions.done : [];
export async function claimMission(db, subject, save, id) {
  const mission = missions().find(m => m.id === id), done = doneToday(save);
  if (!mission || done.includes(id) || !((await counts(db, subject))[mission.stat] >= mission.goal)) return;
  save.missions = { day: jakartaDay(), done: [...done, id] };
  save.coins += mission.coins;
  return mission.coins;
}
export const missionPoints = (db, subject) => bump(db, subject, {}, MISSION_POINTS);

const TOP = 10;
export async function board(db, subject, save) {
  await setup(db);
  const [mine, ranking] = await Promise.all([
    subject ? counts(db, subject) : {},
    db.prepare(`SELECT subject, SUM(points) AS points FROM reborn_days WHERE day >= ?
      GROUP BY subject HAVING SUM(points) > 0 ORDER BY points DESC, MAX(day), subject LIMIT 200`).bind(weekStart()).all(),
  ]);
  const place = ranking.results.findIndex(r => r.subject === subject);
  const rows = await Promise.all(ranking.results.slice(0, TOP).map(async (r, i) => ({ name: await nickname(r.subject), points: r.points, me: i === place })));
  const done = save ? doneToday(save) : [], streak = save ? streakOf(save) : 0, claimed = save?.daily?.day === jakartaDay();
  return {
    missions: missions().map(({ id, stat, goal, coins }) => ({ id, goal, coins, have: Math.min(goal, mine[stat] || 0), done: done.includes(id) })),
    bonus: { streak, claimed, coins: bonusFor(claimed ? streak : streak + 1) },
    ranking: { rows, place: place + 1, points: place < 0 ? 0 : ranking.results[place].points, days: 7 - weekday() },
    coins: save?.coins,
  };
}

export async function purgeProgress(db) {
  await setup(db);
  await db.prepare('DELETE FROM reborn_days WHERE day < ?').bind(jakartaDay(now() - 30 * day)).run();
}
