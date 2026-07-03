# Graphics Improvement 1 — Link Walk Cycle

## Critique
Link glides. He has one static frame per facing (`link_down`, `link_up`, `link_side`) and slides across the floor like a chess piece. Even the 1986 original alternated two frames per direction; the missing walk cycle is the single most visible cheapness in the game. There is even a vestigial `bob` variable in `drawPlayer()` in `index.html` that computes to `0 : 0` — the intent was there, the art never arrived.

## Current state
- `index.html`: `SPR.link_down/link_up/link_side` (one frame each); `drawPlayer()` picks by `player.dir`.
- `overworld.html`: identical copies of the same three frames and the same `drawPlayer()`.

## Spec
1. Add a second frame per facing: `link_down2`, `link_up2`, `link_side2` (same 16-wide palette-char format, original art). Frame 2 mirrors the leg pose: down/up = opposite foot forward (swap the 2px boot columns and shift one leg row); side = back leg tucked, front leg extended, sword-arm pixel shifted 1px.
2. Track distance walked, not time: accumulate `player.stepDist += speed` only when movement actually occurs; frame index = `Math.floor(player.stepDist/8) % 2`. This makes the cycle freeze correctly when pushing a wall (no treadmill effect).
3. For up/down facings, alternating a horizontal flip of frame 1 with frame 2 is acceptable NES practice and halves the art cost — use it if the sprite reads well flipped (the shield pixel on `link_down` may forbid it; check).
4. Apply identically in both `index.html` and `overworld.html` (art can be pasted; keep the two SPR blocks in sync).

## Acceptance
- Alternation visible at every walking speed in all 4 directions, both games.
- No frame change when standing still or blocked by a wall.
- Attack pose (Improvement 2) overrides the walk frame while `player.atk > 0`.
