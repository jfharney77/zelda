# Roadmap

Open work. Shipped work is in `CHANGELOG.md`; the original specs are in
`docs/specs/`.

## HUD and minimap leftovers (Graphics Improvement 17)
Spec: `docs/specs/GRAPHICS_IMPROVEMENT_17_SPEC.md`.
- The overworld bomb counter is not zero-padded (`'x'+player.bombs` in `overworld.html`); the dungeon game shows `x04`. Match it.
- The bezel's dark edge is `#503000` brown; the spec asked for a grey. There is no NES grey near `#303030`, so either keep the brown and update the spec, or use `#787878`/`#000000`. Decide and record it in `docs/ART_DIRECTION.md`.

## Dungeon exit animation (Graphics Improvement 18, part 3)
Spec: `docs/specs/GRAPHICS_IMPROVEMENT_18_SPEC.md`.
- Nothing returns the player from a dungeon to the overworld. When that path exists, fade in on the entrance screen with Link stepping down out of the mouth (the reverse of the walk-in).

## Palette discipline in the 3D game (Graphics Improvement 19)
Spec: `docs/specs/GRAPHICS_IMPROVEMENT_19_SPEC.md`.
- `dungeon3d.html` is not linted and keeps its own pre-snap `PAL` (`g:'#5ab038'` and so on) and non-NES greens (`#4ec98b`). Snap it to `nespal.js`, add it to `tools/palcheck.js`'s file list, and use the 5×7 bitmap font instead of its 10 `fillText` calls.

## Title scene regression
- Commit 2758c3a built a title scene in the classic composition. Commit 9442155 (save-file select) replaced it with the Graphics Improvement 16 plaque title and removed its block font. Confirm whether that was intended; restore the scene from 2758c3a if not.

## Shared built-in art
- `dungeon3d.html` still carries its own copy of the built-in sprites (Link, keese, Aquamentus and the rest) and of `PAL`. Level data is now shared through `levels/api.js`; the built-in sprite table could be shared the same way.

## Soundtrack
- See `PROVENANCE.md`: `zelda_dungeon.wav` and `overworld.wav` have no documented origin. The dungeon game already falls back to an original synthesized chiptune; `DEFERRED_ACTIONS.md` has the removal steps.
- The overworld has no synthesized music: without `overworld.wav` it plays sound effects only. Compose an original overworld loop for the same Web Audio synth before (or when) the wav goes, so removing it costs nothing.
