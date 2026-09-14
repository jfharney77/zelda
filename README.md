# The Nine Labyrinths — Levels 1–9

A fan-made homage to the dungeons of the classic NES action-adventure,
built from scratch: original code, original pixel art (drawn in the 8-bit
style, not extracted from any ROM), and original hint text.

## Fan work

- **Non-commercial.** This is an unofficial homage made for fun. It is not
  sold, not monetized, and not affiliated with or endorsed by the owners of
  the original game. The original game's names and trademarks belong to their
  owners.
- **Original assets.** Every sprite is drawn by hand as palette characters in
  the source, every tile and room is drawn by code, every line of hint text is
  written for this project, and sound effects and fallback music are
  synthesized at runtime.
- **No ROM content.** No graphics, music, text or data has been extracted from
  the original game or any ROM, and none will be accepted.
- **Checked, not just promised.** `PROVENANCE.md` records the origin of every
  asset class and every binary file, and CI rejects binary files that aren't
  allowlisted and documented there. Six files are not yet in line with this
  statement and are marked for removal: the two `.wav` music tracks, which
  have no documented origin, and four composition-reference images of other
  people's work in `docs/reference/` (see `PROVENANCE.md`).

All nine labyrinths are level files under `levels/`, registered through the
`GameAPI` documented in `levels/API.md` and shared by the 2D game, the
overworld and the 3D diorama. Validate them with
`node levels/harness.js --all`; `npm test` runs every check CI runs.

## Run it

Just open `index.html` in a browser, or serve it:

```bash
cd ~/fable5/zelda
python3 -m http.server 8080
# then visit http://localhost:8080
```

## Controls

| Key | Action |
|---|---|
| Arrow keys / WASD | Move |
| Z or Space | Wooden sword (fires a sword beam at full hearts) |
| X | Boomerang (once found) |
| C | Place a bomb (once found) |
| M | Toggle music |
| Enter | Start / advance / restart |

## Save files

Three save slots live in the browser's `localStorage`. That storage disappears
if you clear site data, and a private window or a blocked-storage setting never
keeps it; the title and file-select screens tell you when progress won't be
saved.

Back a file up on the file-select screen: highlight a slot and press **X** to
download it as a text file (the save code is also copied to the clipboard).
Press **I** on a slot to restore one: paste the code, or leave the box empty to
pick the downloaded file. Codes are grouped in blocks of eight and carry a
checksum, so a mistyped code is rejected rather than loaded.

Saves are versioned. A new version of the game migrates older saves and keeps a
copy of the pre-migration data under `nineLabyrinthsSaves.v1.<time>`; data it
can't read is copied to `nineLabyrinthsSaves.unreadable.<time>` and never
overwritten.

## The dungeons

Nine labyrinths laid out in the silhouettes of the original first quest,
played in sequence — clear one Triforce fragment to unlock the next.

### Level 1 — The Eagle (14 rooms)
- **Enemies:** Keese, Gels, Stalfos, Goriyas, Wallmasters (drag you back to
  the entrance), and **Aquamentus**, the fireball-spitting dragon boss.
- **Items:** 3 keys, map, compass, boomerang, the bow (basement under the
  eastern wing), heart container, Triforce fragment.

### Level 2 — The Moon (10 rooms, crescent shape)
- **Enemies:** Ropes (snakes that lunge when you line up with them), Gels,
  Keese, Goriyas, and **Dodongo** — armored hide, immune to the sword;
  only bomb blasts hurt it.
- **Items:** 3 keys, the magical boomerang (faster, longer range), bombs
  (farmable in the western arc so the boss can never soft-lock you),
  heart container, Triforce fragment.

### Level 3 — The Manji (14 rooms, hooked-cross shape)
- **Enemies:** Zols (split into two Gels when cut), Keese, Darknuts
  (shields block frontal attacks — hit them from the side or behind),
  Bubbles (untouchable; contact numbs your sword arm for a few seconds),
  and **Manhandla** — four snapping heads around one body; sever all four,
  and it grows faster as each one falls.
- **Items:** 4 keys, bombs, the raft (basement under the western arm),
  heart container, the final Triforce fragment.

### Level 4 — The Snake (14 rooms, serpentine path)
Vires (blue imps that split into two Keese), Zols, Keese, Bubbles.
Boss: **Gleeok**, a two-headed dragon — sever both weaving heads.
Prize: the stepladder.

### Level 5 — The Lizard (13 rooms)
Gibdos (tough mummies), Pols Voice (hopping ghosts), a mid-dungeon
armored miniboss that only bombs can crack. Boss: **Digdogger**, a giant
urchin — steel slides off until a bomb blast (or the whistle, press V)
shrinks it down to a killable core. Prize: the whistle.

### Level 6 — The Dragon (14 rooms)
Teleporting Wizzrobes, red Vires, Zols, Bubbles. Boss: **Gohma**, an
armored crab whose eye blinks open and shut — blades only bite while the
eye is open; bombs always work. Prize: the wizard's rod (basement).

### Level 7 — The Demon (16 rooms, horned-face layout)
Ropes, Goriyas, Stalfos, and **Moldorm** — a segmented worm whose head
hides behind its tail; whittle the segments first. Boss: a harder
**Aquamentus** rematch with Keese in the room. Prize: the red candle
(basement).

### Level 8 — The Lion (16 rooms, knight gauntlet)
Heavy Darknut patrols, Gibdos, Zols, Keese, Bubbles. Boss: **elder
Gohma**, a blue crab with triple-fireball spreads and the same blinking
eye. Prize: the **magical key** — after the optional tail-hook gauntlet,
locked doors never cost you a key again.

### Level 9 — The Skull (16 rooms, eye-socket gaps in the map)
The finale: Like Likes that latch on and squeeze, elite Wizzrobes,
Darknuts, Wallmasters, Bubbles. Boss: **the demon king** — invisible,
teleporting, hurling fireballs from the dark; every hit reveals and stuns
him briefly. Prize: the silver arrow (basement), and the reassembled
Triforce.

Per-dungeon state is faithful to the original: the map and compass you find
only chart the dungeon they belong to, while your sword, boomerang, bombs,
bow, raft, keys and heart containers carry with you.

## Music

If `zelda_dungeon.wav` is present, the dungeon game loops it in the
dungeons; it pauses on death or victory and toggles with M. If the file is
missing or fails to load, the game plays an original minor-key chiptune
synthesized live with the Web Audio API. The overworld loops `overworld.wav`
the same way and falls back to sound effects only.

Neither `.wav` file is an original asset of this project and neither has a
documented origin. See `PROVENANCE.md`; they are marked for removal.
