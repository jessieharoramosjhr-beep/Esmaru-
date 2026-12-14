/* Real-world river scene, camera clearance and outfit restoration in First Light.
   CHROMIUM_PATH=/usr/bin/chromium node tests/river-world.cjs */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const pad = require('./xbox-pad.cjs');  /* the world is started on a virtual Xbox controller */
const ROOT = path.join(__dirname, '..', 'game');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.jpg':'image/jpeg', '.png':'image/png', '.m4a':'audio/mp4', '.mp3':'audio/mpeg', '.css':'text/css' };
const MODES = ['First Light'];
const bathShots=process.env.SHOTS||'/tmp/river-bath-world';fs.mkdirSync(bathShots,{recursive:true});

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(data); });
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  let failed = 0;
  for (const mode of MODES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
    await pad.install(ctx);
    const page = await ctx.newPage(), errors = [];await page.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:1}));});
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    const t0 = Date.now();
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => !document.getElementById('boot110') && /First Light/.test(document.body.innerText), null, { timeout: 120000 });
    const titleMs = Date.now() - t0;
    // Some buttons are added a second or two after the menu appears, so wait for this one.
    const pick = m => [...document.querySelectorAll('#screen button')].find(b => b.textContent.replace(/\s+/g, ' ').includes(m));
    let found = false;
    for (let i = 0; i < 60 && !found; i++) { found = await page.evaluate(`!!(${pick})(${JSON.stringify(mode)})`); if (!found) await page.waitForTimeout(250); }
    // Pick the mode with the D-pad and A, as a controller player does.
    if (found && !await pad.choose(page, pad.escape(mode), '#screen').catch(() => false)) found = false;
    if (!found) { console.log(`FAIL  ${mode.padEnd(22)} no such button on the title screen`, await page.evaluate(() => [...document.querySelectorAll('#screen button')].map(b => b.textContent.slice(0, 20)).join(' | ')).catch(e => e.message)); failed++; await ctx.close(); continue; }
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(800);
      // The Heir's Time asks a few questions; A Life on the Island opens a character sheet with a Begin button.
      const clicked = await page.evaluate(async () => { const b = document.querySelector('#hr3start #hr3opts button, #cu3go'); if (!b) return false; const t = (b.getAttribute('aria-label') || b.textContent).replace(/\s+/g, ' ').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); await window.__padChoose('^' + t); return true; }).catch(() => true);
      if (!clicked && i > 2) break;
    }
    await page.waitForTimeout(20000);
    console.log('real river', await page.evaluate(()=>__fix111.ev(`(() => {let at=null,best=Infinity;for(let x=3;x<SX-3;x+=2)for(let z=3;z<SZ-3;z+=2){const y=groundY(x,z)+1,d=(x-P.x)**2+(z-P.z)**2;if(d<best&&y>0&&waterAt(x+.5,y+.35,z+.5)&&!waterAt(x+.5,y+1.65,z+.5)&&RIVER_BATH.pickYaw({x:x+.5,y,z:z+.5})!=null){best=d;at=[x+.5,y,z+.5];}}if(!at)throw Error('no shallow river');closePanel();inMenu=false;paused=false;P.x=at[0];P.y=at[1];P.z=at[2];P.yaw=0;P.headWater=false;P.inWater=true;Object.defineProperty(P,'hp',{configurable:true,get:()=>100,set:()=>{}});if(!RIVER_BATH.begin())throw Error('river scene refused');document.dispatchEvent(new Event('pointerlockchange'));if(paused||inMenu)throw Error('bath pointer release opened pause');const menu={axes:[0,0],buttons:Array.from({length:18},(_,i)=>({pressed:i===9,value:i===9?1:0}))};RIVER_BATH.padInput(menu,.016);if(!paused||!inMenu)throw Error('Xbox Menu did not pause');closePanel();menu.buttons[9]={pressed:false,value:0};RIVER_BATH.padInput(menu,.016);const camera=cinematicFrame69(),surface=sw119Surface(camera.x,P.y+.35,camera.z);if(surface!=null&&camera.y<surface+.1)throw Error('bath camera below water');return {at,active:RIVER_BATH.active,camera};})()`)));
    await page.waitForTimeout(4000);console.log('river render',await page.evaluate(()=>__fix111.ev('({err:RIVER_BATH.err,active:RIVER_BATH.active,hp:P.hp,original:RIVER_BATH.state().savedOutfit,outfit:law.outfit})')));if(process.env.CAPTURE_BATH)await page.screenshot({path:path.join(bathShots,'river-world.png'),timeout:20000}).catch(()=>console.log('Optional software-rendered screenshot timed out; gameplay assertions continue.'));
    console.log('dress',await page.evaluate(()=>__fix111.ev(`(() => {const B=RIVER_BATH,out=B.state().savedOutfit;B.end(true);if(law.outfit!==out||B.state().undressed)throw Error('did not restore outfit '+JSON.stringify({out,law:law.outfit,state:B.state(),active:B.active,preview:B.preview}));Object.defineProperty(P,'hp',{configurable:true,writable:true,value:100});return {restored:out};})()`)));
    const state = await page.evaluate(() => {
      let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) {}
      const c = document.getElementById('gl');
      return { problemLog: log.map(e => e.m + ' @ ' + e.w), canvas: !!c && c.width > 0, titleStillShowing: /The Dark Path/.test(document.getElementById('screen')?.innerText || '') && !document.getElementById('screen').classList.contains('hidden'), creator: !!document.querySelector('#cas:not(.hidden), .cu3, #cu3') };
    });
    const all = errors.concat(state.problemLog);
    const ok = all.length === 0 && state.canvas && (!state.titleStillShowing || state.creator);
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${mode.padEnd(22)} title in ${titleMs} ms${state.titleStillShowing ? (state.creator ? '  · character creator open' : '  · did not leave the title screen') : ''}`);
    for (const e of all.slice(0, 8)) console.log('      ' + e);
    if (process.env.SHOTS) await page.screenshot({ timeout: 60000, path: path.join(process.env.SHOTS, mode.replace(/\W+/g, '-') + '.png') }).catch(() => console.log('      (screenshot timed out)'));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(failed ? `\n${failed} of ${MODES.length} modes had problems.` : `\nAll ${MODES.length} modes started without errors.`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(2); });
