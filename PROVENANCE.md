# Provenance

Where every asset in this repository came from. The project claims to be an
original, non-commercial homage: original code, original pixel art, original
text, nothing taken from a ROM or a published soundtrack. This file is how that
claim is checked. `tools/assetcheck.js` (run in CI) fails if a binary file
enters the repo without an entry in `tools/asset-allowlist.txt` and a mention
here.

Status as of 2026-09-13. Authorship below comes from the git history: every
commit is by John Harney, most of them co-authored with Claude (Anthropic's
coding assistant) under his direction.

## Summary

| Asset class | Where it lives | How it was made | Status |
|---|---|---|---|
| Code | `*.html`, `levels/`, `overworld/`, `tools/`, `nespal.js` | Written for this project | Original |
| Sprites | palette-character string arrays in `index.html`, `overworld.html`, `dungeon3d.html`, `overworld/enemies.js`, `levels/levelN.js` | Drawn character by character in source, in the 8-bit style | Original |
| Tiles | painter functions in `overworld/tiles.js`; room walls and floors drawn procedurally in the engines | Code that draws rectangles and dithers | Original |
| Palette | `nespal.js` | The published RGB approximation of the NES 2C02 hardware palette: technical documentation of a color chip, not artwork | Factual data |
| Level layouts | `levels/level1.js`–`level9.js`, `overworld/row0.js`–`row7.js` | Authored for this project. The nine dungeons loosely follow the silhouettes of the original quest (Eagle, Moon, Manji…) as an homage; room contents, enemy placement and secrets are our own | Original |
| Text | hint lines in the level files and `overworld/row*.js`, UI strings | Written for this project; never quoted from the original game | Original |
| Sound effects | `beep()` / `sfx` in `index.html`, `overworld.html`, `dungeon3d.html` | Synthesized at runtime with the Web Audio API | Original |
| Dungeon music (fallback) | the minor-key chiptune in `index.html` (`Music`) | Composed as note data, synthesized at runtime | Original |
| `zelda_dungeon.wav` | repo root | **Unknown.** See below | Unexplained, pending removal |
| `overworld.wav` | repo root | **Unknown.** See below | Unexplained, pending removal |
| Reference captures | `docs/reference/` | Screenshots and third-party art, see below | Not ours, pending removal |

## Binary files

### `zelda_dungeon.wav`
- 37.8 s, 44.1 kHz, 16-bit stereo PCM, no metadata. Added in commit cccdd62 (2026-07-03).
- The README calls it "a user-supplied recording" whose "licensing is your responsibility". Nothing in the repo records who made it or how, and the filename suggests a recording of the original game's dungeon theme.
- **Origin not confirmed.** The claim "nothing sourced" cannot cover this file. The dungeon game does not need it: if the file is missing it plays the original synthesized chiptune instead.
- Plan: remove it and rely on the synth, or replace it with a recording of our own synthesized track and document it here. Steps are in `DEFERRED_ACTIONS.md`.

### `overworld.wav`
- 22.9 s, 44.1 kHz, 16-bit stereo PCM, no metadata. Added in commit 083f51f (2026-07-03) as a "user-supplied overworld.wav soundtrack".
- **Origin not confirmed**, same situation as above. Without it the overworld plays sound effects only; it has no synthesized music yet (see `ROADMAP.md`).
- Plan: same as above.

### `docs/reference/starting_screen.jpg`, `docs/reference/savegame.png`, `docs/reference/dungeon_basement.png`
- Screen captures of the original copyrighted game, added in commit 7c140fa as composition references for the title screen, the save-file select screen and the basement.
- Not used by any game and never a source to copy from (`CLAUDE.md` hard rule). `CLAUDE.md` already requires stripping them before the repo is published.

### `docs/reference/dungeon3d.jpg`
- A third-party fan render of a 3D voxel dungeon, carrying the original game's title and an artist signature ("Buonvino"). Used as the composition reference for `dungeon3d.html`.
- Not ours and not licensed to this project. Same handling as the captures above.

## Rules for new assets
1. Prefer code: sprites as palette-character arrays, tiles as painters, sound synthesized.
2. Any binary file needs a section in this file (who made it, how, with what tool, under what license) and a line in `tools/asset-allowlist.txt`, or CI fails.
3. Nothing extracted from a ROM, ripped from a soundtrack, traced from a screenshot or quoted from the original game's text, ever.
