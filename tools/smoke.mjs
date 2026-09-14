#!/usr/bin/env node
// smoke.mjs — headless-browser smoke test for the three games.
//
// For every page below: serve the repo over HTTP, load it in headless Chromium,
// step some frames of real keyboard input, and fail on
//   - ANY console error, uncaught exception, or failed script/page request
//     (a static canvas game has no other error channel),
//   - a blank canvas (fewer than MIN_LIT non-black pixels),
//   - a sprite sheet using a palette character its page's PAL doesn't define,
//   - a save-system regression (migration, preserved unknown blobs, blocked or
//     full storage, save-code round-trip) — see SAVE_CASES,
//   - level data that differs from what levels/api.js registers under Node
//     (`node levels/harness.js --snapshot`): one level file must feed the 2D
//     dungeon, the overworld and the 3D diorama identically.
//
// Usage: node tools/smoke.mjs            (npm run smoke)
// Needs the dev dependency `playwright` and its Chromium
// (`npx playwright install chromium`).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIN_LIT = 200;          // non-black pixels a rendered frame must have

// the registry as Node sees it — room debug boots start in each level's entrance
const require = createRequire(import.meta.url);
const REG = require(path.join(ROOT, 'levels', 'api.js'));
globalThis.GameAPI = REG;
let failures = 0;
for (let n=1;n<=9;n++){
  try { require(path.join(ROOT, 'levels', `level${n}.js`)); }
  catch(e){ console.log(`FAIL levels/level${n}.js does not load under Node: ${e.message}`); failures++; }
}
const entranceOf = n => (REG.registry.levels[n] || {}).entrance || '';

// page, the expression that yields that consumer's level table (null = the
// registry itself), and the keys to press after load
const PAGES = [
  { url:'index.html',              levels:'LEVELS', keys:['Enter','Enter','Enter','KeyZ','Escape'] },
  { url:'index.html?screen=files', levels:'LEVELS', keys:['ArrowDown','ArrowUp'] },
  ...[1,2,3,4,5,6,7,8,9].map(n=>(
  { url:`index.html?level=${n}&room=${encodeURIComponent(entranceOf(n))}`, levels:'LEVELS',
    keys:['ArrowUp','ArrowUp','KeyZ','ArrowLeft','ArrowRight','KeyZ','ArrowDown'] })),
  { url:'overworld.html',          levels:null,     keys:['Enter','ArrowUp','ArrowLeft','KeyZ','ArrowRight'] },
  ...[1,5,9].map(n=>(
  { url:`dungeon3d.html?level=${n}`, levels:'LEVELS', keys:['ArrowUp','KeyZ','ArrowLeft','ArrowDown','Digit2'] })),
];

const MIME = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.json':'application/json', '.wav':'audio/wav', '.png':'image/png', '.jpg':'image/jpeg', '.md':'text/plain' };
function serve(){
  const server = http.createServer((req, res)=>{
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()){
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r=> server.listen(0, '127.0.0.1', ()=> r(server)));
}

function watch(page, problems){
  // Optional music tracks (*.wav) may be absent: both games fall back to
  // synthesized audio by design, so their 404 (and the console line Chromium
  // logs for it) is not an error. Everything else is.
  const optional404 = new Set();
  page.on('response', r=>{
    if (r.status()<400) return;
    if (/\.wav$/i.test(new URL(r.url()).pathname)) optional404.add(r.url());
    else problems.push('HTTP '+r.status()+': '+r.url());
  });
  page.on('console', m=>{
    if (m.type()!=='error') return;
    const loc = (m.location()||{}).url || '';
    if (optional404.has(loc) || (/Failed to load resource/.test(m.text()) && /\.wav$/i.test(loc))) return;
    problems.push('console error: '+m.text()+(loc ? ' @ '+loc : ''));
  });
  page.on('pageerror', e=> problems.push('uncaught: '+(e.stack||e.message)));
  page.on('requestfailed', r=>{
    if (/\.wav$/i.test(new URL(r.url()).pathname)) return;
    problems.push('request failed: '+r.url()+' '+(r.failure()||{}).errorText);
  });
}

let expected = null;
try {
  expected = execFileSync(process.execPath, [path.join(ROOT, 'levels', 'harness.js'), '--snapshot'],
    { encoding:'utf8', stdio:['ignore','pipe','ignore'] }).trim();
} catch(_){ console.log('FAIL `node levels/harness.js --snapshot` errored'); failures++; }

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args:['--autoplay-policy=no-user-gesture-required'] });

for (const pg of PAGES){
  const url = pg.url;
  const problems = [];
  const context = await browser.newContext();
  const page = await context.newPage();
  watch(page, problems);

  await page.goto(base+url, { waitUntil:'load' });
  await page.waitForTimeout(400);

  // 1. same level data as the Node registry
  const got = await page.evaluate(expr=>{
    const table = expr ? eval(expr) : null;          // top-level const of the page's engine
    return { snap: window.GameAPI.snapshot(table || undefined), nums: window.GameAPI.levelNumbers() };
  }, pg.levels);
  if (got.nums.join(',')!=='1,2,3,4,5,6,7,8,9') problems.push('registered levels: ['+got.nums+'] (want 1-9)');
  if (expected!==null && got.snap!==expected) problems.push('level data differs from `node levels/harness.js --snapshot`');

  // 2. every sprite sheet only uses characters its page's PAL defines
  const badSprites = await page.evaluate(()=>{
    const bad = [];
    let pal, sheets = {};
    try { pal = PAL; sheets = Object.assign({}, SPR); } catch(_){ return bad; }  // page's top-level consts
    for (const [t, def] of Object.entries(window.OW_ENEMIES || {}))
      (def.frames || []).forEach((rows, i)=>{ sheets['OW_ENEMIES.'+t+'['+i+']'] = rows; });
    for (const [name, rows] of Object.entries(sheets)){
      if (!Array.isArray(rows)) continue;
      const chars = new Set(rows.join('').replace(/[. ]/g, ''));
      const unknown = [...chars].filter(c=> !(c in pal));
      if (unknown.length) bad.push(name+' uses '+unknown.join(''));
    }
    return bad;
  });
  for (const b of badSprites) problems.push('off-palette sprite: '+b);

  // 3. step frames of input
  for (const k of pg.keys){
    await page.keyboard.down(k); await page.waitForTimeout(120); await page.keyboard.up(k);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(300);

  // 4. canvas is not blank
  const lit = await page.evaluate(()=>{
    const c = document.getElementById('game');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i=0;i<d.length;i+=4) if (d[i]|d[i+1]|d[i+2]) n++;
    return n;
  });
  if (lit < MIN_LIT) problems.push(`canvas looks blank (${lit} lit pixels)`);

  console.log((problems.length ? 'FAIL ' : 'ok   ')+url+`  (${lit} lit px)`);
  for (const p of problems) console.log('       '+p);
  failures += problems.length ? 1 : 0;
  await context.close();
}

// ---- save system (index.html): versioning, migration, storage failure, save codes ----
const V1_RECORD = { name:'OLDIE', lvl:3, p:{ maxhp:10, keys:2, bombs:4, hasBoomerang:true },
  lvls:{ 1:{ v:['3,5','3,4'], c:['3,4'], t:[], o:[], b:true, m:true, k:false } } };
const SAVE_CASES = [
  { name:'v1 save migrates to v2, pre-migration copy kept',
    init:{ nineLabyrinthsSaves: JSON.stringify([V1_RECORD, null, null]) },
    async run(page){
      const r = await page.evaluate(()=>({ name:saves[0]&&saves[0].name, lvl:saves[0]&&saves[0].lvl, warn:saveWarn }));
      if (r.name!=='OLDIE' || r.lvl!==3) return 'slot 0 not migrated: '+JSON.stringify(r);
      await page.keyboard.press('Enter');                    // continue file 1 -> autosave on room entry
      await page.waitForTimeout(300);
      return page.evaluate(()=>{
        const cur = JSON.parse(localStorage.getItem(SAVE_KEY));
        const backups = Object.keys(localStorage).filter(k=>k.startsWith(SAVE_KEY+'.v1.'));
        if (cur.v!==SAVE_VERSION) return 'stored version is '+cur.v;
        if (cur.slots[0].name!=='OLDIE' || LVL!==3 || player.maxhp!==10) return 'continued game lost progress';
        if (backups.length!==1 || !Array.isArray(JSON.parse(localStorage.getItem(backups[0])))) return 'no v1 backup';
        return null;
      });
    } },
  { name:'unknown save version is preserved, game starts fresh',
    init:{ nineLabyrinthsSaves: '{"v":99,"slots":"from the future"}' },
    async run(page){
      const r = await page.evaluate(()=>({ empty:saves.every(x=>!x), warn:saveWarn,
        backup:Object.keys(localStorage).filter(k=>k.startsWith(SAVE_KEY+'.unreadable.')).map(k=>localStorage.getItem(k)) }));
      if (!r.empty) return 'slots not empty';
      if (r.backup.length!==1 || r.backup[0]!=='{"v":99,"slots":"from the future"}') return 'blob not preserved: '+JSON.stringify(r.backup);
      if (!r.warn) return 'player not told';
      await page.keyboard.press('Enter'); await page.keyboard.type('NEW'); await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      return page.evaluate(()=> state.mode==='play' && JSON.parse(localStorage.getItem(SAVE_KEY)).slots[0].name==='NEW'
        ? null : 'fresh game did not save');
    } },
  { name:'blocked localStorage: game still runs and warns',
    blockStorage:true,
    async run(page){
      const r = await page.evaluate(()=>({ ok:storageOK, warn:saveWarn }));
      if (r.ok || r.warn!=='PROGRESS WILL NOT BE SAVED') return 'no warning: '+JSON.stringify(r);
      await page.keyboard.press('Enter'); await page.keyboard.type('GHOST'); await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      return page.evaluate(()=> state.mode==='play' && saves[0].name==='GHOST' ? null : 'could not start a game');
    } },
  { name:'quota error on save is caught and reported',
    init:{ nineLabyrinthsSaves: JSON.stringify({ v:2, slots:[V1_RECORD, null, null] }) },
    async run(page){
      return page.evaluate(()=>{
        Storage.prototype.setItem = function(){ throw new DOMException('full', 'QuotaExceededError'); };
        const ok = persistSaves();
        return ok===false && /SAVE FAILED/.test(saveWarn) ? null : 'persistSaves did not report failure';
      });
    } },
  { name:'save code export/import round-trip, typo rejected',
    init:{ nineLabyrinthsSaves: JSON.stringify({ v:2, slots:[V1_RECORD, null, null] }) },
    async run(page){
      return page.evaluate(()=>{
        const code = encodeSaveCode(saves[0]);
        if (!/^NL2-/.test(code)) return 'bad code prefix';
        if (JSON.stringify(decodeSaveCode(code))!==JSON.stringify(saves[0])) return 'round-trip changed the record';
        const flat = code.replace(/\s/g,''), i = flat.length-3;
        const typo = flat.slice(0,i)+(flat[i]==='A'?'B':'A')+flat.slice(i+1);
        try { decodeSaveCode(typo); return 'typo accepted'; } catch(e){ if (e.message!=='CODE HAS A TYPO') return 'typo: '+e.message; }
        try { decodeSaveCode('hello'); return 'junk accepted'; } catch(e){}
        if (!importSaveText(2, code)) return 'import failed';
        return JSON.parse(localStorage.getItem(SAVE_KEY)).slots[2].name==='OLDIE' ? null : 'import not persisted';
      });
    } },
];
for (const c of SAVE_CASES){
  const problems = [];
  const context = await browser.newContext();
  await context.addInitScript(({ init, block })=>{
    if (block){
      Object.defineProperty(window, 'localStorage', { configurable:true, get(){ throw new DOMException('denied', 'SecurityError'); } });
      return;
    }
    if (sessionStorage.getItem('smokeSeeded')) return;
    sessionStorage.setItem('smokeSeeded', '1');
    localStorage.clear();
    for (const [k, v] of Object.entries(init||{})) localStorage.setItem(k, v);
  }, { init:c.init, block:!!c.blockStorage });
  const page = await context.newPage();
  watch(page, problems);
  page.on('dialog', d=> d.accept());
  await page.goto(base+'index.html?screen=files', { waitUntil:'load' });
  await page.waitForTimeout(300);
  try { const err = await c.run(page); if (err) problems.push(err); }
  catch(e){ problems.push('threw: '+e.message); }
  console.log((problems.length ? 'FAIL ' : 'ok   ')+'save: '+c.name);
  for (const p of problems) console.log('       '+p);
  failures += problems.length ? 1 : 0;
  await context.close();
}

await browser.close();
server.close();
const total = PAGES.length + SAVE_CASES.length;
console.log(failures ? `smoke: ${failures} FAILED (of ${total} checks + Node registry load)` : `smoke: all ${total} checks OK`);
process.exit(failures ? 1 : 0);
