# Graphics Improvement 39 — Beam-Ready Blade Shimmer

## Critique
The sword beam fires only at full hearts — the game's most important conditional power — and NOTHING on screen tells you whether you currently have it. Players check the HUD, do heart math, and still get surprised. The sword itself should advertise its charge, exactly as the classics did with palette-cycled blades.

## Spec
1. Both games. Condition: `player.hp === player.maxhp` and mode==='play'.
2. Idle indicator (no swing in progress): every 48 frames, a single glint travels Link's body — 2 white pixels that flash at his sword-hand position for 4 frames (per facing offsets; reuse the blade-origin offsets from the Improvement-2 pose work). Subtle: 4 frames out of 48.
3. Swing indicator: while `player.atk>0` at full health, the blade renders with a 2-frame color cycle — steel `#c0c0d8` alternating with pale-cyan `#c0e8ff` every 2 frames, and the diamond tip gets 1 extra white pixel. At non-full health the blade stays plain steel (current rendering).
4. Transition beat: at the moment hp becomes full (heart pickup, heart container, fairy-equivalents), play a 12-frame charge flash — the blade glint fires immediately plus 3 rising white sparks from Link's hand (communicates "beam back online" the instant it happens; pairs with the Improvement-24 heart absorb).
5. Losing full health mid-swing: keep the cycle for the current swing (don't flicker off mid-frame); next swing renders plain.

## Acceptance
- Full-health Link glints periodically; his swings visibly shimmer; the beam still fires as before.
- One half-heart of damage kills the shimmer on the next swing.
- Refilling to full produces the charge flash exactly once per refill.
