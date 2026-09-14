# Graphics Improvement 20 — Optional CRT Display Filter

## Critique
The game presents razor-sharp integer-scaled pixels — historically false and aesthetically thin. These sprites were designed (implicitly, by imitating NES art) for a shadow-mask CRT over composite video: scanlines, slight bloom, color bleed. Purists argue both ways, which is exactly why this must be a *toggle* — but offering only the sterile LCD look leaves easy atmosphere on the table. Done cheaply and subtly, a CRT pass makes 8-bit art look intentional instead of merely small.

## Current state
- Canvas upscaled by integer factor via CSS (`fit()` in both games) with `image-rendering:pixelated`. No post-processing.

## Spec
1. Toggle: `V` key cycles `off → scanlines → crt`; persist in `localStorage('crtmode')`; announce via toast. Default **off** (respect the purists and the pixel-perfect screenshots the other specs rely on).
2. Implementation — CSS-first, zero per-frame cost:
   - `scanlines`: an `::after` overlay div on the canvas with `repeating-linear-gradient(transparent 0 2px, rgba(0,0,0,0.25) 2px 3px)` sized to the scaled canvas (must track `fit()`'s scale so lines land between logical pixel rows — recompute `background-size` on resize).
   - `crt`: scanlines + `border-radius:8px` + an inset box-shadow vignette (`inset 0 0 24px rgba(0,0,0,0.5)`) + a faint phosphor mask (3px repeating vertical RGB-tinted gradient at ~6% alpha).
3. Explicitly rejected: WebGL shaders, canvas-filter blur, barrel distortion via transforms — all overkill for a 256px game and each risks blurring the actual pixel art. If it can't be done with CSS overlays, it's out of scope.
4. Interaction check: overlay must not intercept mouse/keyboard focus (`pointer-events:none`), and must not affect the `#note` help text below the canvas.
5. Both games; identical code block, and the setting carries across the `overworld.html → index.html` handoff via the shared localStorage key.

## Acceptance
- Three modes cycle with V; choice survives reload and page handoff.
- 60fps unchanged in all modes (no canvas post-processing).
- Screenshots with the filter off remain pixel-identical to today (all other specs' acceptance criteria unaffected).
