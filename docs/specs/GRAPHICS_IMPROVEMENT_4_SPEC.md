# Graphics Improvement 4 — Death Sequence

## Critique
Death is a translucent red rectangle (`drawDead()`: one `fillRect` of `rgba(96,0,0,0.55)` and two lines of text). The game freezes, a red film appears, and Link is still standing there mid-stride under it. There is no moment of drama — and death is the one screen every player will see repeatedly. The genre grammar is well established: the world blacks out, the hero spins, collapses, and *then* the verdict appears.

## Current state
- Both games: `hurtPlayer()` sets `state.mode='dead'` instantly; `drawDead()` overlays the live room render.

## Spec
1. New mode `dying` between `play` and `dead`, driven by `state.deathT` (~140 frames):
   - Frames 0–20: world flashes — alternate the room render with a solid dark-red frame every 2 frames. Enemies stop updating and stop being drawn after frame 20 (Link dies alone on screen).
   - Frames 20–80: Link spin — cycle facing `down→left→up→right` every 5 frames using existing directional sprites (free animation, no new art).
   - Frames 80–100: collapse — draw Link's sprite squashed: render at half height, doubled width for 10 frames (`ctx.drawImage` with scaled dims), then a single new 16×8 `link_fallen` art frame lying flat.
   - Frames 100–140: poof effect (reuse the enemy `poof`), screen fades to black via an alpha ramp, then `state.mode='dead'`.
2. `drawDead()` then renders on pure black (not over the room): "YOU HAVE FALLEN" centered, prompt below — no red film.
3. Time `sfx.die()`'s descending notes to start at the spin (frame 20).
4. Implement in both games; the sequence code is identical and small (~40 lines).

## Acceptance
- Full sequence plays in <2.5s and cannot be skipped into a stale frame (input ignored until mode==='dead').
- Enemies/projectiles visibly freeze at the moment of death.
- No regression to the restart flow (Enter still restarts).
