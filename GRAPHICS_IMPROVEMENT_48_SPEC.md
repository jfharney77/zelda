# Graphics Improvement 48 — Projectile Impact Sparks

## Critique
Projectiles end their lives by evaporating: rocks reach Link's shield-less body or a wall and simply stop existing; spears vanish mid-flight at the screen edge; the sword beam pops out of existence against walls (spec 14 gave it a split effect — the enemy shots got nothing). Every impact is a dropped drumbeat.

## Spec
1. Both games, on projectile death, an impact effect at the death point keyed by projectile type:
   - Rock: 3-fragment shatter — brown 1px pixels flying up-left, up-right, and down over 8 frames with gravity on the down one.
   - Spear: sticks — the spear sprite remains at the impact point for 20 frames, tilted (draw at ±15° via ctx.rotate — acceptable; it's transient), then blinks out over 4 frames. Only when hitting solid terrain; hitting Link just shatters like the rock but with 2 fragments.
   - Fireball: 6-frame ember splash — 4 orange/red pixels in an X pattern collapsing inward (fire dies inward, not outward — distinct from a burst).
   - Enemy boomerang (dungeon): no impact (it returns; never dies against walls) — verify and leave.
   - Sword beam: keep the spec-14 split if present; if that shipped, do not double up — this spec covers ENEMY projectiles plus Link's boomerang wall-taps (2 grey spark pixels when the boomerang bounces off a wall/turns back due to rectSolid).
2. Player-hit impacts draw AFTER the hurt flash starts, positioned at the projectile's last position (impact ON Link, not near him).
3. All impact effects ≤8 frames except the stuck spear; capped at 6 live; cleared on room/screen exit.

## Acceptance
- Each projectile type dies with a distinct visible signature; spears stick briefly in walls.
- Boomerang wall-bounces spark.
- No effect survives a screen transition.
