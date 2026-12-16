/* PALE16 (055zzq): the Pale carry their minds in their bodies, on the virtual Xbox controller.
   - three Pale side by side: feral (no record), speaking (mind 2), whole (mind 6): starving / fed and strong / max weight;
   - measured on the built bodies: the whole one has the biggest belly, the feral one the thinnest arms;
   - health follows the body (frail when starved, heavy takes more), and weight slows the heavy one;
   - the weight system: a speaking Pale whose mind grows and who has eaten fills out over nights, not at once;
   - the first time a kind is seen close, a line says what the body tells;
   - no page errors. Screenshot: qa/pale-bodies/. Run: node tests/pale-bodies.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.PERSIST = process.env.PERSIST ?? '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'pale-bodies'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 60000))]);
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const run = async () => { for (let i = 0; i < 25; i++) {
    const r = await G(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`); if (r === true && i > 2) return true;
    await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /Skip opening|^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume|Return to the island)/i.test(b.textContent.trim())); if (b) { if (!(await window.__padChoose('^' + b.textContent.trim().slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); } });
    await page.waitForTimeout(2500); } return false; };
  try {
    await run();
    ok(await G(`typeof PALE16==='object'&&typeof PALE16.night==='function'`), 'PALE16 is loaded');
    /* three Pale in a row ahead of him, all men for a fair comparison; away from the landing so the camera can go third person */
    const made = await G(`(()=>{ try { if (HH.canoe18 && HH.canoe18.occupied()) HH.canoe18.leave(); } catch (_) {}
      const h = town.hall, x0 = h.cx + 4.5, z0 = h.cz + 4.5; Object.assign(P, { x: x0, z: z0, y: groundY(Math.floor(x0), Math.floor(z0)) + 1.01, vx: 0, vy: 0, vz: 0, onGround: true, yaw: 0, pitch: -.12 });
      const out = []; for (let k = 0; k < 3; k++) { const x = P.x + (k - 1) * 1.3, z = P.z - 4.2; const e = spawnMob('husk', x, groundY(Math.floor(x), Math.floor(z)) + 1.01, z);
        e.hostile = false; e.state = 'stand'; e.yaw = 0; const _r = Math.random; let _n = 0; Math.random = () => _n++ ? _r() : .1; let d; try { delete e.cdna; d = paleDNA(e); } finally { Math.random = _r; } d.frame = .9; d.fat = .2; d.fit = .45; delete d.starve1; d._v = (d._v || 1) + 1; delete d.pale16;
        if (k > 0) { const q = recordPale71(e); if (q) { q.role = 'pale'; q.mindBase72 = k === 1 ? 2 : 6; } }
        out.push(e); }
      window.__p16 = out; PALE16.night(); setCamera63('third');
      return out.map(e => ({ mind: PALE16.tierOf(e), fat: e.cdna.fat, fit: e.cdna.fit, st: e.cdna.starve1 || 0, hp: +e.hp.toFixed(2) })); })()`);
    console.log('made', JSON.stringify(made));
    ok(Array.isArray(made) && made.map(m => m.mind).join() === 'feral,speaking,whole', 'their minds: feral, speaking, whole (' + (made && made.map ? made.map(m => m.mind).join(', ') : made) + ')');
    ok(made[0].st > .8 && made[0].fat < .1, 'the feral one is starving (starve ' + made[0].st + ', fat ' + made[0].fat + ')');
    ok(Math.abs(made[1].fat - .33) < .01 && Math.abs(made[1].fit - .79) < .01 && !made[1].st, 'the speaking one is fed and strong, built like Alvaro (fat ' + made[1].fat + ', muscle ' + made[1].fit + ')');
    ok(made[2].fat > .99 && !made[2].st, 'the whole one is at max weight (fat ' + made[2].fat + ')');
    ok(made[2].hp > made[1].hp && made[1].hp > made[0].hp, 'health follows the body: ' + made.map(m => m.hp).join(' < '));
    const sz = await G(`JSON.stringify(__p16.map(e => ({ belly: BODYCOMP16.size(e.cdna, 30, 'belly'), arms: BODYCOMP16.size(e.cdna, 30, 'arms'), thighs: BODYCOMP16.size(e.cdna, 30, 'thighs') })))`);
    const S = JSON.parse(sz); console.log('sizes', sz);
    ok(S[2].belly > S[1].belly && S[1].belly > S[0].belly, 'measured: the whole one has the biggest belly, the feral one the smallest (' + S.map(s => s.belly).join(' < ') + ')');
    ok(S[0].arms < S[1].arms, 'measured: the feral one has the thinnest arms (' + S[0].arms + ' < ' + S[1].arms + ')');
    const spd = await G(`JSON.stringify(__p16.map(e => PALE16.mults(e.cdna).spd))`); console.log('speed', spd);
    ok(JSON.parse(spd)[2] < .85 && JSON.parse(spd)[0] >= .99, 'weight slows the heavy one (' + spd + ')');
    /* the first sight, in view and close */
    await page.waitForTimeout(3000);
    const seen = await G(`(()=>{ const R = CAMP70.pale16 || {}; return JSON.stringify(R); })()`); console.log('seen', seen);
    ok(Object.keys(JSON.parse(seen)).length >= 1, 'the first close sight of a kind is told (' + seen + ')');
    /* close and face on, first person, so the three bodies can be compared */
    await G(`(()=>{ setCamera63('first'); P.pitch = -.05; __p16.forEach((e, k) => { e.x = P.x + (k - 1) * 1.15; e.z = P.z - 3.1; e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1.01; e.vx = e.vz = 0; e.yaw = 0; e.state = 'stand'; }); return 1; })()`);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, '1-feral-speaking-whole.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
    /* the weight system: the speaking one eats and its mind grows; it fills out over nights, not at once */
    const grow = await G(`(()=>{ const e = __p16[1], q = med71().people[id71(e)]; q.mindBase72 = 6; e.cdna.pale16.ate = dayCount; const f0 = e.cdna.fat; PALE16.night(); const f1 = e.cdna.fat; e.cdna.pale16.ate = dayCount; PALE16.night(); const f2 = e.cdna.fat; PALE16.night(); PALE16.night(); return JSON.stringify({ f0, f1, f2, f4: e.cdna.fat, t: e.cdna.pale16.t }); })()`);
    console.log('grow', grow); const g = JSON.parse(grow);
    ok(g.f1 > g.f0 && g.f1 < .95 && g.f2 > g.f1 && g.f4 > .97 && g.t === 'whole', 'fed and growing in mind, it fills out night by night to max weight (' + [g.f0, g.f1, g.f2, g.f4].join(' > ') + ')');
    /* close and face on, first person, after the nights */
    await G(`(()=>{ setCamera63('first'); P.pitch = -.05; __p16.forEach((e, k) => { e.x = P.x + (k - 1) * 1.15; e.z = P.z - 3.1; e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1.01; e.vx = e.vz = 0; e.yaw = 0; e.state = 'stand'; }); return 1; })()`);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, '2-after-nights.png'), timeout: 120000 }).catch(() => {});
    /* hunger: the whole one goes days without food; it slips to feral but keeps its memories; one meal brings it back */
    const hun = await G(`(()=>{ const e = __p16[1], id = id71(e), q = med71().people[id]; q.fedAt = now71(); const d0 = dayCount, out = { m0: mind72(id) };
      dayCount = d0 + 2; out.m2 = mind72(id); out.t2 = PALE16.tierOf(e); dayCount = d0 + 5; out.m5 = mind72(id); out.mem5 = PALE16.memOf(id); out.t5 = PALE16.tierOf(e);
      const f0 = e.cdna.fat; PALE16.night(); out.fatAfter = e.cdna.fat; out.fat0 = f0; out.turns0 = PALE16.turns || 0; PALE16.look(performance.now() + 5e3); out.turns1 = PALE16.turns || 0;
      q.fedAt = now71(); out.m6 = mind72(id); out.t6 = PALE16.tierOf(e); PALE16.look(performance.now() + 1e4); out.turns2 = PALE16.turns || 0; dayCount = d0; q.fedAt = now71(); return JSON.stringify(out); })()`);
    console.log('hunger', hun); const H = JSON.parse(hun);
    ok(H.m0 >= 5 && H.m2 < H.m0 && H.m5 === 0 && H.t5 === 'feral', 'without food it slips, then goes feral (' + [H.m0, H.m2, H.m5].join(' > ') + ', ' + H.t5 + ')');
    ok(H.mem5 >= 5, 'its memories are kept while it starves (' + H.mem5 + ')');
    ok(H.fatAfter < H.fat0, 'its body starts to waste the night after it goes feral (' + H.fat0 + ' > ' + H.fatAfter + ')');
    ok(H.m6 === H.mem5 && H.t6 === 'whole', 'one meal and it is itself again (' + H.m6 + ', ' + H.t6 + ')');
    ok(H.turns1 > H.turns0 && H.turns2 > H.turns1, 'the player is told when it slips and when it comes back (' + [H.turns0, H.turns1, H.turns2].join(', ') + ')');
    ok(errors.length === 0, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { ok(false, e.message.split('\n')[0]); }
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); clearTimeout(T);
  await browser.close().catch(() => {}); server && server.close && server.close(); process.exit(fails ? 1 : 0);
});
