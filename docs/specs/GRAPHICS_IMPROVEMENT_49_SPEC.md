# Graphics Improvement 49 — Dungeon Room Corner Vignette

## Critique
Dungeon rooms are lit like an operating theater: the floor grid runs at full, even brightness wall to wall. Stone chambers deep underground should pool their light in the middle and let the corners breathe shadow. Baked corner darkening — a vignette in tile-space, not a smooth photographic one — adds depth to every single room for a one-time render cost.

## Spec
1. Dungeon only, inside `renderRoomBG()` so it bakes into the cached background (zero per-frame cost).
2. After tiles render: darken floor tiles by distance from room center in 3 stepped zones — tiles within 2 tiles of the inner wall ring get a `rgba(0,0,0,0.18)` overlay rect; the 4 literal corner floor tiles get `0.28`; everything central untouched. Rect-per-tile, hard edges — a tile-quantized vignette, deliberately not a radial gradient.
3. Walls: the inner wall face row/column adjacent to floor gets a 2px `rgba(0,0,0,0.22)` strip along its floor-facing edge — walls cast a contact shadow onto the floor. (Draw on the floor tile side.)
4. Door gaps stay bright: skip vignette on the door approach tiles (the 2×2/3×2 gap cells and one tile into the room from each) — light spills through doorways, which quietly signposts exits.
5. Interacts with themes (spec 9): overlay works on any theme by darkening rather than recoloring. Interacts with dark rooms (spec 28) and old-man dimming (spec 34): vignette applies beneath both (they stack; verify the combination isn't muddy in a dark+vignette room — if it is, skip vignette when `dark:true`, state the call).
6. Basement template: full vignette (it's a cellar).

## Acceptance
- Any normal room shows stepped corner shadow, wall contact shadow, and bright doorways.
- Boss/oldman/blocks templates all render correctly with their features intact.
- Per-frame render cost unchanged (all baked; cache keys unaffected).
