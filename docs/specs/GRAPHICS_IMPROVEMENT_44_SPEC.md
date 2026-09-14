# Graphics Improvement 44 — Waterfall Mist

## Critique
The waterfall now falls (Improvement 7) — into nothing. No mist, no churn, no atmosphere at the impact point. The base of a waterfall is where the drama is, and it's currently a clean seam between the `F` column and the water below, as if the falls were switched off at the last pixel.

## Spec
1. Overworld only. Engine-side particle effect (not a tile change — mist must overlap MULTIPLE tiles): when the current screen contains `F` tiles, locate each waterfall column's bottommost `F`, and maintain a small mist system at each base (max 2 columns per screen supported; more is clamped).
2. Mist: 6 particles per base — 1–2px white/pale-blue pixels spawning in a 12px-wide fan at the base, rising 2–5px with lateral drift over 20–30 frame lifetimes, respawning on staggered timers. Deterministic PRNG seeded per screen (no shimmer on re-entry; scrolling in twice looks the same).
3. Churn band: a 3px-tall band of alternating white/pale-blue dashes across the water directly below the base, animating with the global phase (this one CAN be tile-adjacent engine drawing since it's a fixed strip — draw after background, before sprites, like ripples).
4. Faint rainbow wink: a single 3-pixel diagonal (red/yellow/blue 1px each) appears 8px beside the base only on phase 3 every OTHER cycle — blink-and-miss flourish, the kind 8-bit games hid.
5. All mist rendering suppressed during scroll transitions; particles capped globally at 16.

## Acceptance
- Waterfall bases show rising mist, a churn band, and the occasional rainbow wink.
- Two waterfalls on one screen both mist; performance flat.
- Re-entering the screen reproduces identical mist behavior (determinism).
