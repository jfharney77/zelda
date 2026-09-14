// Level 2 — "MOON" — The Moon. Original fan-made dungeon layout.
// Moved out of index.html so all nine labyrinths share one data path: this
// file feeds the 2D dungeon (index.html), the overworld's dungeon mouths
// (overworld.html) and the 3D diorama (dungeon3d.html). Uses only built-in
// enemies and items, so it registers no sprites. Contract: levels/API.md.
(function(){
'use strict';
var G = GameAPI;

G.registerLevel(2, { name:'MOON', entrance:'2,5', bossRoom:'2,1', triforceRoom:'2,0', stairsRoom:null, bossName:'DODONGO',
  theme:{ wall:'#008888', wallDark:'#004058', wallLight:'#58f898',
          block:'#008888', floor:'#000000', grid:'#004058' },
  rooms:{
   '2,5':{name:'entrance', tmpl:'plain',  enemies:[]},
   '1,5':{name:'horn-s',   tmpl:'blocks', enemies:['rope','rope','rope'], drop:'key'},
   '0,5':{name:'secret',   tmpl:'plain',  enemies:['rope','rope','rope'], item:'map', secretE:true},
   '2,4':{name:'spine-s',  tmpl:'plain',  enemies:['gel','gel','gel','gel'], lockN:true},
   '1,4':{name:'arc-s',    tmpl:'blocks', enemies:['keese','keese','keese','keese'], drop:'key'},
   '2,3':{name:'spine-m',  tmpl:'blocks', enemies:['goriya','goriya','goriya'], drop:'magboomerang', lockN:true},
   '1,3':{name:'arc-m',    tmpl:'plain',  enemies:['rope','rope','rope','rope'], drop:'bombs'},
   '2,2':{name:'sage',     tmpl:'oldman', enemies:[], lockN:true, text:['THE BEAST BELOW THE MOON','FEARS A MIGHTY BLAST.']},
   '1,2':{name:'arc-n',    tmpl:'blocks', enemies:['goriya','goriya','rope'], drop:'key', dark:true},
   '2,1':{name:'boss',     tmpl:'boss',   enemies:['dodongo']},
   '2,0':{name:'triforce', tmpl:'plain',  enemies:[], item:'triforce'},
  }});
})();
