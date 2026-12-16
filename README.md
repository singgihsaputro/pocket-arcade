# Pocket Arcade 3D

Six real-time 3D arcade games in a responsive handheld console. The 3D edition runs from local assets without npm or a build step. Open `index.html` in a modern browser, or serve this directory for access to the original PS1 disc player. Select **Klasik** for the original 2D cartridges. No disc image or BIOS is bundled.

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

## Development

The 3D renderer generates meshes, transforms and lighting in JavaScript. WebGL rasterizes the triangle stream, with a CPU depth buffer as a fallback. No third-party runtime is needed. Run the checks with Node.js 18 or later.

```sh
node tests/arcade.cjs
node tests/controls.cjs
node tools/standalone.cjs Pocket-Arcade.html
```

The tests simulate game rules, rendering geometry and input events. The standalone file contains the six 3D games only. Classic mode loads Google Fonts. The 3D edition ships Poppins under the SIL Open Font License in `arcade/fonts/LICENSE`.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | 3D handheld layout |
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

Each cartridge has its own link: `#serpent`, `#brickfall`, `#starpatrol`, `#foxrun`, `#pairup`,
`#molebonk` and `#ps1` (for example `https://pocket-arcade.pages.dev/#ps1`).

## Adding a game

Register the simulation in `arcade/rules.js`, implement the menu model and gameplay in `arcade/world.js`, then add the title, controls and score details in `arcade/play.js`. The two test scripts exercise the six bundled cartridges.

## Licences

The mini games, `index.html`, `mods.js` and `ps1.html` are this project's own code. The
`emulator/` folder is EmulatorJS (GPL-3.0) with the PCSX ReARMed core (GPL-2.0 or later); if
you publish the site, keep `emulator/README.md`, `emulator/LICENSE-EmulatorJS.txt` and the
cores' `license.txt` files with it.
