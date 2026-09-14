# Graphics Improvement 41 — Entrance Proximity Glow

## Critique
Dungeon mouths and caves are black holes in rock — correct at a distance, but when Link stands beside one, nothing acknowledges that this is a threshold. The ember flicker (Improvement 8) beckons from afar; up close, the entrance should visibly *pull*. Proximity lighting is how you whisper "you can go in here" without a tooltip.

## Spec
1. Overworld only. When Link is within 24px of a `D` or `C` tile's center (nearest such tile on the current screen), draw a soft warm glow emanating from the mouth: 2 stepped bands (10px `rgba(248,150,60,0.10)`, 6px `rgba(248,180,80,0.16)`) centered on the tile, drawn over the background, under sprites.
2. Intensity scales with proximity in 3 steps (24px: outer band only; 16px: both; 10px: both + the existing ember doubles its flicker rate) — a discrete approach curve.
3. Add a 1px upward drift of 2 "spark" pixels (ember-orange, spawn every 30 frames at the mouth, rising 6px over 20 frames) only at the closest step — heat rising from the deep.
4. `D` (dungeon) mouths use the warm orange; `C` (cave) mouths use a cooler pale-yellow variant (`rgba(230,210,120,...)`) — subconscious differentiation between "labyrinth" and "hint hole".
5. No glow during scroll/enter modes; no glow at NIGHT if the day-cycle spec (27) is active — replaced by the beacon embers already specced there (avoid doubling; check for the `DAYCYCLE` const and the night stage guard defensively).

## Acceptance
- Approaching any dungeon/cave mouth ramps a stepped glow with rising sparks at the threshold.
- Dungeon vs cave glows are distinguishable side by side.
- Zero glow rendering when no D/C tile is on-screen (no wasted work).
