# Graphics Improvement 28 — Dark Dungeon Rooms with Light Radius

## Critique
Every dungeon room is uniformly lit, which throws away the medium's cheapest source of dread. The original's unlit rooms — enemies half-visible beyond a circle of torchlight — were pure atmosphere from nothing but masking. This engine has room templates and a per-room schema; darkness is one flag away.

## Spec
1. Dungeon only (`index.html`). New room property `dark:true` in the room schema (document in `levels/API.md`; harness accepts it silently).
2. Rendering: after drawing room+entities but before HUD, overlay black with two punched-out light circles: one centered on Link (radius ~52px) and one small (radius ~20px) on each old-man flame/torch if present. Implement with an offscreen mask canvas: fill black at 88% (`rgba(0,0,0,0.88)`), then `destination-out` radial holes — stepped in 3 concentric bands (100% clear inner, 60% mid ring 8px, 30% outer ring 8px) so the edge is banded like hardware, not a smooth gradient.
3. Enemies outside the light are dimmed but not invisible (the 12% bleed-through keeps them barely readable — deliberate).
4. Sword beam and fireballs punch tiny (8px) transient holes — projectiles glow. Bomb explosions light the whole room for their 22-frame effect (skip overlay those frames).
5. Assign `dark:true` to 2–3 fitting rooms in built-in levels (e.g. Eagle's 'grabber' wallmaster room, Moon's 'arc-n'; choose rooms without precision platforming). Do not touch levels 4–9 plugin files.
6. Scroll transitions: dark rooms scroll in dark (apply per-room overlay during the transition composite, aligned with each room's offset).

## Acceptance
- Entering a dark room reads instantly: black beyond Link's banded light circle.
- Bombs fully illuminate momentarily; beams carry light.
- Non-dark rooms and all plugin levels pixel-identical to before.
