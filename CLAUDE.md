# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A fan-made homage to the classic NES action-adventure, as three static-HTML canvas games sharing one visual language:

- `index.html` — the dungeon game: engine, pixel art, sound synth, and save system. All nine labyrinths (1–3 Eagle, Moon, Manji included) are level files in `levels/`, loaded via `<script>` tags before the engine through the shared `levels/api.js` registry.
- `overworld.html` — the overworld. Engine only; all data lives in `overworld/` (`tiles.js`, `enemies.js`, `row0.js`–`row7.js` = a 16×8 grid of 128 screens). Stepping on a dungeon-mouth tile navigates to `index.html?level=N`, which launches that dungeon directly.
- `dungeon3d.html` — the same nine labyrinths as a playable perspective voxel diorama (arcade-lite: sword combat, keys/locked doors, bosses, bombs, triforce progression; generic wander/chase AI). It reads layouts and plugin sprite art from the same `levels/api.js` registry and level files as the 2D game (no shim, no copies).

**Hard rule everywhere: all pixel art, layouts, and hint text must be ORIGINAL.** Draw sprites from scratch in the 8-bit style; never copy ROM graphics or quote the original game's text. `docs/reference/` (`starting_screen.jpg`, `savegame.png`, `dungeon_basement.png`, and the third-party fan render `dungeon3d.jpg`) holds reference captures of copyrighted work — composition reference only, never sources to copy, and they must be stripped from the tree before the repo is ever published.

## Commands

```bash
python3 -m http.server 8080        # serve from repo root; needed for the wavs + script loading
node levels/harness.js level4.js   # validate one level file (must print VALIDATION PASSED)
node levels/harness.js --all       # validate all nine level files
node --test levels/keyorder.test.js  # tests for the harness's key-order solvability check
node tools/palcheck.js             # NES palette lint (both 2D games, overworld data, level files)
node overworld/validate.js         # validate all overworld data (format, connectivity, markers, level mouths)
npm install && npm run smoke       # headless Chromium: load all three games, step input, fail on console errors
npm test                           # everything above, as CI runs it
```

No build step. CI (`.github/workflows/ci.yml`) runs the harness (including its key-order solvability check), its tests, palcheck, the overworld validator and the smoke test on every push; the only error channel of a static canvas game is the console, so any new console error fails the smoke test. `zelda_dungeon.wav` and `overworld.wav` are user-supplied music tracks (each game falls back to a synthesized chiptune / sfx-only if its wav is missing).

Debug boots: `index.html?level=N` (start at dungeon N), `?level=N&room=KEY` (skip into a room), `?screen=files` (open the save-file select); `dungeon3d.html?level=N`.

## Spec-driven workflow

Improvements are written as `*_SPEC.md` files under `docs/specs/` (Critique / Current state / Spec / Acceptance), then implemented and committed. Existing families: `GRAPHICS_IMPROVEMENT_N_SPEC.md`, `HIT_DETECTION_SPEC.md` (sword knockback), `BASEMENT_SPEC.md` (side-view cellar), `BOMBSPRITE_SPEC.md` (bombable secrets). When implementing a spec, honor its Acceptance list and keep the regression suites green. When a spec ships, add a line to `CHANGELOG.md`; open work goes in `ROADMAP.md`; standing visual rules go in `docs/ART_DIRECTION.md` (read it before drawing anything). Keep the repo root to the three HTML games, `levels/`, `overworld/`, `docs/`, `tools/`, and the top-level docs.

## Architecture

### Shared engine idioms (all three games)

- 256×232 canvas (512×320 for `dungeon3d.html`): 56px HUD on top, 16×11 tile playfield (16px tiles) below (`PLAY_Y` offset).
- Sprites are arrays of palette-character strings (`.` = transparent, chars index the `PAL` map: `g` tunic-green, `f` skin, `h` brown, `k` black, `w` white, `r` red, `o` orange, `y` yellow, `b` blue, `m` teal, `d` dark-green, `p` sand, `u` pale-blue), rasterized once to offscreen canvases with cached flip/palette-swap variants.
- Rooms/screens render to cached offscreen backgrounds; transitions are 32-frame slide scrolls between two cached backgrounds.
- Player hp is in half-hearts; sword fires a beam at full health; `rectSolid(x,y,w,h)` is the tile collision test.
- Combat feel: sword/beam hits apply one-tile knockback to aligned, surviving, non-boss enemies (collision-checked per 4px step — see `docs/specs/HIT_DETECTION_SPEC.md`); `hitStop(n)` freeze frames on impact; major item pickups trigger a ~90-frame hold-overhead ceremony (`itemget` mode).

### Dungeon game (`index.html` + `levels/`)

- `LEVELS[n]` describes each dungeon: rooms keyed `"col,row"` on a 6×6 grid, with template (`plain|blocks|boss|stairs|oldman|basement`), enemy list, drops/items, and `lockN` door locks. Doors exist automatically between grid-adjacent rooms; the triforce room must sit directly north of the boss room. Basements are side-view cellars with ladders (`BAS` layout constants).
- Levels register through `window.GameAPI`, defined in `levels/api.js` (`registerLevel`, `registerEnemy`, `registerItem`, `registerSprites`); the engine's `LEVELS` is `GameAPI.registry.levels`, and near the end of `index.html` the engine `GameAPI.attach()`es its runtime helpers. **`levels/API.md` is the authoritative plugin contract** — read it before touching anything in `levels/`. Key invariants: one file per level, everything custom prefixed `lN_`, bosses must always take bomb damage (anti-soft-lock), keys must be reachable before the locks they open, optional per-dungeon `theme` colors must pass the harness contrast check.
- Built-in enemy AI is a switch in `updateEnemies()`; plugin enemies supply their own `update`/`draw`/`onHurt`/`onDeath` hooks.
- Screen flow: `title` → Enter → `fileselect` (three save slots, classic layout) → `register` (type a name) or continue → `play`; plus `eliminate` (erase a file), `dying`/`dead`, `itemget`, `levelclear`, `win`, `scroll`.
- Saves: three slots in `localStorage` (`nineLabyrinthsSaves`, versioned `{v, slots}` — bump `SAVE_VERSION` and add a `SAVE_MIGRATIONS` step for any shape change; unreadable blobs are backed up, never overwritten; all access goes through `store`, which falls back to memory and sets `saveWarn`; X/I on the file select export/import a checksummed save code) storing level reached, hearts, keys/bombs/equipment (including plugin `lN_*` trophies), and per-dungeon progress (visited/cleared/opened/taken sets, bossDead, map/compass). Autosaves via `saveActive()` on room entry, level clear, triforce, and death; continuing resumes at the saved level's entrance with three hearts.

### Overworld (`overworld.html` + `overworld/`)

- **`overworld/SPEC.md` is the authoritative data contract** for map rows, tiles, and enemies. Key invariant: every screen honors the mandated edge openings (tiles 7–8 on top/bottom edges, row 5 on left/right) so independently authored screens always connect; map borders are sealed.
- The engine implements five generic enemy behaviors (`walker`, `hopper`, `flyer`, `burrower`, `water`); `overworld/enemies.js` supplies only stats + two-frame sprite art per enemy. `overworld/tiles.js` supplies per-character 16×16 tile painters with a 4-phase animation parameter.
- Start screen (7,7); dungeon entrances: Level 1 at (7,3), Level 2 at (12,3), Level 3 at (4,7). The page loads `levels/api.js` + the level files; a mouth only opens onto a registered level, and its toast shows the level's `name`.
- Loops `overworld.wav` while roaming (M toggles); music stops when descending into a dungeon mouth.

### 3D game (`dungeon3d.html`)

- Level data comes from `GameAPI.registry` (see `levels/API.md`, "Registry and consumers"); built-in sprites and `PAL` are still its own copies. Session-only state (`gs`) — no saves. Keys 1–9 switch labyrinths.
- Perspective helpers: `P(px,h,py)` projects world coords, `drawBox` for wall cubes, `voxSprite` extrudes the palette-char sprites into upright voxel billboards.

### Coordination warning

Multiple work streams may be active at once: dungeon-level work belongs in `levels/levelN.js` only, overworld work in `overworld/` + `overworld.html` only, 3D work in `dungeon3d.html` only. Avoid editing `index.html` unless the task is specifically about the shared engine, GameAPI, or its screens. External edits can land between your read and write — re-read before editing and keep commits scoped to your own stream's files unless asked to commit everything.
