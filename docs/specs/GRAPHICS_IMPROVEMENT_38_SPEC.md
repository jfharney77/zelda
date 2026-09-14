# Graphics Improvement 38 — Knockback Afterimage Smear

## Critique
Damage knockback teleports Link 20px in one frame (`hurtPlayer`: a single `player.x` assignment) — the hit that should feel most physical is the least continuous motion in the game. The eye loses him exactly when tracking matters most. An afterimage smear turns the teleport into a readable, punchy YANK.

## Spec
1. Both games. In `hurtPlayer`, when knockback displaces the player, record `player.smear = {fromX, fromY, frames:6}` before the position change.
2. For the next 6 draws, render 2 ghost copies of Link's current sprite along the from→to line (at 1/3 and 2/3 interpolation), using the hurt-red palette swap (exists) — drawn under the real sprite, skipped on alternate frames so they shimmer rather than stack solid.
3. Apply the same to enemy knockback IF enemies gain knockback... they currently don't — so: apply instead to the Wallmaster grab (dungeon): when it drags Link to the entrance via `enterRoom`, no smear possible (room change) — instead flash the full playfield dark-teal for 2 frames at grab moment (readable "GRABBED!" punctuation, distinct from damage red).
4. Also smear the LEAP of Tektites at jump start (overworld): 1 ghost at origin for the first 4 frames of each hop — their sudden launch currently reads as glitchy; state this is intentionally subtle.
5. Ghosts never trigger hit detection, never draw over the HUD, and vanish if mode leaves 'play' (dying sequence must not inherit smears).

## Acceptance
- Taking a hit shows a 2-ghost red smear along the knockback path.
- Wallmaster grab flashes teal before the room swap.
- No lingering ghosts after death/scroll/itemget transitions.
