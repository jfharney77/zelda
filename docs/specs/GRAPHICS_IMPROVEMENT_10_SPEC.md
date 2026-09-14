# Graphics Improvement 10 — Sprite Outline / Contrast Pass

## Critique
Several sprites dissolve into the backgrounds they walk on. Dark-green Zols on the navy dungeon floor, black Keese against dark-blue walls mid-flight, the teal Wallmaster against the door shadows — and on the overworld, blue Tektites on rock and tan Peahats on tan ground. The NES solved sprite/background separation with outline colors and deliberate palette opposition. This game's sprites were each drawn in a vacuum and it costs real playability: you get hit by things you genuinely couldn't see.

## Current state
- Sprites rasterize in `rowsToCanvas()`/`sprite()` (both games) from palette chars; no outlines.
- Backgrounds: dungeon navy/blue; overworld tan/green/brown.

## Spec
1. Add an automatic 1px outline option at rasterization: for each opaque pixel, paint any transparent 4-neighbor with the outline color, on a canvas 2px larger. Signature: `rowsToCanvas(rows, flip, {outline:'#111'})`, cached separately. (Draw offset by −1,−1 so the sprite's logical position doesn't shift.)
2. Apply outlines selectively, not universally (universal outlining makes 8-bit art look like a mobile port):
   - Dungeon: `zol`, `gel`, `keese`, `wallmaster`, `bubble` get `#000` outlines (the low-contrast offenders).
   - Overworld: `tektite`, `peahat`, `leever` get `#111`; `zora` gets none (water contrast is fine).
3. Where an outline is too heavy, prefer palette adjustment: brighten Zol's body from `d`(#207040) to a new `D`-char (#30a860) in that sprite only — try this first for Zol; keep the outline as fallback.
4. Manual audit checklist (do this with screenshots, per background type): every enemy sprite on every floor it can appear on, plus floor items (`key` yellow on tan overworld would fail — dungeon-only today, fine).
5. Link himself gets NO outline (he's the reference point of the art style and his green/skin/brown triad reads everywhere — verify on Moon/Manji themes from Improvement 9).

## Acceptance
- Side-by-side screenshots show each treated sprite clearly separated from its worst-case background.
- Hitbox/draw alignment unchanged (outlined canvas offset compensated).
- No outline on Link, items keep current look unless flagged by the audit.
