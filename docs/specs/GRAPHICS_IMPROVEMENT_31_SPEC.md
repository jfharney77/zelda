# Graphics Improvement 31 — Grass Rustle Particles

## Critique
The overworld's ground tiles now grow grass tufts (Improvement 8) — and Link walks through them like a hologram. Terrain that decorates but never reacts is set-dressing; terrain that responds to your passage is a world. The tufts are hash-deterministic, so the engine already knows exactly where the grass is.

## Spec
1. Overworld only. Recompute the same 1-in-6 `(x,y)` hash used by tiles.js for tufted ground (expose the hash predicate from `OW_TILES` as `window.OW_HASH_TUFT(tx,ty)` or duplicate the two-line hash in the engine with a comment binding them).
2. When Link's foot tile (the `(player.x+8, player.y+12)` tile) is a tufted ground tile AND he moved this frame: every 10 frames of such movement spawn 2 leaf particles at his feet — 1px `#207040`/`#5ab038` alternating pixels that arc 3px up-and-outward (one left, one right) with slight gravity over 14 frames, fading to skip-draw on the last 4.
3. Enemies of behavior 'walker' trigger the same at half rate (every 20 frames) — Moblins crashing through brush.
4. Cap: at most 8 live leaf particles; oldest evicted. Particles render between background and sprites.
5. Do NOT add rustle to sand/path/bridge — grass only. No sound (sfx out of scope for a graphics pass).

## Acceptance
- Walking across grassy ground kicks up leaf flecks; standing still produces none.
- Particle positions match visible tufts (hash agreement engine↔tiles verified with a node check).
- Zero particles on sand/path screens.
