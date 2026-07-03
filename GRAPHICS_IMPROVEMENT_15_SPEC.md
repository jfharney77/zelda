# Graphics Improvement 15 — Bitmap Pixel Font

## Critique
Every string in the game — HUD counters, old-man hints, toasts, title, "YOU HAVE FALLEN" — renders through `ctx.font='8px monospace'`, i.e. whatever anti-aliased vector font the OS serves. On a pixel-perfect 256×232 canvas scaled with `image-rendering:pixelated`, browser text is the one element that breaks the illusion: grey-fringed, inconsistently weighted, different on every platform. It's a modern subtitle glued onto an 8-bit screen.

## Current state
- `index.html`: ~25 `fillText` call sites (HUD, toasts, title, old-man rooms, clear/win screens). `overworld.html`: ~10 more. Sizes used: 8px, 10px, 12px monospace.

## Spec
1. Build a 5×7 bitmap font as palette-char rows (glyph strings in a `FONT` object): A–Z, 0–9, and punctuation actually used: `- . , ! ? ' x ( ) :` plus space. ~40 glyphs, original design, caps only (all game text is already uppercase — enforce with `.toUpperCase()`).
2. Renderer: `drawText(g, str, x, y, color, scale=1, align='left')` — blits glyphs from a pre-rasterized font-strip canvas (one canvas per color, cached; colors in use: `#f8f8f8`, `#f8d038`, `#3868f8`, `#f83800`, `#888`, `#555`). 6px advance (5+1 spacing), scale 2 replaces today's 12px headings.
3. Replace every `fillText`/`ctx.font`/`textAlign` call site in both games. Centering moves into `drawText`'s `align` param (compute width = `str.length*6*scale`).
4. Ship the font + renderer as a small shared section pasted into both HTML files (consistent with the existing duplicate-SPR convention), and expose `drawText` through `GameAPI` so plugin levels' custom draw hooks can label things.
5. Toast timing/HUD layout untouched — glyph metrics chosen so current x/y anchors still look right (audit the HUD's `x`-prefixed counters and `-LIFE-` header).

## Acceptance
- Zero `ctx.font` / `fillText` remaining in either game (grep clean).
- Text pixels are exactly canvas pixels at every window scale — no grey anti-alias fringe in a zoomed screenshot.
- Old-man hint lines, level-clear, title, and HUD all verified visually.
