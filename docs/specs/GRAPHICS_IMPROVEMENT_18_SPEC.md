# Graphics Improvement 18 — Dungeon Entry / Exit Transition

## Critique
Walking into a dungeon mouth fades the playfield to black and swaps the page (`state.mode='enter'` in `overworld.html`). Serviceable — but Link doesn't *go in*. He stands on the D tile while the lights dim, like an actor waiting for the curtain. The classic transition is diegetic: the hero walks up into the black opening, sinking behind the cave lintel as he goes, then the screen wipes. The difference between "a fade happened" and "I entered that mountain" is about 25 lines.

## Current state
- Overworld: touching a `D` tile sets a 60-frame fade then `location.href='index.html?level=N'`.
- Dungeon side: `index.html` starts cold on its title screen (and doesn't read `?level=N` yet — separate known gap).
- Cave `C` tiles just show a toast; no interior.

## Spec
1. Entry animation (overworld): on `D` contact, lock input, snap Link to the tile column, face him up, and walk him upward at 0.5px/frame for ~24 frames while clipping his sprite against the tile row *above* the mouth (draw the BG rows at-and-above the lintel after Link — the pre-rendered `screenBG` makes this a two-drawImage sandwich). He visibly disappears into the hole. Then the existing fade runs, then navigate.
2. Same animation for `C` cave tiles, leading to a minimal interior scene: black screen, the old-man room dressing reused (flame sprites + hint text in bitmap font), walk down to exit. This upgrades caves from a toast to a place — reuse `drawOldManRoom()`'s layout verbatim.
3. Exit animation (dungeon side, when `?level=N` handoff lands): reverse — screen starts black, fades in on the entrance screen with Link stepping *down* out of the mouth. Spec'd here, implemented when the other work stream wires the query param; keep the overworld half self-contained so nothing blocks.
4. `sfx.stairs()` plays over the walk-in (already exists; currently plays over the static fade).

## Acceptance
- Link visibly sinks into dungeon and cave mouths — top of his sprite occluded progressively by the lintel tiles.
- Input locked during the sequence; no double-trigger (`enterTimer` guard preserved).
- Caves show an interior with their hint text instead of a toast.
