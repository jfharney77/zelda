# Changelog

What has shipped, newest first. Each line names the spec it came from; the
full specs are kept for reference under `docs/specs/`. Work that is still
open lives in `ROADMAP.md`. Art rules distilled from these specs live in
`docs/ART_DIRECTION.md`.

Spec triage (2026-09-13): all 53 feature specs were checked against the
source. 50 shipped in full, 3 shipped with gaps (17, 18, 19; the gaps are in
`ROADMAP.md`), none were abandoned.

## 2026-12-03
- Level harness key-order solvability check: every order of spending keys must still reach the triforce, with soft-locks, keys behind their own doors, unclearable drops and boss-skipping side doors reported (`docs/specs/2026-12-03_1657_KEY_ORDER_SOLVABILITY_SPEC.md`).

## Unreleased (2026-09 improvement spec, `docs/specs/IMPROVEMENT_SPEC_2026-09-11.md`)
- Specs consolidated: root spec files moved to `docs/specs/`, reference captures to `docs/reference/`, this changelog, `ROADMAP.md` and `docs/ART_DIRECTION.md` added.
- Levels 1–3 moved out of `index.html` into `levels/level1.js`–`level3.js`; all nine labyrinths load through the shared `levels/api.js` registry in the 2D game, the overworld and the 3D diorama (the 3D `GameAPI` shim is gone).
- CI (`.github/workflows/ci.yml`): level harness on all nine levels, palette lint, overworld validator, headless-browser smoke test of the three games, binary-asset allowlist.
- Save system: versioned payload with migration, unknown versions preserved, storage-unavailable warning, export/import of a save code.
- `PROVENANCE.md` and a fan-work statement in the README.

## 2026-07-07
- Graphics improvements 21–50 in the dungeon game: spawn-in puff (21), idle fidget (22), projectile trails (23), pickup absorb (24), low-health alarm (25), dark rooms with light radius (28), wall-push dust (29), old-man room glow (34), boss intro (35), triforce assembly on the win screen (36), scroll easing (37), knockback smear (38), beam-ready shimmer (39), attack telegraphs (40), minimap reveal and pips (43), level-clear fireworks (46), squash and stretch (47), impact sparks (48), room vignette (49).

## 2026-07-06
- NES palette discipline: `nespal.js` master palette and `tools/palcheck.js` lint; every opaque color in both 2D games snapped to NES 2C02 entries (19).

## 2026-07-05
- Bombable secrets: hidden dungeon walls (`secretN`/`secretE`) and overworld mountain caves (BOMBSPRITE_SPEC).
- Graphics improvements 21–50 in the overworld and 3D game: cloud shadows (26), dawn/dusk tint cycle (27), water reflections (30), grass rustle (31), sand footprints (32), ripple rings (33), entrance proximity glow (41), title attract mode (42), waterfall mist (44), Armos tremble (45), region name banners (50), plus the overworld halves of 21–25, 29, 37–40, 43, 47, 48.
- Save-file select screen with three persistent slots.

## 2026-07-03
- Side-view basement item cellar in the 2D and 3D games (BASEMENT_SPEC).
- Title screen scene.
- Sword knockback in all three games (HIT_DETECTION_SPEC).
- Graphics improvements 1–20: Link walk cycle (1), sword attack pose (2), hurt palette flash (3), death sequence (4), item-get pose (5), shoreline and terrain edge tiles (6), four-phase water and waterfall animation (7), ambient environment animation (8), per-dungeon color themes (9), sprite outline and contrast pass (10), enemy death effect (11), hit-stop and screen shake (12), drop shadows (13), projectile art (14), 5×7 bitmap pixel font (15), title screen art (16), HUD and minimap refinement (17, partial), dungeon entry transition and cave interiors (18, partial), optional CRT display filter (20).
- 3D voxel dungeon page, playable across all nine labyrinths.
- Overworld: 16×8 grid of 128 screens, `overworld.wav` background loop, dungeon mouths launch `index.html?level=N`.
- Levels 4–9 as plugin files through `GameAPI`.
- Levels 2 (Moon) and 3 (Manji) with Dodongo and Manhandla.
- Level 1 (Eagle): the first playable dungeon.
