/* Houses check: in a Creative sandbox, raises finished Castilian houses (Casa terrera, Casa de la cofradía, a stone choza and others)
   a few metres in front of the player and photographs each from two sides, so a second roof or wall shell drawn over the house shows.
   node tests/houses-check.cjs ["Empty Sandbox"]   SHOTS=dir (required for pictures)   PLANS=rustic2,flats3 picks the houses. */
const path = require('path');
process.env.START_ONLY = '1'; process.env.PAD = '1';
if (!process.argv[2]) process.argv[2] = 'Empty Sandbox';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS, fails = [];
  const G = src => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const skip = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$|^Go on$|^Close$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  await skip(); await page.waitForTimeout(800); await skip();
  const plans = (process.env.PLANS || 'rustic2,flats3,cabin,croft4,estate4,rustic4').split(',');
  for (const id of plans) {
    const r = await G(`(() => { const id = ${JSON.stringify(id)}; if (!BP_DEF[id]) return 'no plan ' + id; const d = BP_DEF[id];
      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), dist = Math.max(d.W, d.D) / 2 + 6, cx = Math.round(P.x + fx * dist), cz = Math.round(P.z + fz * dist);
      for (const l of lots.slice()) if (l.test111) { try { dozeLot ? dozeLot(l) : 0; } catch (_) {} }
      /* the first open site in a spiral out from in front of the player */
      let at = null, why = ''; for (let r = 0; r < 40 && !at; r += 3) for (let a = 0; a < 8 && !at; a++) { const x = Math.round(cx + Math.sin(a * .785) * r), z = Math.round(cz + Math.cos(a * .785) * r), s = bpSite(id, 0, x, z); if (s.ok) at = [x, z]; else why = s.msg; if (!r) break; }
      if (!at) return 'no open site for ' + id + ' (' + why + ')';
      const n = bps.length; if (!placeBP(id, 0, at[0], at[1])) return 'could not place at ' + at; const bp = bps[bps.length - 1];
      for (let k = 0; k < 400 && bps.includes(bp); k++) bpUse(bp);
      /* a block in the way (a stone, the player) can hold a plan back: set the rest by hand, as a crew would */
      if (bps.includes(bp)) { for (let i = 0; i < bp.list.length; i++) if (!bp.done[i]) { const [x, y, z, b] = bp.list[i]; setBlock(x, y, z, b); bp.done[i] = 1; } bpFinish(bp); }
      const lot = lots.find(l => l.id === bp.lot) || lots[lots.length - 1]; if (lot) lot.test111 = 1;
      HS.sig = ''; try { hsSync(true); } catch (_) {}
      return { id, label: d.label, state: lot && lot.state, plan: lot && lot.plan, at: [cx, cz], W: d.W, D: d.D, lot: lot && [lot.x, lot.y, lot.z, lot.W, lot.D, lot.rot] }; })()`);
    console.log(id, JSON.stringify(r));
    if (typeof r === 'string') { fails.push(r); continue; }
    if (r.state !== 'done') fails.push(id + ': not finished (' + r.state + ')');
    /* a house that draws its own walls and roof must not also get the old gable roof, chimney and window frames */
    const own = await G(`(() => { const L = lots.find(l => l.test111 === 1 && l.plan === ${JSON.stringify(id)}); if (!L) return 'no lot';
      const drawn = CS3_RE.test(L.plan) || BP_DEF[L.plan]?.city1205; const oldRoof = L.state === 'done' && L.key === 'home' && !houseSkinned(L) && !(L.plan === 'isl_round' || specialHouse1205(L));
      return { drawn: !!drawn, oldRoof, key: L.key }; })()`);
    console.log('  ', id, 'own mesh', JSON.stringify(own));
    if (own && own.drawn && own.oldRoof) fails.push(id + ': gets the old gable roof and window frames over its own mesh');
    for (const [k, ang] of [['front', 0], ['side', 1.2]]) {
      await G(`(() => { const L = lots.find(l => l.test111 && l.plan === ${JSON.stringify(id)}); if (!L) return; const cx = L.x + L.W / 2, cz = L.z + L.D / 2, a = ${ang}, R = Math.max(L.W, L.D) + 7;
        P.x = cx + Math.sin(a) * R; P.z = cz + Math.cos(a) * R; P.y = Math.max(surfaceY(Math.floor(P.x), Math.floor(P.z)) + 1, L.y + 1) + .01; P.vx = P.vy = P.vz = 0;
        P.yaw = Math.atan2(P.x - cx, P.z - cz); P.pitch = -.05; })()`);
      await page.waitForTimeout(2500); await skip();
      if (shots) await page.screenshot({ path: path.join(shots, 'house-' + id + '-' + k + '.png'), timeout: 90000 }).catch(() => console.log('(shot timed out)'));
    }
    await G(`(() => { const L = lots.find(l => l.test111 && l.plan === ${JSON.stringify(id)}); if (L) L.test111 = 2; })()`);
  }
  const fin = await page.evaluate(() => { let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) { } return log.map(e => e.m + ' @ ' + e.w).slice(-6); });
  const ferr = await G('FIX111.err');
  console.log(fails.length ? 'FAIL' : 'PASS', JSON.stringify(fails), errors.slice(0, 5), fin, ferr);
  await browser.close(); server.close(); process.exit(fails.length || errors.length ? 1 : 0);
});
