/* The supplied bodies (055zzh, SUPPLIED_BODY): Jessie's sculpted woman and man on every adult, in the character lab, with
   the virtual Xbox controller attached.
   - both bodies load, register their targets and draw their detailed skin (vertex counts from the sculpt's LOD);
   - bare, the linen band and braies show; dressed, the cloth covers the skin and nothing of the sculpt pokes through it;
   - fat, muscle, chest and hips still move the detailed body (measured on the built mesh, in the right direction);
   - the opt-out ('island') draws the old body; a child keeps the native body;
   - no page errors. Contact shots: qa/supplied-bodies/. Run: node tests/supplied-bodies.cjs */
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright'); const root = path.resolve(__dirname, '../game'), OUT = path.join(__dirname, '..', 'qa', 'supplied-bodies'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
const server = http.createServer((req, res) => { const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)); if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => { res.writeHead(err ? 404 : 200, { 'Content-Type': file.endsWith('.js') ? 'text/javascript' : file.endsWith('.html') ? 'text/html' : file.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); res.end(err ? '' : data); }); });
(async () => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 780 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, padGuideAuto: false, quality: 1 }));
    const gamepad = window.__testXbox = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 02fd)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })) };
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [gamepad] }); });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => { errors.push(e.message); console.log('PAGE ERROR', e.message); });
  page.on('console', m => { if (m.type() === 'warning' && /supplied/.test(m.text())) { errors.push(m.text()); console.log('WARN', m.text()); } });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab`, { timeout: 180000 });
  await page.waitForFunction(() => window.CHARLAB && CHARLAB.ready && window.SUPPLIED_BODY && (SUPPLIED_BODY.ready || SUPPLIED_BODY.error), null, { timeout: 300000 });
  /* the game's globals live in its script scope, not on window: run through the game's own eval */
  const J = async (f, a) => page.evaluate(([src, a]) => window.__fix111.ev('(' + src + ')(' + JSON.stringify(a === undefined ? null : a) + ')'), [f.toString(), a]);
  const st = await J(() => ({ ready: SUPPLIED_BODY.ready, err: SUPPLIED_BODY.error, f: !!MB.T['supplied/woman1'], m: !!MB.T['supplied/man1'] }));
  ok(st.ready && st.f && st.m, 'both bodies load and register their targets ' + JSON.stringify(st));

  /* the lab trio becomes: a bare woman, a bare man, a dressed woman */
  const setup = async (spec) => J(spec => { const P = CHARLAB.people; spec.forEach((s, k) => { const p = P[k], d = p.dn; d.frame = s.frame; delete d.charlabOriginal; delete d.hhOriginalWear; d.body1 = s.body1;
      for (const key of ['fat', 'fit', 'chest', 'hips', 'shoulders']) d[key] = s[key] ?? .5; d.fat = s.fat ?? .35; d.fit = s.fit ?? .4;
      d.out = { everyday: Object.assign({}, d.out.everyday || {}, { top: s.top, bottom: s.bottom, shoes: s.shoes || 'bare', head: 'none', belt: !!s.belt, cloak: false, apron: false, sleeves: 'long' }) }; p.age = s.age || 28; p.e.v.age = p.age; d._v = (d._v || 1) + 1; });
    CHARLAB.set({ subject: 'all', view: 'full', state: 'idle-neutral', hud: false }); return 1; }, spec);
  const builtFor = async (k) => J(k => { const p = CHARLAB.people[k]; SUPPLIED_BODY.last = null; const r = buildHuman(p.dn, p.age, 'everyday'); return { last: SUPPLIED_BODY.last, n: r.n }; }, k);
  const shot = async (name) => { await page.waitForTimeout(2500); await page.screenshot({ path: path.join(OUT, name + '.png'), timeout: 180000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')')); };
  const res = await J(() => { HU.res = 1.35; return HU.res; });

  await setup([{ frame: .1, top: 'bare', bottom: 'none' }, { frame: .9, top: 'bare', bottom: 'none' }, { frame: .1, top: 'dress', bottom: 'none', shoes: 'boots', belt: true }]);
  const w = await builtFor(0), m = await builtFor(1), d = await builtFor(2);
  ok(w.last && w.last.sex === 'f' && w.last.sculpt > 15000, 'a bare woman draws the sculpted skin ' + JSON.stringify(w.last));
  ok(m.last && m.last.sex === 'm' && m.last.sculpt > 15000, 'a bare man draws the sculpted skin ' + JSON.stringify(m.last));
  ok(w.last && w.last.linen > 1000 && m.last && m.last.linen > 1000, 'the band and braies are linen (' + (w.last && w.last.linen) + ', ' + (m.last && m.last.linen) + ' vertices)');
  ok(d.last && d.last.sculpt < w.last.sculpt * .5, 'a dress covers most of the sculpted skin (' + (d.last && d.last.sculpt) + ' drawn)');
  await shot('1-woman-man-dressed');

  /* the body still answers its sliders: measure the hips and the bust on the drawn skin */
  const girth = async (k, y0, y1) => J(([k, y0, y1]) => { const p = CHARLAB.people[k], r = buildHuman(p.dn, p.age, 'everyday'), V = r.v, D = r.D || bodyDims(p.dn, p.age), O = restOrigins(D);
    let lo = 1e9, hi = -1e9, zl = 1e9, zh = -1e9; const H = D.H || 1.7;
    for (let i = 0; i < r.n; i++) { const o = i * 16, mt = V[o + 12] % 32; if (mt !== 0 && mt !== 15) continue; const b = Math.floor(V[o + 9] + .02), Ob = (rig97Origins(D)[b] || O[0]);
      const x = V[o] + Ob[0], y = V[o + 1] + Ob[1], z = V[o + 2] + Ob[2]; if (y < y0 * H || y > y1 * H || (b >= 3 && b <= 6) || (b >= 18 && b <= 21) || b >= 26) continue; lo = Math.min(lo, x); hi = Math.max(hi, x); zl = Math.min(zl, z); zh = Math.max(zh, z); }
    return +((hi - lo) + (zh - zl)).toFixed(4); }, [k, y0, y1]);
  const hip0 = await girth(0, .46, .54), bust0 = await girth(0, .68, .74);
  await J(() => { const d = CHARLAB.people[0].dn; d.fat = .9; d._v++; }); const hipF = await girth(0, .46, .54);
  await J(() => { const d = CHARLAB.people[0].dn; d.fat = .35; d.hips = .95; d._v++; }); const hipH = await girth(0, .46, .54);
  await J(() => { const d = CHARLAB.people[0].dn; d.hips = .5; d.chest = .95; d._v++; }); const bustC = await girth(0, .68, .74);
  ok(hipF > hip0 * 1.04, 'fat widens her hips (' + hip0 + ' -> ' + hipF + ')');
  ok(hipH > hip0 * 1.03, 'the hips slider widens her hips (' + hip0 + ' -> ' + hipH + ')');
  ok(bustC > bust0 * 1.02, 'the chest slider fills her bust (' + bust0 + ' -> ' + bustC + ')');
  await setup([{ frame: .1, top: 'bare', bottom: 'none', fat: .95, hips: .8, chest: .8 }, { frame: .9, top: 'bare', bottom: 'none', fat: .95 }, { frame: .9, top: 'bare', bottom: 'none', fit: 1, fat: .1 }]);
  await shot('2-fat-woman-fat-man-muscular-man');
  await setup([{ frame: .1, top: 'bare', bottom: 'none', fat: 0, fit: .1 }, { frame: .9, top: 'bare', bottom: 'none', fat: 0, fit: .1 }, { frame: .1, top: 'shirt', bottom: 'trousers', shoes: 'boots', belt: true, fat: .95, chest: .9 }]);
  await shot('3-thin-woman-thin-man-dressed-full');
  await setup([{ frame: .9, top: 'tunic', bottom: 'hose', shoes: 'boots', belt: true }, { frame: .9, top: 'robe', bottom: 'none', shoes: 'boots' }, { frame: .1, top: 'gown', bottom: 'none', shoes: 'boots' }]);
  await shot('4-tunic-robe-gown');
  await J(() => CHARLAB.set({ state: 'walk' })); await shot('5-walking');

  /* the opt-out and children */
  await setup([{ frame: .1, top: 'bare', bottom: 'none', body1: 'island' }, { frame: .9, top: 'bare', bottom: 'none', age: 9 }, { frame: .1, top: 'bare', bottom: 'none', age: 70 }]);
  const isl = await builtFor(0), kid = await builtFor(1), old = await builtFor(2);
  ok(!isl.last, 'the island opt-out draws the old body');
  ok(!kid.last, 'a child keeps the native body');
  ok(old.last && old.last.sex === 'f', 'an old woman takes the sculpt too ' + JSON.stringify(old.last));
  await shot('6-island-child-old');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
