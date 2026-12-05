// Tests for levels/keyorder.js (the harness's key-order solvability check).
//   node --test levels/keyorder.test.js
// Synthetic levels only: none of these layouts ship in the game.
"use strict";
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { checkKeyOrder } = require('./keyorder.js');

const NOREG = { enemies:{}, items:{} };
const R = (extra) => Object.assign({ tmpl:'plain', enemies:['keese'] }, extra);
const has = (list, re) => list.some(m => re.test(m));

// A straight corridor: entrance 2,5 -> 2,4 -> boss 2,3 -> triforce 2,2.
function corridor(rooms){
  return {
    name:'TEST', entrance:'2,5', bossRoom:'2,3', triforceRoom:'2,2',
    rooms: Object.assign({
      '2,5': R({ drop:'key' }),
      '2,4': R({ lockN:true }),
      '2,3': R({ tmpl:'boss', enemies:['aquamentus'] }),
      '2,2': R({ enemies:[], item:'triforce' }),
    }, rooms || {}),
  };
}

test('a key before its door passes', () => {
  const r = checkKeyOrder(corridor(), NOREG);
  assert.deepStrictEqual(r.errors, []);
  assert.deepStrictEqual(r.warnings, []);
});

test('a key behind the only door it could open is unsolvable, though the count matches', () => {
  const L = corridor({
    '2,5': R({ lockN:true }),             // locked straight away...
    '2,4': R({ drop:'key' }),             // ...and the only key is on the other side
  });
  const r = checkKeyOrder(L, NOREG);
  assert.ok(has(r.errors, /triforce room 2,2 can't be reached in any order/), r.errors.join('\n'));
});

test('spending the first key on a dead-end door is a soft-lock', () => {
  // 3 keys for 3 locks, but the west lock leads nowhere: open it first and
  // the north key is out of reach for good.
  const L = {
    name:'TEST', entrance:'2,5', bossRoom:'2,3', triforceRoom:'2,2',
    rooms:{
      '2,5': R({ drop:'key', lockN:true }),
      '1,5': R(),
      '0,5': R({ lockN:true }),
      '0,4': R(),                                     // dead end
      '2,4': R({ drop:'key', lockN:true }),
      '2,3': R({ tmpl:'boss', enemies:['aquamentus'], drop:'key' }),
      '2,2': R({ enemies:[], item:'triforce' }),
    },
  };
  const r = checkKeyOrder(L, NOREG);
  assert.strictEqual(r.errors.length, 1, r.errors.join('\n'));
  assert.match(r.errors[0], /soft-lock — opening 0,4↔0,5 leaves 0 keys/);
});

test('wasting a key on a door into rooms already reached also counts', () => {
  // 2,4 is reachable round the side through 1,5/1,4, so its locked door from
  // 2,5 is optional; spend the one key there and the boss door stays shut.
  const L = corridor({
    '2,5': R({ drop:'key', lockN:true }),
    '1,5': R(), '1,4': R(),
    '2,4': R({ lockN:true }),
  });
  const r = checkKeyOrder(L, NOREG);
  assert.ok(has(r.errors, /soft-lock — opening 2,4↔2,5 \(both sides already reached\)/), r.errors.join('\n'));
});

test('a room no order of keys can open is reported', () => {
  // the one key goes on the boss path; the locked room past the triforce stays shut
  const L = corridor({
    '2,2': R({ enemies:[], item:'triforce', lockN:true }),
    '2,1': R({ item:'compass' }),
  });
  const r = checkKeyOrder(L, NOREG);
  assert.deepStrictEqual(r.errors, ['key order: room 2,1 can never be reached — not enough keys reachable before its door']);
});

test('a drop in a room with nothing killable never appears', () => {
  const L = corridor({ '2,5': R({ enemies:['bubble'], drop:'key' }) });
  const r = checkKeyOrder(L, NOREG);
  assert.ok(has(r.warnings, /room 2,5: drop 'key' never appears/), r.warnings.join('\n'));
  assert.ok(has(r.errors, /can't be reached in any order/), r.errors.join('\n'));
});

test('undying plugin enemies do not clear a room either', () => {
  const reg = { enemies:{ l1_ghost:{ undying:true } }, items:{} };
  const L = corridor({ '2,5': R({ enemies:['l1_ghost'], drop:'key' }) });
  assert.ok(has(checkKeyOrder(L, reg).warnings, /never appears/));
});

test('a magical key opens every lock without spending keys', () => {
  const reg = { enemies:{}, items:{ l1_mkey:{ onPickup(api){ api.player.magicKey = true; } } } };
  const L = corridor({ '2,5': R({ drop:'l1_mkey' }) });   // no plain key at all
  assert.deepStrictEqual(checkKeyOrder(L, reg).errors, []);
  assert.ok(has(checkKeyOrder(L, NOREG).errors, /can't be reached/), 'without the item it is unsolvable');
});

test('a key behind a secret wall needs a bomb source in the level', () => {
  // the corridor's only key moves to 1,5, sealed off by 1,5's bombable east wall
  const base = () => corridor({ '2,5': R(), '1,5': R({ drop:'key', secretE:true }) });
  const noBombs = checkKeyOrder(base(), NOREG);
  assert.ok(has(noBombs.errors, /can't be reached in any order/), noBombs.errors.join('\n'));
  assert.ok(has(noBombs.warnings, /room 1,5 can never be reached without bombs carried in/));

  const L = base(); L.rooms['3,5'] = R({ drop:'bombs' });
  assert.deepStrictEqual(checkKeyOrder(L, NOREG).errors, []);
});

test('the basement counts once the stairs room is reached', () => {
  const L = corridor({ '2,5': R({ tmpl:'stairs' }), basement:{ tmpl:'basement', enemies:[], item:'key' } });
  L.stairsRoom = '2,5';
  assert.deepStrictEqual(checkKeyOrder(L, NOREG).errors, []);
});

test('a lock on the boss shutter door still needs its own key', () => {
  const L = corridor({ '2,3': R({ tmpl:'boss', enemies:['aquamentus'], lockN:true }) });
  assert.ok(has(checkKeyOrder(L, NOREG).errors, /triforce room 2,2 can't be reached/));
  L.rooms['2,4'].drop = 'key';
  assert.deepStrictEqual(checkKeyOrder(L, NOREG).errors, []);
});

test('a side door into the triforce room that skips the boss is a warning', () => {
  const L = corridor({ '1,2': R(), '1,3': R(), '1,4': R() });   // 1,4 opens off 2,4 and climbs to 1,2
  const r = checkKeyOrder(L, NOREG);
  assert.deepStrictEqual(r.errors, []);
  assert.ok(has(r.warnings, /triforce room 2,2 can be reached without passing the boss room 2,3/), r.warnings.join('\n'));
  assert.ok(!has(checkKeyOrder(corridor(), NOREG).warnings, /without passing the boss/));
});

test('the harness reports key-order errors for a level file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keyorder-'));
  const file = path.join(dir, 'level9.js');
  fs.writeFileSync(file, `(function(){ GameAPI.registerLevel(9, ${JSON.stringify(corridor({
    '2,5': R({ lockN:true }), '2,4': R({ drop:'key' }),
  }))}); })();`);
  let out = '', code = 0;
  try { out = execFileSync(process.execPath, [path.join(__dirname, 'harness.js'), file], { encoding:'utf8' }); }
  catch (e){ out = e.stdout; code = e.status; }
  fs.rmSync(dir, { recursive:true, force:true });
  assert.strictEqual(code, 1, out);
  assert.match(out, /ERROR: key order: triforce room 2,2 can't be reached/);
});
