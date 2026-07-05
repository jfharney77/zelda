# Graphics Improvement 46 — Level-Clear Fireworks

## Critique
The level-clear screen is static text and a static triforce — a report card, not a celebration. The player just slew a dragon. Between the win screen getting its assembly sequence (spec 36), the mid-game clears deserve at least a modest fountain of light.

## Spec
1. Dungeon only (`drawLevelClear()` in `index.html`), driven by a frame counter from screen entry.
2. Fireworks: every 40–70 frames (staggered PRNG), a launch — a single white pixel rises from bottom-screen at a random x (stepped 3px/frame, slight lateral drift), then bursts at a random height in the upper half: 8 sparks flying outward on 8 compass directions, 2px pixels stepping 2px/frame for 12 frames, colors cycling gold `#f8d038` → white → red `#f83800` by ring age. Max 2 bursts live at once.
3. The triforce fragment sprite at top gets a slow 8-frame gold↔white palette pulse (PAL_SWAPS variant) instead of sitting inert.
4. Text renders above fireworks (bursts must not obscure "PRESS ENTER FOR LEVEL N"); bursts fade before reaching text rows or are drawn first — implementation's choice.
5. Sequence is ambient and loops until Enter; no timing dependency with the existing sfx.win notes (already played at pickup).
6. Keep the whole thing under ~50 lines; it's confetti, not a physics engine.

## Acceptance
- Level-clear screen shows periodic rocket-rise-and-burst fireworks with color-cycling sparks.
- Text always legible; Enter flow unchanged.
- No effect bleed into the next level's first frame.
