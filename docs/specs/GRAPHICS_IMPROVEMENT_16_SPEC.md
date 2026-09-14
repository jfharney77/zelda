# Graphics Improvement 16 — Title Screen Art

## Critique
The title screen is centered text over black with one 16px Triforce sprite and a blinking prompt. It's the first thing anyone sees and it currently communicates "tech demo." The genre's title screens earned their iconography: a big carved logo, a scene (the waterfall screen behind the logo), a slow attract shimmer. This game has a full overworld and 100+ sprites to show off, and shows none of them.

## Current state
- `drawTitle()` in both games: fillText title lines, small triforce, `link_down` sprite, blink prompt.

## Spec
1. Backdrop: render a real scene, not black. Overworld title: the waterfall screen (row 0, screen 6) drawn via the existing `screenBG()`, darkened 40% (`rgba(0,0,0,0.4)` wash), waterfall still animating. Dungeon title: the Level-1 entrance room via `roomBG()`, same treatment. Zero new art — the engine already renders these.
2. Logo: a large "THE FIRST LABYRINTHS" plaque as palette-char art (~120×40): gold (`y`) letterforms on a dark bordered slab with `h`-brown chisel shading, small sword through the letter T. One new sprite, the only real art cost. Overworld variant swaps the subtitle line only.
3. Composition: logo centered upper third; below it the sub-line ("EAGLE - MOON - MANJI" / "HYRULE OF THE FIRST LABYRINTHS") in bitmap font (Improvement 15); Link sprite standing at bottom-center *on the scene* (positioned on actual ground of the backdrop screen); blink prompt above him.
4. Attract shimmer: every ~4s, a 1px white glint sweeps diagonally across the logo (8-frame effect).
5. Fade-in: 30-frame black→scene alpha ramp when the title first shows and when returning from win screen.
6. Keep total additions under ~120 lines per game; reuse `drawText`, `screenBG`, sprite pipeline.

## Acceptance
- Title screenshot looks like a game box, not a form.
- Waterfall animates behind the logo; prompt blink and Enter flow unchanged.
- Same treatment in both games with only backdrop/subtitle differing.
