# Graphics Improvement 12 — Hit-Stop & Screen Shake

## Critique
Combat has no weight. Sword connects with a Darknut: nothing happens on screen except an hp field decrementing. Bombs — the game's biggest explosion — don't move the camera a single pixel. The two cheapest tricks in action-game feel, hit-stop (freeze everything for 2–4 frames on impact) and screen shake, are both absent, and both are ~15 lines each in an engine this small.

## Current state
- `frame()` in both games runs update+draw unconditionally each rAF tick.
- Draw pass composites everything at fixed offsets (`PLAY_Y`).

## Spec
1. Hit-stop: global `stopT` counter. While `stopT>0`, decrement it and skip `updatePlayer/updateEnemies/updateProjectiles` but still draw (the frozen frame *is* the effect). Set:
   - sword/beam hit that damages: `stopT=3`
   - kill: `stopT=5`
   - boss kill: `stopT=12`
   - player takes damage: `stopT=4`
2. Screen shake: global `shakeT`, `shakeMag`. Each drawn frame, if `shakeT>0`, translate the entire playfield composite by `(rand±shakeMag, rand±shakeMag)` rounded to whole pixels (apply `ctx.save()/translate()` around the playfield draw only — the HUD must NOT shake; HUD jitter reads as a bug, not impact). Set:
   - bomb explosion: `shakeT=10, mag=2`
   - player damage: `shakeT=6, mag=1`
   - boss death: `shakeT=20, mag=3` (during the Improvement 11 sequence)
   - Dodongo's steps: `shakeT=3, mag=1` per step (flavor; optional).
3. Clamp: hit-stop never stacks above 12; shake magnitudes never exceed 3px (this is a 256px screen — restraint is the difference between impact and nausea).
4. Both games; the overworld needs only the sword/damage/kill cases.

## Acceptance
- Sword kills feel snappier with hit-stop on vs off (toggle via a const for A/B).
- HUD rock-solid during all shakes; playfield returns to exact 0,0 when `shakeT` ends.
- No interaction bugs: i-frames, timers, and music unaffected by hit-stop (they simply don't tick).
