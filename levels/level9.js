// Level 9 — "SKULL" — the mountain stronghold (final level).
// Original fan homage. All art and text original. IIFE, browser JS, GameAPI only.
(function(){
'use strict';

// ---------------------------------------------------------------- sprites
GameAPI.registerSprites({

  // tube creature, ~14x14, yellow/orange, ribbed mouth
  l9_likelike:[
    '..oyyyyyyyyo..',
    '.yyooyyyyooyy.',
    '.yokkkkkkkkoy.',
    '.yokyokkoykoy.',
    '.yokkkkkkkkoy.',
    '.yyooyyyyooyy.',
    '.oyyyyyyyyyyo.',
    '.yoyyoyyoyyoy.',
    '.oyyyyyyyyyyo.',
    '.yoyyoyyoyyoy.',
    '.oyyyyyyyyyyo.',
    '.yoyyoyyoyyoy.',
    '..oyyyyyyyyo..',
    '...oooooooo...'
  ],

  // elite sorcerer, ~16x14, blue robe, pale face, staff
  l9_wizzrobe:[
    '......bbbb......',
    '.....bbbbbb.....',
    '....bbuuuubb....',
    '....buruurub....',
    '....buuuuuub....',
    '...bbbuuuubbb...',
    '..bbbbbbbbbbbb..',
    '..bbobbbbbbobb..',
    '.bbbobbbbbbobbh.',
    '.bbbbbbbbbbbbhh.',
    '.bbbbbbbbbbbbbh.',
    '..bbbbbbbbbbbbh.',
    '..bbb..bb..bbbh.',
    '..bb....bb....h.'
  ],

  // demon king, ~28x24, hulking blue/teal boar-demon, white tusks, red eyes
  l9_ganon:[
    '......mm..........mm......',
    '.....mmmm........mmmm.....',
    '.....mbbmm......mmbbm.....',
    '......mbbbmmmmmmbbbm......',
    '......mbbbbbbbbbbbbm......',
    '.....mbbbbbbbbbbbbbbm.....',
    '.....mbrrbbbbbbbbrrbm.....',
    '.....mbrrbbbbbbbbrrbm.....',
    '.....mbbbbbmmmmbbbbbm.....',
    '....wmbbbbmkkkkmbbbbmw....',
    '...wwmbbbbmkmmkmbbbbmww...',
    '...w.mbbbbmmmmmmbbbbm.w...',
    '....mmbbbbbbbbbbbbbbmm....',
    '...mmbbmmbbbbbbbbmmbbmm...',
    '..mmbbbmmbbbbbbbbmmbbbmm..',
    '.mmbbbbmmbbbbbbbbmmbbbbmm.',
    '.mbbbmmbbbbbbbbbbbbmmbbbm.',
    '.mbbmm.mbbbbbbbbbbm.mmbbm.',
    '.mbmm..mbbbmbbmbbbm..mmbm.',
    '.mm....mbbbmbbmbbbm....mm.',
    '.......mbbm.mm.mbbm.......',
    '......mmbbm....mbbmm......',
    '......mmmmm....mmmmm......',
    '.......mmm......mmm.......'
  ],

  // gleaming silver arrow trophy, ~14x6
  l9_silverarrow:[
    '..w.......ww..',
    '.uw.uuuuuuwww.',
    'uwwwwwwwwwwwww',
    '.uw.uuuuuuwww.',
    '..w.......ww..',
    '..............'
  ]
});

// ---------------------------------------------------------------- helpers
function openSpot(api, w, h){
  // random open floor position inside the play area
  for (let i=0; i<50; i++){
    const x = 32 + Math.random() * (208 - 32 - w);
    const y = 32 + Math.random() * (128 - 32 - h);
    if (!api.rectSolid(x, y, w, h)) return [x, y];
  }
  return [7*api.TILE, 4*api.TILE];
}
function aimAt(api, x, y, spd){
  const dx = (api.player.x + 8) - x, dy = (api.player.y + 8) - y;
  const d = Math.hypot(dx, dy) || 1;
  return [dx/d*spd, dy/d*spd];
}

// ---------------------------------------------------------------- enemies

// LIKE-LIKE: slow tube that drifts at the player; on touch it latches for
// 60 frames, staying glued to the player and biting every 30 frames.
GameAPI.registerEnemy('l9_likelike', {
  hp:3, contactDmg:1, sprite:'l9_likelike',
  init(e, api){ e.latch=0; e.cool=0; },
  update(e, api){
    const p = api.player;
    if (e.latch > 0){
      // glued to the player while latched
      e.x = p.x + 1; e.y = p.y + 1;
      if (e.latch % 30 === 0) api.hurtPlayer(1, e.x + e.w/2);
      e.latch--;
      if (e.latch === 0){
        e.cool = 60;                       // grace period after release
        const nx = e.x + (e.x < 104 ? -18 : 18);
        if (!api.rectSolid(nx, e.y, e.w, e.h)) e.x = nx;
      }
      return;
    }
    if (e.cool > 0) e.cool--;
    // slow drift toward the player
    const [vx, vy] = aimAt(api, e.x + e.w/2, e.y + e.h/2, 0.35);
    const nx = e.x + vx, ny = e.y + vy;
    if (!api.rectSolid(nx, e.y, e.w, e.h)) e.x = nx;
    if (!api.rectSolid(e.x, ny, e.w, e.h)) e.y = ny;
    // latch on touch
    if (e.cool <= 0 && api.overlap({x:e.x,y:e.y,w:e.w,h:e.h},
                                   {x:p.x+2,y:p.y+3,w:12,h:12})){
      e.latch = 60;
    }
  }
});

// WIZZROBE: teleporting elite sorcerer. Hides off-screen (~70 frames),
// blinks in at a random open floor spot, fires a bolt, hides again.
GameAPI.registerEnemy('l9_wizzrobe', {
  hp:3, contactDmg:2, sprite:'l9_wizzrobe',
  init(e, api){
    e.w=16; e.h=14;
    e.phase='hide'; e.pt = 40 + Math.floor(Math.random()*60);
    e.x = -99; e.y = -99;
  },
  update(e, api){
    e.pt--;
    if (e.phase === 'hide'){
      e.x = -99; e.y = -99;
      if (e.pt <= 0){
        const [sx, sy] = openSpot(api, e.w, e.h);
        e.x = sx; e.y = sy;
        e.dir = api.player.x < e.x ? 'left' : 'right';
        e.phase = 'show'; e.pt = 44; e.fired = false;
      }
    } else { // show
      if (!e.fired && e.pt <= 26){
        e.fired = true;
        const [vx, vy] = aimAt(api, e.x + 8, e.y + 7, 2.4);
        api.projectiles.push({who:'enemy', type:'l9_bolt',
                              x:e.x+8, y:e.y+7, vx, vy, w:4, h:4});
        api.beep(720, 0.08, 'square', 0.1, -300);
      }
      if (e.pt <= 0){ e.phase='hide'; e.pt = 70 + Math.floor(Math.random()*30); }
    }
  },
  draw(e, api){
    if (e.phase === 'hide') return;
    // materialize flicker for the first few frames of appearing
    if (e.pt > 38 && (api.state.frame & 1)) return;
    api.drawSpriteAt('l9_wizzrobe', e.x, e.y, e.dir === 'left');
  }
});

// GANON: the demon king. Invisible; teleports every ~60 frames and hurls
// fireballs. Any hit makes him visible and stunned for 45 frames.
// Bombs always work (onHurt never negates).
GameAPI.registerEnemy('l9_ganon', {
  hp:10, contactDmg:2, boss:true, sprite:'l9_ganon',
  init(e, api){
    e.w=26; e.h=22;
    e.x = 6.5*api.TILE; e.y = 3.5*api.TILE;
    e.tp = 40;        // teleport countdown
    e.shim = 2;       // shimmer frames after a teleport
    e.fcool = 50;     // fireball cooldown
    e.l9stun = 0;     // visible-and-stunned timer
  },
  update(e, api){
    if (e.shim > 0) e.shim--;
    if (e.l9stun > 0){ e.l9stun--; return; }   // stunned: visible, frozen
    // roam the room by teleporting
    if (--e.tp <= 0){
      const [sx, sy] = openSpot(api, e.w, e.h);
      e.x = sx; e.y = sy;
      e.tp = 50 + Math.floor(Math.random()*25);
      e.shim = 2;
    }
    // hurl fireballs from wherever he lurks
    if (--e.fcool <= 0){
      const cx = e.x + e.w/2, cy = e.y + e.h/2;
      const [vx, vy] = aimAt(api, cx, cy, 1.9);
      api.fireball(cx, cy, vx, vy);
      const a = Math.atan2(vy, vx);
      api.fireball(cx, cy, Math.cos(a+0.35)*1.9, Math.sin(a+0.35)*1.9);
      api.fireball(cx, cy, Math.cos(a-0.35)*1.9, Math.sin(a-0.35)*1.9);
      e.fcool = 42 + Math.floor(Math.random()*20);
    }
  },
  onHurt(e, dmg, src, api){
    // every hit (sword, beam, bomb, ...) reveals and stuns him. Never negated.
    e.l9stun = 45;
    e.shim = 0;
  },
  draw(e, api){
    if (e.l9stun > 0){
      // revealed: flash while stunned
      if ((api.state.frame >> 2) % 2 === 0 || e.l9stun > 30)
        api.drawSpriteAt('l9_ganon', e.x, e.y);
    } else if (e.shim > 0){
      // brief shimmer right after a teleport
      api.drawSpriteAt('l9_ganon', e.x, e.y);
    }
    // otherwise: nothing. He walks unseen.
  }
});

// ---------------------------------------------------------------- item
GameAPI.registerItem('l9_silverarrow', {
  sprite:'l9_silverarrow',
  toast:'YOU GOT THE SILVER ARROW!',
  onPickup(api){ api.player.l9_hasSilverArrow = true; }
});

// ---------------------------------------------------------------- level
// Skull silhouette on the 6x6 grid (row 0 = top):
//   . . C C . .    crown        (2,0)(3,0)
//   . B B B B .    brow / cranium (1,1)(2,1)(3,1)(4,1)
//   . T . . T .    temples; (2,2)+(3,2) MISSING = eye sockets
//   . J J J J .    upper jaw    (1,3)(2,3)(3,3)(4,3)
//   . . J J . .    chin         (2,4)(3,4)
//   . . E . . .    entrance     (2,5)
GameAPI.registerLevel(9, {
  name:'SKULL',
  entrance:'2,5',
  bossRoom:'2,1',
  triforceRoom:'2,0',
  stairsRoom:'1,3',
  rooms:{
    // jaw / entrance
    '2,5':{ tmpl:'plain',  enemies:['zol','zol','keese','keese'], drop:'key' },
    '2,4':{ tmpl:'blocks', enemies:['darknut','darknut','keese','bubble'], lockN:true },
    '3,4':{ tmpl:'plain',  enemies:['darknut','darknut','zol'], drop:'bombs', lockN:true },
    // upper jaw row
    '1,3':{ tmpl:'stairs', enemies:['l9_wizzrobe','keese','keese'], drop:'key' },
    '2,3':{ tmpl:'blocks', enemies:['l9_likelike','l9_likelike','wallmaster','keese'], drop:'key' },
    '3,3':{ tmpl:'plain',  enemies:['zol','zol','wallmaster','wallmaster'], item:'map', drop:'key' },
    '4,3':{ tmpl:'oldman', enemies:[],
            text:['THE KING OF EVIL WALKS UNSEEN.','STRIKE THE AIR WHERE FIRE IS BORN.'] },
    // temples (eye sockets gape between them)
    '1,2':{ tmpl:'plain',  enemies:['l9_likelike','l9_likelike','l9_likelike','bubble'],
            drop:'key', lockN:true },
    '4,2':{ tmpl:'blocks', enemies:['darknut','darknut','darknut','keese'],
            item:'compass', lockN:true },
    // cranium
    '1,1':{ tmpl:'plain',  enemies:['l9_wizzrobe','l9_wizzrobe','bubble'] },
    '2,1':{ tmpl:'boss',   enemies:['l9_ganon'] },
    '3,1':{ tmpl:'blocks', enemies:['l9_wizzrobe','darknut','darknut','bubble'], lockN:true },
    '4,1':{ tmpl:'plain',  enemies:['l9_wizzrobe','l9_likelike','keese','keese'] },
    // crown
    '2,0':{ tmpl:'plain',  enemies:[], item:'triforce' },
    '3,0':{ tmpl:'plain',  enemies:['l9_wizzrobe','l9_wizzrobe','darknut'] },
    // under the stairs
    'basement':{ tmpl:'basement', enemies:[], item:'l9_silverarrow' }
  }
});

})();
