# Graphics Improvement 45 — Armos Tremble

## Critique
Armos statues are marked `solid:true` and drawn like furniture — but every player of the classics approaches them with dread, because statues *wake up*. Ours never will (no such mechanic yet), which is exactly why they should tremble: the visual threat costs nothing, plants the fiction for a future mechanic, and makes the armos path screen genuinely tense.

## Spec
1. Overworld only. Engine-side (armos positions are known from the map char `A`): when Link is within 20px of an armos tile, that statue trembles — the TILE AREA redraws with a 1px horizontal jitter alternating every 4 frames (implementation: draw a 16×16 patch of the armos tile art offset ±1px over the cached background — the tile draw fn is callable directly with a neighbor set of self).
2. Escalation at contact range (<12px): jitter every 2 frames + the eye-glint pixel (Improvement 8's phase-3 glint) locks ON solidly — the statue is watching.
3. Recovery: walk away and it settles mid-frame back to the cached background (no lingering patch).
4. A faint dust pixel drops from the statue's base every 16 frames while trembling (1px `#787878`, falls 3px, gone) — stone grinding.
5. Multiple armos in range all tremble independently (the armos gauntlet screen in row 4 is the showcase — cap the patch redraws at 6/frame).
6. Explicit non-goal: no gameplay change, statues stay solid and inert. Note the hook (`armosWake`) in a comment for the future mechanic.

## Acceptance
- Approaching an armos makes it visibly shiver and shed dust; closer = faster + locked glare.
- Leaving range restores the clean cached tile with no artifacts.
- The armos gauntlet screen trembles per-statue without frame drops.
