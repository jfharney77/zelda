# Graphics Improvement 47 — Squash-and-Stretch for Hoppers

## Critique
Gels, Zols, and Tektites — the game's three bouncing bodies — are rigid stamps that translate through their hops. A slime that doesn't squash is a pebble. The single oldest principle of animation is missing from exactly the creatures that most need it, and it can be faked entirely with drawImage scaling: zero new art.

## Spec
1. Gel/Zol (both are 'hop'-driven in the dungeon; gel also spawns from zol splits): 
   - Launch (first 3 frames of hop): draw stretched — 80% width, 125% height, anchored at the feet.
   - Mid-air: normal.
   - Landing (3 frames after hop ends): squashed — 130% width, 70% height, feet-anchored; then 2 frames 110%/90% (one bounce of settle).
   - Idle between hops: every 60 frames a 1-frame 105%/95% "breath" — jelly wobble.
2. Tektite (overworld hopper behavior): crouch before jump — during the last 8 frames of `rest`, draw 90% height (legs compressing); stretch 110% height for the first 4 frames of the leap; land with a 2-frame 120%/80% squash when `phase` returns to rest. Pairs with the spec-13 shadow for full arc readability.
3. Implementation: scaling via drawImage dest-size args, always anchored at the sprite's bottom-center (compute dx/dy from the scale factors); collision boxes completely untouched.
4. Round scaled dims to whole pixels; at 16px sprites the steps quantize naturally — verify no shimmer at 100%±5% (skip the breath frame if it aliases badly, state the call).
5. No squash for other enemies (walkers must not wobble; the effect is a hopper signature).

## Acceptance
- Gel/Zol hops visibly stretch on launch and squash on landing; Tektites crouch-telegraph their jumps.
- Hitboxes unchanged (verify sword reach against a mid-squash gel).
- Non-hopping enemies pixel-identical.
