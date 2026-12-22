# Key-Order Solvability Check for the Level Harness

## Critique
`levels/API.md` asks every level to place keys "reachable before the locks
they open", but the harness only checks a count: `key` drops ≥ `lockN` flags.
That count passes levels a player cannot finish:

- **A key behind its own door.** One key, one lock, and the key lies on the
  far side of that lock. The count says 1 ≥ 1.
- **A soft-lock by choice.** Keys are a shared, consumable counter
  (`tryUnlock()` spends one on any locked door Link pushes into). If two doors
  are open to the player and only one leads to more keys, spending the key on
  the other strands the player for good. Keys don't respawn.
- **Keys the player can't get.** A `drop` only appears when the room is
  cleared, and bubbles and `undying` plugin enemies never clear a room. A key
  behind a bombable wall needs bombs, and a fresh save has none.

The connectivity check has the same blind spot: it treats bombable walls and
locked doors as open, so "reachable from entrance" means "reachable with
infinite keys and bombs".

## Current state
- `levels/harness.js` `validate()`: schema, theme contrast, entrance/boss/
  triforce placement, stairs/basement pairing, grid connectivity (every door
  open), then `keyDrops < locks` as the only key rule.
- Engine rules the check must mirror (`index.html`):
  - `doorState(key, side)`: a door exists between grid-adjacent rooms;
    precedence is secret wall (`secretN`/`secretE`, opened by a bomb) > locked
    (`lockN`, the door to the north neighbour) > boss shutter (boss room ↔
    triforce room, open once the boss dies) > open.
  - `tryUnlock()`: any locked door Link walks into opens and costs one key,
    whether or not the far side is already explored. `player.magicKey`
    (level 8's `l8_magickey`) opens locks for free.
  - `onEnemiesMaybeCleared()`: a room's `drop` appears only after its last
    enemy that is not a bubble and not `undying` dies. Floor `item`s are always
    there. The basement always spawns two keese, so its drop can appear.
  - Stairs room ↔ `basement` is an open connection.

## Spec
1. **New module `levels/keyorder.js`**, a pure function of one level
   definition plus the registry's `enemies`/`items` tables:
   `checkKeyOrder(L, reg) → {errors, warnings}`. No engine, no DOM.
2. **Model.** State = the set of locked doors opened so far. For a state,
   the closure is every room reachable from the entrance: open doors pass;
   locked doors pass if opened (or once a magic key is in reach); secret walls
   pass once a `bombs` item or clearable `bombs` drop is in reach; the
   boss→triforce shutter passes once the boss room is reached. Keys left =
   key sources in reached rooms − doors opened. Assume the player arrives with
   no keys and no bombs.
3. **Search every order.** From each state, if keys remain, any unopened
   locked door touching a reached room is a move (including a door whose far
   side is already reached, since the engine lets the player waste a key
   there). Explore all states (bounded at 20,000; today's maximum is 22).
4. **Errors** (fail the harness):
   - the triforce room is unreachable in every order;
   - a soft-lock: some order leaves no keys, no free door, and the triforce
     room out of reach. The message names the doors opened, in order;
   - a room no order reaches, when the layout itself (every door open) does
     reach it, and it is not only behind a bombable wall.
5. **Warnings** (reported, don't fail):
   - a `drop` in a room with nothing killable never appears;
   - rooms only behind a bombable wall in a level with no bomb source need
     bombs carried in from another dungeon;
   - the triforce room can be reached without passing through the boss room
     (a side door skips the boss shutter).
6. **Harness wiring.** `validate()` calls `checkKeyOrder` after the key count
   and adds its messages with a `key order:` prefix. The count check stays: it
   gives the plainest message for the common mistake.
7. **Tests.** `levels/keyorder.test.js` (Node's built-in `node:test`, no new
   dependency) covers each rule on small synthetic levels, plus one run of the
   harness on a temporary level file. `npm run check:keyorder` runs it; `npm
   test` and CI run it too.
8. **Docs.** `levels/API.md` (room schema notes) states the rules the check
   enforces; `CLAUDE.md` lists the new command.

Out of scope: items other than keys and bombs as gates (ladder, raft, wand…),
bombs needed to beat a bomb-only boss, keys carried between dungeons, and
fixing any level the new warnings point at.

## Acceptance
- `node levels/harness.js --all` still passes on all nine shipped levels.
- A level whose only key sits behind the only lock fails with
  `key order: triforce room … can't be reached in any order`, although the
  count check passes.
- A level with three keys and three locks where opening a dead-end door
  first strands the player fails with `key order: soft-lock — opening …`.
- A magic-key item lets a level with too few keys pass.
- A key behind a bombable wall fails without an in-level bomb source and
  passes with one.
- `node --test levels/keyorder.test.js` passes and runs in CI.
- `tools/palcheck.js`, `overworld/validate.js`, `tools/assetcheck.js` and the
  smoke test are unaffected.
