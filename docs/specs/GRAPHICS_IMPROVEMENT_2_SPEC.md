# Graphics Improvement 2 — Sword-Swing Attack Pose

## Critique
The sword is two naked `fillRect` calls (`drawSword()` — a grey rectangle with a brown rectangle hilt) stabbed out of a Link whose body doesn't react at all. His arms stay at his sides while a floating blade appears beside him. The NES original sold every swing with a dedicated lunge frame; here the attack reads as a UI element, not an action.

## Current state
- `index.html` and `overworld.html`: `drawSword()` draws blade rects at fixed offsets; `drawPlayer()` never changes pose during `player.atk`.
- Attack timer `player.atk` counts 14→0; blade extends when `atk<=10`.

## Spec
1. Add one attack frame per facing: `link_atk_down/up/side` — original art, arm extended toward the facing direction, body leaned 1px into the swing, rear foot planted. Side frame shows the arm fully horizontal.
2. In `drawPlayer()`, when `player.atk > 0` use the attack frame instead of the walk frame.
3. Upgrade the blade drawing: keep it procedural but give it a 3-stage extension (4px at atk 14–11, 10px at 10–7, 13px at 6–0 retracting to 8px on the last 2 frames) and a 1px lighter `#e8e8f8` edge highlight along one side, plus a 2px diamond tip. The blade should visually originate from the extended arm pixel of the new pose, not from a body-center offset — adjust the per-direction offsets accordingly.
4. Optional flourish (cheap, worth it): on frames atk 14–12 draw the blade rotated 45° (diagonal rects) before it snaps to the cardinal direction — a two-frame arc that reads as a swing rather than a stab.

## Acceptance
- All 4 directions show the pose change and blade in both games.
- Blade tip aligns with `swordRect()` hitbox within 2px at full extension (visual honesty with the collision code).
- No pose leakage: pose reverts the frame `player.atk` hits 0.
