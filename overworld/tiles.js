// Overworld tileset — original NES-inspired art, drawn from scratch.
// Each tile: { solid, draw(g, x, y, phase, nb) } drawing 16x16 with chunky 2px fillRects.
// nb (optional) = {N,S,E,W,NE,NW,SE,SW} neighbor chars for edge-transition art;
// tiles render their classic isolated look when nb is omitted.
// PALETTE DISCIPLINE (GRAPHICS_IMPROVEMENT_19): every color below must be a
// value from ../nespal.js (the 54-color NES 2C02 master palette) or pure
// black. nespal.js loads before this file in overworld.html, but this file
// uses only literal snapped hexes so it never needs NESPAL at runtime
// (harnesses/smoke tests load it standalone). Lint: node tools/palcheck.js
'use strict';

(function(){
  // Palette
  var TAN   = '#fca044'; // ground base
  var TAND  = '#ac7c00'; // ground speckle / dark tan
  var GRN   = '#00a800'; // tree leaf
  var GRND  = '#005800'; // tree dark leaf / trunk shadow
  var GRNL  = '#58d854'; // leaf highlight
  var BRN   = '#881400'; // rock brown
  var BRND  = '#503000'; // rock dark
  var BRNL  = '#f87858'; // rock light
  var BLU   = '#0058f8'; // water
  var BLUD  = '#0000bc'; // deep water
  var WHT   = '#fcfcfc'; // wave highlight / foam
  var SND   = '#fce0a8'; // sand
  var SNDD  = '#fca044'; // sand dots
  var GRY   = '#bcbcbc'; // gravestone grey
  var GRYD  = '#787878'; // gravestone dark
  var GG    = '#7c7c7c'; // armos grey-green
  var GGD   = '#503000'; // armos dark
  var BLK   = '#000000';
  var PLNK  = '#ac7c00'; // bridge plank
  var PLNKD = '#881400'; // bridge plank shadow
  var ROKS  = '#503000'; // rock cast-shadow strip
  var EMBR  = '#a81000'; // faint ember glow in cave/dungeon mouths

  // Walkable land classification for edge transitions: the walkable legend
  // chars (.spBDC) minus water-likes — 'B' is a bridge OVER water, so it does
  // not count as land (a bridge crossing water must not sprout a shoreline).
  var LAND = { '.':1, 's':1, 'p':1, 'D':1, 'C':1 };
  function isLand(ch){ return LAND[ch] === 1; }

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

  // GRAPHICS_IMPROVEMENT_31: tile-level tuft predicate, shared with the engine.
  // True when ground tile (tx,ty) sprouts a grass tuft (~1 in 6). The '.' draw
  // below consults this same function, so the engine's rustle-particle test and
  // the rendered tufts can never disagree. Tile coords only — deterministic.
  window.OW_HASH_TUFT = function(tx, ty){
    return (((tx*53 + ty*97) % 6) + 6) % 6 === 0;
  };

  window.OW_TILES = {

    // ---- walkable ----

    '.': { solid:false, draw:function(g,x,y,phase){
      ground(g,x,y);
      // ~1-in-6 tiles sprout a 2px grass tuft that sways with the wind:
      // leans left on phases 0-1, right on 2-3. Presence gated by the shared
      // OW_HASH_TUFT tile hash (GRAPHICS_IMPROVEMENT_31); position hashes
      // from tile coords only — deterministic, so scrolling never shimmers.
      var tx = x>>4, ty = y>>4;
      if (window.OW_HASH_TUFT(tx, ty)){
        var px = x + 4 + ((((tx*7 + ty*13) % 8) + 8) % 8);
        var lean = (phase < 2) ? -1 : 1;
        g.fillStyle = GRND;
        g.fillRect(px,      y+11, 1, 1); // rooted base pixel
        g.fillRect(px+lean, y+10, 1, 1); // tip sways with the phase
      }
    } },

    's': { solid:false, draw:function(g,x,y,phase,nb){
      g.fillStyle = SND;
      g.fillRect(x, y, 16, 16);
      g.fillStyle = SNDD;
      g.fillRect(x+2,  y+4,  2, 2);
      g.fillRect(x+8,  y+2,  2, 2);
      g.fillRect(x+12, y+8,  2, 2);
      g.fillRect(x+4,  y+12, 2, 2);
      g.fillRect(x+10, y+14, 2, 2);
      // 2px dithered (checker) boundary on sides adjoining plain ground '.'
      if (nb && (nb.N==='.' || nb.S==='.' || nb.E==='.' || nb.W==='.')){
        g.fillStyle = TAN;
        for (var i = 0; i < 16; i++){
          var o = i % 2;
          if (nb.N==='.') g.fillRect(x+i,    y+o,    1, 1);
          if (nb.S==='.') g.fillRect(x+i,    y+15-o, 1, 1);
          if (nb.W==='.') g.fillRect(x+o,    y+i,    1, 1);
          if (nb.E==='.') g.fillRect(x+15-o, y+i,    1, 1);
        }
      }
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
      // faint ember flicker deep in the mouth on alternating phases
      if (phase % 2 === 1){
        g.fillStyle = EMBR;
        g.fillRect(x+7, y+9 + (phase === 3 ? 2 : 0), 2, 2);
      }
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
      // faint ember flicker deep in the mouth on alternating phases
      if (phase % 2 === 1){
        g.fillStyle = EMBR;
        g.fillRect(x+7, y+10 + (phase === 3 ? 2 : 0), 2, 2);
      }
    } },

    // ---- solid ----

    'T': { solid:true, draw:function(g,x,y,phase,nb){
      // bushy green tree on tan base, dark trunk shadow; ground shows at edges.
      // Sides adjoining another 'T' drop their outline so forests merge into
      // one continuous canopy (with occasional trunk gaps inside the mass).
      nb = nb || {};
      var mN = nb.N==='T', mS = nb.S==='T', mE = nb.E==='T', mW = nb.W==='T';
      ground(g,x,y);
      // trunk shadow at base — only where the canopy ends (forest edge)
      if (!mS){
        g.fillStyle = GRND;
        g.fillRect(x+6, y+12, 4, 2);
      }
      // canopy (rounded blob, extended flush to any tree-adjoining side)
      g.fillStyle = GRN;
      if (!mN) g.fillRect(x+4, y+2, 8, 2); // rounded top only at forest edge
      var cl = mW ? 0 : 2,  cr = mE ? 16 : 14;
      var ct = mN ? 0 : 4,  cb = mS ? 16 : 12;
      g.fillRect(x+cl, y+ct, cr-cl, cb-ct);
      // dark undersides / clumps
      g.fillStyle = GRND;
      if (!mS){
        g.fillRect(x+cl, y+10, cr-cl, 2);
      } else if ((((x>>4)*5 + (y>>4)*3) % 4) === 0){
        g.fillRect(x+6, y+11, 4, 4);       // occasional trunk gap in the canopy
      }
      g.fillRect(x+8,  y+6,  2,  2);
      g.fillRect(x+4,  y+8,  2,  2);
      // leaf highlights — wind shimmer nudges them 1px right on phase 2,
      // applied to the canopy as drawn whether or not edges are merged
      var sh = (phase === 2) ? 1 : 0;
      g.fillStyle = GRNL;
      g.fillRect(x+4+sh,  y+4, 2, 2);
      g.fillRect(x+10+sh, y+2, 2, 2);
      g.fillRect(x+12+sh, y+6, 2, 2);
    } },

    'R': { solid:true, draw:function(g,x,y,phase,nb){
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
      if (nb){
        // 2px highlight ridge along the top where the face meets sky/ground
        if (nb.N !== 'R'){
          g.fillStyle = BRNL;
          g.fillRect(x+2, y+2, 12, 2);
        }
        // south-facing cliff foot: 4px darker base + 2px cast-shadow strip,
        // both drawn within the rock's own cell above walkable ground below
        if (isLand(nb.S)){
          g.fillStyle = BRND;
          g.fillRect(x, y+10, 16, 4);
          g.fillStyle = ROKS;
          g.fillRect(x, y+14, 16, 2);
        }
      }
    } },

    'W': { solid:true, draw:function(g,x,y,phase,nb){
      water(g,x,y,phase);
      if (!nb) return;
      var lN = isLand(nb.N), lS = isLand(nb.S), lE = isLand(nb.E), lW = isLand(nb.W);
      if (!(lN || lS || lE || lW)) return; // open water: waves/glint untouched
      var i;
      // calm the wave dashes on shore-adjacent rows (waves only on open water)
      g.fillStyle = BLU;
      if (lN) g.fillRect(x, y+2,  16, 2);
      if (lS) g.fillRect(x, y+10, 16, 2);
      // 3px sand shore lip on each land-facing cardinal side
      g.fillStyle = SND;
      if (lN) g.fillRect(x,    y,    16, 3);
      if (lS) g.fillRect(x,    y+13, 16, 3);
      if (lW) g.fillRect(x,    y,    3, 16);
      if (lE) g.fillRect(x+13, y,    3, 16);
      // 1-in-3 water-pixel dither along each lip's inner edge
      g.fillStyle = BLU;
      for (i = 0; i < 16; i++){
        if ((i + x) % 3 === 0){
          if (lN) g.fillRect(x+i,  y+2,  1, 1);
          if (lS) g.fillRect(x+i,  y+13, 1, 1);
        }
        if ((i + y) % 3 === 0){
          if (lW) g.fillRect(x+2,  y+i,  1, 1);
          if (lE) g.fillRect(x+13, y+i,  1, 1);
        }
      }
      // stepped quarter-round corner (~5px radius) where two adjacent
      // cardinals are land — rounds the coastline instead of a right angle
      g.fillStyle = SND;
      var steps = [5,4,3,2,1];
      for (i = 0; i < 5; i++){
        var w = steps[i];
        if (lN && lW) g.fillRect(x,      y+i,    w, 1);
        if (lN && lE) g.fillRect(x+16-w, y+i,    w, 1);
        if (lS && lW) g.fillRect(x,      y+15-i, w, 1);
        if (lS && lE) g.fillRect(x+16-w, y+15-i, w, 1);
      }
    } },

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
      // dim stone eyes in the visor; a single white glint on phase 3 only
      // hints that the statue might wake up
      g.fillStyle = GRY;
      g.fillRect(x+6,  y+4, 2, 2);
      g.fillRect(x+10, y+4, 2, 2);
      if (phase === 3){
        g.fillStyle = WHT;
        g.fillRect(x+7, y+4, 1, 1);
      }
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
