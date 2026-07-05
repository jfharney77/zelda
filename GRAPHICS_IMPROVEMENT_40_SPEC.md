# Graphics Improvement 40 — Enemy Attack Telegraphs

## Critique
Octoroks, Moblins, Zoras, and Goriyas fire on internal cooldowns with zero wind-up — projectiles appear from sprites in their neutral pose, so every shot is a surprise shot. Fair 8-bit combat is built on telegraphs: the enemy visibly *becomes dangerous* a beat before the projectile exists. This is the single biggest combat-feel gap remaining.

## Spec
1. Telegraph window: 16 frames before each shot (adjust each shooter's cooldown check to trigger a `tele:16` countdown that fires the projectile at 0 — net timing unchanged: start the countdown 16 frames earlier).
2. Per-enemy visuals during the window:
   - Octorok (overworld): inflate — draw sprite 1px wider each 4 frames via drawImage scale (14→17px), snapping back on fire. Cheeks puff.
   - Moblin (overworld): arm raise — draw the spear projectile sprite held at his hand position (static, angled by facing) during the window; it visibly leaves his hand on fire.
   - Zora (overworld): mouth flash — 2 white pixels at the head blink on alternate frames during the window.
   - Goriya (dungeon): boomerang glint — the boomerang sprite appears in his hand rotating 90°/4frames during the window.
   - Aquamentus (dungeon): already has a beep; add a 12-frame yellow-white flicker on his head pixels before each volley (palette-region swap is overkill — draw 3 yellow pixels at the head position).
3. While telegraphing, walkers stop moving (plant to shoot) — a real (small) gameplay change: state it clearly in the summary; it makes shots dodgeable and is the point.
4. No telegraph for contact-only enemies. Plugin (lN_) enemies untouched.

## Acceptance
- Each listed shooter shows its distinct wind-up; projectile spawn timing shifted earlier by 0 net frames (cooldown+16 window = old cadence).
- Shooters stand still during wind-up.
- Screenshot of each telegraph is visually distinct from the neutral pose.
