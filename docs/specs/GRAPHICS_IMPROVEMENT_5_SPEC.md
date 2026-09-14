# Graphics Improvement 5 — Item-Get Pose (Hold Overhead)

## Critique
Picking up the boomerang, the bow, even the Triforce fragment — the item just vanishes into a toast message ("YOU GOT THE BOOMERANG"). The most iconic image in this genre is the hero thrusting the treasure over his head while the fanfare plays, and this game already *plays* the fanfare (`sfx.item()`) over... nothing. Major items deserve a frame of ceremony; currently a heart container and a floor key get identical presentation.

## Current state
- `index.html` `pickup()`: mutates state, plays sfx, removes the item, shows toast. No visual.
- Overworld only has hearts, but the spec should land in the dungeon game first.

## Spec
1. New art: `link_hold` — Link facing down, both arms raised straight up, hands meeting above his head (one new palette-char frame).
2. New mode `itemget` for MAJOR items only (map, compass, boomerang, magboomerang, bow, raft, heartcontainer, triforce, and plugin items registered with `GameAPI.registerItem` that set `major:true`):
   - Freeze gameplay ~90 frames. Draw the room, Link switches to `link_hold`, and the item's sprite is drawn centered 4px above his hands, bobbing 1px on `(frame>>3)%2`.
   - Sparkle: 3–4 white 2px pixels orbiting the item (reuse the Triforce sparkle pattern from `drawItem()`).
   - Toast shows during the pose, not after.
3. Keys, rupee-likes, hearts, and bombs stay instant (they're currency, not treasure).
4. Triforce pickup chains: item-get pose → existing `levelclear` mode.
5. Expose `major` through the item registry so `levels/level4-9.js` plugins inherit the ceremony without edits.

## Acceptance
- Every major item in Levels 1–3 triggers the pose; keys/bombs/hearts don't.
- Enemies deal no damage during the pose (gameplay frozen, `player.inv` irrelevant).
- Plugin levels get the behavior with zero plugin-file changes.
