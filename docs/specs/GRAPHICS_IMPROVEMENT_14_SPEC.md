# Graphics Improvement 14 — Projectile Art Pass

## Critique
Half the projectiles are programmer art. The sword beam is a 4×4 cyan square with a green pixel in it; the Octorok rock is two nested `fillRect`s; the Moblin spear is a bare 10×2 line; the enemy boomerang at least borrows a real sprite. These objects cross the screen constantly and at speed — they're the most-seen moving art after Link himself, and they read as debug markers.

## Current state
- `drawProjectile()` in both games: `beam`, `fireball` (decent — animated orange circle), `rock`, `spear` all procedural; `eboomer` uses the boomerang sprite rotated.

## Spec
1. Sword beam: proper 8×8 two-frame sprite — a diamond-tipped bolt in Link-green with a white core and pale-blue (`u`) trailing edge, drawn rotated per direction (bake 2 orientations: vertical + horizontal; flip covers the rest). Add the classic split-shimmer: 2 trailing 1px sparks alternating sides each frame. On wall impact, a 6-frame "split" effect — two 3px chevrons flying perpendicular then fading (the beam shouldn't just vanish into a wall).
2. Rock: 6×6 two-frame sprite — jagged brown pebble (`h` body, `k` cracks, 1px `p` highlight), frames alternate a 90° rotation so it tumbles in flight.
3. Spear: 12×3 sprite with a proper `w` steel head, `h` shaft, `k` binding; vertical variant 3×12. No rotation — spears fly point-first, and the point must match travel direction (currently a spear flying left and right look identical; add the flip).
4. Fireball: keep, but add a 2px orange trailing ember that lags 3px behind, alternating visible/hidden every 2 frames.
5. All art in the standard palette-char format next to the other sprites; both games (beam in both, rock/spear overworld-only today but the dungeon Goriya `eboomer` gains nothing — leave it).

## Acceptance
- Every projectile type identifiable in a freeze-frame screenshot by shape alone, not just color.
- Beam wall-impact split visible; spear orientation always matches direction of travel.
- No hitbox changes (art centered on existing x,y; w/h collision fields untouched).
