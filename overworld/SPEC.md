# Overworld Spec (fan homage — ORIGINAL art only, never copy ROM data)

The overworld is a 16x8 grid of screens (screen col `sc` 0..15 west→east,
screen row `sr` 0..7 north→south). Each screen is 16x11 tiles of 16px.
Start screen: (7,7). Dungeon entrances: Level 1 at (7,3), Level 2 at (12,3),
Level 3 at (4,7).

## Tile legend (one char per tile)

Walkable: `.` ground  `s` sand  `p` path  `B` bridge  `D` dungeon entrance
`C` cave entrance
Solid: `T` tree  `R` rock/mountain  `W` water  `G` gravestone  `A` armos
statue  `r` boulder  `F` waterfall

## Map row files — `overworld/rowN.js` (N = 0..7)

```js
window.OW_ROWS = window.OW_ROWS || {};
window.OW_ROWS[N] = [ scr0, scr1, /* ... exactly 16 screens ... */ scr15 ];
```

Each screen object:
```js
{ map: [ /* exactly 11 strings, each exactly 16 chars from the legend */ ],
  enemies: ['octorok','octorok','tektite'],   // 0..5 from the enemy list
  dungeon: 1,          // ONLY on a dungeon-entrance screen (has a 'D' tile)
  start: true,         // ONLY on screen (7,7); no enemies there
  cave: 'SOME 8-BIT HINT TEXT', // optional, on screens with a 'C' tile
}
```

Enemy names: `octorok` (open ground), `moblin` (forest), `tektite`
(mountains), `leever` (sand/desert/beach), `peahat` (fields), `zora`
(only on screens containing water tiles).

## Connectivity contract (MANDATORY — different agents build adjacent rows)

- Interior edges must keep these tiles walkable so every screen connects:
  - top edge: tiles (7,0) and (8,0) — unless sr==0 (then row 0 fully solid)
  - bottom edge: tiles (7,10) and (8,10) — unless sr==7 (then row 10 fully solid)
  - west edge: tiles (0,5) and (1,5) — unless sc==0 (then column 0 fully solid)
  - east edge: tiles (15,5) and (14,5) — unless sc==15 (then column 15 fully solid)
- If water crosses a mandated opening, use `B` (bridge) there.
- You MAY open wider gaps (organic fields/shores); the mandated tiles are the minimum.
- A rare deliberate blocked edge is allowed ONLY inside your own row
  (east/west between two screens you both own), never on the row's
  top/bottom edges.
- Every walkable area on a screen must be reachable from at least one
  mandated opening (no sealed pockets).
- `D` tiles: put a single `D` in a rock face or tree line (classic cave-mouth
  look: solid tiles around/above it, open approach below), reachable on foot.

## Tileset — `overworld/tiles.js` (one agent)

```js
window.OW_TILES = {
  '.': { solid:false, draw(g, x, y, phase){ /* 16x16 at (x,y) via fillRect */ } },
  // ... every legend char ...
};
```
- `g` is a 2D context; draw exactly within the 16x16 cell; no images, no async.
- `phase` is 0–3 — a 4-step animation cycle used by water/waterfall (flowing
  highlights, descending waterfall streaks, phase-3 lake glint). Backward
  compatible: tiles that only care about a 2-step shimmer can use `phase % 2`,
  and tiles that ignore `phase` must render identically for all four values.
- Optional 5th arg `nb = {N,S,E,W,NE,NW,SE,SW}` — the neighboring map chars,
  computed and passed by the engine's `screenBG()`. Off-screen neighbors are
  reported as the tile's own char ("same as self"), so screen edges never
  sprout false shorelines/outlines and screen-to-screen seams stay consistent
  (adjacent screens share edge terrain per the connectivity contract).
  Neighbor-aware tiles use it for edge transitions: `W` draws a 3px dithered
  sand shore lip toward land cardinals (bridges `B` count as water, not land)
  and a stepped ~5px quarter-round corner where two adjacent cardinals are
  land, keeping wave animation to open water; `R` adds a darker base + shadow
  strip on south faces above walkable ground and a highlight ridge on tops
  facing non-rock; `T` suppresses its canopy outline against adjacent `T` so
  forests merge; `s` dithers its boundary against `.`. Backward compatible:
  tiles MAY ignore `nb`, and every tile must still render sensibly when `nb`
  is omitted (uniform interior cells look identical with or without it).
  Land/walkable for these transitions is `.spDC` (the walkable chars minus
  water-likes; helper lives in `tiles.js`).
- Style: NES-like overworld palette (tan ground, green trees, brown rock,
  blue water, pale sand), chunky pixels (2px blocks read well). `D` and `C`
  draw as a black cave mouth in rock. Original art, drawn from scratch.
- NES PALETTE DISCIPLINE: every opaque hex in `tiles.js` (and the engine) must
  be an entry from `../nespal.js` — the 54-color NES 2C02 master palette — or
  pure black; low-alpha `rgba(...)` overlays are exempt. Sprite art uses `PAL`
  chars (already NES-snapped). Lint: `node ../tools/palcheck.js`.

## Enemies — `overworld/enemies.js` (one agent)

```js
window.OW_ENEMIES = {
  octorok: { hp:1, dmg:1, speed:0.6, behavior:'walker', shoot:'rock',
             cool:[100,220], frames:[ [/*16 rows of 16 chars*/], [/*frame 2*/] ] },
  // moblin, tektite, leever, peahat, zora
};
```
- `behavior`: `walker` (grid wander, optional shoot), `hopper` (arcing jumps),
  `flyer` (drifts in loops, invulnerable while spinning, pauses to rest),
  `burrower` (submerges/emerges near player), `water` (surfaces in water,
  shoots, submerges). The ENGINE implements these; you only supply stats+art.
- `shoot`: `'rock' | 'spear' | 'fireball' | null`.
- `frames`: 2 animation frames, each an array of up-to-16 strings (16 chars),
  palette chars from index.html's PAL (g,f,h,k,w,r,o,y,b,m,d,p,u), `.` =
  transparent. Facing right; engine flips for left. Original pixel art.
- Suggested stats: octorok hp1, moblin hp2 dmg1 shoot spear, tektite hp1,
  leever hp2, peahat hp2, zora hp2 shoot fireball.

## Engine (`overworld.html`) — already written; do not modify it.
