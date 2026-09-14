# Graphics Improvement 7 — Water & Waterfall Animation Upgrade

## Critique
All water in the world shares one lazy heartbeat: a two-phase shimmer flipped every 16 frames (`phase=(state.frame>>4)%2` in `overworld.html`). Two states is a blink, not a flow. Rivers don't run, the lake doesn't lap, and the waterfall — the one set-piece on the northern peaks — is a static striped column that alternates two variants like a broken neon sign.

## Current state
- `overworld.html` `screenBG(sc,sr,phase)` caches exactly 2 background variants per screen; `frame()` computes the binary phase.
- `overworld/tiles.js`: `W` and `F` use `phase` 0/1.

## Spec
1. Widen the cycle to 4 phases: `phase=(state.frame>>3)%4`, cache 4 BG variants per screen (memory cost trivial: 4 × 256×176 canvases per *visited* screen; add an LRU cap of ~24 cached screens to be safe).
2. Water (`W`): 4-step wave pattern — 2px highlight dashes that advance 4px per phase (use `(x*7+y*13+phase*4)` hashing so motion direction reads as consistent flow); one deeper-blue pixel cluster that drifts opposite. Rivers thus visibly run.
3. Waterfall (`F`): vertical white/pale-blue streaks whose gap pattern shifts *down* 4px per phase (true falling motion), plus 2 splash pixels at the bottom edge alternating positions.
4. Lake sparkle: on phase 3 only, a single 1px white glint at a hashed position per tile — subtle, reads as sun on water.
5. Update `overworld/SPEC.md`'s tileset section: `phase` is now 0–3 (documented as backward compatible — mod-2 use still works).

## Acceptance
- River screens show directional flow; waterfall streaks visibly descend.
- Frame rate unaffected (backgrounds still pre-rendered, never per-frame tile painting).
- Scroll transitions blend correctly (both screens drawn with the same phase).
