# Graphics Improvement 3 — Hurt State: Palette Flash Instead of Blinking Out

## Critique
When Link takes damage he simply ceases to exist every other pair of frames (`drawPlayer()`: `if (player.inv>0 && (state.frame>>2)%2===0 ... return`). Blinking-to-invisible is the cheapest possible i-frame telegraph and it actively hurts play: during the 60-frame invulnerability window the player loses track of their own position. The classic solution — and the correct one — is a palette cycle: Link stays visible but strobes through recolored versions of himself.

## Current state
- Both games: invisibility blink in `drawPlayer()`; enemies use the same trick (`drawEnemy()` skips draw when `e.inv>0`).
- Sprites are cached per name+flip in `sprCache` via `rowsToCanvas()`; colors come from the shared `PAL` map.

## Spec
1. Extend the sprite cache to support palette-swapped variants: `sprite(name, flip, palSwap)` where `palSwap` is a named remap, cached under `name|f|swapname`. Implement remaps as `{g:'#d83030', f:'#f8f8f8', h:'#f8d038'}`-style overlay objects applied in `rowsToCanvas()`.
2. Define three hurt palettes: `hurtR` (tunic→red), `hurtW` (all non-black→white), `hurtO` (tunic→orange). While `player.inv>0`, cycle `[normal, hurtR, hurtW, hurtO]` on `(state.frame>>1)%4`. Link never disappears.
3. Keep a *brief* full-white flash on the exact impact frame (first 4 frames of inv) for punch.
4. Enemies keep visibility but flash `hurtW` on `(state.frame>>1)%2` while `e.inv>0` — restores enemy position readability during multi-hit fights (Darknuts especially).
5. Same change in both `index.html` and `overworld.html`; the palette-swap cache belongs next to `rowsToCanvas()`/`sprite()` in each.

## Acceptance
- Link visibly present for 100% of i-frames; strobe unmistakable at a glance.
- No cache blowup: at most 4 swap variants × existing names.
- Enemy hit feedback still distinct from the death poof.
