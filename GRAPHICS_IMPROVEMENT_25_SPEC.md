# Graphics Improvement 25 — Low-Health Visual Alarm

## Critique
At half a heart the game looks identical to full health except for small red shapes in the HUD's corner — peripheral vision gets nothing. The original solved this with an insistent beep; a visual channel is kinder and more atmospheric. Danger should be readable from the playfield itself.

## Spec
1. Danger state: `player.hp <= 2` (one heart or less), both games, mode==='play' only.
2. HUD hearts: the remaining filled heart(s) pulse — alternate normal red `#f83800` and bright `#f87858` every 16 frames (in sync with beep timing if the classic low-health beep is ever added; pick (frame>>4)%2).
3. Playfield edge tinge: a 4px-wide dark-red frame around the playfield only (not HUD), drawn as 4 thin rects at ~30% intensity (fixed color `rgba(96,0,0,0.3)` is acceptable here as an overlay, or a solid dark red `#380808` 1px line plus 3px of stepped darker reds for palette purity — implementer's choice, state it), pulsing with the same 16-frame cycle (visible on the "on" phase only).
4. Subtlety guard: the tinge must not obscure tiles — max 4px intrusion, never animated faster than the 16-frame cycle, and absent in all non-play modes (dying has its own treatment).
5. Clears instantly when healed above 2 hp.

## Acceptance
- At 1 heart: pulsing heart + breathing red border, both games.
- Screenshot at full health is pixel-identical to before this change.
- No overlap/conflict with the dying sequence's red flash.
