# Graphics Improvement 24 — Pickup Absorb Effect

## Critique
Hearts and keys vanish on contact — one frame they exist, the next they don't, with only a beep as receipt. The eye is left checking the HUD to confirm what happened. Small pickups deserve a small ceremony: a flick of motion from the item toward its destination (the heart flies to the LIFE meter, conceptually).

## Spec
1. Both games: on non-major pickup (hearts; dungeon keys/bombs — major items keep their Improvement-5 ceremony), replace the instant splice with a 12-frame absorb effect at the item's position:
   - Frames 0–6: the item sprite rises 4px while shrinking (draw at 75% then 50% scale via drawImage size args — acceptable sub-pixel here since it's transient).
   - Frames 4–10: 4 white 1px sparks converge inward from a 6px radius to the center.
   - The gameplay effect (hp/keys/bombs increment, sfx) still applies at frame 0 — only visuals are deferred; the item is removed from `floorItems` immediately so no double-pickup.
2. Hearts additionally: the corresponding HUD heart flashes white for 8 frames when the heal lands (pass a flag the HUD reads; find the heart index from hp).
3. Keys: the HUD key counter digit does a 1px bounce (draw 1px higher for 6 frames) on increment. Bombs likewise.
4. Keep it strictly ≤12 frames — pickups happen mid-combat; long effects would obscure play.

## Acceptance
- Heart pickup shows rise-and-shrink + spark convergence + HUD heart flash.
- No double-pickup or lost pickup under rapid collection of adjacent items.
- Major items still trigger the item-get ceremony, unchanged.
