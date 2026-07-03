# Graphics Improvement 6 — Shoreline & Terrain Edge Transition Tiles

## Critique
The overworld is built from 13 tile stamps butted edge-to-edge, and it shows: water meets grass as a razor-straight vertical cliff of blue against tan, forests are grids of identical tree stamps, rock walls are checkerboards. The original NES overworld's entire visual richness came from *edge tiles* — curved coastlines, water corners, rock slopes. Right now every screen looks like the map data it literally is.

## Current state
- `overworld/tiles.js`: `OW_TILES[ch].draw(g,x,y,phase)` — each tile draws in isolation; no knowledge of neighbors.
- `overworld.html` `screenBG()`: iterates tiles and calls `draw` per cell. Neighbor info is available at this call site (`tileChar(scr, x±1, y±1)`).

## Spec
1. Extend the tile-draw contract with an optional 5th arg: `draw(g, x, y, phase, nb)` where `nb = {N,S,E,W,NE,NW,SE,SW}` neighbor chars. `screenBG()` computes and passes it; tiles that ignore it keep working (backward compatible with `overworld/SPEC.md`).
2. Water (`W`): when a cardinal neighbor is land, draw a 3px sand-colored shore lip on that side with a 1-in-3 pixel dither; when two adjacent cardinals are land, round the corner (quarter-circle of ground color, ~5px radius as stepped pixels). Waves (`phase`) only on open-water edges.
3. Rock (`R`): south-facing edges (land below) get a 4px darker base + 2px shadow row cast onto the tile below's top (drawn within the rock tile's own cell as a pre-darkened bottom strip); tops against sky/ground get a 2px highlight ridge.
4. Tree (`T`): adjacent trees merge — suppress the per-tile canopy outline on sides where the neighbor is also `T`, so forests read as continuous canopy with occasional trunk gaps.
5. Sand↔ground: 2px dithered boundary instead of a hard line.
6. Treat off-screen neighbors as "same as me" so screen edges don't sprout false shores; screen-to-screen seams then stay consistent because adjacent screens share edge terrain by the connectivity contract.

## Acceptance
- Great Lake (screens 9–12, rows 5–6) shows rounded, dithered coastline all the way around.
- No visible change on interior uniform regions (pure-water or pure-rock cells unchanged).
- `node overworld/validate.js` still passes; bgCache still keyed only by screen+phase.
