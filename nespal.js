// nespal.js — the canonical NES 2C02 master palette (docs/specs/GRAPHICS_IMPROVEMENT_19_SPEC.md).
// Standard published RGB approximation table. 54 usable entries (p00..p3D,
// skipping the blacked-out $xE/$xF columns and the forbidden $0D / duplicate
// $1D blacks) plus p0F, the one canonical black. These values are hardware
// documentation, not copyrighted art.
//
// RULE: every opaque color drawn by the games (index.html, overworld.html,
// overworld/tiles.js, overworld/enemies.js) must be one of these values or
// pure black (#000 / #000000). Low-alpha rgba(...) overlays (shadows, washes)
// are EXEMPT — they are blend layers, not palette colors. Lint with:
//   node tools/palcheck.js
//
// Works as a browser script (window.NESPAL) and under Node (globalThis.NESPAL).
(function(root){
'use strict';
var NESPAL = {
  // $00-$0C — dark row
  p00:'#7c7c7c', p01:'#0000fc', p02:'#0000bc', p03:'#4428bc', p04:'#940084',
  p05:'#a80020', p06:'#a81000', p07:'#881400', p08:'#503000', p09:'#007800',
  p0A:'#006800', p0B:'#005800', p0C:'#004058',
  p0F:'#000000', // canonical black — the only permitted black
  // $10-$1C — mid row
  p10:'#bcbcbc', p11:'#0078f8', p12:'#0058f8', p13:'#6844fc', p14:'#d800cc',
  p15:'#e40058', p16:'#f83800', p17:'#e45c10', p18:'#ac7c00', p19:'#00b800',
  p1A:'#00a800', p1B:'#00a844', p1C:'#008888',
  // $20-$2D — bright row
  p20:'#f8f8f8', p21:'#3cbcfc', p22:'#6888fc', p23:'#9878f8', p24:'#f878f8',
  p25:'#f85898', p26:'#f87858', p27:'#fca044', p28:'#f8b800', p29:'#b8f818',
  p2A:'#58d854', p2B:'#58f898', p2C:'#00e8d8', p2D:'#787878',
  // $30-$3D — pale row
  p30:'#fcfcfc', p31:'#a4e4fc', p32:'#b8b8f8', p33:'#d8b8f8', p34:'#f8b8f8',
  p35:'#f8a4c0', p36:'#f0d0b0', p37:'#fce0a8', p38:'#f8d878', p39:'#d8f878',
  p3A:'#b8f8b8', p3B:'#b8f8d8', p3C:'#00fcfc', p3D:'#f8d8f8',
};
// nesNearest('#5ab038') -> nearest NESPAL value by Euclidean RGB distance.
// Accepts '#rgb' or '#rrggbb'.
function nesNearest(hex){
  var h = String(hex).replace('#','').toLowerCase();
  if (h.length===3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  var r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
  var best = '#000000', bd = Infinity;
  for (var k in NESPAL){
    var v = NESPAL[k];
    var dr = r - parseInt(v.slice(1,3),16),
        dg = g - parseInt(v.slice(3,5),16),
        db = b - parseInt(v.slice(5,7),16);
    var d = dr*dr + dg*dg + db*db;
    if (d < bd){ bd = d; best = v; }
  }
  return best;
}
root.NESPAL = NESPAL;
root.nesNearest = nesNearest;
if (typeof module!=='undefined' && module.exports) module.exports = { NESPAL: NESPAL, nesNearest: nesNearest };
})(typeof window!=='undefined' ? window : globalThis);
