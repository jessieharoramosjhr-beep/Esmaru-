// node tests/lisuna-body.cjs: Lisuna's supplied body on the game's own rig (055zzz7), in the character lab.
// Checks her model loads, draws through drawHumanMesh, stands 1.60 m tall, and that native states (idle, walk, run, talk,
// afraid) move her: the bones differ between states. Shots in qa/lisuna-body. Look at them.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../game');
const shots = path.join(__dirname, '../qa/lisuna-body'); fs.mkdirSync(shots, { recursive: true });
const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => { if (err) { res.writeHead(404); return res.end(); }
    const type = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' }[path.extname(file)];
    res.writeHead(200, { 'Content-Type': type || 'application/octet-stream' }); res.end(data); });
});
(async () => {
  let browser;
  try {
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : process.env.FULL !== '0' ? { channel: 'chromium' } : {}),
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const ctx = await browser.newContext({ viewport: { width: 520, height: 560 }, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, quality: 1 })); });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?charlab&lisuna');
    await page.waitForFunction(() => window.LISUNA_BODY && (LISUNA_BODY.lab || LISUNA_BODY.error), null, { timeout: 90000 });
    assert.equal(await page.evaluate(() => LISUNA_BODY.error), null);
    await page.waitForFunction(() => LISUNA_BODY.draws > 3, null, { timeout: 30000 });
    const meta = await page.evaluate(() => ({ H: LISUNA_BODY.meta.height, parts: LISUNA_BODY.meta.parts }));
    assert.equal(meta.H, 1.6); assert.ok(meta.parts.body.max[1] > 1.59 && meta.parts.body.max[1] < 1.61);
    // A steady light breeze: the island's weather builds and its gusts come and go, and whether one fell inside the moment her hair was measured was luck.
    await page.evaluate(js => __fix111.ev(js), "Object.defineProperty(AIR117,'base',{get:()=>1.1,set(){}});Object.defineProperty(AIR117,'t',{get:()=>4,set(){}});{const d0=drawHumanMesh;drawHumanMesh=function(...a){if(a[12])window.__vp=Array.from(a[12].vp||mVP);const r=d0.apply(this,a);window.__bones=Array.from(HU.bones.subarray(0,56*16));return r}}0");
    const bones = () => page.evaluate(() => Array.from(LISUNA_BODY.sample));
    const seen = {};
    for (const [i, [state, yaw, view]] of [['idle-neutral', 0, 'full'], ['idle-neutral', 1.57, 'full'], ['idle-neutral', 3.14, 'full'], ['idle-afraid', 0, 'full'],
      ['walk', .6, 'full'], ['run', .6, 'full'], ['talk', 0, 'head'], ['idle-grief', .3, 'full']].entries()) {
      await page.evaluate(([state, yaw, view]) => { CHARLAB.set({ state, view }); CHARLAB.people[0].yaw = yaw; }, [state, yaw, view]);
      await page.waitForTimeout(600);
      const joints=await bones();
      if(['idle-neutral','walk','run'].includes(state)){
        const drop=joints[1]-joints[4];
        console.log(state,'left elbow drop',drop.toFixed(3));
        assert.ok(drop>.1,state+' elbow stays at shoulder height');
      }
      if (!seen[state]) seen[state] = joints;
      // Her hands are a second mesh with their own shader: they must read as the same skin as the forearm they grow from.
      if (i === 0) for (const [side, e, h, k] of [['left', 4, 19, 32], ['right', 6, 21, 47]]) {
        const c = await page.evaluate(async ([e, h, m]) => {
          const im = new Image(); im.src = CHARLAB.capture(); await im.decode(); const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const g = k.getContext('2d'); g.drawImage(im, 0, 0);
          const V = window.__vp, B = window.__bones, at = j => [12, 13, 14].map(q => B[j * 16 + q]), E = at(e), W = at(h), K = at(m);   // elbow, wrist, the middle finger's knuckle
          return [W.map((v, q) => v + (E[q] - v) * .22), ...[.35, .45, .55, .65, .75].map(f => W.map((v, q) => v + (K[q] - v) * f))].map(p => { const w = V[3] * p[0] + V[7] * p[1] + V[11] * p[2] + V[15], x = (V[0] * p[0] + V[4] * p[1] + V[8] * p[2] + V[12]) / w, y = (V[1] * p[0] + V[5] * p[1] + V[9] * p[2] + V[13]) / w;
            const d = g.getImageData(Math.round((x * .5 + .5) * k.width) - 1, Math.round((.5 - y * .5) * k.height) - 1, 3, 3).data, s = [0, 0, 0]; for (let q = 0; q < 36; q += 4) for (let z = 0; z < 3; z++) s[z] += d[q + z] / 9; return s; });
        }, [e, h, k]);
        // The back of the hand is narrow and moves: one point can land beside it, on the wall behind. The middle one of five is hers.
        const lum = v => v[0] * .3 + v[1] * .59 + v[2] * .11, hue = v => v[0] / Math.max(1, v[2]), arm = c[0], hand = c.slice(1).sort((p, q) => hue(p) - hue(q))[2];
        console.log(side, 'forearm', arm.map(Math.round).join(), 'hand', hand.map(Math.round).join());
        assert.ok(lum(hand) / lum(arm) > .55 && lum(hand) / lum(arm) < 1.7, side + ' hand is as light as its forearm');
        assert.ok(hue(hand) / hue(arm) > .72 && hue(hand) / hue(arm) < 1.4, side + ' hand is the colour of its forearm');
      }
      // Her hair moves (Jessie, 22 Dec: "it looks so stiff"): the spring follows her head's motion while she runs,
      // and settles while she stands.
      if (state === 'run' || state === 'idle-neutral') {
        /* a turn swings the hair for a few seconds of its own time: on a slow machine the strands run slower than the clock */
        if (state === 'idle-neutral') { const n0 = await page.evaluate(() => LISUNA_BODY.hair ? LISUNA_BODY.hair.steps : 0); for (let k = 0; k < 200 && await page.evaluate(n => LISUNA_BODY.hair && LISUNA_BODY.hair.steps - n < 270, n0); k++) await page.waitForTimeout(150); }
        let most = 0;
        for (let k = 0; k < 16; k++) { const w = await page.evaluate(() => Array.from(LISUNA_BODY.sway)); most = Math.max(most, Math.hypot(...w)); await page.waitForTimeout(50); }
        console.log(state, 'hair sway', most.toFixed(4));
        if (state === 'run') assert.ok(most > .002, 'her hair swings while she runs: ' + most);
        else assert.ok(most < .045, 'her hair settles while she stands (a breeze still moves it a little): ' + most);
      }
      await page.screenshot({ path: path.join(shots, i + '-' + state + '.png') });
    }
    // The strands (HAIR16, Jessie: "research how actual hair flows"): on, simulated, never inside her body, and a quick
    // turn leaves the long hair behind before it follows.
    const strands = await page.evaluate(() => ({ on: LISUNA_BODY.strands, maxV: LISUNA_BODY.maxV, err: LISUNA_BODY.hairErr || null }));
    console.log('strands', JSON.stringify(strands));
    assert.equal(strands.on, 1, 'hair strands on');
    await page.evaluate(() => { CHARLAB.set({ state: 'idle-neutral', view: 'full' }); CHARLAB.people[0].yaw = 2.6; });
    await page.waitForTimeout(1500);
    let lag = 0, clear = 1, nan = false;
    for (let k = 0; k < 24; k++) {
      const r = await page.evaluate(k => { const p = CHARLAB.people[0]; p.yaw = 2.6 + Math.min(1, k / 6) * 1.5; const h = LISUNA_BODY.hair;
        return h ? { lag: Math.hypot(h.tip[0], h.tip[2]), clear: h.clear, nan: Array.from(h.x).some(v => !(v === v)), steps: h.steps } : null; }, k);
      if (r) { lag = Math.max(lag, r.lag); clear = Math.min(clear, r.clear); nan = nan || r.nan; }
      if (k === 4) await page.screenshot({ path: path.join(shots, '9-hair-turn.png') });
      await page.waitForTimeout(33);
    }
    console.log('turn lag', lag.toFixed(3), 'clear', clear.toFixed(4));
    assert.ok(lag > .015, 'a quick turn leaves her hair behind: ' + lag);
    assert.ok(clear > -.006 && !nan, 'the strands stay out of her body and finite');
    await page.evaluate(() => { CHARLAB.set({ state: 'run', view: 'full' }); CHARLAB.people[0].yaw = 2.4; });
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(shots, '10-hair-run.png') });
    const diff = (a, b) => a && b ? a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) : 0;
    const draws = await page.evaluate(() => LISUNA_BODY.draws);
    console.log('draws', draws, 'walk vs idle', diff(seen.walk, seen['idle-neutral']).toFixed(3), 'run vs idle', diff(seen.run, seen['idle-neutral']).toFixed(3));
    assert.ok(draws > 10);
    assert.ok(diff(seen.walk, seen['idle-neutral']) > .01 || diff(seen.run, seen['idle-neutral']) > .01, 'native states move her bones');
    assert.deepEqual(errors, []);
    console.log('PASS Lisuna on the native rig: loads, 1.60 m, drawn, native states move her');
  } finally { await browser?.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
