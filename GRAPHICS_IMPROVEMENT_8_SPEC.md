# Graphics Improvement 8 — Ambient Environment Animation

## Critique
Nothing in this world moves unless it wants to kill you. Grass never sways, cave mouths never flicker, the graveyard is inert, the dungeon's wall-torches don't exist. Static backgrounds make the 8-bit style feel like a screenshot; the original games sold "alive" with two or three trivially cheap ambient animations per screen. The infrastructure (phase-cached backgrounds) is already paid for — the tiles just don't use it.

## Current state
- Overworld tiles receive `phase` but only `W`/`F` use it.
- Dungeon rooms (`renderRoomBG()` in `index.html`) are rendered once with zero animation; only the old-man flames flicker (drawn as sprites, not tiles).

## Spec
Overworld (`overworld/tiles.js`, using the 4-phase cycle from Improvement 7):
1. Ground `.`: give ~1 in 6 tiles (hash of x,y) a 2-pixel grass tuft that leans left on phases 0–1, right on 2–3.
2. Tree `T`: canopy highlight pixels shift 1px on phase 2 (wind shimmer); keep trunks static.
3. Cave `C` / dungeon mouth `D`: a faint 2px ember-orange flicker inside the black opening on alternating phases — beckons the player toward enterable holes.
4. Armos `A`: eyes glint (1 white pixel) on phase 3 only — foreshadows their classic "they might wake up" menace.

Dungeon (`index.html`):
5. Add two-phase room backgrounds (mirror the overworld's cache-by-phase approach in `roomBG()`): wall-torch tiles — draw a small flame in the four inner wall corners of `boss` and `oldman` template rooms, flickering between phases.
6. Water/lava is out of scope here (no such dungeon tiles yet).

## Acceptance
- Standing still on any overworld screen, at least one background element visibly moves within 1 second.
- Grass tufts deterministic per tile (no per-frame randomness — hash only), so scrolling doesn't shimmer.
- Dungeon per-room render cost unchanged at steady state (both phases cached on entry).
