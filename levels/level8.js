// Level 8 — "LION" — original fan-made dungeon plugin.
// Lion silhouette on the 6x6 grid: broad mane block at the top, body down
// the middle, tail reaching east and hooking south. Knight (darknut)
// gauntlet dungeon with mummies (gibdo), a blinking crab elder boss,
// and the MAGICAL KEY hidden at the tip of the tail.
(function(){
'use strict';

// ---------------- sprites (all original pixel art) ----------------
GameAPI.registerSprites({

  // Gibdo: shambling mummy, 16x13. White 'w' bandages, black 'k' gaps,
  // a single red 'r' eye peeking through the wrappings.
  l8_gibdo:[
    '....wwwwwwww....',
    '...wwkwwwwkww...',
    '...wwwrwwkwww...',
    '...wkwwwwwwkw...',
    '....wwwkwwww....',
    '..wwkwwwwwwkww..',
    '..wwwwwkwwwwww..',
    '..wkwwwwwwkwww..',
    '..wwwwkwwwwwww..',
    '....wwwwkwww....',
    '....wkww.wwkw...',
    '....wwww.wwww...',
    '...wwww...wwww..',
  ],

  // Gohma Elder, eye OPEN: giant blue crab, 30x18. Shell 'b', pale
  // underside/legs 'u', white eye with red pupil, black outline hints.
  l8_gohma_open:[
    '...uu......................uu.',
    '..ubbu....................ubbu',
    '..ub........................bu',
    '.......bbbbbbbbbbbbbbbb.......',
    '.....bbbbbbbbbbbbbbbbbbbb.....',
    '....bbbbbbbbbbbbbbbbbbbbbb....',
    '...bbbbbbbwwwwwwwwbbbbbbbbb...',
    '..bbbbbbbwwwwwwwwwwbbbbbbbbb..',
    '..bbbbbbwwwwrrrrwwwwbbbbbbbb..',
    '..bbbbbbwwwwrrrrwwwwbbbbbbbb..',
    '..bbbbbbbwwwwwwwwwwbbbbbbbbb..',
    '...bbbbbbbwwwwwwwwbbbbbbbbb...',
    '....bbbbbbbbbbbbbbbbbbbbbb....',
    '..ubbu.bbbbbbbbbbbbbbbb.ubbu..',
    '.ubu.....bbb..bb..bbb.....ubu.',
    'ubu.....ubu...uu...ubu.....ubu',
    'uu.....uu...uu..uu...uu.....uu',
    'u......u....u....u....u......u',
  ],

  // Gohma Elder, eye CLOSED: same crab, armored lid 'u' sealed shut.
  l8_gohma_closed:[
    '...uu......................uu.',
    '..ubbu....................ubbu',
    '..ub........................bu',
    '.......bbbbbbbbbbbbbbbb.......',
    '.....bbbbbbbbbbbbbbbbbbbb.....',
    '....bbbbbbbbbbbbbbbbbbbbbb....',
    '...bbbbbbbuuuuuuuubbbbbbbbb...',
    '..bbbbbbbuuuuuuuuuubbbbbbbbb..',
    '..bbbbbbuuuukkkkuuuubbbbbbbb..',
    '..bbbbbbuukkkkkkkkuubbbbbbbb..',
    '..bbbbbbbuuuuuuuuuubbbbbbbbb..',
    '...bbbbbbbuuuuuuuubbbbbbbbb...',
    '....bbbbbbbbbbbbbbbbbbbbbb....',
    '..ubbu.bbbbbbbbbbbbbbbb.ubbu..',
    '.ubu.....bbb..bb..bbb.....ubu.',
    'ubu.....ubu...uu...ubu.....ubu',
    'uu.....uu...uu..uu...uu.....uu',
    'u......u....u....u....u......u',
  ],

  // The Magical Key: 10x14 ornate golden key with a red gem in the bow.
  l8_magickey:[
    '..yyyyyy..',
    '.yy....yy.',
    '.yy.rr.yy.',
    '.yy.rr.yy.',
    '.yy....yy.',
    '..yyyyyy..',
    '....yy....',
    '....yy....',
    '....yy....',
    '....yyyy..',
    '....yy....',
    '....yyyy..',
    '....yy....',
    '....yy....',
  ],
});

// ---------------- custom enemy: Gibdo (tough mummy) ----------------
GameAPI.registerEnemy('l8_gibdo', {
  hp:4,
  contactDmg:2,          // a full heart per touch
  sprite:'l8_gibdo',
  init(e, api){
    e.w=14; e.h=13;
    e.spd=0.35;
  },
  update(e, api){
    e.t++;
    if (e.stun>0) return;
    const v = api.DIRV[e.dir] || [0,1];
    const nx = e.x + v[0]*e.spd, ny = e.y + v[1]*e.spd;
    const blocked = api.rectSolid(nx, ny, e.w, e.h) ||
                    nx < 32 || nx > 208 || ny < 32 || ny > 128;
    if (blocked){
      // turn at walls: prefer a perpendicular direction
      const opts = (v[0]!==0) ? ['up','down'] : ['left','right'];
      e.dir = opts[Math.floor(Math.random()*2)];
    } else {
      e.x = nx; e.y = ny;
    }
    // every couple of seconds, sometimes shamble toward the player
    if (e.t % 120 === 0 && Math.random() < 0.55){
      const dx = api.player.x - e.x, dy = api.player.y - e.y;
      if (Math.abs(dx) > Math.abs(dy)) e.dir = dx < 0 ? 'left' : 'right';
      else e.dir = dy < 0 ? 'up' : 'down';
    }
  },
});

// ---------------- boss: Gohma Elder (giant blue crab) ----------------
// Skitters along the top of the room. Its armored eye stays SHUT for
// ~100 frames (sword and beam bounce off) then blinks OPEN for ~50
// frames (vulnerable), spitting three-fireball spreads. Bombs always
// crack the shell, open or shut.
const L8_CYCLE = 150, L8_OPEN_AT = 100;
GameAPI.registerEnemy('l8_gohma_elder', {
  hp:8,
  boss:true,
  contactDmg:2,
  sprite:'l8_gohma_open',   // fallback; draw() picks the real frame
  init(e, api){
    e.w=30; e.h=18;
    e.x=100; e.y=36;
    e.vx=0.7;
    e.t=0;
  },
  update(e, api){
    e.t++;
    // skitter side to side along the top of the room
    e.x += e.vx;
    if (e.x < 34){ e.x = 34; e.vx = Math.abs(e.vx); }
    if (e.x > 174){ e.x = 174; e.vx = -Math.abs(e.vx); }
    e.y = 36 + Math.sin(e.t/24)*3;
    // while the eye is open, spit two three-fireball spreads
    const ph = e.t % L8_CYCLE;
    if (ph === L8_OPEN_AT + 5 || ph === L8_OPEN_AT + 32){
      const cx = e.x + 15, cy = e.y + 16;
      const ang = Math.atan2(api.player.y - cy, api.player.x - cx);
      for (const off of [-0.35, 0, 0.35]){
        api.fireball(cx, cy, Math.cos(ang+off)*1.6, Math.sin(ang+off)*1.6);
      }
    }
  },
  draw(e, api){
    const open = (e.t % L8_CYCLE) >= L8_OPEN_AT;
    api.drawSpriteAt(open ? 'l8_gohma_open' : 'l8_gohma_closed', e.x, e.y);
  },
  onHurt(e, dmg, src, api){
    if (src === 'bomb') return;               // bombs ALWAYS damage
    const open = (e.t % L8_CYCLE) >= L8_OPEN_AT;
    if (!open && (src === 'sword' || src === 'beam')) return false; // eye shut
  },
});

// ---------------- custom item: THE MAGICAL KEY ----------------
GameAPI.registerItem('l8_magickey', {
  sprite:'l8_magickey',
  toast:'THE MAGICAL KEY! LOCKS MEAN NOTHING NOW',
  onPickup(api){ api.player.magicKey = true; },
});

// ---------------- level definition: lion silhouette ----------------
//        c0  c1  c2  c3  c4  c5
//  r0        [M] [T] [.]           <- top of the mane / triforce
//  r1    [.] [.] [B] [C]           <- mane row / boss / compass
//  r2        [.] [.]               <- head & neck
//  r3        [O] [.] [.] [.]       <- body ....... tail east
//  r4            [.]         [K]   <- belly       tail hook (magic key)
//  r5            [E]               <- entrance at the bottom
GameAPI.registerLevel(8, {
  name:'LION',
  entrance:'3,5',
  bossRoom:'3,1',
  triforceRoom:'3,0',   // directly NORTH of the boss room
  stairsRoom:null,
  rooms:{
    // --- mane (top block) ---
    '2,0':{ tmpl:'plain',  enemies:['keese','keese','zol'], item:'map' },
    '3,0':{ tmpl:'plain',  enemies:[], item:'triforce' },
    '4,0':{ tmpl:'blocks', enemies:['darknut','darknut','bubble'], drop:'key' },
    '1,1':{ tmpl:'blocks', enemies:['darknut','darknut','darknut'], drop:'bombs' },
    '2,1':{ tmpl:'plain',  enemies:['darknut','darknut','zol'] },
    '3,1':{ tmpl:'boss',   enemies:['l8_gohma_elder'] },
    '4,1':{ tmpl:'plain',  enemies:['l8_gibdo','darknut','keese'], item:'compass' },
    // --- head / neck ---
    '2,2':{ tmpl:'plain',  enemies:['l8_gibdo','l8_gibdo','keese'], drop:'key' },
    '3,2':{ tmpl:'plain',  enemies:['darknut','darknut','bubble'], lockN:true }, // boss antechamber
    // --- body + tail east ---
    '2,3':{ tmpl:'oldman', enemies:[], text:['THE LIONS TAIL CURLS SOUTH.','ITS TIP HOLDS A KEY NO LOCK CAN SPEND.'] },
    '3,3':{ tmpl:'blocks', enemies:['darknut','l8_gibdo','zol'], lockN:true },
    '4,3':{ tmpl:'blocks', enemies:['darknut','darknut','zol'], drop:'key' },
    '5,3':{ tmpl:'plain',  enemies:['l8_gibdo','keese','keese'], drop:'bombs' }, // farmable bombs
    // --- tail hook: the darknut gauntlet guarding the magical key ---
    '5,4':{ tmpl:'blocks', enemies:['darknut','darknut','darknut','l8_gibdo','bubble'],
            lockN:true, drop:'l8_magickey' },
    // --- belly / entrance ---
    '3,4':{ tmpl:'plain',  enemies:['zol','zol','keese','keese'], drop:'key' },
    '3,5':{ tmpl:'plain',  enemies:['keese','keese','keese'] },
  },
});

})();
