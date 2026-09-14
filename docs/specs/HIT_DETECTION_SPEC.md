# Hit Detection — Sword Knockback

## Critique
Striking an enemy feels weightless. The sword connects, the enemy flickers,
and... nothing moves. In the 8-bit classics this whole genre imitates, a sword
hit *shoves* the target — the recoil is half the feedback of combat. Today the
game has the asymmetry backwards: enemies knock **Link** back on contact
(`hurtPlayer()` already slides him ±20px with a collision check), but Link's
wooden sword can't budge a Gel. Enemies also body-camp Link after a trade,
because nothing separates the two hitboxes after a successful strike.

## Current state
- `index.html`: `hurtEnemy(e, dmg, src)` applies damage and `e.inv=20`
  flicker, no displacement. Sword hits come from `updatePlayer()` via
  `swordRect()` while `player.atk > 4`; beam hits from `updateProjectiles()`
  (`src === 'beam'`). `rectSolid(x,y,w,h)` is available for collision,
  `DIRV[player.dir]` gives the strike axis. Plugin enemies (levels 4–9) route
  through the same `hurtEnemy`.
- `dungeon3d.html`: its own sword block in `update()` decrements `e.hp`
  directly; enemies are center-anchored (`e.x, e.y`, box `x-7, y-7, 14, 14`)
  with wander-bound clamps; has its own `rectSolid`.
- `overworld.html`: same sword/hit structure as the dungeon game.

## Spec
1. **Trigger.** When a sword or beam hit lands (`src === 'sword' || 'beam'`
   in `index.html`; the equivalent hit blocks in `dungeon3d.html` and
   `overworld.html`), evaluate knockback after damage is applied and only if
   the enemy survived the hit.
2. **Alignment gate — same row or column.** Knock back only when the enemy is
   in line with the strike: the distance between Link's center and the
   enemy's center on the axis **perpendicular** to Link's facing must be
   < 8px (half a tile). A glancing corner hit does not shove.
3. **Direction & distance.** Push along `DIRV[player.dir]` (away from Link)
   a total of 16px (one tile), applied as 4px per frame for 4 frames via
   `e.kb = {dx, dy, frames}` consumed at the top of the enemy update loop.
   While `e.kb` is active, skip the enemy's normal AI for that frame
   (a knockback is a short stagger, not a slide-while-walking).
4. **Open-space rule — never through or into blocks.** Each 4px step first
   tests the enemy's collision box at the new position with `rectSolid`
   (and, in `dungeon3d.html`, the wander bounds). If the step would
   collide, stop the knockback there — flush against the obstruction, zero
   remaining frames, never embedded in a solid tile or wall. An enemy with a
   block directly behind it therefore doesn't move at all.
5. **Exclusions.**
   - Bosses and boss parts: anything in `BOSS_TYPES`, `manhead`, or a plugin
     enemy whose def has `boss: true` — bosses do not flinch.
   - `bubble` (never takes hits) and hidden `wallmaster`s (off-screen state).
   - Plugin enemies may opt out with a `noKnockback: true` flag on their
     def; document the flag in `levels/API.md`.
   - Multi-part enemies whose position is derived each frame from a group
     anchor (e.g. Moldorm segments, Manhandla heads) are exempt — their
     update would just snap them back.
6. **Boomerang unchanged.** The boomerang keeps its stun behavior; it does
   not shove. Bombs already have their own blast handling.
7. **All three games.** Implement once in `index.html`'s `hurtEnemy` (so all
   nine dungeon levels inherit it), and mirror the same rule in the sword
   blocks of `dungeon3d.html` and `overworld.html`.

## Acceptance
- Facing an aligned Keese/Gel/Stalfos and striking: the enemy slides back
  ~one tile over ~4 frames, then resumes normal AI.
- Same strike with a block (or the room wall) directly behind the enemy: the
  enemy stays put (or stops flush at the obstruction) — never overlaps a
  solid tile, never crosses a door gap out of the room.
- Strike an enemy offset diagonally (> 8px perpendicular): damage and
  flicker as today, no displacement.
- Aquamentus, Dodongo, Manhandla heads, Gleeok heads, Gohma, Ganon: no
  displacement from any hit.
- Sword-beam hits at range shove the same way as melee stabs.
- Headless regression: all existing suites still pass; add a check that a
  knocked-back enemy's final position is non-solid and inside the room.
