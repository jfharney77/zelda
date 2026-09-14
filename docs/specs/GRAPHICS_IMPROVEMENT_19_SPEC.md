# Graphics Improvement 19 — NES Palette Discipline

## Critique
The game's colors are 8-bit-*ish*, chosen ad hoc: `PAL` defines 13 hues, `tiles.js` invents its own hexes, the HUD adds `#3868f8`, `#80f880`, `#c8a000`, door gold, boom orange... Dozens of one-off colors, several of which no NES could emit (`#5ab038`, `#e07820` are close-but-off). The result is subtly modern — colors slightly too smooth, slightly mismatched between sprites and tiles. Committing to the actual 54-color NES master palette is the single highest-leverage authenticity move: every asset instantly harmonizes because the hardware's constraint becomes the art direction.

## Current state
- `PAL` duplicated in `index.html`/`overworld.html`; free-hex colors scattered through `renderRoomBG`, `drawHUD`, `drawProjectile`, effects, `overworld/tiles.js`, and door/HUD drawing.

## Spec
1. Create `nespal.js` (shared, script-tag loaded by both games and `tiles.js` docs): the canonical 2C02 palette as `NES = {p00:'#7C7C7C', ..., p30:'#FCFCFC', ...}` (54 usable entries, standard published RGB approximation table — the palette *values* are hardware documentation, not copyrighted art).
2. Remap `PAL`: every current entry snaps to its nearest NES color (e.g. tunic `#5ab038`→`#58D854`-family green `p2A`; skin `#fcbc8c`→`p36`; red `#d83030`→`p16`). Do this once, review sprites visually, hand-adjust the 2–3 that shift badly.
3. Sweep all loose hexes in both engines and `overworld/tiles.js` to NES entries; door gold, HUD blues, fireball orange, wall navy all get nearest-neighbor snaps. Grep acceptance: no `#`-hex literals outside `nespal.js` except pure `#000`/black.
4. Add the discipline to the docs: `levels/API.md` and `overworld/SPEC.md` state that new art must use `PAL`/`NES` entries only.
5. Optional strictness (recommended): a lint script `node tools/palcheck.js` greps for rogue hex literals — keeps the 10 subagent-style contributors honest.

## Acceptance
- Every rendered color on screen exists in the 54-entry table (spot-check via canvas pixel sampling on a few screenshots).
- Before/after comparison approved — no sprite became illegible (Improvement 10's audit re-run on changed colors).
- Docs + lint in place so the constraint survives future levels.
