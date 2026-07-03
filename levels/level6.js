// Level 6 — "DRAGON" — original fan-made dungeon plugin.
// All pixel art and text are original. IIFE, plain browser JS.
(function(){
'use strict';

/* ---------------------------------------------------------------- sprites */
GameAPI.registerSprites({

  // robed teleporting sorcerer (16x14): red robe, shadowed face
  l6_wizzrobe:[
    '.....rrrrrr.....',
    '....rrrrrrrr....',
    '...rrkkkkkkrr...',
    '...rkkwkkwkkr...',
    '...rrkkkkkkrr...',
    '....rrkkkkrr....',
    '...rrrrrrrrrr...',
    '..rrryrrrryrr...',
    '..rrrrrrrrrrrr..',
    '.rrrrrrrrrrrrr..',
    '.rrrrrrrrrrrrrr.',
    '.rrr.rrrrrr.rrr.',
    '.rr...rrrr...rr.',
    '......rrrr......'
  ],

  // hopping red imp (16x12)
  l6_vire:[
    '.rr..........rr.',
    '..rr........rr..',
    '...rrrrrrrrrr...',
    '..rrkkrrrrkkrr..',
    '..rrkwrrrrwkrr..',
    '...rrrrrrrrrr...',
    '...rrwwrrwwrr...',
    '....rrrrrrrr....',
    '...rrr.rr.rrr...',
    '..rr...rr...rr..',
    '..r....rr....r..',
    '.......rr.......'
  ],

  // armored crab boss, eye OPEN (28x18)
  l6_gohma_open:[
    '........dddddddddddd........',
    '......ddoooooooooooodd......',
    '....ddoooooooooooooooodd....',
    '...dooooddoooooooodooood....',
    '..doooooooooooooooooooood...',
    '..doooooooodddddoooooooood..',
    '.dooooooodwwwwwwwdooooooood.',
    '.doooooodwwwkkkwwwdoooooood.',
    'ddooooooodwwkkkwwdooooooodd.',
    'd.dooooooodwwwwwdoooooood.d.',
    'd..doooooooodddoooooooood..d',
    'd..ddooooooooooooooooodd...d',
    'd.dd.doooooooooooooood.dd.d.',
    'ddd...ddoooooooooooodd...ddd',
    'dd.....d.dooodddooo.d.....dd',
    'd.....dd..dd...dd..dd.....d.',
    '......d....d....d....d......',
    '.....dd...dd....dd...dd.....'
  ],

  // armored crab boss, eye CLOSED (28x18)
  l6_gohma_closed:[
    '........dddddddddddd........',
    '......ddoooooooooooodd......',
    '....ddoooooooooooooooodd....',
    '...dooooddoooooooodooood....',
    '..doooooooooooooooooooood...',
    '..doooooooodddddoooooooood..',
    '.dooooooodoooooooodoooooood.',
    '.doooooodddddddddddooooood..',
    'ddooooooooddddddddooooooodd.',
    'd.doooooooooddddooooooood.d.',
    'd..dooooooooooooooooooood..d',
    'd..ddooooooooooooooooodd...d',
    'd.dd.doooooooooooooood.dd.d.',
    'ddd...ddoooooooooooodd...ddd',
    'dd.....d.dooodddooo.d.....dd',
    'd.....dd..dd...dd..dd.....d.',
    '......d....d....d....d......',
    '.....dd...dd....dd...dd.....'
  ],

  // wizard's rod trophy (12x12): blue shaft, yellow star tip
  l6_wand:[
    '..........yy',
    '.........yyy',
    '........yyby',
    '.......bby..',
    '......bb....',
    '.....bb.....',
    '....bb......',
    '...bb.......',
    '..bb........',
    '.bb.........',
    'bb..........',
    'b...........'
  ]
});

/* ------------------------------------------------------------ helper */
function clamp(v,a,b){ return v<a?a : v>b?b : v; }

/* --------------------------------------------------------- l6_wizzrobe */
// Teleporting sorcerer: hidden ~90 frames (parked off-screen at -99 so
// nothing can hit it), then materializes at a random open floor tile,
// fires a fast magic bolt at the player, lingers ~60 frames, vanishes.
GameAPI.registerEnemy('l6_wizzrobe', {
  hp:2,
  contactDmg:1,
  sprite:'l6_wizzrobe',
  init(e, api){
    e.l6_ph = 'hide';
    e.l6_tm = 60 + Math.floor(Math.random()*60);
    e.l6_fired = false;
    e.x = -99; e.y = -99;              // untouchable while vanished
  },
  update(e, api){
    e.t++;
    e.l6_tm--;
    if (e.l6_ph === 'hide'){
      if (e.l6_tm <= 0){
        // pick a random open spot away from the player
        let px = 7*api.TILE+1, py = 5*api.TILE+1;
        for (let i=0; i<40; i++){
          const tx = 2 + Math.floor(Math.random()*12);   // tiles 2..13
          const ty = 2 + Math.floor(Math.random()*7);    // tiles 2..8
          const cx = tx*api.TILE+1, cy = ty*api.TILE+1;
          if (api.rectSolid(cx, cy, 14, 14)) continue;
          if (Math.hypot(cx-api.player.x, cy-api.player.y) < 40) continue;
          px = cx; py = cy; break;
        }
        e.x = px; e.y = py;
        e.l6_ph = 'show';
        e.l6_tm = 60;
        e.l6_fired = false;
        api.beep(760, 0.07, 'square', 0.12, -300);
      }
    } else { // 'show'
      if (!e.l6_fired && e.l6_tm <= 45){
        e.l6_fired = true;
        const dx = api.player.x - e.x, dy = api.player.y - e.y;
        const m = Math.hypot(dx, dy) || 1;
        api.projectiles.push({ who:'enemy', type:'l6_bolt',
          x:e.x+6, y:e.y+5, vx:dx/m*3, vy:dy/m*3, w:4, h:4 });
        api.beep(1100, 0.05, 'square', 0.14, -500);
      }
      if (e.l6_tm <= 0){
        e.l6_ph = 'hide';
        e.l6_tm = 90;
        e.x = -99; e.y = -99;
      }
    }
  },
  onHurt(e, dmg, src, api){
    if (e.l6_ph !== 'show') return false;  // not a boss; safe to negate
  }
});

/* ------------------------------------------------------------- l6_vire */
// Red imp that hops in arcs; splits into two keese on death.
GameAPI.registerEnemy('l6_vire', {
  hp:2,
  contactDmg:1,
  sprite:'l6_vire',
  init(e, api){
    e.l6_hop = 0;          // frames left in current hop
    e.l6_dur = 1;          // total length of current hop
    e.l6_rest = 20 + Math.floor(Math.random()*20);
    e.l6_by = e.y;         // baseline y of the arc
  },
  update(e, api){
    e.t++;
    if (e.l6_rest > 0){ e.l6_rest--; return; }
    if (e.l6_hop <= 0){
      // launch a new hop, roughly toward the player with some wobble
      const dx = api.player.x - e.x, dy = api.player.y - e.y;
      const ang = Math.atan2(dy, dx) + (Math.random()-0.5)*1.6;
      e.l6_dur = 30 + Math.floor(Math.random()*18);
      e.l6_hop = e.l6_dur;
      e.vx = Math.cos(ang)*1.2;
      e.vy = Math.sin(ang)*0.9;
      e.dir = e.vx < 0 ? 'left' : 'right';
      e.l6_by = e.y;
    }
    e.l6_hop--;
    const p = 1 - e.l6_hop / e.l6_dur;              // 0..1 through the hop
    const arc = Math.sin(p * Math.PI) * 10;          // arc height
    const nx = clamp(e.x + e.vx, 34, 206);
    if (!api.rectSolid(nx, e.y, e.w, e.h)) e.x = nx;
    const nby = clamp(e.l6_by + e.vy, 34, 126);
    if (!api.rectSolid(e.x, nby, e.w, e.h)) e.l6_by = nby;
    e.y = e.l6_by - arc;
    if (e.l6_hop <= 0){
      e.y = e.l6_by;
      e.l6_rest = 22 + Math.floor(Math.random()*18);
    }
  },
  onDeath(e, api){
    for (let i=0; i<2; i++){
      api.enemies.push({ type:'keese',
        x: clamp(e.x + (i? 10 : -10), 34, 206),
        y: clamp(e.y, 34, 126),
        w:14, h:14, hp:1, dir:'up', t:0, inv:20, stun:0,
        vx:0, vy:0, a:Math.random()*6.28 });
    }
  }
});

/* ------------------------------------------------------------ l6_gohma */
// Giant armored crab. Skitters side to side across the top of the room,
// spits fireballs. Its single eye blinks: ~120 frames CLOSED (sword/beam/
// boomerang negated), ~60 frames OPEN (hits land). Bombs ALWAYS hurt it.
function l6_eyeOpen(e){ return ((e.t||0) % 180) >= 120; }

GameAPI.registerEnemy('l6_gohma', {
  hp:6,
  contactDmg:2,
  boss:true,
  init(e, api){
    e.w = 28; e.h = 18;
    e.x = 60; e.y = 40;
    e.l6_sx = 1;
  },
  update(e, api){
    e.t++;
    // skitter across the top of the room
    e.x += e.l6_sx * (l6_eyeOpen(e) ? 0.8 : 1.4);
    if (e.x < 36){ e.x = 36; e.l6_sx = 1; }
    if (e.x > 178){ e.x = 178; e.l6_sx = -1; }
    e.y = 40 + Math.sin(e.t/17) * 4;
    // spit fireballs at the player
    if (e.t % 72 === 0){
      const dx = (api.player.x+8) - (e.x+14), dy = (api.player.y+8) - (e.y+14);
      const m = Math.hypot(dx, dy) || 1;
      api.fireball(e.x+11, e.y+14, dx/m*1.8, dy/m*1.8);
    }
  },
  draw(e, api){
    api.drawSpriteAt(l6_eyeOpen(e) ? 'l6_gohma_open' : 'l6_gohma_closed',
                     e.x, e.y);
  },
  onHurt(e, dmg, src, api){
    if (src === 'bomb') return;          // bombs ALWAYS damage the boss
    if (!l6_eyeOpen(e)) return false;    // shell deflects while eye is shut
  }
});

/* ---------------------------------------------------------------- item */
GameAPI.registerItem('l6_wand', {
  sprite:'l6_wand',
  toast:'YOU GOT THE WIZARDS ROD',
  onPickup(api){ api.player.l6_hasWand = true; }
});

/* --------------------------------------------------------------- level */
// Dragon silhouette on the 6x6 grid (13 rooms + basement):
//
//   col:  0 1 2 3 4 5
//  row0:  . . T H . .    T=triforce  H=head (2x2 head bulge at top)
//  row1:  . . B H . .    B=boss
//  row2:  . . . N W .    N=neck  W=wing
//  row3:  . w x y . .    body bend
//  row4:  . s . . . .    s adjoins tail; (0,4)=stairs to basement (rod)
//  row5:  . q E . . .    E=entrance at the bottom
//
GameAPI.registerLevel(6, {
  name:'DRAGON',
  entrance:'2,5',
  bossRoom:'2,1',
  triforceRoom:'2,0',   // directly NORTH of the boss room
  stairsRoom:'0,4',
  rooms:{
    // tail
    '2,5':{ tmpl:'plain',  enemies:['zol','zol','keese'] },
    '1,5':{ tmpl:'blocks', enemies:['keese','keese','keese','keese'], drop:'key' },
    '1,4':{ tmpl:'plain',  enemies:['l6_vire','l6_vire'], drop:'key', lockN:true },
    '0,4':{ tmpl:'stairs', enemies:['zol','zol','keese'] },
    // body bend
    '1,3':{ tmpl:'blocks', enemies:['l6_wizzrobe','keese','keese'], drop:'bombs' },
    '2,3':{ tmpl:'oldman',
            text:['WHEN THE GREAT EYE OPENS,','STRIKE. FLAME NEEDS NO EYE.'] },
    '3,3':{ tmpl:'blocks', enemies:['l6_vire','l6_vire','bubble'],
            drop:'key', item:'map' },
    // neck and wing
    '3,2':{ tmpl:'plain',  enemies:['l6_wizzrobe','l6_wizzrobe'], lockN:true },
    '4,2':{ tmpl:'blocks', enemies:['keese','keese','keese','keese','zol'],
            item:'compass' },
    // head bulge
    '3,1':{ tmpl:'blocks', enemies:['l6_vire','l6_wizzrobe','bubble'], drop:'key' },
    '3,0':{ tmpl:'plain',  enemies:['zol','zol','l6_vire'] },
    '2,1':{ tmpl:'boss',   enemies:['l6_gohma'] },
    '2,0':{ tmpl:'plain',  enemies:[], item:'triforce' },
    // under the stairs
    'basement':{ tmpl:'basement', enemies:[], item:'l6_wand' }
  }
});

})();
