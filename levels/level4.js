// Level 4 — "SNAKE" — original fan-made dungeon plugin.
// One self-contained IIFE. Uses only the global GameAPI per levels/API.md.
(function(){
'use strict';
var G = GameAPI;

/* ------------------------------------------------------------------ */
/* Sprites — all ORIGINAL pixel art, l4_ prefixed                      */
/* ------------------------------------------------------------------ */
G.registerSprites({
  // blue hopping imp — horns, folded wings, red mouth (16x12)
  l4_vire: [
    '..b..........b..',
    '..bb........bb..',
    '...bbbbbbbbbb...',
    '..bbwbbbbbbwbb..',
    '.bbbkbbbbbbkbbb.',
    'bb.bbbbbbbbbb.bb',
    'b..bbrbbbbrbb..b',
    '...bbrrrrrrbb...',
    '....bbb..bbb....',
    '....bb....bb....',
    '...bb......bb...',
    '...b........b...'
  ],
  // green dragon head on a scaled neck — yellow horns/eyes, fanged maw (16x16)
  l4_gleeok: [
    '...y........y...',
    '...yy......yy...',
    '....dddddddd....',
    '...dddddddddd...',
    '..dddddddddddd..',
    '..ddyddddddydd..',
    '..ddykddddkydd..',
    '.dddddddddddddd.',
    '.ddddrrrrrrdddd.',
    '..ddrwrrrrwrdd..',
    '...ddrrrrrrdd...',
    '....dddddddd....',
    '.....dddddd.....',
    '......dddd......',
    '......dddd......',
    '.....dddddd.....'
  ],
  // stepladder trophy — brown rails and rungs (16x10)
  l4_ladder: [
    '..hh........hh..',
    '..hh........hh..',
    '..hhhhhhhhhhhh..',
    '..hh........hh..',
    '..hh........hh..',
    '..hhhhhhhhhhhh..',
    '..hh........hh..',
    '..hh........hh..',
    '..hhhhhhhhhhhh..',
    '..hh........hh..'
  ]
});

/* ------------------------------------------------------------------ */
/* Custom enemy: l4_vire — blue imp that hops in arcs; splits on death */
/* ------------------------------------------------------------------ */
G.registerEnemy('l4_vire', {
  hp: 2,
  contactDmg: 1,
  sprite: 'l4_vire',
  init: function(e){
    e.hopT = 0;          // frames left in current hop
    e.hopDur = 34;
    e.rest = 20 + Math.random()*40;
    e.hvx = 0; e.hvy = 0;
  },
  update: function(e, api){
    if (e.stun > 0){ e.stun--; return; }
    e.t++;
    if (e.hopT <= 0){
      // grounded: crouch briefly, then leap in a loose arc toward the player
      e.rest--;
      if (e.rest <= 0){
        var dx = api.player.x - e.x, dy = api.player.y - e.y;
        var ang = Math.atan2(dy, dx) + (Math.random()-0.5)*1.6;
        var sp = 1.2 + Math.random()*0.6;
        e.hvx = Math.cos(ang)*sp;
        e.hvy = Math.sin(ang)*sp;
        e.hopDur = 30 + (Math.random()*12|0);
        e.hopT = e.hopDur;
        e.dir = e.hvx < 0 ? 'left' : 'right';
      }
    } else {
      e.hopT--;
      var nx = e.x + e.hvx, ny = e.y + e.hvy;
      if (nx < 32 || nx > 208 - e.w){ e.hvx = -e.hvx; nx = e.x + e.hvx; }
      if (ny < 32 || ny > 128 - e.h){ e.hvy = -e.hvy; ny = e.y + e.hvy; }
      if (!api.rectSolid(nx, ny, e.w, e.h)){ e.x = nx; e.y = ny; }
      else { e.hopT = 0; }
      if (e.hopT <= 0) e.rest = 22 + Math.random()*36;
    }
  },
  draw: function(e, api){
    // vertical lift sells the hop arc
    var lift = e.hopT > 0 ? Math.sin((1 - e.hopT/e.hopDur) * Math.PI) * 6 : 0;
    api.drawSpriteAt('l4_vire', e.x - 1, e.y - lift, e.dir === 'left');
  },
  onDeath: function(e, api){
    // splits into two keese, shaped exactly like the engine's own
    for (var i = 0; i < 2; i++){
      api.enemies.push({ type:'keese', x:e.x + (i?8:-8), y:e.y, w:14, h:14,
        hp:1, dir:'up', t:0, inv:20, stun:0, vx:0, vy:0, a:Math.random()*6.28 });
    }
  }
});

/* ------------------------------------------------------------------ */
/* Boss: l4_gleeok — two boss-flagged dragon heads weaving on necks,   */
/* spitting fireballs. No onHurt: bombs (and everything) always hurt.  */
/* ------------------------------------------------------------------ */
var gleeokHeads = 0;
G.registerEnemy('l4_gleeok', {
  hp: 4,
  contactDmg: 2,
  boss: true,
  sprite: 'l4_gleeok',
  init: function(e){
    e.ix = (gleeokHeads++) % 2;          // which head am I
    e.cx = e.ix ? 144 : 66;              // weave centers, top of the room
    e.cy = 54;
    e.ph = e.ix * Math.PI;               // opposite phases
    e.cool = 70 + e.ix * 45;
    e.w = 14; e.h = 14;
  },
  update: function(e, api){
    e.t++;
    if (e.stun > 0){ e.stun--; return; }
    var t = e.t * 0.03;
    e.x = e.cx + Math.sin(t + e.ph) * 38;
    e.y = e.cy + Math.sin(t*2.3 + e.ph) * 15;
    if (--e.cool <= 0){
      e.cool = 90 + Math.random()*60;
      var dx = api.player.x - e.x, dy = api.player.y - e.y;
      var m = Math.hypot(dx, dy) || 1;
      api.fireball(e.x + 7, e.y + 12, dx/m*1.6, dy/m*1.6);
    }
  },
  draw: function(e, api){
    // segmented neck reaching up to the top wall behind the head
    var nx = e.cx + 7, ny = 30;
    for (var i = 1; i <= 3; i++){
      var sx = nx + (e.x + 7 - nx) * i/4, sy = ny + (e.y - ny) * i/4;
      api.ctx.fillStyle = '#207830';
      api.ctx.fillRect(Math.round(sx)-2, Math.round(sy)+api.PLAY_Y-2, 5, 5);
    }
    api.drawSpriteAt('l4_gleeok', e.x - 1, e.y, false);
  }
});

/* ------------------------------------------------------------------ */
/* Custom item: l4_ladder — stepladder trophy                          */
/* ------------------------------------------------------------------ */
G.registerItem('l4_ladder', {
  sprite: 'l4_ladder',
  toast: 'YOU GOT THE STEPLADDER',
  onPickup: function(api){ api.player.l4_hasLadder = true; }
});

/* ------------------------------------------------------------------ */
/* Level layout — 14 rooms winding in a serpentine S up the 6x6 grid   */
/*                                                                     */
/*   row0:        T                 T = triforce                       */
/*   row1:        B  <  .  <  .     B = boss (two gleeok heads)        */
/*   row2:                    ^                                        */
/*   row3:  O  >  .  >  .  >  .     O = oldman                         */
/*   row4:  ^                                                          */
/*   row5:  .  <  .  <  .  <  E     E = entrance                       */
/* ------------------------------------------------------------------ */
G.registerLevel(4, {
  name: 'SNAKE',
  entrance: '4,5',
  bossRoom: '2,1',
  triforceRoom: '2,0',
  stairsRoom: null,
  rooms: {
    // --- tail (bottom row, west-bound) ---
    '4,5': { name:'tail-tip',  tmpl:'plain',  enemies:[] },
    '3,5': { name:'tail-a',    tmpl:'blocks', enemies:['keese','keese','keese'], drop:'key' },
    '2,5': { name:'tail-b',    tmpl:'plain',  enemies:['zol','zol','l4_vire'], drop:'key' },
    '1,5': { name:'tail-bend', tmpl:'blocks', enemies:['l4_vire','l4_vire','keese'], drop:'bombs', lockN:true },
    // --- first climb ---
    '1,4': { name:'gullet',    tmpl:'plain',  enemies:['keese','keese','zol','zol'], drop:'key', lockN:true },
    // --- belly (middle row, east-bound) ---
    '1,3': { name:'sage',      tmpl:'oldman', enemies:[],
             text:['TWO HEADS WEAVE AS ONE STORM.','WHERE THEY CROSS, LET THUNDER BLOOM.'] },
    '2,3': { name:'belly-a',   tmpl:'blocks', enemies:['l4_vire','l4_vire','zol'], item:'map' },
    '3,3': { name:'belly-b',   tmpl:'plain',  enemies:['l4_vire','keese','keese','bubble'], drop:'l4_ladder' },
    '4,3': { name:'belly-c',   tmpl:'blocks', enemies:['keese','keese','keese'], item:'compass' },
    // --- second climb ---
    '4,2': { name:'throat',    tmpl:'plain',  enemies:['l4_vire','l4_vire','zol'], drop:'bombs', lockN:true },
    // --- neck (top row, west-bound to the boss) ---
    '4,1': { name:'neck-a',    tmpl:'blocks', enemies:['keese','keese','keese','keese','bubble'] },
    '3,1': { name:'neck-b',    tmpl:'plain',  enemies:['l4_vire','l4_vire','l4_vire'] },
    '2,1': { name:'boss',      tmpl:'boss',   enemies:['l4_gleeok','l4_gleeok'] },
    '2,0': { name:'triforce',  tmpl:'plain',  enemies:[], item:'triforce' }
  }
});

})();
