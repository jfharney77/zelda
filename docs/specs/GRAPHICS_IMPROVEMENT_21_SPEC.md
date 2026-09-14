# Graphics Improvement 21 — Enemy Spawn-In Puff

## Critique
Enemies pop into existence fully formed the instant a screen loads — walk into a room and three Stalfos are simply *there*, mid-stride. The classic games materialized enemies with a swirl precisely because instant existence reads as a rendering glitch, and it also robs the player of a fair half-second to assess threats.

## Spec
1. Both games: on room/screen entry, each spawned enemy starts in a `spawning` state for 24 frames, staggered 6 frames apart by spawn index (first enemy starts at frame 0, second at 6, ...).
2. While spawning: enemy does not update AI, deals no contact damage, cannot be hurt; draw a materialization effect instead of the sprite — frames 0–8 a 4-pixel vertical shimmer column (grey `#787878`/white alternating every 2 frames), 8–16 the enemy sprite drawn with the white palette swap (existing PAL_SWAPS infra), 16–24 normal sprite blinking in on alternate frames.
3. Exempt: bosses (they own their rooms; instant presence is correct menace), Wallmasters (they spawn hidden by design), Zoras/Leevers (burrower/water behaviors already emerge), and Manhandla heads.
4. Dungeon `enterRoom()` and overworld `enterScreen()` both apply it; scroll transitions land with the stagger already visible.

## Acceptance
- Entering a 5-enemy room shows a visible staggered materialization wave.
- Player cannot take contact damage from a spawning enemy (verify by standing on a spawn point).
- Bosses and burrow/hide-type enemies unchanged.
