# Graphics Improvement 35 — Boss Intro Presentation

## Critique
Walking into Aquamentus's chamber is indistinguishable from walking into a room of Keese: same scroll, same instant AI activation, fight already in progress before the player's eyes have adjusted. Bosses are the games' bosses — the room entry should announce that fact with a beat of theater before the first fireball.

## Spec
1. Dungeon only. On entering `L.bossRoom` with the boss alive: a ~90-frame intro state (`state.bossIntro` counter; gameplay frozen exactly like itemget — no updates, no damage).
2. Timeline:
   - 0–20: room draws normally but boss sprite is drawn with the black-silhouette treatment (all opaque pixels `#111` — one palette swap via PAL_SWAPS).
   - 20–28: silhouette flashes to white swap and back twice (waking).
   - 28–70: boss renders normal; name banner slides in — a dark bar (full width, 14px tall, `#111` with 1px `#f8d038` top/bottom rules) at playfield bottom with the boss name in bitmap font scale 1, centered: 'AQUAMENTUS' / 'DODONGO' / 'MANHANDLA' (add a `bossName` per level def; plugin levels may set it, default = uppercase enemy type).
   - 70–90: banner slides out; screen shake mag 1 for 8 frames (Improvement 12's shake if present; else a 1px playfield offset alternation); then gameplay unfreezes.
3. Plays once per boss per game session (flag on level state `LS.bossIntroSeen`; not on re-entry, never after boss death).
4. Enter-skip: any attack keypress after frame 30 skips to the end (respect impatient veterans).
5. Document `bossName` in `levels/API.md` (2 lines).

## Acceptance
- First boss-room entry: silhouette → wake flash → name banner → shake → fight.
- Re-entering the room skips the intro entirely; skip-key works.
- Plugin levels get a sane default banner with no plugin changes.
