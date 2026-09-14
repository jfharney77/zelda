// levels/api.js — the shared level registry behind window.GameAPI.
//
// Loaded FIRST by every consumer (index.html, dungeon3d.html, overworld.html,
// and levels/harness.js under Node), before any levels/levelN.js file. Level
// files register their data here; each consumer then reads the same
// registry. There is no per-consumer shim: engines ATTACH their runtime
// helpers (player, ctx, rectSolid, ...) to this same object with
// GameAPI.attach(), so the `var G = GameAPI` a plugin captured at load time
// keeps working once the game is running.
//
// See levels/API.md ("Registry and consumers") for the contract.
(function(root){
'use strict';
var reg = { levels:{}, sprites:{}, enemies:{}, items:{} };
var listeners = [];
function emit(kind, key, value){
  for (var i=0;i<listeners.length;i++) listeners[i](kind, key, value);
}

var RESERVED = ['registerLevel','registerSprites','registerEnemy','registerItem',
                'registry','levelNumbers','onRegister','attach','snapshot'];
var GameAPI = root.GameAPI = {
  // static geometry — safe to read at load time
  TILE:16, COLS:16, ROWS:11, PLAY_Y:56,
  DIRV:{up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},

  // ---- registration (the only calls a level file makes at load time) ----
  registerLevel:   function(n, def){ reg.levels[n]=def;  emit('level', n, def); },
  registerSprites: function(o){ for (var k in o){ reg.sprites[k]=o[k]; emit('sprite', k, o[k]); } },
  registerEnemy:   function(t, def){ reg.enemies[t]=def; emit('enemy', t, def); },
  registerItem:    function(t, def){ reg.items[t]=def;   emit('item', t, def); },

  // ---- read access for consumers ----
  // registry.levels {N: levelDef}, .sprites {name: rows[]}, .enemies {type: def},
  // .items {type: def}. (Not flattened onto GameAPI: `enemies` there is the
  // engine's LIVE enemy array that plugin AI reads.)
  registry: reg,
  levelNumbers: function(){
    return Object.keys(reg.levels).map(Number).sort(function(a,b){ return a-b; });
  },
  // onRegister(fn): fn(kind, key, value) for every later registration
  // ('level'|'sprite'|'enemy'|'item'); consumers use it to keep their own
  // tables in sync if a level file loads after the engine.
  onRegister: function(fn){ listeners.push(fn); },

  // attach(helpers): engines merge their runtime helpers (plain values and
  // getters) into GameAPI. Registration and read-access members can't be
  // replaced this way.
  attach: function(helpers){
    var names = Object.getOwnPropertyNames(helpers);
    for (var i=0;i<names.length;i++){
      if (RESERVED.indexOf(names[i]) >= 0) throw new Error('GameAPI.attach: "'+names[i]+'" is reserved');
      var d = Object.getOwnPropertyDescriptor(helpers, names[i]);
      d.configurable = true; if ('value' in d) d.writable = true;
      Object.defineProperty(GameAPI, names[i], d);
    }
    return GameAPI;
  },

  // snapshot(levelsTable?): canonical JSON of level data (functions omitted,
  // keys sorted) — used by the harness to prove every consumer loaded the
  // same data. Pass an engine's own LEVELS table to snapshot that instead.
  snapshot: function(levelsTable){
    var src = levelsTable || reg.levels;
    function canon(v){
      if (typeof v === 'function' || v === undefined) return undefined;
      if (Array.isArray(v)) return v.map(function(x){ var c=canon(x); return c===undefined?null:c; });
      if (v && typeof v === 'object'){
        var o = {}, ks = Object.keys(v).sort();
        for (var i=0;i<ks.length;i++){ var c=canon(v[ks[i]]); if (c!==undefined) o[ks[i]]=c; }
        return o;
      }
      return v;
    }
    return JSON.stringify(canon(src));
  },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GameAPI;
})(typeof window !== 'undefined' ? window : globalThis);
