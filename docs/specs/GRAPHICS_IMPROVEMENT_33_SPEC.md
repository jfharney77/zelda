# Graphics Improvement 33 — Water Ripple Rings

## Critique
Zoras erupt from still water without disturbing it; sword beams and rocks fly into the lake and simply cease. Water that swallows events without a ripple breaks the physical fiction the new wave/reflection work is building. Every water interaction needs a ring.

## Spec
1. Overworld only. Ripple effect primitive: an expanding rectangular ring (8-bit circles are rectangles with corner steps) — 1px outline in pale blue `#8cb8f8`, growing from 4×3 to 20×12 over 24 frames in 4 discrete size steps, drawn on water only (coarse tile clip like Improvement 30).
2. Trigger points:
   - Zora surfacing: ripple at emergence, second ripple 8 frames later (concentric pair); one more on submerge.
   - Any projectile whose flight ends over a water tile (beam hitting the far shore excluded — only if its last position was over `W`): single ripple at the death point.
   - Leever emergence is sand (Improvement 32 covers it) — no water ripple.
3. Idle ambiance: on lake screens (≥30 water tiles), spawn a random tiny ripple (single 8-frame, max size 8×5) every 90–180 frames at a hashed water position — fish under the surface.
4. Render order: ripples draw above water/below sprites; reuse/extend the effects array with a 'ripple' type; cap 6 live ripples.

## Acceptance
- Zora surface/submerge and projectile splashdowns all produce rings; rings never draw on land.
- Lake screens show occasional idle blips; small ponds (<30 tiles) stay still.
- Effects capped and cleaned on screen exit.
