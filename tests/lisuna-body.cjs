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
      // Her hair moves (Jessie, 22 Dec: "it looks so stiff"): the spring follows her head's motion while she runs,
      // and settles while she stands.
      if (state === 'run' || state === 'idle-neutral') {
        let most = 0;
        for (let k = 0; k < 16; k++) { const w = await page.evaluate(() => Array.from(LISUNA_BODY.sway)); most = Math.max(most, Math.hypot(...w)); await page.waitForTimeout(50); }
        console.log(state, 'hair sway', most.toFixed(4));
        if (state === 'run') assert.ok(most > .002, 'her hair swings while she runs: ' + most);
        else assert.ok(most < .03, 'her hair settles while she stands: ' + most);
      }
      await page.screenshot({ path: path.join(shots, i + '-' + state + '.png') });
    }
    const diff = (a, b) => a && b ? a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) : 0;
    const draws = await page.evaluate(() => LISUNA_BODY.draws);
    console.log('draws', draws, 'walk vs idle', diff(seen.walk, seen['idle-neutral']).toFixed(3), 'run vs idle', diff(seen.run, seen['idle-neutral']).toFixed(3));
    assert.ok(draws > 10);
    assert.ok(diff(seen.walk, seen['idle-neutral']) > .01 || diff(seen.run, seen['idle-neutral']) > .01, 'native states move her bones');
    assert.deepEqual(errors, []);
    console.log('PASS Lisuna on the native rig: loads, 1.60 m, drawn, native states move her');
  } finally { await browser?.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
