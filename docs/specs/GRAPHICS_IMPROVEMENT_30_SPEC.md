# Graphics Improvement 30 — Water Reflections

## Critique
The Great Lake is a mirror that reflects nothing. Link can stand on a dock over open water and the water shows only its own wave hash. Even a crude inverted-sprite shimmer sells "this is liquid" better than any amount of wave animation — reflection is the one water cue the tileset cannot provide alone.

## Spec
1. Overworld only. When Link or an enemy stands within 1 tile ABOVE a water tile (`W`, not `B`), draw a reflection: the actor's current sprite vertically flipped, positioned mirror-below their feet line, clipped to water tiles only.
2. Rendering: draw the flipped sprite at 25% intensity — approximate by drawing it through `globalAlpha=0.25` (accept the alpha here; palette-pure alternatives cost a full palette-swap set per sprite). Clip via `ctx.save()`+rect clip built from the water tiles in the two rows below the actor (coarse tile-rect clip is fine; don't pixel-test).
3. Shimmer: offset the reflection x by ±1px alternating with the background phase, and skip drawing every 7th frame — broken-water flicker.
4. Cap cost: reflections only for Link + at most 3 nearest qualifying enemies; skip entirely during scroll transitions.
5. Zoras get a reflection while surfaced (they're IN water — reflection draws below their ripple base, 2px gap).
6. Keep it subtle: if playtest screenshots show the reflection reading as "a second enemy", reduce to 15% alpha before finishing.

## Acceptance
- Link on the dock/shore above water shows a flipped shimmering ghost in the water.
- Reflections never draw on land tiles (clip verified at shore corners).
- Frame rate unaffected with 4+ actors reflecting on a lake screen.
