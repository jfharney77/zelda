# Graphics Improvement 23 — Projectile Motion Trails

## Critique
The sword beam crosses the whole screen in ~75 frames of identical squares; fireballs and the boomerang likewise teleport between positions with no sense of speed. Fast objects on a 60fps 256px canvas skip 2–3px per frame — enough that motion reads as stutter. Trails are the 8-bit idiom for speed and they're nearly free.

## Spec
1. Generic trail support in both games' projectile draw paths: keep a per-projectile ring buffer of the last 3 positions (updated in the update step, drawn oldest-first before the projectile).
2. Sword beam: two trail ghosts — 2×2 rects at 50%/25% intensity of the beam color (approximate alpha with fixed darker hexes, no globalAlpha, to stay palette-honest).
3. Fireballs: single trail ember (2px, dark red `#a01000`) at position −2 frames; flickers on alternate frames.
4. Link's boomerang (dungeon): 2-ghost trail of 2px brown pixels along the path — makes the return arc legible, which currently surprises players. Magical boomerang: blue ghosts.
5. Enemy rocks/spears (overworld): NO trails — they're slow and trails would add noise; explicitly leave them.
6. Trails must not linger after the projectile dies (clear with the projectile; the existing splice removal covers it if ghosts are drawn from the buffer, not spawned as effects).

## Acceptance
- Beam, fireball, and boomerang each show visible direction-of-motion streaks in a screenshot.
- No trail artifacts left behind after impact/despawn.
- Rock/spear rendering byte-for-byte unchanged.
