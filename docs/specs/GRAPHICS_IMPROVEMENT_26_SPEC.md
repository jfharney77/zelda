# Graphics Improvement 26 — Drifting Cloud Shadows (Overworld)

## Critique
The overworld sun never moves and nothing ever passes overhead. Every screen is lit with flat, eternal noon. One slow cloud shadow gliding across the terrain adds more perceived production value than any single sprite could — it implies a sky, a sun, and weather, none of which need to exist.

## Spec
1. Overworld only (`overworld.html`). A single global cloud-shadow system drawn OVER the background, UNDER sprites: 2 blobby shadow shapes per screen at most.
2. Shape: precomputed once — an irregular cluster of overlapping rects (~40×24px footprint) stored as a small offscreen canvas filled `rgba(0,0,0,0.18)`; edges stepped in 4px increments so it reads as pixelated, not smooth.
3. Motion: world-anchored, not screen-anchored — shadow position derives from `(state.frame*0.12 + worldX)` where `worldX = (sc*256 + screenX)`, so shadows drift continuously WSW→ENE across screen boundaries and scrolling doesn't reset them. Two shadows offset by half the world so coverage feels irregular.
4. Shadows skip water tiles? No — they darken everything uniformly (clouds don't care); but they must NOT draw over the HUD, and they draw before enemies/Link so actors stay bright (NES-plausible and keeps combat readable).
5. Toggle constant `CLOUDS=true` at the top for easy disable; skip drawing entirely during scroll transitions (two-screen composite makes anchoring fiddly — acceptable simplification, state it in a comment).

## Acceptance
- Standing still, a shadow crosses the screen roughly every 20–40 seconds, moving consistently in one direction.
- Link and enemies never darkened; HUD never touched.
- With CLOUDS=false, rendering is pixel-identical to before.
