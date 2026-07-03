// Level 5 — "LIZARD" — original fan-made dungeon plugin.
// All pixel art and text below is original work in the engine's 8-bit style.
(function(){
'use strict';

// ---------------------------------------------------------------- sprites
GameAPI.registerSprites({

  // shambling mummy, 16x13: white wrappings with black gaps
  l5_gibdo:[
    '...wwwwwwwwww...',
    '..wwkwwwwwwkww..',
    '..wwwkkwwkkwww..',
    '..wwwwwwwwwwww..',
    '..wkwwwwkwwwww..',
    '...wwwwwwwwkw...',
    '...wkwwkwwwww...',
    '...wwwwwwkwww...',
    '...wwkwwwwwww...',
    '...wwwwwkwwww...',
    '...wkwwwwwwkw...',
    '...wwwwkwwwww...',
    '...www....www...',
  ],

  // big-eared rabbit ghost, 16x14: orange with tall ears
  l5_polsvoice:[
    '...oo.....oo....',
    '..oko.....oko...',
    '..oko.....oko...',
    '..ooo.....ooo...',
    '..oooo...oooo...',
    '..oooooooooooo..',
    '.oooooooooooooo.',
    '.ookwooooookwoo.',
    '.oooooooooooooo.',
    '.oooookkkkooooo.',
    '..oooooooooooo..',
    '..oooooooooooo..',
    '...oo.oooo.oo...',
    '..oo........oo..',
  ],

  // armored mini-lizard (bomb-only hide), 24x14
  l5_dodongo:[
    '......ddddddddddd.......',
    '....ddddddddddddddd.....',
    '...ddkdddddddddddddd....',
    '..dddddddddddddddddddd..',
    '.dddddddddddddddddddddd.',
    '.ddpppppppppppppppppddd.',
    'ddppppppppppppppppppppdd',
    'ddppppppppppppppppppppdd',
    '.ddpppppppppppppppppdd..',
    '.dddddddddddddddddddd...',
    '..dddddddddddddddddd....',
    '...ddd..ddd..ddd..dd....',
    '...dd...dd...dd...dd....',
    '...dd...dd...dd...dd....',
  ],

  // giant sea-urchin ball, 24x24: dark spikes, red core
  l5_digdogger_big:[
    '...........dd...........',
    '..........dddd..........',
    '..d.......dddd.......d..',
    '..dd......dddd......dd..',
    '...ddd...dddddd...ddd...',
    '....dddddddddddddddd....',
    '...dddddddddddddddddd...',
    '..dddddddddddddddddddd..',
    '..dddddddddddddddddddd..',
    'dd.ddddddddrrdddddddd.dd',
    'ddddddddddrrrrdddddddddd',
    'ddddddddddrrrrdddddddddd',
    'ddddddddddrrrrdddddddddd',
    'dd.ddddddddrrdddddddd.dd',
    '..dddddddddddddddddddd..',
    '..dddddddddddddddddddd..',
    '...dddddddddddddddddd...',
    '....dddddddddddddddd....',
    '...ddd...dddddd...ddd...',
    '..dd......dddd......dd..',
    '..d.......dddd.......d..',
    '..........dddd..........',
    '...........dd...........',
    '...........dd...........',
  ],

  // shrunken urchin, 12x12
  l5_digdogger_small:[
    '.....dd.....',
    '.d...dd...d.',
    '..dddddddd..',
    '.dddddddddd.',
    '.dddddddddd.',
    'dddddrrddddd',
    'dddddrrddddd',
    '.dddddddddd.',
    '..dddddddd..',
    '.d...dd...d.',
    '.....dd.....',
    '.....dd.....',
  ],

  // small flute trophy, 12x8
  l5_whistle:[
    '..bb........',
    '.buub.......',
    '.buuuuuuuuu.',
    '.buubuubuub.',
    '.buuuuuuuuu.',
    '..bbbbbbbb..',
    '.....bb.....',
    '.....bb.....',
  ],
});

// ---------------------------------------------------------------- enemies

// slow shambling mummy: walks straight lines, turns at walls
GameAPI.registerEnemy('l5_gibdo', {
  hp:4, contactDmg:2, sprite:'l5_gibdo',
  init(e, api){ e.w=16; e.h=13; e.dir=api.randDir(); },
  update(e, api){
    const [dx,dy]=api.DIRV[e.dir];
    const sp=0.35;
    const nx=e.x+dx*sp, ny=e.y+dy*sp;
    if (api.rectSolid(nx,ny,e.w,e.h) ||
        nx<32 || nx>224-e.w || ny<32 || ny>144-e.h){
      const dirs=['up','down','left','right'].filter(d=>d!==e.dir);
      e.dir=dirs[Math.floor(Math.random()*dirs.length)];
    } else { e.x=nx; e.y=ny; }
  },
});

// rabbit ghost: hops in long fast arcs toward the player every couple seconds
GameAPI.registerEnemy('l5_polsvoice', {
  hp:2, contactDmg:1, sprite:'l5_polsvoice',
  init(e, api){
    e.w=16; e.h=14; e.hop=0; e.hopLen=28;
    e.cool=50+Math.random()*70;
  },
  update(e, api){
    if (e.hop>0){
      e.hop--;
      const nx=e.x+e.vx, ny=e.y+e.vy;
      if (!api.rectSolid(nx,e.y,e.w,e.h) && nx>=32 && nx<=224-e.w) e.x=nx; else e.vx=0;
      if (!api.rectSolid(e.x,ny,e.w,e.h) && ny>=32 && ny<=144-e.h) e.y=ny; else e.vy=0;
    } else {
      e.cool--;
      if (e.cool<=0){
        const ang=Math.atan2(api.player.y-e.y, api.player.x-e.x);
        const spd=2.1;
        e.vx=Math.cos(ang)*spd; e.vy=Math.sin(ang)*spd;
        e.hop=e.hopLen; e.cool=90+Math.random()*70;
      }
    }
  },
  draw(e, api){
    // arc: lift the sprite mid-hop
    const p = e.hop>0 ? (e.hopLen-e.hop)/e.hopLen : 0;
    const lift = Math.sin(p*Math.PI)*6;
    api.drawSpriteAt('l5_polsvoice', e.x, e.y-lift, e.vx<0);
  },
});

// mid-dungeon miniboss: armored hide, only bombs crack it.
// (Custom clone on purpose: the engine treats a built-in dodongo kill as
// the LEVEL boss dying, which would open the real boss door early.)
GameAPI.registerEnemy('l5_dodongo', {
  hp:8, contactDmg:2, sprite:'l5_dodongo',
  init(e, api){
    e.w=24; e.h=14; e.x=6*api.TILE; e.y=4.5*api.TILE; e.dir='left';
  },
  update(e, api){
    const [dx,dy]=api.DIRV[e.dir];
    const nx=e.x+dx*0.5, ny=e.y+dy*0.5;
    if (api.rectSolid(nx,ny,e.w,e.h) ||
        nx<32 || nx>224-e.w || ny<32 || ny>144-e.h || Math.random()<0.006){
      e.dir=['left','right','left','right','up','down'][Math.floor(Math.random()*6)];
    } else { e.x=nx; e.y=ny; }
  },
  draw(e, api){ api.drawSpriteAt('l5_dodongo', e.x, e.y, e.dir==='right'); },
  onHurt(e, dmg, src, api){
    if (src!=='bomb') return false; // armored hide shrugs off steel
  },
});

// helper: shrink the boss urchin
function shrinkUrchin(e){
  if (!e.big) return;
  e.big=false;
  e.w=12; e.h=12;
  e.x+=6; e.y+=6;               // keep it centered on the old body
  e.vx*=2.6; e.vy*=2.6;         // small = fast
}

// boss: huge drifting sea-urchin ball
GameAPI.registerEnemy('l5_digdogger', {
  hp:12, contactDmg:2, boss:true, sprite:'l5_digdogger_big',
  init(e, api){
    e.big=true;
    e.w=24; e.h=24;
    e.x=7.5*api.TILE-12; e.y=4.5*api.TILE-12;
    const a=Math.random()*6.28;
    e.vx=Math.cos(a)*0.7; e.vy=Math.sin(a)*0.6;
    if (Math.abs(e.vx)<0.3) e.vx=0.5;
    if (Math.abs(e.vy)<0.3) e.vy=0.45;
  },
  update(e, api){
    // whistle flavor: the 'v' key humbles it (only with the flute trophy)
    if (e.big && api.keys['v'] && api.player.l5_hasWhistle){
      api.beep(1320,0.35,'triangle',0.14,-500);
      shrinkUrchin(e);
      e.hp=4;
    }
    // drift and bounce off walls
    const nx=e.x+e.vx, ny=e.y+e.vy;
    if (api.rectSolid(nx,e.y,e.w,e.h) || nx<32 || nx>224-e.w) e.vx*=-1; else e.x=nx;
    if (api.rectSolid(e.x,ny,e.w,e.h) || ny<32 || ny>144-e.h) e.vy*=-1; else e.y=ny;
  },
  draw(e, api){
    const spr = e.big ? 'l5_digdogger_big' : 'l5_digdogger_small';
    api.drawSpriteAt(spr, e.x, e.y, (api.state.frame>>3)%2===0);
  },
  onHurt(e, dmg, src, api){
    if (e.big){
      if (src==='bomb'){
        // first blast shrinks it; damage still lands, leaving ~4 hp
        shrinkUrchin(e);
        e.hp = dmg + 4;
        return; // NEVER negate bomb damage
      }
      return false; // while big: sword/beam bounce off the spines
    }
    // small: everything works normally
  },
});

// ---------------------------------------------------------------- items
GameAPI.registerItem('l5_whistle', {
  sprite:'l5_whistle',
  toast:'YOU GOT THE WHISTLE (PRESS V)',
  onPickup(api){ api.player.l5_hasWhistle=true; },
});

// ---------------------------------------------------------------- level
// Lizard silhouette on the 6x6 grid:
//        col: 0 1 2 3 4 5
// row 0:          T             T triforce
// row 1:          B             B boss (digdogger)
// row 2:        L H R           front legs + shoulders
// row 3:          H             belly (bomb farm)
// row 4:        l H r           hind legs + hips
// row 5:          E t t         entrance + tail...
// row 4:                ^ '4,4' tail hook (oldman)
GameAPI.registerLevel(5, {
  name:'LIZARD',
  entrance:'2,5',
  bossRoom:'2,1',
  triforceRoom:'2,0',
  stairsRoom:null,
  rooms:{
    // tail (entrance at the bottom, hook curling up)
    '2,5':{ tmpl:'plain',  enemies:['keese','keese','zol'] },
    '3,5':{ tmpl:'blocks', enemies:['zol','zol','keese'], drop:'key' },
    '4,5':{ tmpl:'blocks', enemies:['keese','keese','l5_polsvoice'] },
    '4,4':{ tmpl:'oldman', enemies:[],
            text:['STEEL SLIDES OFF THE URCHIN,','BUT A FLUTE SONG SHRINKS ITS PRIDE.'] },
    // hips + hind legs
    '2,4':{ tmpl:'blocks', enemies:['l5_gibdo','l5_gibdo','keese'], lockN:true },
    '1,4':{ tmpl:'blocks', enemies:['l5_gibdo','zol','zol'], item:'compass' },
    '3,4':{ tmpl:'plain',  enemies:['l5_polsvoice','l5_polsvoice'], drop:'key' },
    // belly: farmable bombs BEFORE the armored miniboss
    '2,3':{ tmpl:'plain',  enemies:['zol','zol','keese','keese'], drop:'bombs' },
    // shoulders + front legs
    '2,2':{ tmpl:'blocks', enemies:['l5_gibdo','l5_polsvoice','keese'], lockN:true },
    '1,2':{ tmpl:'plain',  enemies:['l5_dodongo'], drop:'l5_whistle' },
    '3,2':{ tmpl:'blocks', enemies:['l5_polsvoice','l5_gibdo'], item:'map' },
    // head
    '2,1':{ tmpl:'boss',   enemies:['l5_digdogger'] },
    '2,0':{ tmpl:'plain',  enemies:[], item:'triforce' },
  },
});

})();
