# Pocket Arcade

A handheld-style game console that runs in the browser, with six original mini games
(Serpent, Brickfall, Star Patrol, Fox Run, Pair Up and Mole Bonk) and a PS1 disc drive that
plays your own PlayStation game files, with mod patches and cheat codes.

No build step and no dependencies. Best scores are saved in the player's browser
(`localStorage`). The only thing loaded from another site is two Google Fonts.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The console and the six mini games |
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

Pick the **PS1 Disc** in the cartridge list, then:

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

Every mini game is a plain object in the `GAMES` list in `index.html`, with `init`, `update`,
`draw`, `press` (button presses), an optional `tap` (screen taps) and an `icon` for its
cartridge. The screen is 320×240, so copy an existing game as a starting point.

## Licences

The mini games, `index.html`, `mods.js` and `ps1.html` are this project's own code. The
`emulator/` folder is EmulatorJS (GPL-3.0) with the PCSX ReARMed core (GPL-2.0 or later); if
you publish the site, keep `emulator/README.md`, `emulator/LICENSE-EmulatorJS.txt` and the
cores' `license.txt` files with it.
