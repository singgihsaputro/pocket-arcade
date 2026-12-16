# Emulator files

This folder holds EmulatorJS 4.2.3 (GPL-3.0, https://github.com/EmulatorJS/EmulatorJS) and its
PCSX ReARMed PlayStation core (GPL-2.0 or later, https://github.com/libretro/pcsx_rearmed),
taken from the npm packages `@emulatorjs/emulatorjs` and `@emulatorjs/core-pcsx_rearmed`.

- `data/emulator.min.js` is the eight files of `data/src/` from that package joined in the order
  `data/loader.js` loads them (not minified). `data/emulator.min.css` is a copy of `emulator.css`.
- The npm package ships each core as one 7z archive (`pcsx_rearmed-wasm.data`,
  `pcsx_rearmed-legacy-wasm.data`). Here each archive is unpacked into a folder of the same name
  (`data/cores/pcsx_rearmed-wasm/`, `data/cores/pcsx_rearmed-legacy-wasm/`), with the files
  unchanged, so that any static host serves them as ordinary `.js`, `.wasm`, `.json` and `.txt`
  files. The `-legacy` core is used on browsers without WebGL 2.
- A short patch in `../ps1.html` makes EmulatorJS read those folders instead of the archives,
  and turns off its update check (a request to cdn.emulatorjs.org that only logs a console note).
  The EmulatorJS files themselves are not modified.

Each core folder has the core's own `license.txt`. The source code of both projects is at the
links above.

No BIOS files and no games are included.
