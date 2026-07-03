# Graphics Improvement 17 — HUD & Minimap Refinement

## Critique
The HUD is functional and joyless. Hearts are hand-plotted rect clusters that don't match the `heart` sprite two functions away; the minimap is naked colored squares floating on black with no frame; item boxes are 1px strokeRects; the overworld HUD wastes the majority of its 56px on emptiness. HUDs in this genre are furniture — they should look *built*, with bezels and consistent iconography, because the player stares at them for the entire session.

## Current state
- `drawHUD()` + `heartShape()` + `boxItem()` in `index.html`; a slimmer `drawHUD()` in `overworld.html`. Minimaps: bare `fillRect` cells (6×6 dungeon, 16×8 overworld).

## Spec
1. Unify hearts: render HUD hearts from the actual `heart` sprite (8×6) via palette swaps — full = red sprite, half = red sprite right-half overdrawn dark, empty = dark-red swap. Delete `heartShape()`. Same in both games.
2. Minimap frame: 2px bezel (light-grey top/left `#787878`, dark `#303030` bottom/right — simple raised-panel shading) around the map area; dungeon minimap gets its grey backing extended to fit. Overworld minimap: add a gold 1px pip on dungeon-entrance screens once visited, so the map accrues meaning.
3. Item boxes (`boxItem`): replace strokeRect with a drawn bezel (same raised-panel colors), title letter rendered in bitmap font (Improvement 15), 2px inset shadow behind the item sprite. Add the B/A boxes to the overworld HUD too (A=sword, B=empty until items exist there) for cross-game consistency.
4. Counters: key/bomb `x N` counters aligned on a fixed column; leading-zero two-digit display (`x04`) — stops the layout wobbling between 1 and 2 digit counts.
5. Toast line: give `state.msg` a 1px dark backing bar spanning text width so toasts don't collide visually with hearts.
6. Layout pass on overworld HUD: minimap left, LIFE block right-aligned with the dungeon game's position (muscle memory across games), title text top-left.

## Acceptance
- Hearts pixel-identical between drop pickups and HUD.
- Both HUDs share visual language (bezels, font, LIFE position) in side-by-side screenshots.
- No gameplay-area pixels consumed; HUD stays in its 56px.
