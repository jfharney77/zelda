// Overworld tileset — original NES-inspired art, drawn from scratch.
// Each tile: { solid, draw(g, x, y, phase) } drawing 16x16 with chunky 2px fillRects.
'use strict';

(function(){
  // Palette
  var TAN   = '#e8b850'; // ground base
  var TAND  = '#c08828'; // ground speckle / dark tan
  var GRN   = '#00a800'; // tree leaf
  var GRND  = '#005c00'; // tree dark leaf / trunk shadow
  var GRNL  = '#58d854'; // leaf highlight
  var BRN   = '#a05018'; // rock brown
  var BRND  = '#6c3410'; // rock dark
  var BRNL  = '#d08850'; // rock light
  var BLU   = '#2038ec'; // water
  var BLUD  = '#101890'; // deep water
  var WHT   = '#fcfcfc'; // wave highlight / foam
  var SND   = '#f8e0a0'; // sand
  var SNDD  = '#d0a860'; // sand dots
  var GRY   = '#9c9c9c'; // gravestone grey
  var GRYD  = '#585858'; // gravestone dark
  var GG    = '#88a068'; // armos grey-green
  var GGD   = '#4c6038'; // armos dark
  var BLK   = '#000000';
  var PLNK  = '#c07830'; // bridge plank
  var PLNKD = '#804818'; // bridge plank shadow

  // Base tan ground with sparse darker speckles (deterministic pattern)
  function ground(g, x, y){
    g.fillStyle = TAN;
    g.fillRect(x, y, 16, 16);
    g.fillStyle = TAND;
    g.fillRect(x+4,  y+2,  2, 2);
    g.fillRect(x+12, y+6,  2, 2);
    g.fillRect(x+2,  y+10, 2, 2);
    g.fillRect(x+10, y+12, 2, 2);
  }

  // Full water fill with a 4-phase flowing wave pattern.
  // phase is 0-3; highlight dashes advance 4px per phase (consistent flow
  // direction via hashing), a deeper-blue cluster drifts the opposite way.
  function water(g, x, y, phase){
    g.fillStyle = BLUD;
    g.fillRect(x, y, 16, 16);
    g.fillStyle = BLU;
    // broad blue bands over the deep base
    g.fillRect(x, y+2,  16, 4);
    g.fillRect(x, y+10, 16, 4);
    // 2px-tall highlight dashes advancing 4px per phase — rivers read as flow
    g.fillStyle = WHT;
    for (var row = 0; row < 2; row++){
      var yy = y + 2 + row*8;
      var hx = (((x*7 + yy*13 + phase*4) % 16) + 16) % 16;
      var w  = Math.min(4, 16 - hx);
      g.fillRect(x + hx, yy, w, 2);
      if (w < 4) g.fillRect(x, yy, 4 - w, 2); // wrap within the tile
    }
    // deeper-blue pixel cluster drifting opposite the highlights
    g.fillStyle = BLUD;
    var dx = (((x*11 + y*5 - phase*4) % 16) + 16) % 16;
    g.fillRect(x + dx, y + 6, 2, 2);
    g.fillRect(x + ((dx + 2) % 16), y + 4, 2, 2);
    g.fillRect(x + ((dx + 14) % 16), y + 8, 2, 2);
    // lake glint: on phase 3 only, one 1px sun-sparkle at a hashed position
    if (phase === 3){
      g.fillStyle = WHT;
      var gx = (((x*3 + y*7)  % 14) + 14) % 14 + 1;
      var gy = (((x*5 + y*11) % 14) + 14) % 14 + 1;
      g.fillRect(x + gx, y + gy, 1, 1);
    }
  }

  window.OW_TILES = {

    // ---- walkable ----

    '.': { solid:false, draw:function(g,x,y,phase){ ground(g,x,y); } },

    's': { solid:false, draw:function(g,x,y,phase){
      g.fillStyle = SND;
      g.fillRect(x, y, 16, 16);
      g.fillStyle = SNDD;
      g.fillRect(x+2,  y+4,  2, 2);
      g.fillRect(x+8,  y+2,  2, 2);
      g.fillRect(x+12, y+8,  2, 2);
      g.fillRect(x+4,  y+12, 2, 2);
      g.fillRect(x+10, y+14, 2, 2);
    } },

    'p': { solid:false, draw:function(g,x,y,phase){
      // worn path: lighter packed dirt strip on ground
      ground(g,x,y);
      g.fillStyle = SND;
      g.fillRect(x+2, y, 12, 16);
      g.fillStyle = SNDD;
      g.fillRect(x+4,  y+4,  2, 2);
      g.fillRect(x+10, y+10, 2, 2);
    } },

    'B': { solid:false, draw:function(g,x,y,phase){
      // brown plank bridge over water
      water(g,x,y,phase);
      g.fillStyle = PLNK;
      g.fillRect(x, y+2, 16, 12);
      // plank seams + shadows
      g.fillStyle = PLNKD;
      g.fillRect(x,    y+2,  16, 2);
      g.fillRect(x,    y+12, 16, 2);
      g.fillRect(x+4,  y+4,  2,  8);
      g.fillRect(x+10, y+4,  2,  8);
      g.fillStyle = BRNL;
      g.fillRect(x+2,  y+6,  2, 2);
      g.fillRect(x+12, y+8,  2, 2);
    } },

    'D': { solid:false, draw:function(g,x,y,phase){
      // grand dungeon entrance: wide full-height black mouth with rock lintel
      ground(g,x,y);
      // rock frame sides
      g.fillStyle = BRN;
      g.fillRect(x,    y, 2, 16);
      g.fillRect(x+14, y, 2, 16);
      g.fillStyle = BRND;
      g.fillRect(x,    y+8, 2, 8);
      g.fillRect(x+14, y+8, 2, 8);
      // lintel across the top
      g.fillStyle = BRN;
      g.fillRect(x, y, 16, 2);
      g.fillStyle = BRNL;
      g.fillRect(x+2, y, 4, 2);
      g.fillRect(x+10, y, 4, 2);
      // wide black mouth, full height under the lintel
      g.fillStyle = BLK;
      g.fillRect(x+2, y+2, 12, 14);
    } },

    'C': { solid:false, draw:function(g,x,y,phase){
      // cave entrance: narrower black mouth, chunkier rock lintel
      ground(g,x,y);
      // rock shoulders
      g.fillStyle = BRN;
      g.fillRect(x,    y, 4, 16);
      g.fillRect(x+12, y, 4, 16);
      g.fillStyle = BRND;
      g.fillRect(x+2,  y+10, 2, 6);
      g.fillRect(x+12, y+10, 2, 6);
      g.fillStyle = BRNL;
      g.fillRect(x,    y+4, 2, 2);
      g.fillRect(x+14, y+6, 2, 2);
      // lintel
      g.fillStyle = BRN;
      g.fillRect(x, y, 16, 4);
      g.fillStyle = BRNL;
      g.fillRect(x+4, y+2, 2, 2);
      g.fillRect(x+10, y, 2, 2);
      // black mouth, full height below lintel
      g.fillStyle = BLK;
      g.fillRect(x+4, y+4, 8, 12);
    } },

    // ---- solid ----

    'T': { solid:true, draw:function(g,x,y,phase){
      // bushy green tree on tan base, dark trunk shadow; ground shows at edges
      ground(g,x,y);
      // trunk shadow at base
      g.fillStyle = GRND;
      g.fillRect(x+6, y+12, 4, 2);
      // canopy (rounded blob)
      g.fillStyle = GRN;
      g.fillRect(x+4, y+2,  8, 2);
      g.fillRect(x+2, y+4,  12, 8);
      // dark undersides / clumps
      g.fillStyle = GRND;
      g.fillRect(x+2,  y+10, 12, 2);
      g.fillRect(x+8,  y+6,  2,  2);
      g.fillRect(x+4,  y+8,  2,  2);
      // leaf highlights
      g.fillStyle = GRNL;
      g.fillRect(x+4,  y+4, 2, 2);
      g.fillRect(x+10, y+2, 2, 2);
      g.fillRect(x+12, y+6, 2, 2);
    } },

    'R': { solid:true, draw:function(g,x,y,phase){
      // brown layered rock/mountain; ground peeks at corners
      ground(g,x,y);
      g.fillStyle = BRN;
      g.fillRect(x+2, y+2, 12, 12);
      g.fillRect(x+6, y,   6,  2);
      g.fillRect(x,   y+8, 2,  6);
      g.fillRect(x+14,y+6, 2,  8);
      // layered strata shadows
      g.fillStyle = BRND;
      g.fillRect(x+2,  y+6,  8, 2);
      g.fillRect(x+6,  y+10, 8, 2);
      g.fillRect(x+2,  y+12, 12, 2);
      // lit top edges
      g.fillStyle = BRNL;
      g.fillRect(x+6,  y,   4, 2);
      g.fillRect(x+2,  y+2, 4, 2);
      g.fillRect(x+10, y+4, 4, 2);
    } },

    'W': { solid:true, draw:function(g,x,y,phase){ water(g,x,y,phase); } },

    'G': { solid:true, draw:function(g,x,y,phase){
      // grey gravestone with cross-notch; ground shows around it
      ground(g,x,y);
      // slab body with rounded top
      g.fillStyle = GRY;
      g.fillRect(x+4, y+2,  8, 2);
      g.fillRect(x+2, y+4,  12, 10);
      // dark side/base shading
      g.fillStyle = GRYD;
      g.fillRect(x+10, y+4,  4, 10);
      g.fillRect(x+2,  y+12, 12, 2);
      // cross-notch carved into the face
      g.fillStyle = GRYD;
      g.fillRect(x+6, y+4, 2, 6);
      g.fillRect(x+4, y+6, 6, 2);
      // top highlight
      g.fillStyle = WHT;
      g.fillRect(x+4, y+2, 4, 2);
    } },

    'A': { solid:true, draw:function(g,x,y,phase){
      // grey-green armos statue: helmeted figure on a plinth
      ground(g,x,y);
      // plinth
      g.fillStyle = GGD;
      g.fillRect(x+2, y+12, 12, 2);
      // body
      g.fillStyle = GG;
      g.fillRect(x+4, y+6, 8, 6);
      // helmet with crest
      g.fillRect(x+4, y+2, 8, 4);
      g.fillStyle = GGD;
      g.fillRect(x+6, y,   4, 2);   // crest
      g.fillRect(x+4, y+4, 8, 2);   // visor slit
      // eyes glint in the visor
      g.fillStyle = WHT;
      g.fillRect(x+6,  y+4, 2, 2);
      g.fillRect(x+10, y+4, 2, 2);
      // arms/shoulder shading
      g.fillStyle = GGD;
      g.fillRect(x+4,  y+8, 2, 4);
      g.fillRect(x+10, y+8, 2, 4);
    } },

    'r': { solid:true, draw:function(g,x,y,phase){
      // round brown boulder sitting on ground
      ground(g,x,y);
      // shadow under boulder
      g.fillStyle = TAND;
      g.fillRect(x+2, y+12, 12, 2);
      // round mass
      g.fillStyle = BRN;
      g.fillRect(x+6, y+2,  6, 2);
      g.fillRect(x+4, y+4,  10, 2);
      g.fillRect(x+2, y+6,  12, 6);
      // dark underside curve
      g.fillStyle = BRND;
      g.fillRect(x+4,  y+10, 10, 2);
      g.fillRect(x+10, y+8,  4,  2);
      // top-left highlight
      g.fillStyle = BRNL;
      g.fillRect(x+6, y+2, 2, 2);
      g.fillRect(x+4, y+4, 4, 2);
    } },

    'F': { solid:true, draw:function(g,x,y,phase){
      // waterfall: vertical white/blue streaks; the foam gap pattern shifts
      // DOWN 4px each phase (0-3) so the water visibly falls
      g.fillStyle = BLUD;
      g.fillRect(x, y, 16, 16);
      g.fillStyle = BLU;
      g.fillRect(x+2,  y, 4, 16);
      g.fillRect(x+8,  y, 2, 16);
      g.fillRect(x+12, y, 2, 16);
      // falling foam streaks: staggered starts, descending 4px per phase
      g.fillStyle = WHT;
      var off = (phase*4) % 16;
      g.fillRect(x+2,  y+off,           2, 4);
      g.fillRect(x+6,  y+((off+8)%16),  2, 4);
      g.fillRect(x+10, y+((off+4)%16),  2, 4);
      g.fillRect(x+14, y+((off+12)%16), 2, 4);
      // splash pixels at the base, alternating positions
      if (phase % 2){
        g.fillRect(x+2,  y+14, 2, 2);
        g.fillRect(x+12, y+14, 2, 2);
      } else {
        g.fillRect(x+6,  y+14, 2, 2);
        g.fillRect(x+10, y+14, 2, 2);
      }
    } },
  };
})();
