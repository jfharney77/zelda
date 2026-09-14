# Graphics Improvement 42 — Title Attract Mode

## Critique
Leave the title screen alone and it blinks "PRESS ENTER" at you forever. Arcade and NES games understood idle screens as advertising: after a few seconds, show the game playing itself. This overworld has 128 hand-built screens — the title should tour them.

## Spec
1. Overworld only (`overworld.html`). After 600 idle frames (10s) on the title screen, enter attract mode: the title art fades out (16-frame step fade) and the camera begins a slow auto-pan across the world.
2. Pan path: precompute a fixed loop of 6 scenic screens by (sc,sr): the waterfall (6,0), the graveyard (3,0), Level 1's lake (7,3), the Great Lake island (10,5), the southern dock (10,7), the start screen (7,7). For each: render via `screenBG` (phase-animated), hold 150 frames, then a standard 32-frame scroll-style slide to the next (reuse the scroll compositor with synthetic from/to).
3. Overlay: "PRESS ENTER" in bitmap font, bottom-center, blinking, at all times during attract; a small "ATTRACT" is NOT shown (we're not an arcade cabinet).
4. No entities in attract (backgrounds only — enemies would require simulating gameplay; explicitly out of scope). The ambient tile animation (water, tufts, embers) carries the life.
5. Any key exits attract instantly back to the full title (reset idle counter). Enter starts the game directly.
6. Guard: attract state must not touch `state.visited`, player state, or the bgCache LRU beyond its 6 screens (they fit the 24-screen cap fine).

## Acceptance
- 10 idle seconds → fade → slow 6-stop tour with sliding transitions, looping.
- Any key returns to title; Enter starts play from either state.
- Game state after an attract cycle is identical to a fresh title (verified by starting and checking hp/visited).
