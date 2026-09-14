# Graphics Improvement 27 — Dawn/Dusk Ambient Tint Cycle (Overworld)

## Critique
Time does not pass in this Hyrule. A slow ambient color cycle — noon, amber dusk, deep-blue night, pale dawn — would make long play sessions feel like a journey instead of a screensaver, and the overworld/dungeon contrast (dungeons stay timeless) gets sharper for free.

## Spec
1. Overworld only. A 4-stage day cycle over ~8 minutes real time (`state.frame` driven): DAY (no tint) → DUSK → NIGHT → DAWN → DAY. Transitions blend over ~10 seconds by stepping through 4 intermediate intensities (stepped, not continuous — this is an 8-bit game).
2. Implementation: full-playfield overlay rects drawn after background+sprites, before HUD: DUSK `rgba(200,80,0,0.12)`, NIGHT `rgba(0,0,80,0.28)` plus a second `rgba(0,0,0,0.15)`, DAWN `rgba(255,160,120,0.10)`. (Overlay, not palette remap — cache-friendly and touches nothing else.)
3. Night adjustments for readability: during NIGHT, cave/dungeon-mouth ember flickers (Improvement 8) draw at 2× size and every phase — entrances become beacons; Link and enemies get NO extra treatment (the light overlay is weak enough).
4. The cycle pauses during title/dead modes; dungeon handoff always leaves from whatever time it is (no sync needed — dungeons are windowless).
5. Constant `DAYCYCLE=true` toggle; when false, permanent DAY, pixel-identical to today.
6. Interaction with cloud shadows (Improvement 26): shadows skip drawing at NIGHT (no sun).

## Acceptance
- Full cycle observable; each stage's screenshot clearly distinct; steps visible rather than smooth fades.
- Enemies, Link, and toasts remain legible at NIGHT (spot-check dark enemies on dark ground).
- HUD untinted at all times.
