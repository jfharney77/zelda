# The First Labyrinths — Levels 1–3

A fan-made homage to the early dungeons of the classic NES action-adventure,
built from scratch: original code, original pixel art (drawn in the 8-bit
style, not extracted from any ROM), and original hint text.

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

## The dungeons

Three labyrinths laid out in the silhouettes of the original first quest,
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

Per-dungeon state is faithful to the original: the map and compass you find
only chart the dungeon they belong to, while your sword, boomerang, bombs,
bow, raft, keys and heart containers carry with you.

## Music

The game loops `zelda_dungeon.wav` (a user-supplied recording placed in
this folder) in all three dungeons; it pauses on death or victory and
toggles with M. If the wav file is missing or fails to load, the game
falls back to an original minor-key chiptune synthesized live with the
Web Audio API.

Note: the wav file is not included in this codebase's original assets —
it's your own export, and its licensing is your responsibility.
