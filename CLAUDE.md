# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A fan-made homage to the classic NES action-adventure, as two static-HTML canvas games sharing one visual language:

- `index.html` — the dungeon game. A single self-contained file: engine, pixel art, sound synth, and inline data for Levels 1–3 (Eagle, Moon, Manji). Levels 4–9 are plugin files in `levels/` loaded via `<script>` tags at the bottom.
- `overworld.html` — the overworld. Engine only; all data lives in `overworld/` (`tiles.js`, `enemies.js`, `row0.js`–`row7.js` = a 16×8 grid of 128 screens). Stepping on a dungeon-mouth tile navigates to `index.html?level=N` — note `index.html` does not yet read that parameter.

**Hard rule everywhere: all pixel art, layouts, and hint text must be ORIGINAL.** Draw sprites from scratch in the 8-bit style; never copy ROM graphics or quote the original game's text.

## Commands

```bash
python3 -m http.server 8080        # serve from repo root; needed for the wav + script loading
node levels/harness.js level4.js   # validate a dungeon level plugin (must print VALIDATION PASSED)
node overworld/validate.js         # validate all overworld data (format, connectivity, markers)
```

No build step, lint, or test framework — the two `node` validators above are the test suite. `zelda_dungeon.wav` is a user-supplied music track (synth fallback if missing).

## Architecture

### Shared engine idioms (both games)

- 256×232 canvas: 56px HUD on top, 16×11 tile playfield (16px tiles) below (`PLAY_Y` offset).
- Sprites are arrays of palette-character strings (`.` = transparent, chars index the `PAL` map: `g` tunic-green, `f` skin, `h` brown, `k` black, `w` white, `r` red, `o` orange, `y` yellow, `b` blue, `m` teal, `d` dark-green, `p` sand, `u` pale-blue), rasterized once to offscreen canvases with cached horizontal-flip variants.
- Rooms/screens render to cached offscreen backgrounds; transitions are 32-frame slide scrolls between two cached backgrounds.
- Player hp is in half-hearts; sword fires a beam at full health; `rectSolid(x,y,w,h)` is the tile collision test.

### Dungeon game (`index.html` + `levels/`)

- `LEVELS[n]` describes each dungeon: rooms keyed `"col,row"` on a 6×6 grid, with template (`plain|blocks|boss|stairs|oldman|basement`), enemy list, drops/items, and `lockN` door locks. Doors exist automatically between grid-adjacent rooms; the triforce room must sit directly north of the boss room.
- Levels 4–9 register through the `window.GameAPI` object defined near the end of `index.html` (`registerLevel`, `registerEnemy`, `registerItem`, `registerSprites`). **`levels/API.md` is the authoritative plugin contract** — read it before touching anything in `levels/`. Key invariants: one file per level, everything custom prefixed `lN_`, bosses must always take bomb damage (anti-soft-lock), keys must be reachable before the locks they open.
- Built-in enemy AI is a switch in `updateEnemies()`; plugin enemies supply their own `update`/`draw`/`onHurt`/`onDeath` hooks.

### Overworld (`overworld.html` + `overworld/`)

- **`overworld/SPEC.md` is the authoritative data contract** for map rows, tiles, and enemies. Key invariant: every screen honors the mandated edge openings (tiles 7–8 on top/bottom edges, row 5 on left/right) so independently authored screens always connect; map borders are sealed.
- The engine implements five generic enemy behaviors (`walker`, `hopper`, `flyer`, `burrower`, `water`); `overworld/enemies.js` supplies only stats + two-frame sprite art per enemy. `overworld/tiles.js` supplies per-character 16×16 tile painters with a 2-phase animation parameter.
- Start screen (7,7); dungeon entrances: Level 1 at (7,3), Level 2 at (12,3), Level 3 at (4,7).

### Coordination warning

Multiple work streams may be active at once: dungeon-level work belongs in `levels/levelN.js` only, overworld work in `overworld/` + `overworld.html` only. Avoid editing `index.html` unless the task is specifically about the shared engine or GameAPI.
