/* Álvaro's body follows his food (055zzp), weighed once a night (055zzj). First Light on the virtual Xbox controller:
   - his mesh does not change through the day, however much he eats; after a night's sleep his belly is bigger, and
     it grows more than his thighs (men put fat on the belly first);
   - feasting nights take him to "fat": the abs on his belly fade (uGut), the outfit stretches with him;
   - starving nights make him thinner (the upper arm shrinks) and the outfit hangs looser rather than shrinking;
   - the two supplied bodies (woman1, man1) smooth their belly detail with a gut.
   Screenshots (third person): qa/alvaro-weight/. Run: node tests/alvaro-weight.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.PERSIST = process.env.PERSIST ?? '1'; process.env.MUTE = process.env.MUTE ?? '1'; /* a profile on disk: see wild-arrivals */ process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'alvaro-weight'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 60000))]);
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const run = async () => { for (let i = 0; i < 25; i++) {
    const r = await G(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`); if (r === true && i > 2) return true;
    await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /Skip opening|^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume|Return to the island)/i.test(b.textContent.trim())); if (b) { if (!(await window.__padChoose('^' + b.textContent.trim().slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); } });
    await page.waitForTimeout(2500); } return false; };
  /* third person, on his feet (the landing canoe forces first person while he is aboard) */
  const shot = async n => { await run(); await G(`(() => { try { if (HH.canoe18 && HH.canoe18.occupied()) HH.canoe18.leave(); } catch (_) {}
      /* away from the landing (the shore scene holds the camera in first person): beside the hall, drawn side-on below */
      try { const h = town.hall, x = h.cx + 4.5, z = h.cz + 4.5; Object.assign(P, { x, z, y: groundY(Math.floor(x), Math.floor(z)) + 1.01, vx: 0, vy: 0, vz: 0, onGround: true }); } catch (_) {}
      setCamera63('third');
      /* test only: draw him a quarter-turn from the camera, so the belly shows in profile (the game draws the third-person body facing the camera's way) */
      if (!window.__sideOn) { window.__sideOn = 1; const o = drawHumanMesh; drawHumanMesh = function (d, a, k, w, x, y, z, yaw) { if (x === P.x && z === P.z) { const A = Array.prototype.slice.call(arguments); A[7] = yaw + Math.PI / 2; return o.apply(this, A); } return o.apply(this, arguments); }; }
      return 1; })()`); await page.waitForTimeout(3500);
    console.log('   shot ' + n + ' ' + await G(`JSON.stringify({ cam: S.camera63, aboard: !!(HH.canoe18 && HH.canoe18.occupied()) })`)); await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')')); };
  const S = async () => JSON.parse(await G(`JSON.stringify({ built: ALVARO_BODY.built, sig: ALVARO_BODY.sig, stats: ALVARO_BODY.stats, err: ALVARO_BODY.err, ms: ALVARO_BODY.ms, gut: ALVARO_MESH.gut || 0,
    fat: FAM.dna.fat, stage: HUNGER16.fatStage(FAM.dna), hunger: HUNGER16.stageOf(FAM.dna), base: FAM.dna.alvBase16 })`));
  /* a night: the day's food goes on the ledger, then he sleeps */
  const night = async (kcal, train) => { await G(`(() => { const d = FAM.dna; d.day16 = { kcal: ${kcal}, train: ${train || 0}, days: 1 }; return HUNGER16.night('sleep', 8) ? 1 : 1; })()`); await page.waitForTimeout(2600); };
  try {
    await run(); await G(`setCamera63('third')`);
    for (let i = 0; i < 20; i++) { if (await G(`ALVARO_MESH.ready && ALVARO_BODY.built > 0`) === true) break; await page.waitForTimeout(1500); }
    let s0 = await S(); console.log('start', JSON.stringify(s0));
    ok(s0.built > 0 && !s0.err && s0.stats && s0.stats.belly > 0, 'his body is measured on his own mesh (' + s0.ms + ' ms to build)');
    await shot('1-as-sculpted');
    /* 1. a feast through the day: no change before he sleeps */
    await G(`(() => { const d = FAM.dna; d.day16 = { kcal: 9000, train: 0, days: 1 }; return 1; })()`); await page.waitForTimeout(3000);
    let s = await S(); ok(s.built === s0.built && s.stats.belly === s0.stats.belly, 'eating all day does not change his body before he sleeps');
    await night(9000); const s1 = await S(); console.log('after a feast night', JSON.stringify(s1));
    ok(s1.built > s0.built && s1.stats.belly > s0.stats.belly, 'after a night his belly is bigger (' + s0.stats.belly + ' → ' + s1.stats.belly + ')');
    /* 2. feasting nights until he is fat */
    let n = 0; for (; n < 30; n++) { const q = await S(); if (q.stage === 'fat' || q.stage === 'very fat') break; await night(12000); }
    const s2 = await S(); console.log('fat after ' + n + ' more nights', JSON.stringify(s2));
    const gb = s2.stats.belly / s0.stats.belly, gt = s2.stats.thigh / s0.stats.thigh;
    ok(s2.stage === 'fat' || s2.stage === 'very fat', 'feasting nights make him fat (' + s2.stage + ', fat ' + s2.fat + ')');
    ok(gb > gt && gb > 1.08, 'his belly grows more than his thighs (belly ×' + gb.toFixed(3) + ', thighs ×' + gt.toFixed(3) + ')');
    ok(s2.gut > .5, 'the abs on his belly fade under the gut (uGut ' + (+s2.gut).toFixed(2) + ')');
    const km = JSON.parse(await G(`JSON.stringify((() => { let a = 0, b = 0; for (let i = 0; i < ALVARO_BODY.K.length; i++) { a += ALVARO_BODY.K[i]; b += ALVARO_BODY.KM[i]; } return [a / ALVARO_BODY.K.length, b / ALVARO_BODY.KM.length]; })())`));
    ok(Math.abs(km[0] - km[1]) < 1e-4 && km[0] > 1, 'bigger than his outfit was made for, it stretches with him (body ×' + km[0].toFixed(3) + ', outfit ×' + km[1].toFixed(3) + ')');
    await shot('2-fat');
    /* 3. starving nights */
    for (let i = 0; i < 40; i++) { const q = await S(); if (q.hunger === 'starving' || q.hunger === 'dying') break; await night(-6000); }
    const s3 = await S(); console.log('starved', JSON.stringify(s3));
    ok(s3.stats.arm < s0.stats.arm, 'starving nights thin his arms (' + s0.stats.arm + ' → ' + s3.stats.arm + ')');
    const km3 = JSON.parse(await G(`JSON.stringify((() => { let a = 0, b = 0; for (let i = 0; i < ALVARO_BODY.K.length; i++) { a += ALVARO_BODY.K[i]; b += ALVARO_BODY.KM[i]; } return [a / ALVARO_BODY.K.length, b / ALVARO_BODY.KM.length]; })())`));
    ok(km3[0] < 1 && km3[1] > km3[0], 'his outfit hangs looser than his body rather than shrinking (body ×' + km3[0].toFixed(3) + ', outfit ×' + km3[1].toFixed(3) + ')');
    ok(s3.gut < .05, 'starved, no gut');
    ok(s3.stats.belly < s0.stats.belly, 'starved, his belly is smaller than when he landed, not swollen (' + s0.stats.belly + ' → ' + s3.stats.belly + ')');
    await shot('3-starved');
    /* 4. the supplied bodies: a fat man's belly detail is smoothed, a lean one's is not */
    const sup = JSON.parse(await G(`JSON.stringify({ lean: SUPPLIED_BODY.gutOf({ fat: .2 }, 'm'), avg: SUPPLIED_BODY.gutOf({ fat: .35 }, 'm'), fat: SUPPLIED_BODY.gutOf({ fat: .8 }, 'm'), wfat: SUPPLIED_BODY.gutOf({ fat: .9 }, 'f'), wavg: SUPPLIED_BODY.gutOf({ fat: .35 }, 'f') })`));
    console.log('supplied guts', JSON.stringify(sup));
    ok(sup.lean === 0 && sup.avg < .05 && sup.fat > .9 && sup.wavg === 0 && sup.wfat > .3, 'the supplied bodies fade their abs only with a gut');
    ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { console.log('FAIL', e.stack || e); fails++; }
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
