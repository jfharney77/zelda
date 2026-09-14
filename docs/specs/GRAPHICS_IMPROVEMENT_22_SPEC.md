# Graphics Improvement 22 — Link Idle Fidget

## Critique
Stand still for ten seconds and Link is a statue — not one pixel moves. Now that he has a walk cycle and attack poses, total stillness is the remaining tell that he's a cursor, not a character. One tiny idle behavior sells life disproportionately.

## Spec
1. Track `player.idleT` in both games: increments each frame with no movement input, no attack, mode==='play'; resets on any action or damage.
2. At idleT 300 (5s), and every 300 frames after: a 24-frame fidget — Link (facing down only; other facings just hold) does a blink: new art frame `link_blink` identical to `link_down` but with eye pixels (`k`) replaced by skin (`f`), shown for 8 frames, then normal, then 8 frames blink again (double-blink reads better than single).
3. At idleT 900 (15s): Link taps a boot — alternate `link_down`/`link_down2` every 10 frames for 60 frames (reuses walk frames; zero new art) while stepDist stays frozen.
4. Facing left/right/up: only the boot-tap variant (their eyes aren't visible or are in profile).
5. No idle animation during dying/itemget/scroll/title modes.

## Acceptance
- Leave Link alone 5s facing down: double-blink; 15s: boot tap; both loop.
- Any input cancels instantly with no visual snap (fidget frames are all standing-compatible).
- `link_blink` byte-identical in both files.
