# Graphics Improvement 11 — Enemy Death Effect Upgrade

## Critique
Enemies die the way a checkbox unticks. The "poof" is four 2×2 pixels drifting apart (`effects` loop in `frame()`), identical for a Gel and for Aquamentus the dragon. Kill feedback is the most repeated visual event in the game — hundreds of times per playthrough — and it currently delivers zero satisfaction. Bosses in particular deserve a death that acknowledges eight bombs' worth of effort.

## Current state
- `hurtEnemy()` pushes `{type:'poof', x, y, t:16}`; renderer draws 4 corner pixels expanding.
- Boss deaths get the same poof plus a toast.

## Spec
1. Standard kill (two stages, ~20 frames total):
   - Frames 0–8: expanding cross-burst — 4 arms of 3 pixels each (white core, yellow mid, orange tip) growing outward 1px/frame, classic NES starburst.
   - Frames 8–20: 4 corner sparks (current effect) but with per-spark gravity-free drift and color decay white→yellow→grey.
2. Big kill (bosses, and any enemy with `w>20`): the burst plays at 3 points across the enemy's bounding box, staggered 6 frames apart, followed by a 24-frame white-out circle (reuse the bomb `boom` ring renderer at 1.5× radius) and 8 lingering sparks. Gate on the existing `BOSS_TYPES`/`boss:true` flag so plugin bosses inherit it.
3. Impact frame: on the killing hit, draw the enemy sprite one final frame as solid white (palette-swap infra from Improvement 3) *before* the burst starts — reads as the "pop".
4. Drops (hearts/keys) appear at frame 8, spawning from inside the burst instead of materializing on a bare floor.
5. Implement once in `index.html` and mirror the standard version in `overworld.html` (overworld has no bosses; skip stage 2 there).

## Acceptance
- A Gel kill reads as a satisfying pop; a boss kill reads as an event.
- Effects never obscure Link or an incoming projectile for more than 8 frames.
- `effects` array bounded (staggered boss bursts still ≤ ~12 concurrent effects).
