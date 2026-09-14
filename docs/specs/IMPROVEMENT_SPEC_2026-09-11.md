# Improvement Spec — zelda
**Date:** 2026-09-11

A fan-made homage to the NES action-adventure: original code, original 8-bit pixel art, original
hint text. Three static-HTML canvas games sharing one visual language — `index.html` (dungeon
game, self-contained engine + art + sound synth + save system, Levels 1–3 inline, 4–9 as plugins),
`overworld.html` (16×8 grid of 128 screens), and `dungeon3d.html` (voxel diorama). A `GameAPI`
documented in `levels/API.md` with a validation harness. Roughly 50 numbered graphics-improvement
spec files at the root.

## 1. Consolidate fifty numbered spec files

**Problem.** `GRAPHICS_IMPROVEMENT_1_SPEC.md` through `_50_SPEC.md`, plus `BASEMENT_SPEC.md`,
`BOMBSPRITE_SPEC.md`, `HIT_DETECTION_SPEC.md` and others, all at the repo root. Fifty files of
intent with no record of which shipped. Finding the game's actual source among them takes effort,
and no one — you included, six months from now — will read fifty numbered documents to learn what
the art direction is.

**Do.**
- Triage every spec: shipped → one line in `CHANGELOG.md`; open → a section in `ROADMAP.md`;
  abandoned → deleted.
- Distill the recurring art-direction decisions (palette rules, sprite dimensions, animation frame
  counts, dithering conventions) into one `docs/ART_DIRECTION.md` — `tools/palcheck.js` already
  implies a palette standard worth writing down.
- Move anything kept under `docs/specs/`.

**Done when.** The root holds the three HTML games, `levels/`, `docs/`, `tools/`, README, ROADMAP,
CHANGELOG.

## 2. Run the level harness and `palcheck` in CI

**Problem.** `levels/harness.js` validates a level file and `tools/palcheck.js` checks the palette —
both good tools, both run by hand. Nine levels as plugin files loaded via `<script>` tags means one
malformed level breaks the game at load, with no test and no CI to catch it.

**Do.**
- Add CI running the harness against all nine level files and `palcheck` against every sprite sheet.
- Add a smoke test with a headless browser: load each of the three HTML games, assert no console
  errors, assert the canvas renders non-blank, and step a few frames of input.
- Fail on any new console error, since that's the only error channel a static canvas game has.

**Done when.** A broken level or an off-palette sprite fails CI instead of the next playthrough.

## 3. Protect and version the save system

**Problem.** The dungeon game has a save system, presumably `localStorage`. Nine levels of
progression is many hours, and `localStorage` is lost to a cleared cache, a private window, or a
quota error — silently. And a save format change across a code update corrupts existing saves with
no migration.

**Do.**
- Version the save payload and write a migration path; on an unknown version, preserve the old blob
  and start fresh rather than overwriting it.
- Wrap every storage access in try/catch, detect unavailability at startup, and tell the player their
  progress won't persist.
- Add export/import of a save as a file (a password-style code would be period-appropriate), so
  progress survives a browser wipe.

**Done when.** An update can't corrupt a save and a player can back one up.

## 4. Share the level data between the three games properly

**Problem.** `dungeon3d.html` loads the `levels/levelN.js` plugins through a "GameAPI shim" to get
layouts and sprite art — a shim is a translation layer that drifts. Meanwhile Levels 1–3 are inline
in `index.html` while 4–9 are plugins, so the two halves of the same game have different data paths.
A room edit has to be applied in whichever places happen to matter.

**Do.**
- Move Levels 1–3 out of `index.html` into `levels/level1.js`–`level3.js` using the same `GameAPI`,
  so all nine are uniform and all nine pass the harness.
- Promote the `dungeon3d` shim into `GameAPI` proper — if the 3D view needs data the API doesn't
  expose, extend the API rather than shimming around it, and document the additions in `levels/API.md`.
- Add a harness check that every level loads identically in all three consumers.

**Done when.** One level file feeds the 2D dungeon, the overworld transition, and the 3D diorama
with no shim.

## 5. Make the "original work" claim defensible and durable

**Problem.** The README is careful: original code, original pixel art drawn in the style, original
hint text, nothing extracted from any ROM — and `CLAUDE.md` calls this a hard rule everywhere. That
claim is the project's legal and ethical footing, and it's currently maintained by discipline
alone. There's also a `zelda_dungeon.wav` in the tree, which is the one asset type most likely to
have been sourced rather than synthesized.

**Do.**
- Add `PROVENANCE.md`: for every asset class (sprites, tiles, audio, text), how it was created and
  by whom. Confirm `zelda_dungeon.wav` is your own synthesis or recording — the README says the game
  has a sound synth, so ideally generate it at runtime and delete the file.
- Add a CI check that no binary asset outside an allowlist enters the repo.
- State the fan-work position plainly in the README (non-commercial homage, original assets, no ROM
  content) so the claim is on the front page, not only in the agent instructions.

**Done when.** Every asset in the repo has a documented origin and no unexplained binaries remain.
