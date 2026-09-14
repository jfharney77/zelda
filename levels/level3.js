// Level 3 — "MANJI" — The Manji. Original fan-made dungeon layout.
// Moved out of index.html so all nine labyrinths share one data path: this
// file feeds the 2D dungeon (index.html), the overworld's dungeon mouths
// (overworld.html) and the 3D diorama (dungeon3d.html). Uses only built-in
// enemies and items, so it registers no sprites. Contract: levels/API.md.
(function(){
'use strict';
var G = GameAPI;

G.registerLevel(3, { name:'MANJI', entrance:'3,5', bossRoom:'4,1', triforceRoom:'4,0', stairsRoom:'2,3', bossName:'MANHANDLA',
  theme:{ wall:'#e45c10', wallDark:'#503000', wallLight:'#fca044',
          block:'#a81000', floor:'#000000', grid:'#503000' },
  rooms:{
   '3,5':{name:'entrance', tmpl:'plain',  enemies:[]},
   '2,5':{name:'hook-s',   tmpl:'blocks', enemies:['zol','zol','zol','zol'], drop:'key'},
   '3,4':{name:'arm-s',    tmpl:'plain',  enemies:['keese','keese','keese','keese','keese'], lockN:true},
   '3,3':{name:'center',   tmpl:'oldman', enemies:[], text:['FOUR HEADS HAS THE FLOWER.','CUT EVERY ONE.']},
   '2,3':{name:'arm-w',    tmpl:'stairs', enemies:['darknut','darknut']},
   '1,3':{name:'arm-w2',   tmpl:'blocks', enemies:['darknut','darknut','darknut'], drop:'key', lockN:true},
   '1,2':{name:'hook-w',   tmpl:'plain',  enemies:['gel','gel','bubble'], drop:'bombs'},
   '0,2':{name:'secret',   tmpl:'blocks', enemies:['darknut','darknut'], drop:'key', secretE:true},
   '4,3':{name:'arm-e',    tmpl:'plain',  enemies:['zol','zol','zol','bubble']},
   '5,3':{name:'arm-e2',   tmpl:'blocks', enemies:['keese','keese','keese','keese'], drop:'key'},
   '5,4':{name:'hook-e',   tmpl:'plain',  enemies:['zol','zol','bubble']},
   '3,2':{name:'arm-n',    tmpl:'blocks', enemies:['zol','zol','bubble','bubble'], lockN:true},
   '3,1':{name:'arm-n2',   tmpl:'plain',  enemies:['darknut','darknut'], drop:'key'},
   '4,1':{name:'boss',     tmpl:'boss',   enemies:['manhandla']},
   '4,0':{name:'triforce', tmpl:'plain',  enemies:[], item:'triforce'},
   'basement':{name:'basement', tmpl:'basement', enemies:[], item:'raft'},
  }});
})();
