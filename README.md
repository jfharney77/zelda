# The First Labyrinth — Level 1 "The Eagle"

A fan-made homage to the first dungeon of the classic NES action-adventure,
built from scratch: original code, original pixel art (drawn in the 8-bit
style, not extracted from any ROM), and synthesized sound effects.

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
| M | Toggle music |
| Enter | Start / restart |

## Music

The game loops `zelda_dungeon.wav` (a user-supplied recording placed in
this folder) while you're in the dungeon; it pauses on death or victory
and toggles with M. If the wav file is missing or fails to load, the game
falls back to an original minor-key chiptune synthesized live with the
Web Audio API.

Note: the wav file is not included in this codebase's original assets —
it's your own export, and its licensing is your responsibility.

## The dungeon

A 14-room labyrinth laid out in the eagle silhouette of the original first
quest: entrance at the bottom, a wide wing row across the middle, and the
boss chamber at the head.

- **Enemies:** Keese (bats), Gels (blobs), Stalfos (skeletons), Goriyas
  (boomerang throwers), Wallmasters (hands that drag you back to the
  entrance), and **Aquamentus**, the fireball-spitting dragon boss.
- **Items:** 3 small keys, dungeon map, compass, boomerang (dropped by the
  Goriyas), the bow (down the stairs in the eastern wing), a heart
  container, and the Triforce fragment.
- Locked doors take a key; the boss door only opens when Aquamentus falls.
- An old man in the central crossing offers a hint.

Touch the Triforce to win.
