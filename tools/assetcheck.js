#!/usr/bin/env node
// assetcheck.js — no binary asset enters the repo unless it is allowlisted.
//
// Checks every file git tracks or would add (tracked + untracked, minus
// .gitignore'd). A file counts as binary if its extension is a known binary
// type or its first 8 KB contain a NUL byte. Each binary must appear in
// tools/asset-allowlist.txt with a matching sha256 (so a swapped file fails
// too), and must be named in PROVENANCE.md. Allowlist entries whose file is
// gone are reported so the list stays honest.
// Usage: node tools/assetcheck.js   (exit 1 on violations)
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

const BINARY_EXT = /\.(png|jpe?g|gif|bmp|webp|ico|psd|aseprite|wav|mp3|ogg|flac|m4a|aac|mid|midi|nes|sfc|smc|gb|gba|rom|bin|zip|7z|rar|gz|tgz|pdf|ttf|otf|woff2?|mp4|webm|mov)$/i;

let files;
try {
  files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);
} catch (e) {
  console.error('assetcheck: needs a git checkout ('+e.message+')'); process.exit(2);
}
files = [...new Set(files)].filter(f => fs.existsSync(path.join(ROOT, f)));

function isBinary(rel){
  if (BINARY_EXT.test(rel)) return true;
  const fd = fs.openSync(path.join(ROOT, rel), 'r');
  const buf = Buffer.alloc(8192);
  const n = fs.readSync(fd, buf, 0, buf.length, 0);
  fs.closeSync(fd);
  return buf.subarray(0, n).includes(0);
}
const sha256 = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const allow = new Map();
for (const line of fs.readFileSync(path.join(__dirname, 'asset-allowlist.txt'), 'utf8').split('\n')){
  const t = line.trim(); if (!t || t.startsWith('#')) continue;
  const [hash, rel, status='ok'] = t.split(/\s+/);
  allow.set(rel, { hash, status });
}
const provenance = fs.existsSync(path.join(ROOT, 'PROVENANCE.md'))
  ? fs.readFileSync(path.join(ROOT, 'PROVENANCE.md'), 'utf8') : '';

const errors = [], pending = [];
const seen = new Set();
for (const rel of files){
  if (!isBinary(rel)) continue;
  seen.add(rel);
  const a = allow.get(rel);
  if (!a){ errors.push(rel+': binary file not in tools/asset-allowlist.txt'); continue; }
  if (a.hash !== sha256(rel)) errors.push(rel+': contents changed since it was allowlisted (sha256 mismatch)');
  if (!provenance.includes(path.basename(rel))) errors.push(rel+': not documented in PROVENANCE.md');
  if (a.status === 'pending-removal') pending.push(rel);
}
for (const rel of allow.keys())
  if (!seen.has(rel)) errors.push(rel+': allowlisted but not in the repo — remove its allowlist line');

for (const p of pending) console.log('WARN: '+p+' is allowlisted as pending-removal (see DEFERRED_ACTIONS.md)');
if (errors.length){
  for (const e of errors) console.log('ERROR: '+e);
  console.log('assetcheck: FAILED ('+errors.length+')');
  process.exit(1);
}
console.log('assetcheck: OK — '+seen.size+' binary file(s), all allowlisted'+(pending.length ? ', '+pending.length+' pending removal' : ''));
