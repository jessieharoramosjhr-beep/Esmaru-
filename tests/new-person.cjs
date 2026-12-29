/* NEWPERSON16 (source/main/055zzz7za) and its tool tools/creator/new.cjs: a new character out of a few words, in minutes.
   Jessie, 28 Dec 2026: "if another agent is making a new character, it's like easy and it takes minutes."
     node tests/new-person.cjs            GAME=<folder>: another build
   What it guards: every word of the guide works; the same words give the same person; a wrong word stops with the words there are; the rules of the peoples hold; everybody made stands on our own
   heads and bodies; one can be put on the ground, once; an example of the guide is drawn without errors. */
const fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.resolve(process.env.GAME || path.join(__dirname, '..', 'game')); let bad = 0; const ok = (v, w, m = '') => { console.log((v ? 'PASS ' : 'FAIL ') + w + (m !== '' ? '   ' + m : '')); if (!v) bad++; };
(async () => {
  const { chromium } = require('playwright'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' }, errs = [];
  const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, d) => { r.writeHead(e || !f.startsWith(ROOT) ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e || !f.startsWith(ROOT) ? '' : d); }); }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await br.newContext({ viewport: { width: 400, height: 600 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, quality: 2, volume: 0 })); }); const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message));
  const J = (f, a) => page.evaluate(([s, a]) => window.__fix111.ev('(' + s + ')(' + JSON.stringify(a === undefined ? null : a) + ')'), [f.toString(), a]);
  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab`, { timeout: 120000 }); await page.waitForFunction(() => window.CHARLAB && CHARLAB.ready && window.NEWPERSON16 && window.__fix111, null, { timeout: 120000 }); await page.evaluate(() => cancelAnimationFrame(CHARLAB.raf));
    ok(await J(() => NEWPERSON16.ready()), 'the files of the creator are there'); ok(await J(() => NEWPERSON16.err === null), 'the list of those made so far loads', String(await J(() => Object.keys(NEWPERSON16.CAST).length)) + ' in it');
    const r = await J(() => {
      const N = NEWPERSON16, w = N.words(), base = { id: 'test.one', name: 'Test', sex: 'f', age: 30, people: 'keilan', seed: 5 }, out = { made: 0, no: [] }, S = JSON.stringify, no = (q, re) => { try { N.make(Object.assign({}, base, q)); out.no.push('went through: ' + S(q)); } catch (e) { if (!re.test(e.message)) out.no.push(S(q) + ' said: ' + e.message.slice(0, 90)); } };
      const put = q => { const p = N.make(Object.assign({}, base, q)); out.made++; return p; };
      /* every word */
      const m = { people: 'castilian', sex: 'm' }; for (const s of w.skin) put({ ...m, skin: s }); for (const s of w.tint) put({ ...m, skin: 'brown, ' + s }); for (const e of w.eyes) put({ ...m, eyes: e }); for (const c of w.hairColour) put({ ...m, hair: { colour: c } }); for (const [k, n] of w.hair) { if (put({ hair: k }).dna.face16.hair.style !== k || put({ ...m, hair: n }).dna.face16.hair.style !== k) out.no.push('hair ' + k); }
      for (const b of w.beard) put({ ...m, beard: b }); for (const f of w.face) put({ face: { [f]: 'g09' } }); for (const g of w.givers) put({ face: { nose: g } }); for (const [k, , , lo, hi] of w.pull) { put({ pull: { [k]: lo } }); put({ pull: { [k]: [hi, lo] } }); } for (const b of w.bodies) put({ body: { whole: b } }); for (const p of w.parts) put({ body: { parts: { [p]: 'b10' } } });
      const h = put({ hair: { line: [30, 50, 40, 10], full: -20 } }).dna.face16.hair; if (S(h.line) !== '[30,50,40,10]' || h.vol !== -20) out.no.push('the hairline: ' + S(h)); if (put({ body: { height: 80, bust: 70 } }).dna.height !== .8) out.no.push('height');
      /* the same twice, and another number is another person */
      out.same = S(put({}).dna) === S(put({}).dna); out.other = S(put({ seed: 6 }).dna.face16) !== S(put({}).dna.face16);
      /* not known, not allowed */
      no({ id: 'Test One' }, /small letters/); no({ name: '' }, /name/); no({ people: 'moorish' }, /There is/); no({ sex: 'x' }, /There is/); no({ age: 12 }, /16/); no({ face: { nose: 'g99' } }, /There is/); no({ face: { mask: 'g01' } }, /There is/); no({ hair: 'mohawk' }, /There is/); no({ skin: 'very light' }, /Keilan/); no({ eyes: 'blue' }, /Keilan/); no({ clothes: 'silk' }, /There is/); no({ body: { whole: 'b99' } }, /There is/); no({ hair: { line: 400 } }, /-100/);
      no({ ...m, age: 17, beard: 'full' }, /18/); no({ age: 17, body: { whole: 'b10' } }, /18/);
      /* chance keeps to the peoples, and nobody is one existing person */
      let light = 0, blue = 0, one = 0; for (let i = 1; i <= 60; i++) { const f = put({ seed: i }).dna.face16; if (f.skin.m < 600) light++; if (f.eye.some(e => e === 3 || e === 4)) blue++; const c = {}; for (const k in f.parts) c[f.parts[k]] = (c[f.parts[k]] || 0) + 1; if (Math.max(...Object.values(c)) > 5) one++; } out.light = light; out.blue = blue; out.one = one;
      return out;
    });
    ok(!r.no.length, `every word works and every wrong one is told so (${r.made} people made)`, r.no.slice(0, 4).join(' | ')); ok(r.same && r.other, 'the same words give the same person, another number another'); ok(!r.light && !r.blue, 'sixty Keilan by chance: nobody light, no blue or grey eyes'); ok(!r.one, 'nobody by chance takes more than five features from one person', r.one + ' of 60');
    /* the examples of the guide, drawn */
    for (const q of JSON.parse(fs.readFileSync(path.join(__dirname, '../tools/creator/new/example.json'), 'utf8'))) {
      const d = await J(q => { const p = NEWPERSON16.make(q), o = CHARLAB.people[0], d = JSON.parse(JSON.stringify(p.dna)); d.uid = 88000 + (window.__n = (window.__n || 0) + 1); d.islandBorn115 = p.people === 'keilan'; o.dn = d; o.age = p.age; if (o.e && o.e.v) { o.e.v.age = p.age; o.e.v.dna = d; o.e.v.sex = p.sex; } CHARLAB.set({ state: 'idle-neutral', view: 'full', subject: 0, hud: false }); return d.uid; }, q);
      let up = false; for (let i = 0; i < 90 && !up; i++) { await page.evaluate(() => CHARLAB.capture()); up = await J(() => { const d = CHARLAB.people[0].dn, r = MADEDRAW16.people.get(d.uid); return !!(MADEDRAW16.ready(d) && r && !r.running); }); await page.waitForTimeout(60); }
      const s = await J(() => { const d = CHARLAB.people[0].dn; return { name: MADEDRAW16.name && MADEDRAW16.name(d), err: MADEDRAW16.err, body: !!d.bp || BODYPARTS16.usable && BODYPARTS16.usable(d) }; }); ok(up && !s.err, q.id + ' stands there on our own head and body', JSON.stringify(s));
    }
    const sp = await J(() => { const p = NEWPERSON16.make({ id: 'test.ground', name: 'Test', sex: 'm', age: 44, people: 'castilian', seed: 9 }); NEWPERSON16.add(p); const n = ents.length, a = NEWPERSON16.spawn('test.ground', P.x + 2, P.y, P.z + 2), b = NEWPERSON16.spawn('test.ground', P.x, P.y, P.z); return { one: a === b, n: ents.length - n, name: a.v.name, age: a.v.age, face: !!(a.v.dna || castDNA112('test.ground')).face16 }; });
    ok(sp.one && sp.n === 1 && sp.name === 'Test' && sp.age === 44 && sp.face, 'one of them is put on the ground, once', JSON.stringify(sp));
    ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  } finally { await br.close(); server.close(); } console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('FAIL', String(e && e.stack || e).slice(0, 700)); process.exit(1); });
