// levels/keyorder.js — key-order solvability check for one level definition.
//
// The harness's older key check only counts: `key` drops >= `lockN` flags.
// That passes a level whose keys sit behind the very doors they open, and it
// cannot see a soft-lock where the player spends the last key on the wrong
// door. This module plays the level as a small state machine instead:
//
//   state   = the set of locked doors opened so far
//   closure = every room walkable from the entrance in that state
//   keys    = key sources in reached rooms - doors opened
//   move    = spend one key on any locked door touching a reached room
//
// and searches every order of opening doors. See
// docs/specs/2026-12-03_1657_KEY_ORDER_SOLVABILITY_SPEC.md for the rules it
// models (and the ones it deliberately does not).
//
// Pure function of the level data: no engine, no DOM. Used by
// levels/harness.js and tested by levels/keyorder.test.js.
"use strict";

// enemies that never die and never hold a room's drop back (engine:
// onEnemiesMaybeCleared ignores 'bubble' and plugin enemies with undying:true)
function killable(type, enemyDefs){
  if (type === 'bubble') return false;
  const def = enemyDefs[type];
  return !(def && def.undying);
}

// does picking this item up set player.magicKey? (levels/API.md: the engine
// flag that opens every locked door without spending keys)
function grantsMagicKey(type, itemDefs){
  const def = itemDefs[type];
  if (!def || typeof def.onPickup !== 'function') return false;
  const player = {};
  try { def.onPickup({ player }); } catch(_){ /* runtime deps: not a magic key we can prove */ }
  return player.magicKey === true;
}

// One level's door graph and pickups.
function buildModel(L, reg){
  const rooms = L.rooms || {};
  const enemyDefs = (reg && reg.enemies) || {};
  const itemDefs = (reg && reg.items) || {};
  const notes = [];   // warnings found while building

  const grid = Object.keys(rooms).filter(k => k !== 'basement' && /^[0-5],[0-5]$/.test(k));
  const all = grid.slice();
  if (rooms.basement && L.stairsRoom && rooms[L.stairsRoom]) all.push('basement');

  // what each room yields once reached
  const src = {};
  for (const k of all){
    const r = rooms[k];
    // the basement always spawns two keese (index.html enterRoom), so its drop can appear
    const canClear = k === 'basement' ||
      (r.enemies || []).some(t => killable(t, enemyDefs));
    const got = [];
    if (r.item) got.push(r.item);
    if (r.drop){
      if (canClear) got.push(r.drop);
      else notes.push(`room ${k}: drop '${r.drop}' never appears — no enemy here can be killed to clear the room`);
    }
    src[k] = {
      keys: got.filter(t => t === 'key').length,
      bombs: got.includes('bombs'),
      magic: got.some(t => grantsMagicKey(t, itemDefs)),
    };
  }

  // edges, with the engine's doorState precedence: secret > locked > boss shutter > open
  const edges = [];
  const has = k => grid.includes(k);
  for (const k of grid){
    const [c, r] = k.split(',').map(Number);
    const n = c + ',' + (r - 1), e = (c + 1) + ',' + r;
    if (has(n)){
      const ed = { a:k, b:n, id:[k, n].sort().join('~'), kind:'open', boss:false };
      if (rooms[k].secretN) ed.kind = 'secret';
      else if (rooms[k].lockN) ed.kind = 'locked';
      if (ed.kind !== 'secret' && k === L.bossRoom && n === L.triforceRoom) ed.boss = true;
      edges.push(ed);
    }
    if (has(e)){
      const ed = { a:k, b:e, id:[k, e].sort().join('~'), kind:'open', boss:false };
      if (rooms[k].secretE) ed.kind = 'secret';
      edges.push(ed);
    }
  }
  if (all.includes('basement'))
    edges.push({ a:L.stairsRoom, b:'basement', id:L.stairsRoom + '~basement', kind:'open', boss:false });

  return { L, rooms, all, src, edges, notes };
}

// Rooms reachable with the given locks opened. Bombs and the magic key are
// found along the way, so loop until nothing changes.
function closure(M, opened){
  const reached = new Set([M.L.entrance]);
  let bombs = false, magic = false, grew = true;
  while (grew){
    grew = false;
    for (const k of reached){ if (M.src[k].bombs) bombs = true; if (M.src[k].magic) magic = true; }
    for (const ed of M.edges){
      const inA = reached.has(ed.a), inB = reached.has(ed.b);
      if (inA === inB) continue;
      if (ed.kind === 'secret' && !bombs) continue;
      if (ed.kind === 'locked' && !opened.has(ed.id) && !magic) continue;
      if (ed.boss && !reached.has(M.L.bossRoom)) continue;   // shutter opens when the boss dies
      reached.add(inA ? ed.b : ed.a); grew = true;
    }
  }
  let keys = 0;
  for (const k of reached) keys += M.src[k].keys;
  // locked doors the player can walk up to and spend a key on, including
  // doors whose far side is already reached (the engine lets you waste a key)
  const frontier = magic ? [] : M.edges.filter(ed =>
    ed.kind === 'locked' && !opened.has(ed.id) && (reached.has(ed.a) || reached.has(ed.b)));
  return { reached, bombs, magic, keysLeft: keys - opened.size, frontier };
}

const MAX_STATES = 20000;   // 2^locks states at most; nine-level max today is 5 locks

// Search every key order. Returns { solvable, everReached, deadEnd, wasteful,
// bestReached, states, truncated }.
function search(M){
  const goal = M.L.triforceRoom;
  const seen = new Map();
  const everReached = new Set();
  let solvable = false, deadEnd = null, bestReached = null, truncated = false;

  const stack = [{ opened:new Set(), path:[] }];
  while (stack.length){
    const { opened, path } = stack.pop();
    const sig = [...opened].sort().join('|');
    if (seen.has(sig)) continue;
    if (seen.size >= MAX_STATES){ truncated = true; break; }
    const c = closure(M, opened);
    seen.set(sig, c);
    for (const k of c.reached) everReached.add(k);
    if (!bestReached || c.reached.size > bestReached.size) bestReached = c.reached;
    // walking into the triforce room doesn't end the level until the pickup,
    // so keep exploring from here: rooms past it still count as reachable
    const atGoal = c.reached.has(goal);
    if (atGoal) solvable = true;
    const moves = c.keysLeft > 0 ? c.frontier : [];
    if (!moves.length && !atGoal){
      // stuck short of the triforce. Prefer reporting a path that wasted no key
      // on a door into already-explored rooms: that one is a pure layout bug.
      const wasteful = path.some(p => p.waste);
      if (!deadEnd || (deadEnd.wasteful && !wasteful) ||
          (deadEnd.wasteful === wasteful && path.length < deadEnd.path.length))
        deadEnd = { path, reached:c.reached, keysLeft:c.keysLeft, frontier:c.frontier, wasteful };
      continue;
    }
    for (const ed of moves){
      const next = new Set(opened); next.add(ed.id);
      const waste = c.reached.has(ed.a) && c.reached.has(ed.b);
      stack.push({ opened:next, path:path.concat([{ id:ed.id, waste }]) });
    }
  }
  return { solvable, everReached, deadEnd, bestReached, states:seen.size, truncated };
}

const door = id => id.replace('~', '↔');
function describePath(path){
  return path.length ? 'opening ' + path.map(p => door(p.id) + (p.waste ? ' (both sides already reached)' : '')).join(', then ')
                     : 'opening no door';
}

// The check. Returns { errors, warnings } in the harness's message style.
function checkKeyOrder(L, reg){
  const errors = [], warnings = [];
  if (!L || !L.rooms || !L.rooms[L.entrance] || !L.rooms[L.triforceRoom]) return { errors, warnings };
  const M = buildModel(L, reg);
  warnings.push(...M.notes);
  const S = search(M);
  if (S.truncated) warnings.push(`key-order search stopped after ${S.states} states — too many locked doors to check every order`);

  // secret walls that no in-level bomb source opens: the rooms behind them need
  // bombs carried in from another dungeon (a fresh save starts with none)
  const anyBombs = M.all.some(k => M.src[k].bombs);
  const secretOnly = !anyBombs && M.edges.some(e => e.kind === 'secret');

  if (!S.solvable){
    errors.push(`key order: triforce room ${L.triforceRoom} can't be reached in any order of opening doors ` +
      `(best case reaches ${S.bestReached.size} of ${M.all.length} rooms)`);
  }
  // the same level with every door open and bombs in hand
  const allOpen = Object.assign({}, M, {
    src: Object.fromEntries(M.all.map(k => [k, Object.assign({}, M.src[k], { bombs:true, magic:true })])),
  });
  // rooms the layout itself cuts off are the connectivity check's job, not this one's
  const walkable = closure(allOpen, new Set()).reached;
  for (const k of M.all){
    if (S.everReached.has(k) || !walkable.has(k)) continue;
    const msg = `key order: room ${k} can never be reached`;
    if (secretOnly && M.edges.some(e => e.kind === 'secret' && (e.a === k || e.b === k)))
      warnings.push(`${msg} without bombs carried in — no 'bombs' item or drop in this level`);
    else if (S.solvable) errors.push(`${msg} — not enough keys reachable before its door`);
  }
  if (S.solvable && S.deadEnd){
    const d = S.deadEnd;
    errors.push(`key order: soft-lock — ${describePath(d.path)} leaves ${d.keysLeft} keys with ` +
      `${d.frontier.length} locked door(s) left and the triforce room ${L.triforceRoom} out of reach`);
  }
  // the boss shutter only guards the triforce room's south door: a side door
  // into the triforce room lets the player skip the boss (and every key)
  if (L.bossRoom && L.bossRoom !== L.entrance){
    const noBoss = Object.assign({}, allOpen, {
      edges: M.edges.filter(e => e.a !== L.bossRoom && e.b !== L.bossRoom),
    });
    if (closure(noBoss, new Set()).reached.has(L.triforceRoom))
      warnings.push(`key order: triforce room ${L.triforceRoom} can be reached without passing the boss room ${L.bossRoom}`);
  }
  return { errors, warnings, states:S.states };
}

module.exports = { checkKeyOrder, buildModel, closure, search };
