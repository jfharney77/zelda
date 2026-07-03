// Level 7 — "DEMON" — original fan-made dungeon plugin.
// Horned-demon-face silhouette: two horn prongs up top, wide jaw below,
// entrance at the chin. All art and text original.
(function(){
  'use strict';

  // ---------------- sprites (original pixel art) ----------------
  GameAPI.registerSprites({
    // Moldorm head, ~14x14: orange worm head with black eyes
    l7_moldorm:[
      '....oooooo....',
      '..oooooooooo..',
      '.oooooooooooo.',
      '.ookkoooookko.',
      'ookkkkookkkkoo',
      'ookkkkookkkkoo',
      'oooooooooooooo',
      'oooooooooooooo',
      'ooooyooooyoooo',
      '.oooyyooyyooo.',
      '.oooooooooooo.',
      '..oooooooooo..',
      '...oooooooo...',
      '....oooooo....',
    ],
    // Moldorm body segment, ~10x10: plain orange ball with a highlight
    l7_moldormseg:[
      '...oooo...',
      '..oooooo..',
      '.oyyooooo.',
      'ooyyoooooo',
      'oooooooooo',
      'oooooooooo',
      'oooooooooo',
      '.oooooooo.',
      '..oooooo..',
      '...oooo...',
    ],
    // Red candle trophy, ~10x14: yellow flame on a red taper
    l7_candle:[
      '....yy....',
      '...yyyy...',
      '...yyyy...',
      '....yy....',
      '....k.....',
      '...rrrr...',
      '...rrrr...',
      '...rrrr...',
      '...rrrr...',
      '...rrrr...',
      '...rrrr...',
      '..rrrrrr..',
      '.hhhhhhhh.',
      '.hhhhhhhh.',
    ],
  });

  // ---------------- custom item: red candle trophy ----------------
  GameAPI.registerItem('l7_candle', {
    sprite:'l7_candle',
    toast:'YOU GOT THE RED CANDLE',
    onPickup(api){ api.player.l7_hasCandle = true; },
  });

  // ---------------- custom enemy: segmented moldorm worm ----------------
  const SEG_GAP = 8;      // frames of history between segments
  const N_SEGS  = 4;      // followers spawned behind the head

  function moldormSegs(head, api){
    return api.enemies.filter(x => x.type==='l7_moldorm' && x.seg && x.l7_head===head);
  }

  GameAPI.registerEnemy('l7_moldorm', {
    hp:1,
    contactDmg:1,
    sprite:'l7_moldorm',

    init(e, api){
      if (e.seg) return;                    // followers are pre-built, skip
      e.hp = 1;
      e.l7_t = Math.random()*100;
      e.l7_ang = Math.random()*Math.PI*2;
      e.l7_hist = [];
      // seed history so freshly spawned segments stack on the head
      for (let i=0; i<N_SEGS*SEG_GAP+SEG_GAP; i++) e.l7_hist.push([e.x+7, e.y+7]);
      for (let i=1; i<=N_SEGS; i++){
        api.enemies.push({
          type:'l7_moldorm', seg:true, l7_head:e, l7_idx:i,
          x:e.x+2, y:e.y+2, w:10, h:10,
          hp:1, dir:'down', t:0, inv:0, stun:0, vx:0, vy:0,
        });
      }
    },

    update(e, api){
      if (e.seg){
        // follow the spot the head occupied (idx * SEG_GAP) frames ago
        const h = e.l7_head;
        if (!h || api.enemies.indexOf(h) < 0) return;   // head gone (shouldn't outlive segs)
        const hist = h.l7_hist || [];
        const p = hist[Math.min(e.l7_idx*SEG_GAP, hist.length-1)];
        if (p){ e.x = p[0]-5; e.y = p[1]-5; }
        return;
      }
      // --- head: snake around with a sine-wander steering angle ---
      e.l7_t = (e.l7_t||0) + 1;
      e.l7_ang += Math.sin(e.l7_t*0.045)*0.055 + (Math.random()-0.5)*0.02;
      const spd = 0.75;
      let nx = e.x + Math.cos(e.l7_ang)*spd;
      let ny = e.y + Math.sin(e.l7_ang)*spd;
      if (nx<32 || nx>194 || ny<32 || ny>114 || api.rectSolid(nx, ny, e.w, e.h)){
        // steer back toward the middle of the room
        e.l7_ang = Math.atan2(80-(e.y+7), 113-(e.x+7)) + (Math.random()-0.5)*0.6;
        nx = e.x + Math.cos(e.l7_ang)*spd;
        ny = e.y + Math.sin(e.l7_ang)*spd;
      }
      e.x = Math.max(32, Math.min(194, nx));
      e.y = Math.max(32, Math.min(114, ny));
      e.dir = Math.cos(e.l7_ang) < 0 ? 'left' : 'right';
      // record center position history for the followers
      e.l7_hist = e.l7_hist || [];
      e.l7_hist.unshift([e.x+7, e.y+7]);
      if (e.l7_hist.length > N_SEGS*SEG_GAP + SEG_GAP) e.l7_hist.pop();
      // keep follower indices contiguous so the worm shortens cleanly
      const segs = moldormSegs(e, api).sort((a,b)=>a.l7_idx-b.l7_idx);
      segs.forEach((s,i)=>{ s.l7_idx = i+1; });
    },

    draw(e, api){
      if (e.seg) api.drawSpriteAt('l7_moldormseg', e.x, e.y);
      else api.drawSpriteAt('l7_moldorm', e.x, e.y, e.dir==='left');
    },

    onHurt(e, dmg, src, api){
      if (e.seg) return;                        // segments die normally
      const segs = moldormSegs(e, api);
      if (segs.length){
        // hitting the head while it has a tail pops a random segment instead
        const victim = segs[Math.floor(Math.random()*segs.length)];
        victim.inv = 0;
        api.hurtEnemy(victim, 99, src);
        return false;                           // head itself shrugs it off
      }
      // tail gone: the head is now killable
    },
  });

  // ---------------- the dungeon ----------------
  // Horned demon face on the 6x6 grid (row 0 = top):
  //   . S . . T .     S=stairs horn-tip   T=triforce horn-tip
  //   . H . . B .     H=horn shaft        B=boss (aquamentus + 2 keese)
  //   . F F F F .     brow / face
  //   . J J J J .     jaw
  //   . . J J . .     chin
  //   . . E . . .     E=entrance (mouth)
  GameAPI.registerLevel(7, {
    name:'DEMON',
    entrance:'2,5',
    bossRoom:'4,1',
    triforceRoom:'4,0',
    stairsRoom:'1,0',
    rooms:{
      // chin + jaw
      '2,5':{ tmpl:'plain',  enemies:['rope','rope'] },
      '2,4':{ tmpl:'blocks', enemies:['keese','keese','rope'], drop:'key' },
      '3,4':{ tmpl:'plain',  enemies:['stalfos','stalfos'], drop:'bombs' },
      '1,3':{ tmpl:'oldman', enemies:[],
              text:['THE HORNED ONE HOARDS HIS PRIZE',
                    'FLAME SLEEPS BELOW THE LEFT HORN'] },
      '2,3':{ tmpl:'plain',  enemies:['goriya','goriya'], item:'map' },
      '3,3':{ tmpl:'blocks', enemies:['stalfos','keese','keese'], drop:'key' },
      '4,3':{ tmpl:'plain',  enemies:['rope','rope','goriya'] },
      // face / brow
      '1,2':{ tmpl:'plain',  enemies:['keese','keese','keese'], drop:'key' },
      '2,2':{ tmpl:'plain',  enemies:['l7_moldorm'], item:'compass' },
      '3,2':{ tmpl:'blocks', enemies:['goriya','stalfos'] },
      '4,2':{ tmpl:'plain',  enemies:['l7_moldorm'], lockN:true },
      // left horn (stairs down to the candle)
      '1,1':{ tmpl:'plain',  enemies:['darknut','goriya'], lockN:true },
      '1,0':{ tmpl:'stairs', enemies:['keese','keese'] },
      'basement':{ tmpl:'basement', enemies:[], item:'l7_candle' },
      // right horn (boss + triforce)
      '4,1':{ tmpl:'boss',   enemies:['aquamentus','keese','keese'] },
      '4,0':{ tmpl:'plain',  enemies:[], item:'triforce' },
    },
  });
})();
