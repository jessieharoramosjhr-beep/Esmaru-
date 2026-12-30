/* bench.cjs: a workbench. The game runs once and stays open; a module that was changed is laid into it again without building or starting anew, and one thing at a time is looked at, in the hand or in the world.
   Made on 30 Dec 2026 for the tools in the hand: a build and a new start took a minute for every look; this takes about three seconds.
     node tools/place/bench.cjs --open 8940                       start it (about a minute and a half), it stays open; SEED=905357006 is the story's island
     node tools/place/bench.cjs --to 8940 --load source/main/055zzzzzzzzg-tools-in-hand.js      lay that file in again
     node tools/place/bench.cjs --to 8940 --hand axe_3 --at .02,-.24,.52,-.15,0,0 --out /tmp/a.jpg     the thing in her hand, held where one wants to look (x right, y up, z away from the eye, then three turns)
     node tools/place/bench.cjs --to 8940 --hand axe_3 --out /tmp/b.jpg                            as it is carried
     node tools/place/bench.cjs --to 8940 --eval 'HH.tools16.tris'                                ask the running game something
     node tools/place/bench.cjs --to 8940 --stand 168,180,0,-.2 --hour .4 --third 1               where she stands (x, z, yaw, pitch), the hour (0 to 1), seen from outside
     node tools/place/bench.cjs --close 8940
   Several can go in one call and are done in that order: --load, --eval, --stand, --hour, --third, --hand, --out. A module can be laid in again when it is written as HH.name = (() => {...})(); what it hooked into the
   first time stays hooked, so start anew before a test. Only for makers: nothing of this is in the game. */
const http = require('http'), fs = require('fs'), path = require('path'), A = process.argv.slice(2), has = k => A.includes(k), val = k => { const i = A.indexOf(k); return i < 0 ? null : A[i + 1]; };
if (has('--open')) {
  process.env.START_ONLY = '1'; process.env.PAD = '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
  require('../../tests/wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
    const G = s => page.evaluate(x => { try { const r = window.__fix111.ev(x); return typeof r === 'string' ? r : JSON.stringify(r); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 600); } }, s);
    for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(250); }
    /* it draws only when it is asked to, so an open bench costs next to nothing */
    await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;const r=o.apply(this,arguments);window.__size=[...document.querySelectorAll('canvas')].map(c=>c.width+'x'+c.height).join();return r}};window.__hour=.4;setInterval(()=>{P.hp=Math.max(P.hp,60);P.stam=Math.max(P.stam||0,60);tod=window.__hour},400);return 1})()`);
    const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 60000 }); } };
    http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', async () => { try { const o = JSON.parse(b), out = []; if (o.close) { r.end('closed'); await browser.close(); server.close(); process.exit(0); }
      if (o.load) out.push('loaded ' + (await G(o.load + '\n;1'))); if (o.ev) out.push(await G(o.ev));
      if (o.stand) { const [x, z, yaw, pitch] = o.stand; await G(`(()=>{const y=terrainPoint111(${x},${z});P.x=${x};P.z=${z};P.y=(y===null?groundY(Math.floor(${x}),Math.floor(${z}))+1:y)+.02;P.vx=P.vy=P.vz=0;P.yaw=${yaw || 0};P.pitch=${pitch || 0};return 1})()`); }
      if (o.hour !== undefined) await G('window.__hour=tod=' + o.hour); if (o.third !== undefined) await G(`S.camera63='${o.third ? 'third' : 'first'}'`);
      if (o.hand) out.push(await G(`(()=>{const id=${JSON.stringify(o.hand)};inv[id]=Math.max(1,inv[id]|0);hotbar[0]=id;sel=0;CB.holster=false;HAND1214.inspect=${o.at ? `{p:[${o.at.slice(0, 3)}],r:[${o.at.slice(3, 6)}]}` : 'null'};const w=cbWeapon();return [w&&w.id,HH.tools16&&HH.tools16.keyOf(w),HH.tools16&&HH.tools16.err,HAND1214.err]})()`));
      if (o.out) { await page.waitForTimeout(o.hand ? 700 : 100); await paint(o.n || 3);
        /* the game changes its own resolution while nothing is drawn, and a canvas that changes size is empty: then the picture is black. Drawn and taken again until the size held still */
        for (let k = 0; k < 4; k++) { await page.screenshot({ path: o.out, type: 'jpeg', quality: 92 }); if (await page.evaluate(() => window.__size === [...document.querySelectorAll('canvas')].map(c => c.width + 'x' + c.height).join())) break; await paint(1); } out.push(o.out); }
      if (errors.length) out.push('page errors: ' + errors.splice(0).join(' | ').slice(0, 600)); r.end(out.join('\n')); } catch (e) { r.end('ERR ' + e.message.slice(0, 500)); } }); }).listen(+val('--open'), () => console.log('the bench is open on ' + val('--open')));
  }).catch(e => { console.log('ERR', e.message); process.exit(1); });
} else {
  const n = s => s.split(',').map(Number), f = val('--load'), o = {}; if (has('--close')) o.close = 1; if (f) o.load = fs.readFileSync(f, 'utf8'); if (val('--eval')) o.ev = val('--eval'); if (val('--stand')) o.stand = n(val('--stand')); if (val('--hour')) o.hour = +val('--hour'); if (val('--third')) o.third = +val('--third'); if (val('--hand')) o.hand = val('--hand'); if (val('--at')) o.at = n(val('--at')); if (val('--out')) o.out = path.resolve(val('--out')); if (val('-n')) o.n = +val('-n');
  const q = http.request({ port: +(val('--to') || val('--close')), method: 'POST' }, r => { let b = ''; r.on('data', d => b += d); r.on('end', () => console.log(b)); }); q.on('error', e => console.log('no bench there: ' + e.message)); q.end(JSON.stringify(o));
}
