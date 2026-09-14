# Graphics Improvement 32 — Footprints in Sand

## Critique
The southern beaches and eastern deserts are pristine no matter how many times Link tramples them. Sand that takes no prints is indistinguishable from yellow-painted concrete. Fading footprints are a tiny persistent-state trick that makes the coast screens — currently the emptiest-feeling in the game — feel traversed.

## Spec
1. Overworld only. When Link's foot position enters a NEW tile whose char is `s` (sand), record a footprint: `{x, y, dir, age:0}` at his foot point, alternating a 1px left/right offset per step (stride pattern from `stepDist` parity).
2. Render: a footprint is two 2×1 darker-sand rects (`#c89860`-family, ~20% darker than the sand base) side by side, oriented by dir (vertical dirs: prints side-by-side horizontally; horizontal dirs: stacked vertically). Drawn between background and sprites.
3. Aging: prints fade in 2 steps — full for 300 frames, single-rect remnant until 600, then gone. Cap 24 prints per screen (ring buffer); all prints clear on screen exit (per-screen memory is not required — the fade IS the memory).
4. Leevers rising through sand (burrower emerge) scatter a 4-print circle around their emergence point — connects their fiction to the ground.
5. No prints on `.`/`p`/`B`; no prints while scroll-transitioning.

## Acceptance
- Walking a loop on a beach screen leaves a visible fading trail behind Link.
- Prints orient with travel direction; stride alternates.
- Ground/path screens show zero prints; performance flat with 24 prints live.
