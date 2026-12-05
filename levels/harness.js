#!/usr/bin/env node
// Static validator for level plugin files.
//   node levels/harness.js level4.js            validate one level file
//   node levels/harness.js --all                validate levels/level1.js .. level9.js
//   node levels/harness.js --snapshot           print the canonical JSON of all
//                                               nine levels as loaded through
//                                               levels/api.js (tools/smoke.mjs
//                                               compares it with each game page)
// Level files register through the same levels/api.js registry the games use;
// only the runtime helpers below are stubs. The key-order solvability check
// (every order of spending keys still reaches the triforce) lives in
// levels/keyorder.js, with its tests in levels/keyorder.test.js.
"use strict";
const fs = require('fs');
const path = require('path');
const { checkKeyOrder } = require('./keyorder.js');
const LEVEL_DIR = __dirname;
const LEVEL_FILES = [1,2,3,4,5,6,7,8,9].map(n=>path.join(LEVEL_DIR, 'level'+n+'.js'));

const BUILTIN_ENEMIES = ['keese','gel','stalfos','goriya','wallmaster','rope','zol',
                         'darknut','bubble','aquamentus','dodongo','manhandla'];
const BUILTIN_ITEMS = ['map','compass','triforce','key','bombs','boomerang',
                       'magboomerang','bow','raft','heartcontainer','heart'];
const TMPLS = ['plain','blocks','boss','stairs','oldman','basement'];
const PALETTE = 'gfhkwroybmdpu.';

// fresh registry per file: re-require levels/api.js and attach runtime stubs
function loadRegistry(files){
  delete require.cache[require.resolve('./api.js')];
  for (const f of files) delete require.cache[path.resolve(f)];
  const api = require('./api.js');
  global.GameAPI = api;
  global.window = { GameAPI: api };
  api.attach({
    PAL:{}, randDir:()=> 'up', rectSolid:()=>false, overlap:()=>false,
    sfx:new Proxy({},{get:()=>()=>{}}), beep:()=>{}, toast:()=>{},
    drawSpriteAt:()=>{}, sprite:()=>{}, drawText:()=>{}, hurtPlayer:()=>{}, hurtEnemy:()=>{},
    placeItem:()=>{}, ctx:new Proxy({},{get:()=>()=>{},set:()=>true}),
    player:{}, enemies:[], projectiles:[], floorItems:[], state:{frame:0},
    LS:{}, LVL:0, keys:{},
    fireball:()=>{},
  });
  for (const f of files) require(path.resolve(f));
  return api;
}

function resolveLevelFile(f){
  if (fs.existsSync(f)) return f;
  const inDir = path.join(LEVEL_DIR, f);
  return fs.existsSync(inDir) ? inDir : f;
}

function validate(file){
const errors = [], warnings = [];
let api;
try { api = loadRegistry([file]); }
catch(e){ return { errors:['LOAD ERROR: '+e.stack], warnings }; }
const reg = api.registry;

const lvlNums = Object.keys(reg.levels);
if (lvlNums.length!==1) errors.push(`expected exactly 1 registerLevel call, got ${lvlNums.length}`);
const N = lvlNums[0], L = reg.levels[N];
const pfx = 'l'+N+'_';

if (L){
  for (const f of ['name','entrance','bossRoom','triforceRoom','rooms'])
    if (L[f]===undefined) errors.push(`level def missing '${f}'`);
  const rooms = L.rooms||{};
  const keys = Object.keys(rooms);

  // coordinates + schema
  for (const k of keys){
    const r = rooms[k];
    if (k!=='basement'){
      const m = /^([0-5]),([0-5])$/.exec(k);
      if (!m){ errors.push(`room key '${k}' not 'c,r' in 0-5 range`); continue; }
    }
    if (!TMPLS.includes(r.tmpl)) errors.push(`room ${k}: bad tmpl '${r.tmpl}'`);
    for (const t of r.enemies||[]){
      if (!BUILTIN_ENEMIES.includes(t) && !reg.enemies[t])
        errors.push(`room ${k}: unknown enemy '${t}'`);
      if (!BUILTIN_ENEMIES.includes(t) && !t.startsWith(pfx))
        errors.push(`custom enemy '${t}' must be prefixed '${pfx}'`);
    }
    for (const it of [r.item, r.drop].filter(Boolean)){
      if (!BUILTIN_ITEMS.includes(it) && !reg.items[it])
        errors.push(`room ${k}: unknown item/drop '${it}'`);
    }
    if (r.tmpl==='oldman' && (!Array.isArray(r.text)||!r.text.length))
      warnings.push(`room ${k}: oldman room without text`);
  }
  // optional per-dungeon color theme
  if (L.theme!==undefined){
    const T=L.theme;
    const THEME_KEYS=['wall','wallDark','wallLight','block','floor','grid'];
    const hexOk = v => typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
    for (const k of THEME_KEYS)
      if (!hexOk(T[k])) errors.push(`theme.${k} missing or not '#rrggbb' hex`);
    if (hexOk(T.wall) && hexOk(T.floor)){
      const lum = hex => {                       // WCAG relative luminance
        const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
          .map(v=> v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));
        return 0.2126*r+0.7152*g+0.0722*b;
      };
      const [hi,lo]=[lum(T.wall),lum(T.floor)].sort((a,b)=>b-a);
      const ratio=(hi+0.05)/(lo+0.05);
      if (ratio<2) errors.push(`theme wall/floor contrast ${ratio.toFixed(2)}:1 — need >= 2:1`);
    }
  }
  // entrance / boss / triforce
  for (const f of ['entrance','bossRoom','triforceRoom'])
    if (L[f] && !rooms[L[f]]) errors.push(`${f} '${L[f]}' not in rooms`);
  if (L.bossRoom && L.triforceRoom){
    const [bc,br]=L.bossRoom.split(',').map(Number);
    const [tc,tr]=L.triforceRoom.split(',').map(Number);
    if (!(tc===bc && tr===br-1)) errors.push('triforceRoom must be directly NORTH of bossRoom');
  }
  const tr = rooms[L.triforceRoom];
  if (tr && tr.item!=='triforce') errors.push('triforceRoom must have item:"triforce"');
  const br = rooms[L.bossRoom];
  if (br && !(br.enemies||[]).some(t=> ['aquamentus','dodongo','manhandla'].includes(t) ||
      (reg.enemies[t]&&reg.enemies[t].boss)))
    errors.push('bossRoom has no boss-flagged enemy');
  // stairs / basement
  if (L.stairsRoom){
    if (!rooms[L.stairsRoom]) errors.push(`stairsRoom '${L.stairsRoom}' not in rooms`);
    else if (rooms[L.stairsRoom].tmpl!=='stairs') errors.push('stairsRoom needs tmpl:"stairs"');
    if (!rooms.basement) errors.push('stairsRoom set but no basement room');
    else if (!rooms.basement.item) warnings.push('basement has no item');
  } else if (rooms.basement) errors.push('basement room but stairsRoom not set');
  // connectivity (grid adjacency, basement excluded)
  const grid = keys.filter(k=>k!=='basement');
  const seen = new Set([L.entrance]);
  let queue=[L.entrance];
  while(queue.length){
    const k=queue.pop(); const [c,r]=k.split(',').map(Number);
    for(const [dc,dr] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const nk=(c+dc)+','+(r+dr);
      if (rooms[nk] && !seen.has(nk)){ seen.add(nk); queue.push(nk); }
    }
  }
  for (const k of grid) if (!seen.has(k)) errors.push(`room ${k} unreachable from entrance`);
  // keys vs locks
  const locks = grid.filter(k=>rooms[k].lockN).length;
  const keyDrops = grid.filter(k=>rooms[k].drop==='key'||rooms[k].item==='key').length;
  if (keyDrops < locks) errors.push(`${locks} locked doors but only ${keyDrops} keys`);
  // key order: keys reachable before the doors they open, in every order the
  // player could spend them (levels/keyorder.js)
  const ko = checkKeyOrder(L, reg);
  errors.push(...ko.errors); warnings.push(...ko.warnings);
  if (grid.length < 8) warnings.push(`only ${grid.length} rooms — a bit small`);
}

// custom enemy / item defs
for (const [t,def] of Object.entries(reg.enemies)){
  if (!t.startsWith(pfx)) errors.push(`enemy '${t}' must be prefixed '${pfx}'`);
  if (!def.update && !['bubble'].includes(t)) warnings.push(`enemy '${t}' has no update() — it will stand still`);
  if (!def.sprite && !def.draw) errors.push(`enemy '${t}' has neither sprite nor draw()`);
  if (def.sprite && !reg.sprites[def.sprite]) errors.push(`enemy '${t}' sprite '${def.sprite}' not registered`);
  if (def.boss && def.onHurt){
    // bombs must always damage bosses
    const e={type:t, hp:def.hp||4, inv:0};
    let negated=false;
    try{ negated = def.onHurt(e, 4, 'bomb', global.GameAPI)===false; }catch(_){ /* runtime deps ok */ }
    if (negated) errors.push(`boss '${t}' negates 'bomb' damage — forbidden (soft-lock)`);
  }
}
for (const [t,def] of Object.entries(reg.items)){
  if (!t.startsWith(pfx)) errors.push(`item '${t}' must be prefixed '${pfx}'`);
  if (!def.sprite || !reg.sprites[def.sprite]) errors.push(`item '${t}' needs a registered sprite`);
}
for (const [name,rows] of Object.entries(reg.sprites)){
  if (!name.startsWith(pfx)) errors.push(`sprite '${name}' must be prefixed '${pfx}'`);
  if (!Array.isArray(rows)||!rows.length){ errors.push(`sprite '${name}' empty`); continue; }
  for (const row of rows)
    for (const ch of row)
      if (!PALETTE.includes(ch)) errors.push(`sprite '${name}' uses unknown palette char '${ch}'`);
}

return { errors, warnings };
}

const args = process.argv.slice(2);
if (!args.length){ console.error('usage: node levels/harness.js levelN.js | --all | --snapshot'); process.exit(2); }
if (args[0]==='--snapshot'){
  process.stdout.write(loadRegistry(LEVEL_FILES).snapshot()+'\n');
  process.exit(0);
}
const files = args[0]==='--all' ? LEVEL_FILES : args.map(resolveLevelFile);
let failed = 0;
for (const file of files){
  const { errors, warnings } = validate(file);
  if (files.length>1) console.log('--- '+path.relative(process.cwd(), file));
  for (const w of warnings) console.log('WARN: '+w);
  if (errors.length){
    for (const e of errors) console.log('ERROR: '+e);
    console.log('VALIDATION FAILED ('+errors.length+' errors)');
    failed++;
  } else {
    console.log('VALIDATION PASSED'+(warnings.length?` (${warnings.length} warnings)`:''));
  }
}
if (files.length>1){
  // all nine together: level numbers must be exactly 1..9, no duplicate registrations
  let nums = [];
  try { nums = loadRegistry(files).levelNumbers(); } catch(_){ /* load error already reported above */ }
  if (args[0]==='--all' && nums.join(',')!=='1,2,3,4,5,6,7,8,9'){
    console.log('ERROR: expected levels 1-9 to register, got ['+nums.join(',')+']'); failed++;
  }
  console.log(failed ? `${failed} level file(s) FAILED` : `ALL ${files.length} LEVEL FILES PASSED`);
}
process.exit(failed ? 1 : 0);
