// GET /analytics: player statistics and feedback messages behind a username and password.
// Set ANALYTICS_USER and ANALYTICS_PASS as secrets on the Worker in Cloudflare.
// Never write them in this repository: it is public.
import { pageSize, report, funnelReport } from './reborn-activity.js';
import { database } from './store.js';

const HEADERS = {
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
};

export async function analytics(request, env) {
  if (!env.ANALYTICS_USER || !env.ANALYTICS_PASS) {
    return text(503, 'Analytics is not set up yet. Add ANALYTICS_USER and ANALYTICS_PASS as secrets on the Worker.');
  }
  if (!(await authorised(request, env))) {
    return new Response('Login required.', {
      status: 401,
      headers: { ...HEADERS, 'content-type': 'text/plain; charset=utf-8', 'www-authenticate': 'Basic realm="Pocket Arcade analytics", charset="UTF-8"' },
    });
  }
  if (!env.DB) return text(503, 'No D1 database is bound to this Worker as DB.');
  const query = new URL(request.url).searchParams;
  if (query.get('game') === 'reborn') return rebornPage(env.DB, query);
  const db = await database(env);
  if (query.get('format') === 'csv') return csv(db);
  return page(db);
}

async function authorised(request, env) {
  const header = request.headers.get('authorization') || '';
  const m = /^Basic\s+([A-Za-z0-9+/=]+)$/i.exec(header);
  if (!m) return false;
  let pair;
  try { pair = new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))); } catch { return false; }
  const i = pair.indexOf(':');
  if (i < 0) return false;
  const [u, p] = await Promise.all([same(pair.slice(0, i), env.ANALYTICS_USER), same(pair.slice(i + 1), env.ANALYTICS_PASS)]);
  return u && p;
}

// Compares digests so the time taken says nothing about how much of a guess was right.
async function same(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', enc.encode(String(s)))));
  const p = new Uint8Array(x), q = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < p.length; i++) d |= p[i] ^ q[i];
  return d === 0;
}

const text = (status, body) => new Response(body, { status, headers: { ...HEADERS, 'content-type': 'text/plain; charset=utf-8' } });
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = n => Number(n || 0).toLocaleString('en-US');
const when = iso => (iso ? `<time datetime="${esc(iso)}">${esc(iso.slice(0, 16).replace('T', ' '))} UTC</time>` : '');

async function csv(db) {
  const { results } = await db.prepare('SELECT email, first_seen, last_seen, visits, plays, country FROM players ORDER BY first_seen').all();
  // A leading = + - @ would make a spreadsheet run the cell as a formula.
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = [['email', 'first_seen', 'last_seen', 'visits', 'plays', 'country'], ...results.map(r => [r.email, r.first_seen, r.last_seen, r.visits, r.plays, r.country])];
  return new Response('\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n', {
    headers: { ...HEADERS, 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="pocket-arcade-players.csv"' },
  });
}

const styles = `
:root{color-scheme:light dark;--bg:#f6f5fb;--card:#fff;--ink:#1b1a33;--dim:#5d5b7a;--line:#e3e1ef;--acc:#4b3fe0}
@media (prefers-color-scheme:dark){:root{--bg:#12131f;--card:#1c1d2e;--ink:#eceaff;--dim:#a6a4c4;--line:#2e2f45;--acc:#9d95ff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1100px;margin:0 auto;padding:28px 20px 60px}h1{margin:0;font-size:28px}h2{margin:34px 0 10px;font-size:19px}
.top{display:flex;flex-wrap:wrap;gap:12px;align-items:end;justify-content:space-between}.top p{margin:4px 0 0;color:var(--dim)}
a.btn{display:inline-block;padding:9px 16px;border-radius:10px;background:var(--acc);color:#fff;text-decoration:none;font-weight:700}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:22px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}.tile span{display:block;color:var(--dim);font-size:13.5px}
.tile b{font-size:28px;font-variant-numeric:tabular-nums}.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:0 24px}
.scroll{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:14px}
table{width:100%;border-collapse:collapse}th,td{padding:9px 14px;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap}
th{font-size:13px;color:var(--dim);font-weight:600}tr:last-child td{border-bottom:0}.n{text-align:right;font-variant-numeric:tabular-nums}
td.em{white-space:normal;word-break:break-all;min-width:200px}td.msg{white-space:pre-wrap;min-width:260px;max-width:520px}.st{color:#f5a623}td small{color:var(--dim)}td a{color:var(--acc)}.none{color:var(--dim);text-align:center}.note{color:var(--dim);font-size:13.5px}
`;

async function page(db) {
  const day = 86400000, t = Date.now();
  const today = new Date(t).toISOString().slice(0, 10);
  const since7 = new Date(t - 7 * day).toISOString(), since14 = new Date(t - 13 * day).toISOString().slice(0, 10);
  const [totals, fresh, active, games, daily, players, notes, noteCount] = await db.batch([
    db.prepare('SELECT COUNT(*) AS players, COALESCE(SUM(visits), 0) AS visits, COALESCE(SUM(plays), 0) AS plays FROM players'),
    db.prepare('SELECT COUNT(*) AS n FROM players WHERE first_seen >= ?1').bind(since7),
    db.prepare('SELECT COUNT(*) AS n FROM players WHERE last_seen >= ?1').bind(today),
    db.prepare('SELECT game, COUNT(*) AS n, COUNT(DISTINCT email) AS p FROM plays GROUP BY game ORDER BY n DESC, game LIMIT 100'),
    db.prepare('SELECT substr(at, 1, 10) AS d, COUNT(*) AS n, COUNT(DISTINCT email) AS p FROM plays WHERE at >= ?1 GROUP BY d ORDER BY d DESC').bind(since14),
    db.prepare('SELECT email, first_seen, last_seen, visits, plays, country FROM players ORDER BY last_seen DESC LIMIT 500'),
    db.prepare('SELECT at, kind, rating, game, name, email, message, lang, country FROM feedback ORDER BY id DESC LIMIT 200'),
    db.prepare('SELECT COUNT(*) AS n FROM feedback'),
  ]);
  const T = totals.results[0];
  const tiles = [
    ['Players', T.players], ['New in the last 7 days', fresh.results[0].n], ['Active today (UTC)', active.results[0].n],
    ['Visits', T.visits], ['Games started', T.plays], ['Feedback messages', noteCount.results[0].n],
  ].map(([k, v]) => `<div class="tile"><span>${esc(k)}</span><b>${num(v)}</b></div>`).join('');
  const none = cols => `<tr><td colspan="${cols}" class="none">Nothing recorded yet.</td></tr>`;
  const gameRows = games.results.map(r => `<tr><td>${esc(r.game)}</td><td class="n">${num(r.n)}</td><td class="n">${num(r.p)}</td></tr>`).join('') || none(3);
  const dayRows = daily.results.map(r => `<tr><td>${esc(r.d)}</td><td class="n">${num(r.n)}</td><td class="n">${num(r.p)}</td></tr>`).join('') || none(3);
  const playerRows = players.results.map(r => `<tr><td class="em">${esc(r.email)}</td><td>${when(r.first_seen)}</td><td>${when(r.last_seen)}</td><td class="n">${num(r.visits)}</td><td class="n">${num(r.plays)}</td><td>${esc(r.country || '')}</td></tr>`).join('') || none(6);
  const stars = n => (n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '');
  const from = r => [r.name && esc(r.name), r.email && `<a href="mailto:${esc(r.email)}">${esc(r.email)}</a>`].filter(Boolean).join('<br>');
  const noteRows = notes.results.map(r => `<tr><td>${when(r.at)}</td><td>${esc(r.kind)}${r.game ? `<br><small>${esc(r.game)}</small>` : ''}</td><td class="st">${stars(r.rating)}</td><td class="msg">${esc(r.message)}</td><td class="em">${from(r)}</td><td>${esc([r.lang, r.country].filter(Boolean).join(' · '))}</td></tr>`).join('') || none(6);
  const more = T.players > 500 ? `<p class="note">Showing the 500 most recently active of ${num(T.players)} players. The CSV has everyone.</p>` : '';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Pocket Arcade analytics</title><style>${styles}</style></head><body><main>
<div class="top"><div><h1>Pocket Arcade analytics</h1><p>Updated ${when(new Date(t).toISOString())}</p></div>
<a class="btn" href="?game=reborn">Perjuangan Semut Reborn</a>
<a class="btn" href="?format=csv">Download players (CSV)</a></div>
<div class="tiles">${tiles}</div>
<div class="two"><section><h2>Most played games</h2><div class="scroll"><table><thead><tr><th>Game</th><th class="n">Starts</th><th class="n">Players</th></tr></thead><tbody>${gameRows}</tbody></table></div></section>
<section><h2>Last 14 days (UTC)</h2><div class="scroll"><table><thead><tr><th>Day</th><th class="n">Starts</th><th class="n">Players</th></tr></thead><tbody>${dayRows}</tbody></table></div></section></div>
<h2>Feedback</h2><div class="scroll"><table><thead><tr><th>When</th><th>About</th><th>Rating</th><th>Message</th><th>From</th><th>Lang</th></tr></thead><tbody>${noteRows}</tbody></table></div>
<h2>Players</h2>${more}<div class="scroll"><table><thead><tr><th>Email</th><th>First visit</th><th>Last active</th><th class="n">Visits</th><th class="n">Games</th><th>Country</th></tr></thead><tbody>${playerRows}</tbody></table></div>
</main><script>for(const el of document.querySelectorAll('time[datetime]')){const d=new Date(el.dateTime);if(!isNaN(d))el.textContent=d.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}</script></body></html>`;
  return new Response(html, {
    headers: { ...HEADERS, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; frame-ancestors 'none'" },
  });
}

const actions = {
  login: 'Login Google', resume: 'Buka kembali game', logout: 'Keluar akun',
  start: 'Mulai kampanye', clear: 'Menang kampanye', claim: 'Simpan kemenangan tamu', equip: 'Simpan perlengkapan', dress: 'Ganti kostum',
  duel: 'Mulai duel lokal', 'room-create': 'Buat room', 'room-join': 'Gabung room',
  'room-fire': 'Tembakan online', 'room-leave': 'Keluar room', 'room-match': 'Cari lawan online', 'room-bot': 'Duel lawan bot',
  mission: 'Ambil hadiah misi', bonus: 'Ambil bonus harian',
};
function jakarta(seconds) {
  if (seconds == null) return '—';
  const iso = new Date(seconds * 1000).toISOString();
  const local = new Date((seconds + 7 * 3600) * 1000).toISOString();
  return `<time datetime="${iso}">${local.slice(0, 19).replace('T', ' ')}</time>`;
}

async function rebornPage(db, query) {
  const member = Number(query.get('player') || 0);
  const index = Number(query.get('page') || 0);
  if (!Number.isSafeInteger(member) || member < 0 || !Number.isInteger(index) || index < 0 || index > 1000000)
    return text(400, 'Invalid player or page.');
  const [{ totals, players, events }, steps] = await Promise.all([report(db, member, index), member ? [] : funnelReport(db)]);
  const tiles = [
    ['Pemain unik', totals.players], ['Aktif hari ini', totals.today],
    ['Login Google', totals.logins], ['Mulai kampanye', totals.starts],
    ['Menang kampanye', totals.wins], ['Duel lokal', totals.duels],
    ['Room dibuat', totals.rooms], ['Cari lawan online', totals.searches], ['Duel lawan bot', totals.bots],
    ['Tembakan online', totals.shots], ['Hadiah misi', totals.missions], ['Bonus harian', totals.bonuses],
  ].map(([key, value]) => `<div class="tile"><span>${key}</span><b>${num(value)}</b></div>`).join('');
  const email = row => `<td class="em"><a href="?game=reborn&amp;player=${row.id}">${esc(row.email)}</a></td>`;
  const empty = count => `<tr><td colspan="${count}" class="none">Belum ada aktivitas.</td></tr>`;
  const accounts = players.slice(0, pageSize).map(r => `<tr>${email(r)}
    <td>${jakarta(r.last_login)}</td><td>${jakarta(r.last_active)}</td>
    <td class="n">${num(r.logins)}</td><td class="n">${num(r.starts)}</td><td class="n">${num(r.wins)}</td>
    <td class="n">${num(r.duels)}</td><td class="n">${num(r.shots)}</td></tr>`).join('') || empty(8);
  const history = events.slice(0, pageSize).map(r => `<tr>
    <td>${jakarta(r.at)}</td>${email(r)}<td>${esc(actions[r.kind])}</td>
    <td class="n">${r.stage ?? '—'}</td><td class="n">${r.shots ?? '—'}</td></tr>`).join('') || empty(5);
  const rate = (a, b) => (b ? Math.round(100 * (a || 0) / b) + '%' : '—');
  const funnelRows = steps.map(r => `<tr><td>${esc(r.day)}</td><td>${r.source === 'meta' ? '<b>Iklan Meta</b>' : 'Lainnya'}</td>
    <td class="n">${num(r.visit)}</td><td class="n">${num(r.play)}</td><td class="n">${rate(r.play, r.visit)}</td>
    <td class="n">${num(r.win)}</td><td class="n">${num(r.signin)}</td><td class="n">${num(r.claim)}</td>
    <td class="n">${num(r.duel)}</td><td class="n">${num(r.share)}</td><td class="n">${num(r.challenge)}</td></tr>`).join('') || empty(11);
  const funnelTable = member ? '' : `<h2>Corong pengunjung</h2>
<p class="note">Dihitung per hari tanpa data pribadi. Kunjungan = membuka Reborn sebelum login. Main dan menang = sebagai tamu, tanpa login. Tantangan = tautan "kalahkan skorku". Iklan Meta = datang lewat tautan iklan (fbclid atau utm_source=meta).</p>
<div class="scroll"><table><thead><tr><th>Tanggal (WIB)</th><th>Sumber</th><th class="n">Kunjungan</th><th class="n">Main tamu</th>
<th class="n">% main</th><th class="n">Menang tamu</th><th class="n">Login Google</th><th class="n">Kemenangan disimpan</th>
<th class="n">Duel online tamu</th><th class="n">Tantangan dikirim</th><th class="n">Tantangan dibuka</th></tr></thead>
<tbody>${funnelRows}</tbody></table></div>`;
  const link = n => '?game=reborn' + (member ? '&amp;player=' + member : '') + '&amp;page=' + n;
  const next = players.length > pageSize || events.length > pageSize;
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Perjuangan Semut Reborn · Statistik</title>
<style>${styles}
.tiles{grid-template-columns:repeat(4,1fr)}.tile b{color:var(--acc)}
a{color:var(--acc)}nav{margin:1.5rem 0;display:flex;gap:1rem;align-items:center}
@media(max-width:740px){.tiles{grid-template-columns:repeat(2,1fr)}main{padding:20px 12px}}
</style></head><body><main>
<div class="top"><div><h1>Perjuangan Semut Reborn</h1>
<p>30 hari terakhir · WIB · Diperbarui ${jakarta(Math.floor(Date.now()/1000))}</p></div>
<a class="btn" href="${member ? '?game=reborn' : '/analytics'}">${member ? 'Semua pemain' : 'Pocket Arcade'}</a></div>
<div class="tiles">${tiles}</div>
${funnelTable}
<h2>${member ? 'Pemain terpilih' : 'Pemain'}</h2>
<p class="note">Pilih email untuk melihat aktivitas satu akun. Membuka sesi yang masih aktif tidak dihitung sebagai login baru.</p>
<div class="scroll"><table><thead><tr><th>Email Google</th><th>Login terakhir</th><th>Aktivitas terakhir</th>
<th>Login</th><th>Mulai</th><th>Menang</th><th>Duel lokal</th><th>Tembakan online</th>
</tr></thead><tbody>${accounts}</tbody></table></div>
<h2>Riwayat aktivitas</h2>
<div class="scroll"><table><thead><tr><th>Waktu (WIB)</th><th>Email Google</th><th>Aktivitas</th><th class="n">Stage</th><th class="n">Tembakan saat menang</th></tr></thead>
<tbody>${history}</tbody></table></div>
<nav>${index ? `<a href="${link(index-1)}">‹ Sebelumnya</a>` : ''}Halaman ${index+1}
${next ? `<a href="${link(index+1)}">Berikutnya ›</a>` : ''}</nav>
</main></body></html>`;
  return new Response(html, {headers: {
    ...HEADERS, 'content-type': 'text/html; charset=utf-8',
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; frame-ancestors 'none'",
  }});
}
