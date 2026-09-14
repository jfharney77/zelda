# Graphics Improvement 34 — Old-Man Room Glow Lighting

## Critique
The hint rooms have two flames flanking a sage — and the flames illuminate nothing. They flicker (two-frame swap) while the room stays uniformly bright, so they read as decorations on a wall rather than the only light sources in a sanctum. These rooms are the dungeon's storytelling beats; they deserve staging.

## Spec
1. Dungeon only (`index.html`), rooms with `tmpl:'oldman'` (and the basement item rooms if trivially shareable — implementer's call, state it).
2. Ambient dim: draw the room's background through a fixed 25% dark overlay (`rgba(0,0,0,0.25)`) — noticeably moodier than combat rooms but far from the Improvement-28 dark-room treatment. If Improvement 28's mask infrastructure exists by implementation time, reuse it at low intensity with big radii instead.
3. Flame glow: each flame gets a banded radial glow — 3 concentric stepped rings (14px warm `rgba(248,184,80,0.10)`, 10px `0.14`, 6px `0.20`) that pulse: ring radii +1px on odd phases of the existing flame flicker. Drawn additively over the dim layer, under sprites.
4. The old man himself stands in an implied third glow (12px, static, centered on him) so he never reads as lurking in shadow.
5. Hint text (bitmap font) draws AFTER all dimming at full brightness — the words are the point of the room.
6. Poe-faced guard: verify the locked/shut door overlays and drop items still render above the dim layer correctly.

## Acceptance
- Old-man rooms are visibly dimmer with pulsing warm pools around both flames.
- Text, doors, items, and sprites unaffected by the dim (full brightness).
- All other room templates pixel-identical to before.
