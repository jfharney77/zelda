# Graphics Improvement 37 — Scroll Transition Easing

## Critique
Screen scrolls move at brutally constant velocity for 32 frames and stop dead — cinematically, a camera pan executed by a metronome. Real hardware scrolled linearly out of necessity; we imitate the look, not the limitation. Two frames of ease at each end removes the subliminal clunk without breaking the 8-bit illusion.

## Spec
1. Both games (`updateScroll` + the scroll draw in `frame()`): replace linear `p = t/D` with an eased curve — smoothstep `p = 3u²−2u³` where `u = t/D`, but QUANTIZED to whole pixels per frame (positions already `Math.round`ed — verify no frame moves more than 12px or less than 0px, and total distance is exact).
2. Keep duration 32 frames (the ease redistributes speed, not length). If the eased midpoint speed (≈12px/frame on the 256px axis) shows visible tearing/judder in testing, lengthen to 36 frames and state it.
3. Landing settle: on the final frame, the incoming room draws at exact 0 offset — add a 2-frame "settle" where the just-arrived frame holds before player control resumes (currently control resumes the same frame; the pause is imperceptible but kills the twitch).
4. Player walk-in: during the scroll, draw Link at his clamped edge position with his walk cycle ANIMATING (stepDist doesn't advance during scroll today — advance a visual-only counter so he strides across the seam like the original, instead of statue-sliding).
5. Dungeon door-draw offsets (`drawDoors` calls with ox/oy) must use the same eased offsets — doors and walls travel together.

## Acceptance
- Scrolls visibly ease out at the end (side-by-side with old build if in doubt).
- Link's legs move while the screen carries him.
- Total scroll distance pixel-exact: no seam gap or overlap on arrival; doors track their walls.
