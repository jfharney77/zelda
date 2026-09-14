# Basement — Side-View Item Cellar

## Critique
The basement is the weakest room in both games, and it should be one of the
most memorable. The reference (`docs/reference/dungeon_basement.png`) is a **side-view
cutaway**: a wall of grey masonry, black hollows carved through it, a tall
ladder dropping from the ceiling, and Link hoisting the prize overhead on a
ledge. It is the one place the camera turns sideways, which is exactly why the
moment sticks. Our version is none of that — it's the same top-down green room
as everywhere else, shrunk by one tile of wall, with the item lying on the
floor like loose change and a glowing "exit tile" (`dungeon3d.html`) that
explains itself to nobody. No ladder, no climb, no descent, no item-get pose,
no bricks. Going downstairs currently *removes* drama instead of adding it.

## Current state
- `index.html`: `tmpl:'basement'` is only a thicker solid ring in
  `buildSolids()` (~line 819). Entry via a stairs tile (`enterRoom('basement')`
  ~lines 1167–1174, with `player.stairCool`); exit is a trigger back to
  `L.stairsRoom`. Item spawns as a normal floor item. Rendering is the standard
  top-down room path (~line 1513).
- `dungeon3d.html`: same idea in 3D — `buildSolids()` basement ring (~line
  223), stairs-tile teleport in/out (~lines 450–452), item at room center
  (~line 276), plus a glowing exit tile drawn at (8,7) (~line 586).
- Levels 1 and 3 have basements (bow, raft); plugin levels 4–9 may declare
  `stairsRoom` + a `'basement'` room per `levels/API.md`. The basement is
  engine-owned (`tmpl:'basement'`), so this change needs **no plugin edits**
  and must keep working for any plugin-supplied basement item.
- Palette has no greys besides `w`/`k`. Sprites exist for all items; there is
  no climbing pose and no item-raised pose for Link.

## Spec

### 1. Layout (shared by both games; 16×11 tile grid, TILE=16)
Replace the top-down basement with a fixed side-view (elevation) room:

```
col: 0123456789012345
r 0  ##L#############   # = grey brick masonry (solid)
r 1  ##L#############   L = tall ladder, col 2, rows 0-8
r 2  ##L##.......####   . = black hollow (open air)
r 3  ##L##.......####   item ledge (alcove): cols 5-11, rows 2-4
r 4  ##L##...I...####   I = item, standing on the ledge floor
r 5  ##L########l###    l = short ladder, col 11 (down right edge
r 6  ##L########l###        of the alcove), rows 5-6
r 7  ##L.........####   corridor: cols 2-13, rows 7-8
r 8  ##L.........####   (keese fly here)
r 9  ################
r10  ################
```
- Every `#` tile draws the brick pattern; hollows are flat black.
- The tall ladder (col 2) is drawn ON the bricks for rows 0–6 and inside the
  corridor hollow for rows 7–8, exactly as in the reference. The short ladder
  connects corridor top (row 7) to the alcove floor (top of row 5).
- Item sits centered on the alcove floor at tile (8, 4), feet-line = top of
  row 5. No hover bob here — it rests on the ledge.

### 2. Movement (no gravity — NES ladder rules)
- Link's position is constrained to three lanes: **tall ladder** (col 2,
  rows 0–8), **corridor floor** (cols 2–13, feet on top of row 9), **alcove
  ledge** (cols 5–11, feet on top of row 5) — plus the **short ladder**
  (col 11, rows 5–7) joining the last two.
- Up/Down input moves Link only when horizontally snapped to a ladder column
  (within 4px of its center; auto-snap when closer). Left/Right moves him only
  along the corridor or ledge lane he is standing on. No diagonal in lanes.
- On a ladder Link uses the climb sprite and cannot attack.
- Entry: fade in with Link at the TOP of the tall ladder (col 2, row 0),
  already in climb pose, facing the wall. First required act is climbing down
  — that's the shot in the reference.
- Exit: climbing back to row 0 of the tall ladder returns to `L.stairsRoom`
  beside the staircase (reuse the existing `stairCool` re-entry guard). The
  glowing exit tile in `dungeon3d.html` is deleted.

### 3. Guards and combat
- Spawn two `keese` in the corridor hollow (cols 3–13, rows 7–8), bobbing
  flight clamped to the hollow. Contact damage as normal.
- Sword works only when standing in the corridor or on the ledge, and only
  horizontally (left/right facing). No sword beam in the basement.

### 4. The item-get moment
- Walking into the item on the ledge triggers a 90-frame ceremony: input
  locked, Link switches to a new `link_lift` pose (front view, both arms
  straight up), the item sprite is drawn centered ABOVE his head (1px bob),
  existing pickup jingle + toast (`YOU GOT THE BOW` etc.) play. Then control
  returns; item follows normal inventory rules. This pose/ceremony may be
  reused later for triforce pickup, so keep it a standalone helper.

### 5. Art (all original, palette-char format)
- Add greys to `PAL` in both files: `s:'#b0b0b0'` (stone light),
  `t:'#606060'` (mortar/stone dark). Verify no plugin sprite already uses
  `s`/`t` (grep `levels/*.js`); if one does, pick free letters and note them
  in `levels/API.md`'s palette list.
- `brick` tile (16×16): running-bond courses, `s` bricks, `t` mortar lines,
  occasional darker brick for texture. Must tile seamlessly.
- `ladder` tile (16×16): two `w` rails + `w` rungs every 4px over
  transparent; drawn over brick or hollow alike.
- `link_climb0` / `link_climb1`: back view on the ladder, arms overhead
  gripping alternate rungs, legs alternating. Animate every 8px climbed
  (distance-based, matching the walk-cycle rule from Graphics Improvement 1).
- `link_lift`: front view, both arms up, open hands at head height.

### 6. Rendering per game
- `index.html`: basement bypasses the normal room renderer — draw brick tiles
  over the whole 16×11 play area, black-fill the hollows, ladders on top, then
  entities. HUD unchanged. Room-scroll edges never fire (basement has no
  neighbors — keep `doorState('basement', *) === 'wall'`).
- `dungeon3d.html`: keep the sideways camera conceit by rendering the wall as
  a voxel **relief facing the camera**: brick tiles as shallow extruded cubes
  (use `drawBox` with a low height so courses catch light), hollows recessed
  to flat black, ladders as thin voxel rails/rungs in front, Link/keese/item
  as the usual `voxSprite` billboards positioned on the lanes. Same lane
  logic, same ceremony. Title/HUD/label lines unchanged
  (`… — BASEMENT` label stays).

### 7. Scope guards
- `overworld.html` untouched.
- Plugin levels: any `'basement'` room definition (item, even enemies if a
  plugin declares them — spawn them in the corridor) keeps working with zero
  plugin-file changes. `levels/harness.js` must still print
  `VALIDATION PASSED` for all of `level4.js`–`level9.js`.

## Acceptance
- Entering any stairs room's staircase (levels 1, 3, and any plugin level
  with one) shows the side-view cellar matching `docs/reference/dungeon_basement.png`:
  full-screen brickwork, black alcove + corridor hollows, tall left ladder
  from the ceiling, short ladder up to the ledge.
- Link enters at the top of the tall ladder and must climb down; up/down only
  works on ladder columns, left/right only on corridor/ledge lanes.
- Two keese patrol the corridor and can hurt/be hurt; sword swings only
  horizontally and never on a ladder.
- Touching the item plays the lift ceremony (arms-up pose, item overhead,
  jingle, toast) before control returns; the item lands in inventory exactly
  as today (bow, raft, and any plugin basement item).
- Climbing back off the top of the tall ladder returns Link beside the
  staircase in the stairs room, no re-trigger loop (`stairCool` honored).
- Both `index.html` and `dungeon3d.html` implement all of the above; the 3D
  version reads as a voxel relief in the established green-diorama art style
  (bricks may be grey — the black background and voxel language carry the
  continuity).
- No changes to `levels/level4-9.js`; harness validation still passes.
