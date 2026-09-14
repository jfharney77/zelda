# Graphics Improvement 29 — Wall-Push Dust & Blocked-Movement Feedback

## Critique
Push Link into a wall and he moonwalks silently in place — the walk cycle now animates (correctly frozen by stepDist, but he still faces the wall doing nothing) with zero acknowledgment that an obstacle exists. Blocked movement is information; the game should show effort meeting resistance.

## Spec
1. Both games: detect sustained blocked push — movement input held toward a solid for >20 consecutive frames while position unchanged on that axis (`player.pushT` counter; reset on movement or input release).
2. While pushT>20: every 16 frames spawn a small dust puff effect at Link's leading edge (2 grey `#787878` 2px pixels rising 1px/4frames and fading over 12 frames, offset alternating left/right of his centerline).
3. Lean pose: draw Link shifted 1px INTO the push direction while pushT>20 (visual only — collision position untouched). Combined with dust, this reads as "shoving".
4. Bonus tell (dungeon): if the pushed tile is a locked door and Link has no key, flash the door's keyhole pixels white every 32 frames while pushing — silently teaches "you need a key" with zero text.
5. Suppress during atk, dying, itemget, scroll; suppress on the walkable-but-edge case (pushing the screen boundary during transitions must not dust).

## Acceptance
- Pushing any wall for a moment produces periodic dust + 1px lean in both games.
- Keyless push on a locked door blinks the keyhole.
- Walking normally, brushing corners, and screen-edge exits produce zero dust.
