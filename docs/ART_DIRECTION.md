# Art direction

The standing visual rules for all three games, distilled from the 53 specs in
`docs/specs/` and checked against the code on 2026-09-13. When a spec and this
file disagree, this file reflects what shipped. Change the rule here when you
change it in code.

Game keys: **2D** = `index.html`, **OW** = `overworld.html` + `overworld/`, **3D** = `dungeon3d.html`.

## Originality
- Every sprite, tile, layout and line of hint text is drawn or written from scratch in the 8-bit style. Nothing is traced, extracted or quoted from the original game. See `PROVENANCE.md`.
- The images in `docs/reference/` are composition references only. Never sample colors or pixels from them.

## Canvas and layout
- 2D and OW: 256×232 canvas. 3D: 512×320.
- `TILE` = 16. Playfield 16×11 tiles (256×176) below a 56px HUD (`PLAY_Y` = 56).
- Integer CSS scaling only, with `image-rendering: pixelated`. No smoothing.
- The HUD never shakes, never takes the day/night tint, and never shows cloud shadows (specs 12, 25, 26, 27).
- HUD furniture (spec 17): 2px raised-panel bezels, light `#787878` top/left, dark `#503000` bottom/right. B/A item boxes at x = 140/166, y = 10, 23px footprint. `-LIFE-` label at (140, 31). Hearts at x = 139 + 10·i, y = 42. Counters zero-padded to two digits (`x04`). Toasts sit on a 1px dark backing bar.
- Minimap: 2D origin (16, 12) with 8×6 cells on a 6×6 grid. OW origin (16, 16) with 4×4 cells on a 16×8 grid.

## Palette
- **NES discipline (spec 19).** Every opaque color is one of the 54 NES 2C02 entries in `nespal.js`, or pure black. `node tools/palcheck.js` enforces it for `index.html`, `overworld.html`, `overworld/tiles.js`, `overworld/enemies.js` and the level files.
- **Exempt:** lines using `rgba(...)` (blend overlays, not palette colors) and lines tagged `// pal-exempt` with a reason. The 3D game is not yet under the lint (see `ROADMAP.md`).
- **Sprite palette characters** (`PAL` in `index.html`). `.` is transparent. Unknown characters render magenta `#d800cc` so mistakes are obvious.

| Char | Hex | Use |
|---|---|---|
| `g` | `#58d854` | tunic green |
| `f` | `#f0d0b0` | skin |
| `h` | `#881400` | hair, boots, wood |
| `k` | `#000000` | black |
| `w` | `#f8f8f8` | white, bone |
| `r` | `#f83800` | red |
| `o` | `#e45c10` | orange |
| `y` | `#f8b800` | yellow, gold |
| `b` | `#4428bc` | blue |
| `m` | `#008888` | teal |
| `d` | `#007800` | dark green |
| `D` | `#00a844` | Zol body (engine only) |
| `p` | `#fce0a8` | paper, sand |
| `u` | `#9878f8` | pale blue |
| `s` | `#bcbcbc` | stone light (engine only) |
| `t` | `#787878` | stone dark, mortar (engine only) |

- Level plugins may only use `g f h k w r o y b m d p u .` (the harness rejects others).
- **Palette swaps** are the only way to recolor a sprite (`PAL_SWAPS`): `hurtR`, `hurtO`, `hurtW` (all non-black to white), `silh` (boss-intro silhouette), `heartEmpty` `#503000`, `heartLow` `#f87858`, `cursA`/`cursB`, `triWhite`. Cached per `name|flip|swap`.
- **Text colors:** `#f8f8f8` body, `#f8b800` gold emphasis, `#f83800` LIFE, `#7c7c7c`/`#787878` secondary.
- **Dungeon themes (spec 9):** six keys (`wall`, `wallDark`, `wallLight`, `block`, `floor`, `grid`). Default is wall `#0058f8` on floor `#000000`. Wall/floor contrast must be at least 2:1. Walls stay clear of locked-door gold (`#ac7c00`/`#f8b800`) and the shut-door greys.
- **Fake transparency with darker fixed palette entries** where possible, such as trail ghosts (spec 23). Alpha is reserved for the overlays below.

| Overlay | Value | Spec |
|---|---|---|
| Drop shadow | black 0.35 | 13 |
| Cloud shadow | black 0.18 | 26 |
| Dusk / night / dawn | 200,80,0 @ 0.12 / 0,0,80 @ 0.28 plus black 0.15 / 255,160,120 @ 0.10 | 27 |
| Dark-room mask | black 0.88 | 28 |
| Old-man room dim | black 0.25 | 34 |
| Vignette | 0.18, corners 0.28, wall strip 0.22 | 49 |
| Title backdrop | black 0.40 | 16 |
| Water reflection | 25% | 30 |

## Sprites
- Sprites are arrays of palette-character strings, auto-padded to 16 wide, rasterized once to offscreen canvases.
- **Link:** 16×13 for every pose (walk, attack, blink, hold, climb). `link_fallen` is 16×8. Link is never outlined.
- **Common enemies:** 16 wide, 7–13 rows (keese 16×8, gel/zol/rope 16×8, stalfos 16×13, goriya 16×12, darknut 16×11, wallmaster 16×9, bubble 16×7). Plugin enemies are about 16×12.
- **OW enemies:** two frames each, 16×8 to 16×12.
- **Bosses:** up to 32 wide (dodongo 24×9, aquamentus 32×19; manhandla built from a 16×8 head and a 16×6 body). Anything over 20 wide counts as a "big" kill for the death burst (spec 11).
- **Items:** 16 wide, 6–10 rows. Heart art is 8×6; triforce 16×8.
- **Projectiles:** sword beam 8×8 (two frames per axis), rock 6×6, spear 12×3 / 3×12, fireball radius 3.5 with a trailing ember.
- **Hitboxes:** enemies 14×14. Sword blade 13 long, 8 wide.
- **Outlines (spec 10):** a 1px black outline only on low-contrast sprites (gel, keese, wallmaster, bubble; tektite, peahat, leever in OW). The outlined canvas is 2px larger and drawn at −1,−1. Prefer a brighter body color over an outline when that works (Zol uses `D`).

## Animation
- Everything is frame-counted at 60 fps. No tweening libraries, no sub-frame easing except the scroll.
- **Walk:** two frames, advancing every 8px actually moved (spec 1). Basement ladder climbing uses the same rule.
- **Attack:** `atk` = 14 frames counting down. Blade extends in stages of 4 / 10 / 13px (spec 2).
- **Hurt (spec 3):** 60 invulnerability frames. Full white while `inv > 56`, then cycle normal/red/white/orange every 2 frames. Enemies flash `hurtW` for 20 frames (12 on a blocked hit).
- **Death (spec 4):** 140 frames. Flash 0–20, spin 20–80 (5 frames per facing), collapse 80–100, poof and fade 100–140.
- **Item-get (spec 5):** 90 frames holding the item overhead, 1px bob every 8 frames.
- **Scroll (spec 37):** 32 frames, smoothstep eased, then a 2-frame settle.
- **Tile phases:** OW tiles have 4 phases, `(frame>>3)%4` (spec 7). Dungeon torches have 2, `(frame>>4)%2`. Prompts blink on `(frame>>4)%2`.
- **Hit-stop (spec 12):** 3 frames on a hit, 5 on a kill, 12 on a boss, 4 when hurt. Never more than 12.
- **Shake (spec 12):** bomb 10 frames at 2px, hurt 6 frames at 1px, boss 20 frames at 3px. Never more than 3px.
- **Knockback:** enemies 4px × 4 frames. The player is pushed 20px.
- **Effects:** spawn-in 24 frames with a 6-frame stagger (21); kill burst 0–8 then sparks 8–20, drops appear at frame 8 (11); bomb fuse about 55 frames, blast 22; boss white-out 24; pickup absorb up to 12 (24); heart flash 8; counter bounce 6.
- **Idle (spec 22):** blink after 300 idle frames (two 8-frame blinks); boot tap alternates every 10 frames for 60.
- **Telegraphs (spec 40):** 16-frame wind-up before any shot (12 for Aquamentus).
- **Ceremony:** title fade 30 frames; logo glint 8 frames every 240; boss intro 90; win-screen assembly 90 of 240; attract mode after 600 idle frames, 150 per stop; region banner 8 in, 90 hold; day stage 7200.

## Shading, dithering and light
- **Stepped, never smooth.** Gradients are bands:
  - 1-in-3 dither on water shore lips; 2px checker between sand and ground (spec 6).
  - Dark-room light radius 52px in three bands: 100%, then 60% over 8px, then 30% over 8px (spec 28).
  - Cloud edges step in 4px increments (spec 26).
  - Day/night runs through 4 intensity steps (spec 27).
  - Vignette quantized per tile (spec 49).
  - Ripples are stepped rectangles (spec 33).
- Bevels on walls and panels: dark top/left shadow, light inner highlight (theme `wallDark`/`wallLight`).
- No shadows under ground walkers; drop shadows only under things that leave the ground (spec 13).
- Tile decoration is hash-based and deterministic. No per-frame randomness in backgrounds (specs 8, 31, 44).

## Text
- One 5×7 caps-only bitmap font (`FONT`/`drawText`), 6px advance, `y` is the glyph top. No `fillText` or CSS fonts in the 2D games (spec 15).
- Headings use scale 2. Centered text width is `length × 6 × scale`.
- The font block is byte-identical in `index.html` and `overworld.html`; change both or neither.
- Hint text is original, short, uppercase, and at most two lines.

## Audio
- Sound effects are synthesized at runtime with the Web Audio API (`beep`, `sfx`). Music falls back to an original synthesized chiptune when no track file is present. See `PROVENANCE.md` for the status of the `.wav` tracks.
