#!/usr/bin/env node
// palcheck.js — NES palette lint (docs/specs/GRAPHICS_IMPROVEMENT_19_SPEC.md).
// Scans the art-bearing files (both 2D games, overworld data, every
// levels/levelN.js) for opaque #hex color literals that are not in the
// 54-color NES 2C02 master palette (nespal.js). Exits 1 with a list of
// violations, 0 when clean. Sprite sheets are palette-CHARACTER arrays: their
// characters are checked by levels/harness.js (plugins) and tools/smoke.mjs
// (engine SPR tables and overworld enemy frames, against each page's PAL).
//
// Exemptions:
//   - pure black: #000 / #000000
//   - any line containing rgba(  — low-alpha blend overlays are not palette
//     colors (the discipline governs opaque colors only)
//   - any line tagged with a  // pal-exempt  comment
// Usage: node tools/palcheck.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { NESPAL } = require(path.join(ROOT, 'nespal.js'));

const FILES = [
  'index.html',
  'overworld.html',
  'overworld/tiles.js',
  'overworld/enemies.js',
  // level files: theme hexes and custom draw() fills (levels/API.md)
  ...fs.readdirSync(path.join(ROOT, 'levels'))
    .filter(f => /^level\d+\.js$/.test(f)).sort().map(f => 'levels/'+f),
];
const ALLOWED = new Set(Object.values(NESPAL).map(v => v.toLowerCase()));
ALLOWED.add('#000000');
const HEX = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;
const expand = h => h.length === 4 ? '#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3] : h;

const violations = [];
for (const rel of FILES){
  const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (line.includes('rgba(') || line.includes('pal-exempt')) return;
    for (const m of line.matchAll(HEX)){
      const hex = expand(m[0].toLowerCase());
      if (!ALLOWED.has(hex)) violations.push(rel+':'+(i+1)+'  '+m[0]);
    }
  });
}
if (violations.length){
  console.error('palcheck: '+violations.length+' rogue hex literal(s) not in the NES palette:');
  for (const v of violations) console.error('  '+v);
  console.error('Fix: snap to the nearest nespal.js entry (nesNearest), or tag the line // pal-exempt with a reason.');
  process.exit(1);
}
console.log('palcheck: OK — all opaque colors are NES 2C02 palette entries.');
