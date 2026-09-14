// Level 1 — "EAGLE" — The Eagle. Original fan-made dungeon layout.
// Moved out of index.html so all nine labyrinths share one data path: this
// file feeds the 2D dungeon (index.html), the overworld's dungeon mouths
// (overworld.html) and the 3D diorama (dungeon3d.html). Uses only built-in
// enemies and items, so it registers no sprites. Contract: levels/API.md.
(function(){
'use strict';
var G = GameAPI;

G.registerLevel(1, { name:'EAGLE', entrance:'3,5', bossRoom:'3,1', triforceRoom:'3,0', stairsRoom:'5,3', bossName:'AQUAMENTUS',
  rooms:{
   '3,5':{name:'entrance', tmpl:'plain', enemies:[]},
   '2,5':{name:'westfoot', tmpl:'blocks', enemies:['keese','keese','keese'], drop:'key'},
   '4,5':{name:'eastfoot', tmpl:'blocks', enemies:['gel','gel','gel','gel','gel'], drop:'key'},
   '3,4':{name:'tail',     tmpl:'plain',  enemies:['gel','gel','gel'], lockN:true},
   '2,4':{name:'maproom',  tmpl:'blocks', enemies:['stalfos','stalfos','stalfos'], item:'map'},
   '0,3':{name:'westtip',  tmpl:'blocks', enemies:['keese','keese','keese','keese'], drop:'key'},
   '0,4':{name:'secret',   tmpl:'blocks', enemies:['keese','keese','keese','keese'], drop:'key', secretN:true},
   '1,3':{name:'westwing', tmpl:'plain',  enemies:['stalfos','stalfos'], item:'compass'},
   '2,3':{name:'westmid',  tmpl:'blocks', enemies:['stalfos','stalfos','stalfos']},
   '3,3':{name:'crossing', tmpl:'oldman', enemies:[], lockN:true, text:['THE BOW WAITS BELOW','THE EASTERN WING.']},
   '4,3':{name:'eastmid',  tmpl:'blocks', enemies:['goriya','goriya','goriya'], drop:'boomerang'},
   '5,3':{name:'easttip',  tmpl:'stairs', enemies:['keese','keese','wallmaster']},
   '3,2':{name:'grabber',  tmpl:'plain',  enemies:['wallmaster','wallmaster','stalfos'], lockN:true, dark:true},
   '3,1':{name:'boss',     tmpl:'boss',   enemies:['aquamentus']},
   '3,0':{name:'triforce', tmpl:'plain',  enemies:[], item:'triforce'},
   'basement':{name:'basement', tmpl:'basement', enemies:[], item:'bow'},
  }});
})();
