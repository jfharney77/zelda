# Bombable Secrets — Hidden Walls and Mountain Caves

## Critique
Bombs are the dullest item in the arsenal: a Dodongo opener and nothing else.
In the original this genre imitates, the bomb was a *divining rod* — every
suspicious wall midpoint and every odd rock face begged for one, and the
"secret" chime rewarded the curious. Here there is literally nothing to find:
the dungeons auto-door every adjacent room pair, so no wall can hide anything;
the overworld's mountains are inert scenery; and the 3D game doesn't even let
you carry bombs — rooms whose layout says `drop:'bombs'` hand you a toast
message and no ordnance. A world with zero secrets teaches players to stop
probing it. That's the opposite of what made the original's map feel alive.

## Current state
- `index.html`: full bomb loop exists (C key → `bombObjs` fuse → `boom`
  effect + radius damage, ~line 1717). `doorState()` knows
  `wall|open|locked|shut`; walls exist only where no room is adjacent, so
  nothing is hidden. `LS` persists `opened` (locks) per level via
  `lockId(key,side)` — the same canonical-pair mechanism a bombed wall needs.
  The HUD minimap draws every room once `hasMap` is set.
- `dungeon3d.html`: duplicates the level-1..3 layouts and merges plugin
  layouts; has sword combat, keys, `gs.opened/cleared/taken`, but **no bombs**:
  no counter, no C key, no explosion. `doorKind()` knows `wall|open|locked|boss`.
- `overworld.html`: screens are 16×11 char maps (`overworld/row*.js`);
  `R` = solid rock, `C` = cave mouth (steps on it → `curScr.cave` toast),
  `D` = dungeon mouth. No bombs, no way to alter a tile at runtime.
- Plugin levels 4–9 must keep working untouched (`levels/harness.js` passes).

## Spec

### 1. Secret walls in the dungeons (both `index.html` and `dungeon3d.html`)
- New room flags, mirroring `lockN` semantics exactly:
  - `secretN:true` — THIS room's north wall is secretly bombable
    (mirrored as the north neighbor's south wall).
  - `secretE:true` — THIS room's east wall is secretly bombable
    (mirrored as the east neighbor's west wall).
- `doorState`/`doorKind` gain two values:
  - `'secret'` — renders and collides exactly like `'wall'` (zero tells);
  - `'hole'` — after bombing: passable gap drawn as a jagged black breach
    (rough-edged, NOT the clean doorway frame), with rubble pixels at its
    foot in the 2D game and a dark rubble-tinted gap (no lintel arch) in 3D.
- Persistence: `LS.bombed` (2D) / `gs.bombed` (3D) — a Set of
  `lockId(key,side)` so both sides of the pair open together and survive
  re-entry for the rest of the run.
- Trigger: when a bomb detonates, for each side of the current room whose
  state is `'secret'`, if the blast center is within 28px of that wall's
  door-gap center (N/S: `(7.5*TILE+8, 1*TILE)` / `(7.5*TILE+8, (ROWS-1)*TILE)`;
  W/E: `(1*TILE, 5.5*TILE)` / `((COLS-1)*TILE, 5.5*TILE)`), add the id to the
  bombed set, rebuild solids, invalidate the room-background cache, and play
  a new `sfx.secret()` chime (rising 4-note arpeggio, distinct from
  `sfx.unlock`). No toast — the chime and the hole are the reveal.
- Minimap: rooms carrying a secret flag stay OFF the `hasMap` minimap until
  visited (they may appear once `visited`); otherwise the map spoils them.

### 2. Three hidden rooms (same additions in BOTH dungeon files' layouts)
- Level 1 (Eagle): new room `'0,4'` `{tmpl:'blocks', enemies:[keese×4],
  drop:'key', secretN:true}` — bomb the south wall of the west tip `'0,3'`.
- Level 2 (Moon): new room `'0,5'` `{tmpl:'plain', enemies:[rope×3],
  item:'map', secretE:true}` — bomb the west wall of the south horn `'1,5'`
  (the Moon currently ships with no map; the secret room holds it).
- Level 3 (Manji): new room `'0,2'` `{tmpl:'blocks', enemies:[darknut×2],
  drop:'key', secretE:true}` — bomb the west wall of the west hook `'1,2'`,
  the room where its bombs drop. Each new slot has exactly ONE existing
  neighbor, so no accidental auto-doors appear anywhere else.
- Document `secretN`/`secretE` in `levels/API.md` next to `lockN` so future
  plugin levels can hide rooms too.

### 3. Bombs in the 3D game (`dungeon3d.html`)
- `gs.bombs` counter (starts 0, cap 8). Picking up a `bombs` drop grants +4
  with the existing toast. HUD: bomb sprite + `xN` under the key count.
- C key: if `gs.bombs>0` and not in the basement, place a bomb one tile
  ahead of Link's facing (voxSprite `bombs`, standing on the floor), fuse
  ~55 frames, then: expanding two-ring burst effect at the projected
  position, radius-30 damage of 4 to enemies (counts as a bomb hit —
  Dodongo dies to two), secret-wall check per §1, screen unchanged
  otherwise. Multiple live bombs allowed, same as 2D.
- Do NOT add bombs to the basement move-set (ladders and ordnance don't mix).

### 4. Bombable mountains in the overworld (`overworld.html`)
- Player gets `player.bombs` (start 4, cap 8, shown in the HUD next to the
  sword line) and the same C-key drop/fuse/burst as the dungeon game.
  Octoroks have a 1-in-6 chance to drop a `bombs` pickup (+2) when killed,
  so the supply is farmable without a shop.
- `OW_SECRETS` table in `overworld.html` (NOT in the row files, which other
  work streams own): keyed `'sc,sr'`, each entry `{tx, ty, cave:'TEXT'}`
  naming one solid `R` tile with walkable ground beside it. Bombing within
  28px of that tile's center replaces it with a cave mouth: runtime tile
  override (`state.owBombed` Set of `'sc,sr,tx,ty'`; `tileChar` consults it
  and returns `'C'`), screen background invalidated, `sfx.secret()` chime.
  Walking into the revealed mouth toasts the entry's `cave` text like any
  cave. Persists for the run.
- Seed THREE secrets in mountain screens (exact tiles verified walkable-
  adjacent at implementation): one in the northern peaks (row 0), one in a
  mid-map rock screen, one near the coast/south. Hint one of them via an
  existing cave's text if a natural phrasing fits; leave the others for
  probing players.

### 5. Scope guards
- No plugin file changes; `node harness.js levelN.js` still passes 4–9.
- Existing door kinds, lock flow, boss doors, scroll transitions, basement,
  and the 3D diorama rendering must be visually unchanged outside the new
  states.

## Acceptance
- In both dungeon games: the three secret walls look exactly like plain
  walls until bombed; a bomb centered on the gap blows a jagged breach,
  plays the secret chime, and the breach is walkable from BOTH sides and
  persists for the rest of the run; the hidden rooms' rewards (spare key,
  the Moon map, spare key) collect normally.
- Bombing anywhere else does nothing new; locked/boss doors are NOT bombable.
- Minimap never shows an unvisited secret room even with the map item.
- 3D: bombs are pickable, placeable, hurt enemies (Dodongo included),
  blow the same three walls, and show in the HUD; basement unaffected.
- Overworld: three mountain tiles crack open into cave mouths with the
  chime, each toasting its secret text on entry; octoroks restock bombs;
  bomb count in the HUD.
- All existing headless walkthroughs still pass; levels 4–9 validate.
