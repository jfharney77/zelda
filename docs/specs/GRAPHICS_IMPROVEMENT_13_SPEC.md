# Graphics Improvement 13 — Drop Shadows Under Airborne Entities

## Critique
Keese, Peahats, hopping Tektites, thrown boomerangs, and lobbed bombs all occupy the same visual plane as things standing on the ground. When a Tektite leaps, the sprite moves up the screen — indistinguishable from moving *north*. Players misjudge whether a flying enemy can be hit or whether a hop will land on them, because the game gives no altitude cue. One elliptical shadow fixes an entire class of readability problems.

## Current state
- No shadows anywhere. Tektite hops encode altitude implicitly (`e.y` vs `e.y0` in `overworld.html`'s `hopper` behavior); Keese/Peahat have no ground reference at all.
- Gel/Zol hops fake altitude by drawing 2px higher (`e.hop>0? -2:0`).

## Spec
1. Shadow primitive: `drawShadow(cx, groundY, w)` — a 1px-tall (2px for w>12) black ellipse at 35% alpha (`rgba(0,0,0,0.35)`), drawn *before* the sprite so the sprite overlaps it.
2. Apply, with ground anchoring:
   - Tektite: shadow stays at `e.y0+14` while the body arcs — the classic "shadow stays put, body leaves it" cue. Shadow width shrinks 20% at apex.
   - Keese (dungeon) and Peahat: shadow at `e.y+16` (they hover low); shadow only while flying — Peahat's shadow merges into its base when resting (vulnerable state gets a visual tell for free).
   - Gel/Zol hops: shadow at ground position during the hop instead of the 2px sprite offset trick (keep the offset too; they combine well).
   - Lobbed/aerial projectiles: enemy boomerangs and (future) lobbed rocks get a 4px shadow.
   - Link's bombs: shadow while the fuse burns (sits on ground — constant shadow, cheap consistency).
3. Do NOT shadow ground walkers (Octorok, Stalfos, Darknut, Link) — grounded sprites with baked-in feet don't need them and NES art didn't use them there.
4. Both games; ~30 lines total.

## Acceptance
- A Tektite mid-leap is visually distinguishable from a Tektite walking north (shadow separation).
- Resting Peahat (hittable) reads differently from flying Peahat (invulnerable) at a glance.
- Shadows never draw over sprites, doors, or the HUD.
