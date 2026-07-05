# Graphics Improvement 36 — Triforce Assembly on the Win Screen

## Critique
The win screen shows one static Triforce scaling gently while random pixels twinkle — after the player collected multiple *fragments* across multiple labyrinths. The fiction says "you assembled something"; the screen shows one pre-assembled prop. The payoff moment of the whole game should literally show the pieces coming together.

## Spec
1. Dungeon only (`index.html` `drawWin()`), driven by a frame counter from win-screen entry (`state.winT`).
2. Assembly sequence (~240 frames):
   - 0–40: black screen; N golden triangle fragments (N = number of completed levels; currently up to 9 with plugins — read from how many `state.lvls[n]` have their triforce taken, min 3 cap 9 arranged appropriately) fly in from screen edges along straight stepped paths toward center slots of a large triforce silhouette (subdivided triangle grid).
   - 40–60: each fragment snaps into its slot with a 4-frame white flash per landing, staggered.
   - 60–90: assembled triforce pulses white→gold twice, then the existing gentle scale-breathing takes over.
   - 90+: current text/sparkles render as today (converted coordinates if needed).
3. Fragment art: reuse/scale the existing `triforce` sprite at half size for fragments; the assembled figure is drawn procedurally (large triangle outline + golden fill in stepped rows) or as one new large sprite — implementer's choice, state it.
4. Skip: Enter before frame 90 completes the assembly instantly (jump to 90), second Enter exits to title as today.
5. Nothing else on the win flow changes (music/sfx timing preserved).

## Acceptance
- Win screen shows fragments flying in, snapping, flashing, then the familiar breathing triforce.
- Fragment count reflects completed levels.
- Enter-skip and exit-to-title both work.
