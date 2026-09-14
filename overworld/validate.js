// node overworld/validate.js — checks map data against SPEC.md
"use strict";
global.window = {};
const path = require('path');
const errs = [];
for (let r = 0; r < 8; r++) {
  try { require(path.join(__dirname, 'row' + r + '.js')); }
  catch (e) { errs.push('row' + r + '.js: ' + e.message); }
}
try { require(path.join(__dirname, 'tiles.js')); } catch (e) { errs.push('tiles.js: ' + e.message); }
try { require(path.join(__dirname, 'enemies.js')); } catch (e) { errs.push('enemies.js: ' + e.message); }

const LEGAL = new Set('.spBDCTRWGArF'.split(''));
const WALK = new Set('.spBDC'.split(''));
const ENAMES = new Set(['octorok','moblin','tektite','leever','peahat','zora']);
const ROWS_D = window.OW_ROWS || {};

function walkable(scr, x, y) { return WALK.has(scr.map[y][x]); }

for (let sr = 0; sr < 8; sr++) {
  const row = ROWS_D[sr];
  if (!row) { errs.push('missing OW_ROWS[' + sr + ']'); continue; }
  if (row.length !== 16) errs.push('row ' + sr + ': ' + row.length + ' screens (want 16)');
  for (let sc = 0; sc < Math.min(16, row.length); sc++) {
    const s = row[sc], id = '(' + sc + ',' + sr + ')';
    if (!s || !Array.isArray(s.map)) { errs.push(id + ': no map'); continue; }
    if (s.map.length !== 11) { errs.push(id + ': ' + s.map.length + ' rows'); continue; }
    let bad = false;
    for (const line of s.map) {
      if (typeof line !== 'string' || line.length !== 16) { errs.push(id + ': bad line len'); bad = true; break; }
      for (const ch of line) if (!LEGAL.has(ch)) { errs.push(id + ': illegal char "' + ch + '"'); bad = true; break; }
      if (bad) break;
    }
    if (bad) continue;
    // mandated openings
    if (sr === 0) { if ([...s.map[0]].some(c => WALK.has(c))) errs.push(id + ': top map edge not sealed'); }
    else if (!walkable(s,7,0) || !walkable(s,8,0)) errs.push(id + ': top opening (7,0)/(8,0) blocked');
    if (sr === 7) { if ([...s.map[10]].some(c => WALK.has(c))) errs.push(id + ': bottom map edge not sealed'); }
    else if (!walkable(s,7,10) || !walkable(s,8,10)) errs.push(id + ': bottom opening blocked');
    if (sc === 0) { if (s.map.some(l => WALK.has(l[0]))) errs.push(id + ': west map edge not sealed'); }
    else if (!walkable(s,0,5) || !walkable(s,1,5)) errs.push(id + ': west opening blocked');
    if (sc === 15) { if (s.map.some(l => WALK.has(l[15]))) errs.push(id + ': east map edge not sealed'); }
    else if (!walkable(s,15,5) || !walkable(s,14,5)) errs.push(id + ': east opening blocked');
    // flood fill from any mandated opening: all walkable tiles reachable
    const seeds = [];
    if (sr !== 0) seeds.push([7,0],[8,0]);
    if (sr !== 7) seeds.push([7,10],[8,10]);
    if (sc !== 0) seeds.push([0,5],[1,5]);
    if (sc !== 15) seeds.push([15,5],[14,5]);
    const seen = new Set();
    const q = seeds.filter(([x,y]) => walkable(s,x,y));
    for (const [x,y] of q) seen.add(x+','+y);
    while (q.length) {
      const [x,y] = q.pop();
      for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx=x+dx, ny=y+dy;
        if (nx<0||nx>15||ny<0||ny>10) continue;
        const k=nx+','+ny;
        if (seen.has(k) || !walkable(s,nx,ny)) continue;
        seen.add(k); q.push([nx,ny]);
      }
    }
    let walkCount=0, unreached=0;
    for (let y=0;y<11;y++) for (let x=0;x<16;x++) if (walkable(s,x,y)) { walkCount++; if (!seen.has(x+','+y)) unreached++; }
    if (unreached>0) errs.push(id + ': ' + unreached + '/' + walkCount + ' walkable tiles unreachable from openings');
    // enemies
    for (const e of (s.enemies||[])) if (!ENAMES.has(e)) errs.push(id + ': unknown enemy "' + e + '"');
    if ((s.enemies||[]).includes('zora') && !s.map.some(l=>l.includes('W'))) errs.push(id + ': zora but no water');
    if (s.dungeon && !s.map.some(l=>l.includes('D'))) errs.push(id + ': dungeon flag but no D tile');
    if (s.map.some(l=>l.includes('D')) && !s.dungeon) errs.push(id + ': D tile but no dungeon flag');
  }
}
// world markers
const need = [[7,3,1],[12,3,2],[4,7,3]];
for (const [c,r,n] of need) {
  const s = ROWS_D[r] && ROWS_D[r][c];
  if (!s || s.dungeon !== n) errs.push('dungeon ' + n + ' missing at (' + c + ',' + r + ')');
}
// every dungeon mouth must lead to a labyrinth registered through levels/api.js
// (the same level files index.html and dungeon3d.html load)
try {
  const api = require(path.join(__dirname, '..', 'levels', 'api.js'));
  global.GameAPI = api;
  for (let n = 1; n <= 9; n++) require(path.join(__dirname, '..', 'levels', 'level' + n + '.js'));
  for (let sr = 0; sr < 8; sr++) for (const s of (ROWS_D[sr] || []))
    if (s && s.dungeon && !api.registry.levels[s.dungeon])
      errs.push('dungeon mouth ' + s.dungeon + ' has no registered level in levels/');
} catch (e) { errs.push('levels/: ' + e.message); }
if (!(ROWS_D[7] && ROWS_D[7][7] && ROWS_D[7][7].start)) errs.push('start screen (7,7) not marked');
// tiles + enemies presence
for (const c of LEGAL) if (!(window.OW_TILES||{})[c]) errs.push('OW_TILES missing "' + c + '"');
for (const n of ENAMES) if (!(window.OW_ENEMIES||{})[n]) errs.push('OW_ENEMIES missing ' + n);

if (errs.length) { console.log('FAIL (' + errs.length + '):'); for (const e of errs) console.log(' - ' + e); process.exit(1); }
console.log('OK: 128 screens, tiles, and enemies all valid.');
