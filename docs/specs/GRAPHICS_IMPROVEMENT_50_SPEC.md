# Graphics Improvement 50 — Region Name Banners

## Critique
The overworld has real regions — northern peaks, a graveyard, lost woods, a great lake, the southern coast — and the game never names them. Players navigate 128 screens with no vocabulary for where they are or where they've been. A name banner on first entry to each region converts anonymous tile fields into *places*, at the cost of a lookup table and a text draw the bitmap font already makes beautiful.

## Spec
1. Overworld only. Region table in the engine (original names; screen-rect → name):
   - rows 0–1: 'THE NORTHERN PEAKS'; row 0 cols 2–4 override: 'SILENT GRAVES'
   - row 2 + row 3 cols 0–5: 'RIVERWOOD'
   - row 3 cols 11–15 + rows 1–2 cols 12–15: 'THE DRY BASIN'
   - row 4: 'THE OPEN FIELD'
   - row 5 cols 0–5 + row 6 cols 0–3: 'THE LOST WOODS'
   - rows 5–6 cols 9–12: 'THE GREAT LAKE'
   - row 7 (all) + row 6 cols 4–8: 'THE SOUTHERN COAST'
   - anything unmatched: no banner. First matching rule wins; keep the table data-driven (array of {x0,y0,x1,y1,name}).
2. On entering a screen whose region differs from the previous screen's region AND hasn't been announced this session (`state.regionsSeen` set): banner — region name in bitmap font scale 1, gold `#f8d038`, centered horizontally ~20px below the HUD on a fitted dark backing bar (`#111`, text width + 8px, 11px tall), sliding down 4px over 8 frames, holding 90, fading via 3-step dismantle (backing → text dim → gone).
3. Suppress during scroll (queue until the scroll lands), during enter/dying modes, and on the very first frame of a new game for the start region — EXCEPT show 'THE SOUTHERN COAST' once ~30 frames after gameplay begins (a quiet arrival beat).
4. Banner never overlaps toasts: if a toast is live, delay the banner until it clears.

## Acceptance
- First entry to each region shows its banner once per session; re-entry is silent.
- Banner yields to toasts and transitions; never draws mid-scroll.
- Table covers all 128 screens with no dead zones (node-check the rects' union).
