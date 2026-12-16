# Pocket Arcade 3D

54 3D arcade games in a responsive handheld console. The 3D edition runs from local assets without npm or a build step. Open `index.html` in a modern browser, or serve this directory for access to the original PS1 disc player. Select **Klasik** for the original 2D cartridges. No disc image or BIOS is bundled.

## Install and play offline

Serve the repository root over HTTPS, either at the origin root or in its own subdirectory. Serve `sw.js` as JavaScript with revalidation enabled and `manifest.webmanifest` as `application/manifest+json`. Keep the relative paths and use a trailing slash for a directory URL. There is no build step for a normal deployment.

1. Visit the site online and wait for **Siap dimainkan offline**.
2. Select **Pasang aplikasi**. If the browser does not offer a direct prompt, use its install menu. On iOS use Safari → Share → Add to Home Screen.
3. All 54 3D cartridges run from local cache. Records and the Rimba Gem album stay on this browser profile. Clearing site data removes them. The PS1 player and external classic fonts are outside the offline bundle.

For local testing, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`. Direct file access does not start the service worker. After edits to game assets or the worker, run `node tools/cache.cjs` and commit the resulting `sw.js`. An updated cache takes effect after all tabs and windows of the previous version close.

## Playing

Choose a cartridge, then select **Main**. The palette changes the shell between pearl, graphite and lilac. The screen corner enlarges the device. Desktop uses side grips. Portrait screens place the controls below the display.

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

## Development

The 3D renderer generates meshes, transforms and lighting in JavaScript. WebGL rasterizes the triangle stream, with a CPU depth buffer as a fallback. No third-party runtime is needed. Run the checks with Node.js 18 or later.

```sh
node tests/arcade.cjs
node tests/controls.cjs
node tests/progression.cjs
node tests/legends.cjs
node tools/cache.cjs --check
node tests/pwa.cjs
node tools/standalone.cjs Pocket-Arcade.html
node tests/controls.cjs Pocket-Arcade.html
```

The tests simulate game rules, rendering geometry and input events. The standalone file contains all 54 3D games, without the classic console or the emulator. Classic mode loads Google Fonts. The 3D edition ships Poppins under the SIL Open Font License in `arcade/fonts/LICENSE`.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | 3D handheld layout |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline cache, installation settings and home screen artwork |
| `arcade/` | Renderer, world models, rules, controls, styles and fonts |
| `classic.html` | Original 2D console and PS1 disc interface |
| `mods.js` | The PS1 drive's mod tools: IPS, BPS, PPF and xdelta patching, cheat parsing, and a small zip packer for multi-file discs |
| `ps1.html` | The PS1 player, shown inside the console's screen |
| `emulator/` | EmulatorJS and its PCSX ReARMed core (GPL; see `emulator/README.md`) |

No games and no BIOS files are included, and none should be uploaded with the site.

## Run it locally

Serve the folder (the PS1 drive does not work when `index.html` is opened straight from disk):

```bash
npx serve .
```

## Deploy to Cloudflare Pages

Upload the whole folder, `emulator/` included. The biggest file is about 4 MB, well under
Cloudflare's 25 MiB limit per file.

### Option A: drag and drop (no tools)

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Upload assets**.
2. Name the project (for example `pocket-arcade`) and upload this folder.
3. Your site will be live at `https://pocket-arcade.pages.dev`.

### Option B: Wrangler CLI

```bash
npx wrangler login
```

```bash
npx wrangler pages deploy . --project-name pocket-arcade
```

Run the second command again whenever you change the site.

### Option C: from a Git repository

Push this folder to GitHub or GitLab, then in Cloudflare choose **Workers & Pages → Create →
Pages → Connect to Git**. Leave the build command empty and set the output directory to `/`.
Every push then redeploys the site.

## The PS1 disc drive

Select **PS1 Disc** from the top bar.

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
`V` Select. On a phone, use the console buttons: A is ○, B is ✕, and an extra row adds □, △ and
the shoulder buttons.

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
