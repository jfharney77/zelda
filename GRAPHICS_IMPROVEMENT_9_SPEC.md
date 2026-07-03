# Graphics Improvement 9 — Per-Dungeon Color Theming

## Critique
Nine labyrinths, one paint job. Every dungeon room is the same blue-on-navy (`renderRoomBG()` hardcodes `wallC='#2038ec'`, `floorC='#0c0c2c'`, etc.), so the Moon feels exactly like the Eagle feels exactly like whatever Level 7 is. The NES original recolored each dungeon's entire tileset for pennies — it was the primary way players *felt* progression. This engine renders walls procedurally from four hex constants; theming is nearly free and the game leaves it on the table.

## Current state
- `index.html` `renderRoomBG()`: four hardcoded colors + two more inline (`#4a5cff`, `#3048f0`).
- `LEVELS[n]` and `GameAPI.registerLevel` carry no visual metadata.
- `bgCache` keys already include `LVL`, so per-level colors won't cross-contaminate.

## Spec
1. Add an optional `theme` to each level definition:
   ```js
   theme:{ wall:'#2038ec', wallDark:'#0c1878', wallLight:'#4a5cff',
           block:'#3048f0', floor:'#0c0c2c', grid:'#101040' }
   ```
   `renderRoomBG()` reads `L.theme || DEFAULT_THEME`.
2. Ship distinct themes for the three built-ins: Eagle keeps blue; Moon goes deep teal-green (`#20a080` walls / `#04241c` floor); Manji goes ochre-red (`#c85820` walls / `#200c08` floor). All six slots tuned so the HUD minimap blue and gold locked-door art still contrast (locked door gold `#c8a000` must never approximate the wall color — check per theme).
3. Document `theme` in `levels/API.md` so Levels 4–9 plugins can register their own; harness (`levels/harness.js`) validates hex format and wall/floor contrast ratio ≥ 2:1.
4. Enemy readability check: Zol/Aquamentus dark-green (`d`) on the Moon teal floor needs a pass — if muddy, add a 1px black outline to those sprites (see Improvement 10, which solves this globally).

## Acceptance
- Screenshot of the same room template in Levels 1/2/3 shows three unmistakably different palettes.
- Minimap, doors, HUD unchanged and legible in all themes.
- Plugins without `theme` render exactly as today.
