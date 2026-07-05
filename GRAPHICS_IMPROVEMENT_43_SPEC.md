# Graphics Improvement 43 — Minimap Reveal Animation & Dungeon Pips

## Critique
Minimap cells snap from absent to present the instant you cross a screen boundary — the one moment the map gains information is invisible unless you're staring at the corner. And the overworld map, even fully explored, is an undifferentiated field of blue squares: dungeons you've found are indistinguishable from empty meadows.

## Spec
1. Both games' `drawHUD` minimaps. New-cell reveal: when a cell first becomes visible (dungeon: visited or map-item reveal; overworld: visited), it animates in over 24 frames — 8 frames white, 8 frames bright-blue `#5c8cff`, then settle to the standard color. Track recent reveals in a small map `{cellKey: frameStamp}` (session-scoped; cleared per level for dungeons).
2. Map-item pickup (dungeon): when the map is collected and all cells appear at once, stagger reveals 2 frames apart in room-grid order — a sweep across the minimap, making the map item feel like it *does* something.
3. Overworld dungeon pips (extends the gold-pip idea from spec 17 if present; implement here if not): visited dungeon-entrance screens show a 1px gold pip; the pip PULSES (gold/white alternate, 32-frame cycle) until that dungeon has been entered at least once (track via localStorage key shared with the handoff, best-effort — if no signal exists yet, pulse always and note it).
4. Compass room (dungeon): the existing blinking red triforce-room dot gains a 1-frame white ring flash every 64 frames — draws the eye on first acquisition.
5. Keep the whole minimap under its current pixel footprint; no layout shifts.

## Acceptance
- Crossing into a new screen visibly pings its minimap cell.
- Dungeon map pickup sweeps the full layout in.
- Found-but-unentered dungeons pulse gold on the overworld map.
