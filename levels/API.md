# Level Plugin API

Each level is ONE self-contained file `levels/levelN.js`. All nine labyrinths
(Eagle, Moon and Manji included) are level files; none are inline in a game.
Wrap everything in an IIFE: `(function(){ ... })();`. Use only the global
`GameAPI` — never touch engine internals or other files.

## Registry and consumers

`levels/api.js` defines `window.GameAPI` and is loaded before any level file.
Level files only call the `register*` functions at load time; the registry
keeps what they register. Every consumer loads the same files in the same
order (`levels/api.js`, then `level1.js` … `level9.js`) and reads the same
tables — no consumer keeps its own copy of a level or a shim:

| Consumer | Uses |
|---|---|
| `index.html` (2D dungeon) | everything; attaches the runtime helpers below and runs plugin hooks |
| `overworld.html` | level numbers and `name` for the dungeon mouths; a mouth only opens onto a registered level |
| `dungeon3d.html` (3D diorama) | layouts, sprite art, enemy/item metadata (`boss`, `hp`, `sprite`); never runs plugin hooks |
| `levels/harness.js`, `overworld/validate.js` | validation under Node |

Registry members (in addition to the `register*` calls):

- `GameAPI.registry` — `{levels, sprites, enemies, items}`, keyed by level
  number / sprite name / type. Consumers read these tables directly (the 2D
  engine's `LEVELS` *is* `GameAPI.registry.levels`). Not flattened onto
  `GameAPI`, because `GameAPI.enemies` is the engine's live enemy array.
- `GameAPI.levelNumbers()` — sorted registered level numbers.
- `GameAPI.onRegister(fn)` — `fn(kind, key, value)` for registrations that
  happen after a consumer started (`kind`: `'level'|'sprite'|'enemy'|'item'`).
- `GameAPI.attach(helpers)` — how an engine adds its runtime helpers
  (`player`, `ctx`, `rectSolid`, …) to the same object. It refuses to replace
  the registry members.
- `GameAPI.snapshot(table?)` — canonical JSON of the level data (functions
  dropped, keys sorted). `tools/smoke.mjs` compares each page's snapshot of
  its own level table with `node levels/harness.js --snapshot`, so a consumer
  that loads a different level set, or edits the data, fails CI.
- Static at load time: `TILE`, `COLS`, `ROWS`, `PLAY_Y`, `DIRV`. Every other
  helper exists only once a game has started — use them inside hooks, via the
  `api` argument, never at the top level of a level file.

## Hard rules

1. **All pixel art and hint text must be ORIGINAL.** Draw sprites from
   scratch in the 8-bit style. Do not copy ROM graphics, and do not quote
   text from the original game. Layouts are original approximations of the
   classic dungeon silhouettes.
2. **Namespace everything custom** with your level prefix: enemy types,
   item types, and sprite names must start with `lN_` (e.g. `l4_vire`).
   Built-in names (below) may be reused freely.
3. Your boss **must always take damage from `src === 'bomb'`** (no
   permanent immunity), so the player can never soft-lock and tests pass.
4. Create ONLY `levels/levelN.js` (and add its `<script>` tag, after the
   existing level tags, to `index.html`, `overworld.html` and
   `dungeon3d.html`). No other file edits.

## Registration calls

```js
GameAPI.registerLevel(4, {
  name:'SNAKE',            // short uppercase codename shown on the clear screen
  entrance:'3,5',          // room key "col,row" on a 6x6 grid (col 0-5, row 0-5; row 0 = top)
  bossRoom:'3,1',          // triforceRoom must be DIRECTLY NORTH of bossRoom
  triforceRoom:'3,0',      //   (the boss-door open/shut logic assumes this N/S pair)
  stairsRoom:'5,3',        // or null. If set: that room needs tmpl:'stairs',
                           //   and rooms must include a 'basement' entry with an item.
  bossName:'SERPENTA',     // OPTIONAL: name on the boss-room intro banner; defaults
                           //   to the boss room's boss enemy type, uppercased.
  theme:{ ... },           // OPTIONAL per-dungeon colors — see "Theme" below
  rooms:{ '3,5':{ tmpl:'plain', enemies:[] }, ... }
});
```

### Theme (optional)
Recolors the procedurally drawn room walls/floor for this dungeon.
Omit it entirely to get the default Eagle blue. If present, ALL six keys
are required and each must be a `#rrggbb` hex string:

```js
theme:{
  wall:'#0058f8',        // border wall + block base fill
  wallDark:'#0000bc',    // top/left bevel shadow on wall tiles
  wallLight:'#6844fc',   // inner bevel highlight on wall tiles
  block:'#0058f8',       // inner fill of pushable/interior blocks
  floor:'#000000',       // room floor
  grid:'#004058',        // checkerboard floor grid (keep close to floor)
}
```

Constraints (the harness enforces the first two):
- `wall` vs `floor` relative-luminance contrast ratio must be >= 2:1.
- Keep `wall`/`wallLight` clearly distinct from the locked-door gold
  (`#ac7c00` / highlight `#f8b800`) and from the shut-door greys
  (`#787878` / `#503000`) — doors are drawn on top of your walls.
- The HUD/minimap palette is not themed; avoid walls that clash with it.
- NES PALETTE DISCIPLINE: every opaque color (theme hexes, `drawText` colors,
  custom `draw()` fills) must be an entry from `../nespal.js` — the 54-color
  NES 2C02 master palette — or pure black. Low-alpha `rgba(...)` overlays are
  exempt. Check with `node tools/palcheck.js` (sprite art uses `PAL` chars,
  which are already NES-snapped).

### Room schema
```js
'c,r': {
  tmpl:'plain'|'blocks'|'boss'|'stairs'|'oldman'|'basement',
  enemies:['keese','l4_vire',...],   // spawned on entry (respawn unless room has a drop)
  drop:'key'|'bombs'|'<item>',       // appears when the room is cleared. 'bombs' is farmable.
  item:'map'|'compass'|'triforce'|'<custom>',  // lies on the floor
  lockN:true,                        // locks THIS room's north door (only N locks exist)
  secretN:true,                      // THIS room's north wall is a hidden bombable wall
  secretE:true,                      // ... or its east wall (renders as plain wall until bombed)
  dark:true,                         // OPTIONAL: unlit room — black beyond a banded light
                                     //   radius around Link; torches/beams/fireballs glow,
                                     //   bombs light the whole room. Avoid precision rooms.
  text:['LINE ONE','LINE TWO'],      // for tmpl:'oldman' (original text only!)
}
```
Doors exist automatically wherever two rooms are grid-adjacent. Locked
doors need keys: ensure `key` drops ≥ number of `lockN` flags, reachable
before the locks they open. The harness checks this by playing every order
in which a player could spend keys (`levels/keyorder.js`): the triforce room
must be reachable, no order may strand the player with locked doors and no
keys short of the triforce (a key wasted on a door into rooms already
reached counts), and every room must open in some order. It assumes the
player arrives with no keys and no bombs, so a `key` behind a bombable wall
needs a `bombs` item or drop in the same level; a `drop` only appears in a
room with something killable (not only bubbles or `undying` enemies). The boss door (bossRoom→triforceRoom) opens
automatically when the boss dies; a heart container also spawns.

### Built-in enemies (reusable)
`keese, gel, stalfos, goriya, wallmaster, rope, zol, darknut, bubble`
and bosses `aquamentus, dodongo, manhandla`
(dodongo only takes bomb damage; manhandla = 4 heads; bubble is
invincible and numbs the sword — never put a bubble in a `drop` room
without other enemies... actually bubbles are ignored for room-clearing,
so they're safe anywhere).

### Custom enemies
```js
GameAPI.registerEnemy('l4_vire', {
  hp:2,                 // starting hp (or set in init)
  contactDmg:1,         // half-hearts of touch damage (2 = one heart)
  boss:false,           // true → counts as the level boss (door opens when the
                        //   last boss-flagged enemy dies); immune to boomerang
  undying:false,        // true → ignored for room-clear checks (like bubbles)
  noKnockback:false,    // true → sword/beam hits never shove this enemy
                        //   (group-anchored parts and bosses are exempt automatically)
  sprite:'l4_vire',     // default draw = this sprite, auto-flipped when dir==='left'
  init(e, api){},       // optional: e has {x,y,w:14,h:14,dir,t:0,...}; add fields freely
  update(e, api){},     // called every frame; move e.x/e.y yourself
  draw(e, api){},       // optional custom draw; else sprite is used
  onHurt(e, dmg, src, api){ return false; }, // optional; return false to negate the hit
                        // src: 'sword'|'beam'|'boomer'|'bomb'. NEVER negate 'bomb' on a boss.
  onDeath(e, api){},    // optional: e.g. spawn minions via api.enemies.push({...})
});
```

### Custom items (trophies / power-ups)
```js
GameAPI.registerItem('l4_ladder', {
  sprite:'l4_ladder',
  toast:'YOU GOT THE LADDER',
  major:true,           // optional: item-get ceremony (see below)
  onPickup(api){ api.player.l4_hasLadder=true; },
});
```
Set `major:true` for treasure-grade items (a level's signature power-up):
on pickup the engine freezes gameplay for ~90 frames while Link holds the
item overhead with sparkles — the same ceremony built-in majors (map,
compass, boomerang, bow, raft, heart container, triforce) get. `onPickup`,
sfx, and the toast still fire at the start of the pose. Leave it unset for
currency-like consumables (keys, bombs, hearts stay instant).
Special engine flag: `api.player.magicKey=true` makes all locked doors
open without consuming keys (intended for a level-8-style magical key).

### Sprites
```js
GameAPI.registerSprites({ l4_vire:[ '....rrrr....', ... ] });
```
Rows of palette characters, `.` = transparent, auto-padded; any width/height
(16x12-ish for normal enemies, up to ~32 wide for bosses). Palette chars:
`g` green(tunic) `f` skin `h` brown `k` black `w` white `r` red `o` orange
`y` yellow `b` blue `m` teal `d` dark-green `p` sand `u` pale-blue

## GameAPI helpers available in init/update/draw/onHurt/onDeath

- `TILE`(16) `COLS`(16) `ROWS`(11) — play area is 16x11 tiles; walls are 2
  tiles thick; keep enemies inside x∈[32,208], y∈[32,128] roughly.
- `player` — {x,y,dir,hp,...} (read for AI; don't teleport the player)
- `enemies`, `projectiles`, `floorItems` — live arrays
- `fireball(x,y,vx,vy)` — spawn an enemy fireball projectile
- `rectSolid(x,y,w,h)` — collision test against walls/blocks
- `overlap(a,b)` — AABB test on {x,y,w,h}
- `DIRV` — {up:[0,-1],...}; `randDir()`
- `hurtPlayer(dmg, sourceX)` — dmg in half-hearts
- `drawSpriteAt(name,x,y,flip)` — for custom draw() (y is room-relative)
- `drawText(g, str, x, y, color, scale=1, align='left'|'center'|'right')` —
  5x7 bitmap pixel-font text (caps only; input is uppercased). `y` is the
  glyph TOP in raw canvas pixels — the PLAY_Y offset is NOT applied
  automatically, so add `api.PLAY_Y` yourself for in-room labels.
  Advance is 6px per character (x scale); pass `api.ctx` as `g`.
- `sfx.hit() .enemyDie() ...`, `beep(freq,dur,type,vol,slide)`
- `state.frame` — global frame counter; `LS` — current level state
- `keys` — live keyboard map (lowercase), if your gimmick needs an extra key

## Validate before finishing

```bash
node levels/harness.js level4.js    # one file (a bare name resolves inside levels/)
node levels/harness.js --all        # all nine, plus "levels 1-9 all register"
node tools/palcheck.js              # theme hexes + custom draw() fills are NES entries
npm run smoke                       # the three games load it identically, no console errors
```
The harness must print `VALIDATION PASSED`. Fix everything it reports. CI
runs all of these on every push (`.github/workflows/ci.yml`).
