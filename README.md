# Pocket Arcade 3D

56 games including Wildbyte, Perjuangan Semut Reborn and 54 cartridges in a responsive handheld console. The 3D edition runs from local assets without npm or a build step. Open `index.html` in a modern browser, or serve this directory for access to the original PS1 disc player. Select **Klasik** for the original 2D cartridges. No disc image or BIOS is bundled.

## Full screen

Press **F** or tap the four corners on the game screen to enter or exit full screen. In Reborn and Wildbyte this button is in the top bar. The console icon still enlarges the handheld. On touch devices the 3D, Classic and PS1 consoles keep their controls visible. Toggle them with the gamepad icon. If the browser blocks full screen, the game uses the available tab area. Press Escape or tap the corners to return. When a PS1 disc has keyboard focus, use the button.

## Wildbyte

Open the Wildbyte banner or `wildbyte.html` for a six-stage single-player 3D league. Choose a wild fighter from Team before the first move. Defeat Circuit rivals to recruit them. Selecting a Circuit fighter reverses the matchup.

Tap a move or press 1–4. The status line shows the next enemy attack. Guard restores up to 8 HP, blocks 85% of damage and charges energy. Spend two energy on an elemental attack or three to evolve and pierce a shield. Evolution lasts for the duel. The roster, wins, stage and chosen fighter are stored locally on this browser. Refreshing restarts the current duel.

Wildbyte requires WebGL and runs offline after the PWA downloads its assets. For a single-file edition with the 3D renderer, fonts and licenses included, run `node tools/wildbyte.cjs Wildbyte.html`.

## Perjuangan Semut Reborn

Open the banner above the handheld or follow the original `ant-volley.html` link. **Play now** starts stage 1 at once without an account. In the first battle a coach shows how to aim, says whether the shot falls short or long, and points at **Fire**; it goes away after a win or with **Skip**. A guest can also play local and online duels with the starting kit. Sign in with Google to save progress, open later stages, earn coins, or change the loadout or outfits. A guest's stage 1 win is kept in that tab and is saved to the account after sign-in: the Worker replays it with the starting kit before it pays 100 coins and opens stage 2, and only for an account that has not cleared stage 1. Signed in, choose Campaign or a two-player duel on one device. Hold A or D, or use the on-screen movement buttons, to walk up to 6 m each turn. Trail boots raise that to 9 m. Tap the mini-map or press M to see the whole arena. Drag to aim or use the arrow keys. Press a number to select a visible projectile and Space to fire. Esc pauses. Enemies take turns firing one shot per round. Defeat them all to advance. Local duels give both players the same kit and do not count toward the campaign.

Each player has two explosive durians. Open the ammo selector on small screens or choose Durian on the rack. Dots and the minimap show the first 80% of the estimated flight time in still air, without a landing marker. The wind arrow and speed change each round. Allow for more drift on high arcs. Break individual wax cells or hit an orange nectar core to open a gap.

Pick Outfits for a live 3D preview of hats, glasses, masks, tops and pants. Buy and wear an item once, then re-equip or remove it for free. These are cosmetic and do not change armor, capacity or hitboxes. Verified campaign wins pay 100 coins plus 5 per stage beyond the first and 100 extra on boss stages. Repeat wins earn 20%. Existing saves receive credit for their past first clears. The Worker checks price, ownership and save revision. Local duels award no coins; online duels do (see Online duels).

Every fifth campaign stage features a boss. Bongo is a giant target, Zizi flies for one round in three, Mochi can burrow and reduce damage by 25%, Nyx fades but leaves sparks and a radar marker, and Turbo dashes up to 6 m between turns. After stage 25, Tanko (30) grows 35 armor every third round, Vespa (35) revives a fallen guard at half HP every fourth round, and Ragna (40) throws meteors on even rounds once below half HP. Freezing a boss makes it skip its trick. Each enemy team shares one attack per round.

One blast no longer sinks a boss: since campaign rules version 6 a volley digs at most 0.85 m under a boss, bosses are not pushed back, and the first five have 30% more HP. From stage 26 a volley digs at most 1.3 m under any enemy.

Campaign enemies aim for a hit 30% of the time in stages 1–8, 40% in stages 9–16 and 50% from stage 17. Bosses aim for a hit 50% of the time. After a damaging enemy volley, the next enemy deliberately aims away, so at most one volley in two can hurt. Armor damage counts, and the streak carries across different enemies. Each volley gets one roll. Misses aim short or long, accounting for blast radius, berry spread and chain reactions. Cover can intercept an accurate shot. Enemy hits deal about 30% less than before, from 38% of a shot's damage at stage 1 to 68% from stage 16 (two points more per stage after 25), 44–64% for the first five bosses and 79–89% for the last three. Local and online duels use the players’ own aim.

### Water

The ground lies lower, with gentler hills, over water. Every ant starts at least 2.4 m above the waterline, which shows as a blue line in the cut-away soil. Both ends of the arena slope into the water, and bridge ravines are flooded. When craters take the ground under an ant below the waterline, it sinks at the end of the volley and is out. A blast never digs below the water right under the shooter's own team. In the campaign only enemies sink: the player never does, and enemy craters are shallow. Flying bosses stay aloft over water, and nobody can walk into it. A sinking on your own turn counts for the other side. Games and rooms started before this update keep their earlier rules (campaign versions 4 and 5, duels version 3); the Worker replays each campaign win by the version the page that played it was running.

Choose an ultimate in Loadout. Comet is available from the start. Beating each boss adds a variant: Turbo Nova at stage 25, then Hornet swarm (five stings), Honey tsunami (heals 45 HP) and Eruption (the biggest blast) at stages 30, 35 and 40. A volley grants 50 mana on an enemy hit or 25 on terrain or cover, at most once. Misses and ultimates do not grant mana. After at least two contacts and 100 mana, select ULTI (U) and fire. Online rooms snapshot both outfits and selected ultimates. The server replays the chosen ammo and calculates mana from impacts.

Each arena has a second layer of breakable cover. A warning identifies cover in the estimated path. Diamonds indicate durability. Lob over a moss arch, shoot through an opening, or break the blocks individually. Walking across planks lets you cross a ravine until they collapse. Red barrels can set off neighbouring barrels. Heavy hits remove reinforced cover in one blow. The mini-map shows the surviving pieces. Wide screens open on the full layout and switch to close-up when walking. Campaign replays and online duels use the same obstacle simulation.

The 40 arenas span 52–84 m and have up to four opponents. Stages 26–30 cross the cloud kingdom, 31–35 the honey nights, and 36–40 the volcano, where lava takes the place of water. Each first clear unlocks equipment, an ultimate or extra capacity. Energy starts at 4 and grows to 21. Every loadout includes unlimited seeds, two durians, one rocket and one big bomb. Later stages unlock drill, cluster, quake and Nova shots, then Aegis (160 armor), a head start on mana, 130 HP, lava bombs, golden stings and a one-time revival. Equip one armor at a time alongside extra shots and passive bonuses. The Worker saves completed stages, best shot counts and equipment to D1. A new match starts fresh. The game requires WebGL and a connection. Three.js 0.160.1 is distributed with its MIT license in `ants/THREE-LICENSE.txt`. All scenery is drawn by code: `ants/scenery.js` paints the skies, soil, water and lava, `ants/garden.js` builds the models and explosions, and `ants/ordnance.js` the ammunition.

### Every day

**Missions** in the lobby holds the login bonus and three missions. The bonus grows over a seven-day streak (25, 35, 45, 60, 75, 90, 150 coins) and starts over after a missed day. The missions are the same for everyone and change at midnight WIB: one about winning stages, one about sinking enemies, firing ultimates or winning in six shots, and one about online duels. They pay 40–90 coins. The Worker counts them from the battles it replays, so the page only shows and claims them.

**Ranking** adds up points from Monday to Sunday: a stage win scores 10 plus the stage number (double for a first clear, first 15 wins a day), a duel 40 or 10 (first ten a day) and a mission 20. It lists nicknames only. Daily totals live in `reborn_days` and are removed after 30 days. The code is in `worker/progress.js`.

After a campaign win, **Challenge a friend on WhatsApp** shares a link with the stage, wind seed, loadout, ultimate, shot count, rules version and nickname. Whoever opens it plays that exact battle, without an account, and tries to win with fewer shots. Challenges save nothing and pay nothing, so an edited link gains nothing.

### Online duels

Open **Online** and choose **Find a player** to duel whoever else is searching, with no room or code. The duel starts as soon as a second player searches. The arena is drawn from the stages both players have unlocked, and the player who searched first shoots first. The search keeps running while the tab is open: each poll keeps it in the queue for 30 seconds, so a closed or hidden tab drops out, and a hidden tab rejoins the queue when it is shown again. **Cancel** stops the search. At the end of a matched duel, **Find another player** searches again. Match rooms cannot be joined by code.

If nobody else has searched for a minute, a computer opponent takes the seat (`worker/rival.js`). It plays like another player: a nickname, an outfit, a loadout about as strong as yours, 3–10 seconds of thinking per turn, reactions, and an aim that starts loose and tightens with each shot. In simulation (60 duels each) an average player beats it 50–60% of the time, a beginner about 45% and a steady hand 70–90%. The Worker computes its shots, which pass the same checks and replays as anyone's. Without an account the wait is 6 seconds. **How to play** tells players about it, and `/analytics` counts these duels separately as **Duel lawan bot**. People who are searching always meet each other first.

Guests duel with the starting kit in the first arena, under a random cookie (`__Host-reborn-guest`), and can open invite links. Signed-in players use their own loadout and earn 60 coins for a win and 15 for a loss, for the first ten duels a day.

Players see nicknames, never emails. A nickname such as `TurboSemut27` is drawn from a one-way hash of the account.

Tap 😀 during an online duel to send one of eight reactions. It appears over your ant at once and on the other screen with the next poll, usually within 3 seconds. The Worker accepts one reaction per player every 1.5 seconds and keeps only the latest, in `reborn_emotes`, until the room closes.

A single volley digs at most 0.85 m under a rival, so sinking them takes several. Duels use rules version 7, which added the equipment and arenas that came after stage 25. Pages loaded before that update keep playing under version 6, without the newer items.

To play a friend instead, pick an unlocked arena and open **Online**. **Create room** makes a private eight-character code. Share it or copy the invite link. The other player opens it, with or without an account, and chooses **Join room**. After a reload, use the same link and join again to restore the match. A guest can play the host’s arena without unlocking it in their campaign.

Each seat uses its account’s saved loadout at entry. The Worker checks each shot against the prior moves, then uses a conditional update so competing requests cannot spend the same turn. Clients poll the room during play and animate shots locally. Room responses omit emails and Google identifiers. D1 keeps the room in `reborn_rooms` for an hour after creation, joining or the last move. Leaving during play closes it. Winning a duel never grants campaign items.

### Google sign-in and saves

Use a Google Web application client and register `https://pocket-arcade.singdev.workers.dev` under Authorized JavaScript origins. Add `http://localhost:8787` for local testing with `npx wrangler dev --port 8787`. The public `GOOGLE_CLIENT_ID` is in `wrangler.jsonc`. The popup flow needs no client secret. The Worker verifies Google's signature, issuer, audience, timestamps, nonce, and verified email. It stores the Google subject identifier with the save. The session table holds an email, subject, expiry and a hash of the seven-day session token. Sign out in Account to remove the session. Expired rows are pruned at the next login.

The existing DB binding supplies `reborn_sessions` and `reborn_saves`, created on first request. `/api/reborn/` accepts same-origin JSON POSTs. Stage clears are replayed on the server before granting rewards. Revision checks protect concurrent updates. The 54 cartridges keep their existing email flow. A static server can serve the cartridges but cannot handle the Google session.

## Install and play offline

Serve the repository root over HTTPS, either at the origin root or in its own subdirectory. Serve `sw.js` as JavaScript with revalidation enabled and `manifest.webmanifest` as `application/manifest+json`. Keep the relative paths and use a trailing slash for a directory URL. There is no build step for a normal deployment.

1. Visit the site online and wait for **Siap dimainkan offline**.
2. Select **Pasang aplikasi**. If the browser does not offer a direct prompt, use its install menu. On iOS use Safari → Share → Add to Home Screen.
3. Wildbyte and the 54 cartridges run from the local cache. Perjuangan Semut Reborn requires an online session. Records and the Rimba Gem album stay on this browser profile. Clearing site data removes them. The PS1 player and external classic fonts are outside the offline bundle.

For local testing, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`. Direct file access does not start the service worker. After edits to game assets or the worker, run `node tools/cache.cjs` and commit the resulting `sw.js`. Wrangler also regenerates the release hash on deployment. Online launches revalidate assets. The service worker keeps a complete snapshot for offline use. The arcade, Classic and Reborn check for updates on launch, reconnect, resume and every minute while visible. Updated tabs reload automatically once gameplay and dialogs are closed.

## Playing

Choose a cartridge, then select **Main**. The palette changes the shell between pearl, graphite and lilac. The handheld icon enlarges the device and the four corners switch to full screen. Desktop uses side grips. Portrait screens place the controls below the display.

| Game | Controls |
| --- | --- |
| Fox Run | Swipe or use left/right to change lane. Tap or press A to jump. Down shortens a jump. |
| Star Patrol | Drag to fly and fire, or use arrows and hold A. B clears the screen while charges remain. |
| Serpent | Swipe or steer with the arrows. Collect fruit and timed gems. |
| Brickfall | Drag or use left/right. Press A or tap to serve after losing a ball. |
| Pair Up | Tap matching cards, or use directions and A. |
| Mole Bonk | Tap moles, or use directions and A. Gold is worth extra. A red cross costs three seconds. |

Keyboard arrows or WASD control direction. Space or Z is the A button. B triggers the secondary action. X, P or the menu button starts, pauses or resumes play. The home button returns to cartridge selection. Standard-mapping gamepads are supported where the browser permits them. Scores use separate `pocket3d-*` local storage keys. The classic score table is preserved.

## New cartridges

Use the category buttons to filter the rack. **Acak game** picks another game inside the current filter. The pause screen includes instructions in Indonesian. The first six cartridges retain their classic counterparts. A full list of game links, goals and controls is in [KATALOG.md](KATALOG.md).

| Category | Games |
| --- | --- |
| Legenda | Rimba Gem, Flux Hatch, Dew Acre, Titan Ring, Neon Clash, Rune Relay |
| Aksi | Turbo Bay, River Hop, Sky Fins, Moon Dock, Peak Stack, Glow Rally |
| Teka-teki | Gem Twist, Glow Grid, Link Lab, Box Bot, Echo Pop, Prism Rain |
| Olahraga | Tiny Putt, Hoop Arc, Roll Club, Goal Rush, Pond Cast, Wave Ride |
| Petualangan | Cloud Cat, Orbit Dash, Bloom Box, Beat Bots, Ice Slide, Maze Moon |
| Strategi | Flux Four, Reef Flip, Last Gem, Dot Town, Isle Race, Trail Trap |
| Berdua | Flash Duo, Air Court, Jump Jam, Lucky Roll, Ring Stop, Twin Lift |
| Nusantara | Balap Karung, Congklak Kilat, Bola Bekel, Adu Egrang, Layang Biru, Main Engklek |

**Legenda** opens with Rimba Gem. Approach a creature, press A, then time the next A inside the mint zone. B opens the persistent album. Flux Hatch evolves through care choices. Dew Acre gives you nine days to earn 80 coins. Titan Ring and Neon Clash feature arena movement and side-view combo duels respectively. Rune Relay is a turn-based elemental challenge. All use original characters and meshes.

In Berdua games, two players share a single device. Use the left and right halves of the screen or Left Arrow and Space. Air Court has independent W/S and Up/Down controls. Lucky Roll uses turn-based play. The Nusantara cartridges use simplified arcade rules. Congklak Kilat distributes one handful per action with an extra move on a store finish.

## Sponsor placements

The published site at `https://pocket-arcade.singdev.workers.dev` runs the play check and sponsor placements. Update the origin in both `arcade/access.js` and `arcade/sponsors.js` when moving domains. Portable builds omit both scripts and `arcade/campaign.js`.

- The catalogue and Classic/PS1 share a three-minute cooldown for one 728×90 display banner or a native unit on narrower screens. Wildbyte and Reborn local results share another three-minute cooldown. Leaving results destroys the frame. No timed refresh.
- Labelled Smartlink banners appear above and below the menus, inside the catalogue and in the Reborn lobby when space permits. They also replace empty or unavailable placements and fill cooldowns. The artwork is local. Only a deliberate click opens the Smartlink. Displaying this artwork does not generate a provider impression.
- The footer keeps Social Bar and popunder opt-in with a shared daily limit. Game controls are outside ad frames. There are no placements during active play or in fullscreen.
- Production checks for cosmetic filters, a missing sponsor controller, hidden frames, blocking of the local `ads.js` script and blocking of the ad provider's domain before or during play. The provider check preloads the banner tag from `bauval.org` as a script without running it, so it is no ad view, and retries once. EasyList, which most extensions and Brave Shields use, lists that domain, and a DNS filter such as AdGuard DNS that lists it fails the request the same way. A slow answer never counts as blocked. Keep the address in `arcade/access.js` in step with `arcade/sponsor-frame.html`. When detected, play is locked until a clean retry or reload. No click on an ad is required. Empty inventory alone does not lock games. These browser checks are best effort and cannot detect every blocker.
- The first-party controller, access check and styles are precached. The script probe and provider frames are excluded. Ad scripts run in an opaque-origin sandbox. No player identifiers, room codes or scores are passed to the provider. Requests still disclose connection information. Review ad categories and privacy/consent settings before serving new audiences.
- Run `node tests/access.cjs` and `node tests/sponsors.cjs` for simulated cases without generating ad traffic. Use publisher reporting to check real delivery.

## Meta ads landing

Visitors who arrive from a Meta ad get a clean page for 7 days: `arcade/campaign.js` turns off the sponsor placements and the ad-blocker lock for them, so the paid click lands straight on the game. A visit counts as paid when the link carries Meta's `fbclid` (added to ad clicks unless turned off) or `utm_source=meta`, `facebook`, `fb`, `instagram`, `ig`, `messenger`, `audience_network` or `an`. Anyone who adds such a parameter by hand gets the same clean page. Load `arcade/campaign.js` before `access.js`, `sponsors.js` and the games.

Use this website URL for an Indonesian Reborn ad, changing `utm_content` per creative:

```
https://pocket-arcade.singdev.workers.dev/ant-volley?utm_source=meta&utm_medium=paid&utm_campaign=reborn_desember&utm_content=durian&lang=id
```

`?lang=id` or `?lang=en` picks the page language and keeps it, as the EN/ID switch does.

To measure the campaign in Ads Manager, put the Meta Pixel ID in `PIXEL` at the top of `arcade/campaign.js`. On the published site the Pixel then loads on every page that loads that script and sends `PageView`. Reborn adds `ViewContent` on opening, `CompleteRegistration` on a Google sign-in, and the custom events `PlayStage` and `WinStage`. Without an ID nothing is sent to Meta. Mention the Pixel in the site's privacy notice before turning it on.

`/analytics?game=reborn` shows **Corong pengunjung**, the funnel per WIB day and source (Meta ad or other): visits to the Reborn sign-in screen, guest battles, guest wins, Google sign-ins, saved guest wins, guest online duels, and challenges sent and opened. These are anonymous counts in the D1 table `reborn_funnel`, kept for 30 days.

## Development

The 3D renderer generates meshes, transforms and lighting in JavaScript. WebGL rasterizes the triangle stream, with a CPU depth buffer as a fallback. The 54 cartridge renderer is independent of the dedicated Three.js scene. Run the checks with Node.js 24 or later for the SQLite integration test.

```sh
node tests/arcade.cjs
node tests/controls.cjs
node tests/fullscreen.cjs
node tests/sponsors.cjs
node tests/wildbyte.cjs
node tests/progression.cjs
node tests/legends.cjs
node tests/volley.cjs
node tests/reborn.cjs
node tests/progress.cjs
node tests/scenery.cjs
node tests/lang.cjs
node tests/campaign.cjs
node tests/access.cjs
node tools/cache.cjs --check
node tests/pwa.cjs
node tests/updates.cjs
node tools/standalone.cjs Pocket-Arcade.html
node tests/controls.cjs Pocket-Arcade.html
```

The tests simulate game rules, rendering geometry and input events. The standalone file contains 54 cartridges plus Wildbyte and opens the online campaign in a new tab. Classic mode loads Google Fonts. The 3D edition ships Poppins under the SIL Open Font License in `arcade/fonts/LICENSE`.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | 3D handheld layout |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline cache, installation settings and home screen artwork |
| `arcade/` | Renderer, world models, rules, controls, styles and fonts |
| `classic.html` | Original 2D console and PS1 disc interface |
| `dukung.html`, `img/qris.jpg` | The QRIS support page and its QR code |
| `feedback.html` | The feedback form, emailed to the developer, and the portfolio link |
| `mods.js` | The PS1 drive's mod tools: IPS, BPS, PPF and xdelta patching, cheat parsing, and a small zip packer for multi-file discs |
| `ps1.html` | The PS1 player, shown inside the console's screen |
| `emulator/` | EmulatorJS and its PCSX ReARMed core (GPL; see `emulator/README.md`) |
| `arcade/lang.js` | English by default, Indonesian on request: the EN/ID switch, `?lang=` links and `T()` |
| `arcade/campaign.js` | Meta ad visitors: no sponsors or ad-blocker lock for 7 days, and the optional Meta Pixel |
| `arcade/player.js` | The free games, the email form that unlocks the rest, and the visit and game-start records |
| `worker/` | The Cloudflare Worker: `/api/player`, `/api/play`, `/api/feedback` and the `/analytics` page |
| `wrangler.jsonc`, `.assetsignore` | Cloudflare settings, and the files kept out of the upload |

No games and no BIOS files are included, and none should be uploaded with the site.

## Run it locally

Serve the folder (the PS1 drive does not work when `index.html` is opened straight from disk):

```bash
npx serve .
```

## Publish on Cloudflare

The site runs as a Cloudflare Worker with static assets. `wrangler.jsonc` describes it: the
site's files are served as they are, and `worker/` answers `/api/*` and `/analytics`.
`.assetsignore` keeps the repository's own files (`.git`, `worker/`, `tests/`, `tools/`) out of
the upload. The biggest file is about 4 MB, well under the 25 MiB limit per file.

1. In the Cloudflare dashboard, choose **Workers & Pages → Create application → Import a
   repository**, pick this repository, and keep the deploy command `npx wrangler deploy`. Leave
   the build command empty.
2. The first deploy creates a D1 database for the player records (named after the Worker, for
   example `pocket-arcade-db`) and binds it as `DB`. Later deploys keep using it.
3. In the Worker, open **Settings → Variables and Secrets** and add `ANALYTICS_USER` and
   `ANALYTICS_PASS` with type **Secret**. These are the username and password for `/analytics`.

Every push to `main` then redeploys the site at `https://<worker>.<account>.workers.dev`.

If the build log says it skipped provisioning the database, create one under **Storage &
Databases → D1** and add it in the Worker's **Settings → Bindings** as a D1 database named `DB`,
then redeploy.

To deploy from your own computer instead, run `npx wrangler login`, then `npx wrangler deploy`.

## Reborn activity

Open `/analytics?game=reborn` with the existing Worker analytics credentials. Select a Google email to filter the totals and timeline by account. Dates use WIB. This view is independent of the self-reported arcade addresses and their CSV.

The Worker records verified Google logins separately from opening the game with a valid session. It also records sign-out, saved gear, campaign starts and validated victories with shot counts, saved guest wins, local duel starts, quick-match searches, claimed missions and login bonuses, duels against the computer opponent and matches, room creation, joining, accepted online shots and leaving. Refreshes, reconnects and polling do not count as new logins. It does not infer losses from unfinished games or count local rematches that never contact the server. Tracking starts at deployment. Existing saves remain unchanged.

The new D1 tables are created on first use. `reborn_members` holds the Google subject, latest verified email and last activity time. `reborn_activity` references a numeric member ID and stores the time, action, optional stage and shot count. Analytics excludes events older than 30 days and the daily Worker cron at 00:15 WIB removes expired rows and inactive analytics profiles. To remove a profile and its related history early, delete its row from `reborn_members` using its numeric ID. This does not remove saves or revoke existing sessions.

## Player records and analytics

The first four cartridges, Fox Run, Star Patrol, Serpent and Brickfall, are free in both the 3D
and the classic console. Every other game, including the PS1 drive, shows a lock: starting one
asks once for the player's email, which unlocks all games in that browser. The free list is
`FREE` at the top of `arcade/player.js`. Visitors without an email land on Fox Run.

`arcade/player.js` keeps the email in the browser. For players with an email, each visit and each
game start is sent to `/api/player` and `/api/play`, which store them in D1. Free games played
without an email are not recorded. The page at `/analytics` shows players, visits, the most played games and
the last 14 days, with a CSV download of all players. It asks for the username and password set
in the two secrets, and shows a setup message until both exist.

Never write the analytics username or password in this repository: it is public.

The form only asks for an email address and does not verify it, so treat the list as what
players typed. Emails are personal data: tell players how you use them, and delete a player's
rows from D1 if they ask.

On a host that only serves files, the form still appears but nothing is recorded, and
`/analytics` does not exist.

To try the Worker locally with a temporary database (the name and password here are only for
the test):

```bash
npx wrangler dev --var ANALYTICS_USER:test --var ANALYTICS_PASS:test
```

## Languages

The site opens in English. The EN/ID switch in the header (and in the PS1 menu) changes it to
Indonesian; the choice is kept in the browser (`pocket-lang` in localStorage) and the page
reloads in that language. A link with `?lang=id` or `?lang=en` sets it the same way. `arcade/lang.js` provides `T('English','Indonesia')` for text set by
scripts. Text written in the HTML is English, with the Indonesian version beside it in
`data-id-text` (and `data-id-label`, `data-id-title`, `data-id-alt`, `data-id-placeholder` for
attributes). Add both versions when you add text; `node tests/lang.cjs` checks the game hints.
Game names stay the same in both languages, and the pixel text drawn inside the classic games is
English in both.

## Support page (QRIS)

`dukung.html` (served at `/dukung`) asks players for support through QRIS, like the SiapBerkas
support page. The pink "Support" ("Dukung") button in the 3D header and the link above the classic console
open it. The QR code is `img/qris.jpg`; the recipient players see is **Ayok Ngaji**, and the
page says so. To use another QRIS, replace that image and the name in `dukung.html`. The page
and the image are in the offline cache, so run `node tools/cache.cjs` after changing either.

## Feedback and portfolio

`feedback.html` (served at `/feedback`) lets players send a suggestion, a bug report or a game
request, with an optional name, reply email, game and star rating. Each message goes two ways:

- **To the developer's email**, through [FormSubmit](https://formsubmit.co), the same service the
  SiapBerkas feedback form uses. The address is put together in the page's script, not written
  in the HTML. The **first** message sends an activation link to that inbox: open it and choose
  **Activate Form** once, and every later message arrives as an email.
- **To `/api/feedback`**, which keeps a copy in the D1 database. The **Feedback** table on
  `/analytics` lists the latest 200, so a message is not lost before FormSubmit is activated.

If both fail, the page offers a "Send by email instead" link. The footer of the 3D arcade, the
classic console, the support page and the feedback page link to the developer's portfolio,
https://singgihsaputro.github.io, and the feedback page. The standalone build leaves the
feedback link out.

## The PS1 disc drive

Select **PS1 Disc** from the top bar. In PS1 mode the console's controls are laid out like a
PS1-style controller: the d-pad on the left with L2/L1 above it, the △ ○ ✕ □ diamond on the
right with R2/R1 above it, Select and Start between them, and two grips (`arcade/disc.css`).

1. **Game file**: a backup of a game you own. Choose the `.bin` and `.cue` together, or a single
   `.chd`, `.pbp`, `.iso`, `.img`, `.zip` or `.7z`. A PS-EXE (`.exe`) also works.
2. **Mod patch** (optional): a `.ppf`, `.xdelta`/`.vcdiff`, `.bps` or `.ips` file. It is applied in
   memory to the main track (the `.bin` named in the `.cue` as track 1, or the largest file)
   before the game boots. Your original file is never changed. A patch only fits the exact
   version and region of the game it was made for.
3. **BIOS** (optional): your own dump, for example `scph5501.bin`. Without one, the core's
   built-in BIOS runs most games.
4. **Cheat codes** (optional): a name line followed by GameShark lines (`80012345 03E7`), with a
   blank line between cheats. They are switched on when the game starts and saved in the
   browser for next time.

Press **Insert disc**, then **Start game** on the screen. Click the game screen to play with the
keyboard: arrows, `X` ✕, `Z` ○, `S` □, `A` △, `Q`/`E` L1/R1, `Tab`/`R` L2/R2, `Enter` Start,
`V` Select. On a phone, use the console's own buttons: ○, ✕, □ and △ on the right, and L1/L2 and
R1/R2 above the two pads.

Game files stay on the player's device: the page reads them in the browser and sends nothing
anywhere.

## Deep links

Use a cartridge ID after the hash, e.g. `#foxrun`, `#balapkarung` or `#aircourt`. The full version also accepts `#ps1`.

## Adding a game

Register a cartridge through `addCart` in a pack loaded after `arcade/cartridges.js` and before `arcade/play.js`. Provide a unique name, category, palette, cover model, instructions, simulation and scene. Each cart owns a new state per launch. Use world x/z for board coordinates and y for elevation. Add the pack to `tests/arcade.cjs` and include regression tests for its inputs and progression.

The first six games use the original rule adapters in `arcade/rules.js` and the low-poly scenes in `arcade/world.js`. The automated tests use Node and simulated DOM elements. They do not exercise a physical gamepad, real mobile touch hardware, the browser's WebGL driver, or PS1 discs.

## Licences

The mini games, `index.html`, `mods.js` and `ps1.html` are this project's own code. The
`emulator/` folder is EmulatorJS (GPL-3.0) with the PCSX ReARMed core (GPL-2.0 or later); if
you publish the site, keep `emulator/README.md`, `emulator/LICENSE-EmulatorJS.txt` and the
cores' `license.txt` files with it.
