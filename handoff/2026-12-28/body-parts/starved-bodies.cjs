/* The starved bodies (055zzh, 28 Dec 2026): Jessie's starved woman and man, drawn over a real skeleton, in the character lab with the virtual Xbox controller attached.
   - starving (starve1) takes the thighs, the upper arms and the waist in, the thighs most; the knee ends wider than the thigh;
   - the hip bones stand wider than the waist, a woman's wider than a man's for her height;
   - ribs, spine and hip rims come into the detailed skin (its stand-off list is used), and go again when they eat;
   - half way is half way; dressed, nothing comes through the cloth; an old save's body (no starve1) is unchanged;
   - no page errors. Pictures: qa/starved-bodies/. Run: node tests/starved-bodies.cjs */
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright'); const root = path.resolve(__dirname, '../game'), OUT = path.join(__dirname, '..', 'qa', 'starved-bodies'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const server = http.createServer((req, res) => { const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)); if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => { res.writeHead(err ? 404 : 200, { 'Content-Type': TYPE[path.extname(file)] || 'application/octet-stream' }); res.end(err ? '' : data); }); });
(async () => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 780 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, padGuideAuto: false, quality: 1 }));
    const gamepad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 02fd)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })) };
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [gamepad] }); });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => { errors.push(e.message); console.log('PAGE ERROR', e.message); });
  page.on('console', m => { if (m.type() === 'warning' && /supplied/.test(m.text())) { errors.push(m.text()); console.log('WARN', m.text()); } });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab`, { timeout: 180000 });
  await page.waitForFunction(() => window.CHARLAB && CHARLAB.ready && window.SUPPLIED_BODY && (SUPPLIED_BODY.ready || SUPPLIED_BODY.error), null, { timeout: 300000 });
  const J = async (f, a) => page.evaluate(([src, a]) => window.__fix111.ev('(' + src + ')(' + JSON.stringify(a === undefined ? null : a) + ')'), [f.toString(), a]);
  await J(() => { HU.res = 1.35; return 1; });
  const setup = spec => J(spec => { const P = CHARLAB.people; spec.forEach((s, k) => { const p = P[k], d = p.dn; d.frame = s.frame; delete d.charlabOriginal; delete d.hhOriginalWear; delete d.body1; delete d.castId;
      for (const key of ['chest', 'hips', 'shoulders']) d[key] = .5; d.fat = s.fat ?? (s.st ? .1 : .35); d.fit = s.st ? .2 : .4; if (s.st) d.starve1 = s.st; else delete d.starve1;
      d.out = { everyday: Object.assign({}, d.out.everyday || {}, { top: s.top || 'bare', bottom: s.bottom || 'none', shoes: 'bare', head: 'none', belt: false, cloak: false, apron: false, sleeves: 'long' }) }; p.age = 28; p.e.v.age = 28; d._v = (d._v || 1) + 1; });
    CHARLAB.set({ subject: 'all', view: 'full', state: 'idle-neutral', hud: false }); return 1; }, spec);
  /* widths on the drawn skin, as shares of the body's height: a limb's own (across and deep), and the trunk's */
  const measure = k => J(k => { const p = CHARLAB.people[k]; SUPPLIED_BODY.last = null; const r = buildHuman(p.dn, p.age, 'everyday'), V = r.v, D = r.D || bodyDims(p.dn, p.age), Og = rig97Origins(D), H = D.H || 1.7, hip = Og[1] ? null : null;
    const slab = (y, side, pick) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < r.n; i++) { const o = i * 16, mt = V[o + 12] % 32; if (mt !== 0 && mt !== 15) continue; const bn = Math.floor(V[o + 9] + .02), Ob = Og[bn] || Og[0], x = V[o] + Ob[0], yy = V[o + 1] + Ob[1], z = V[o + 2] + Ob[2]; if (Math.abs(yy - y * H) > .012 * H || !pick(x, bn)) continue; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } return b < a ? null : [+((b - a) / H).toFixed(4), +((d - c) / H).toFixed(4)]; };
    const arm = b => (b >= 3 && b <= 6) || (b >= 18 && b <= 21) || b >= 26; const leg = (x, b) => x > .012 && !arm(b), trunk = (x, b) => !arm(b);
    const rows = {}; for (let y = 20; y <= 74; y += 2) rows[y] = { leg: y < 47 ? slab(y / 100, 1, leg) : null, trunk: slab(y / 100, 0, trunk) };
    return { rows, last: SUPPLIED_BODY.last, thin: SUPPLIED_BODY.lastThin, H }; }, k);
  const shot = async (name, turn) => { await J(t => { CHARLAB.people.forEach(p => { p.yaw = t; p.e.yaw = t; }); return 1; }, turn); await page.waitForTimeout(1800); const u = await page.evaluate(() => CHARLAB.capture()); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(u.split(',')[1], 'base64')); };
  const views = async name => { for (const [n, turn] of [['front', 0], ['back', Math.PI], ['side', Math.PI / 2]]) await shot(name + '-' + n, turn); };

  await setup([{ frame: .1 }, { frame: .9 }, { frame: .1, st: .5 }]); const w0 = await measure(0), m0 = await measure(1), wh = await measure(2); ok(w0.thin === 0 && m0.thin === 0, 'fed, the starved skin is not used');
  await setup([{ frame: .1, st: 1 }, { frame: .9, st: 1 }, { frame: .9, st: .5 }]); const w1 = await measure(0), m1 = await measure(1), mh = await measure(2);
  ok(w1.last && w1.last.lod === 0 && w1.thin === 1 && m1.thin === 1, 'starved, both draw the detailed skin with their bones in it ' + JSON.stringify([w1.last && w1.last.sculpt, w1.thin, m1.thin]));
  const thigh = q => Math.min(...[34, 36, 38, 40].map(y => q.rows[y].leg ? q.rows[y].leg[0] : 9)), knee = q => Math.max(...[24, 26, 28, 30].map(y => q.rows[y].leg ? q.rows[y].leg[0] : 0));
  const waist = q => Math.min(...[58, 60, 62, 64, 66].map(y => q.rows[y].trunk[0])), hips = q => Math.max(...[54, 56, 58].map(y => q.rows[y].trunk[0]));
  for (const [n, a, h, b] of [['woman', w0, wh, w1], ['man', m0, mh, m1]]) { const r = v => v.toFixed(3);
    ok(thigh(b) < thigh(a) * .72, n + ': the thigh goes far in (' + r(thigh(a)) + ' to ' + r(thigh(b)) + ' of the height)');
    ok(knee(b) > thigh(b) * 1.05, n + ': the knee ends wider than the thigh (' + r(knee(b)) + ' over ' + r(thigh(b)) + ')');
    ok(hips(b) > waist(b) * 1.1, n + ': the hip bones stand wider than the waist (' + r(hips(b)) + ' over ' + r(waist(b)) + ')');
    ok(thigh(h) < thigh(a) && thigh(h) > thigh(b), n + ': half starved lies between (' + r(thigh(h)) + ')'); }
  await views('1-starved'); 
  await setup([{ frame: .1, st: .5 }, { frame: .9, st: .5 }, { frame: .1 }]); await views('2-half-and-fed');
  await setup([{ frame: .1, st: 1, top: 'dress' }, { frame: .9, st: 1, top: 'shirt', bottom: 'trousers' }, { frame: .1, st: .5, top: 'shirt', bottom: 'trousers' }]); await views('3-dressed');
  await setup([{ frame: .1 }, { frame: .9 }, { frame: .1 }]); const w2 = await measure(0); ok(Math.abs(thigh(w2) - thigh(w0)) < 1e-6 && w2.thin === 0, 'fed again, she is as she was');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
