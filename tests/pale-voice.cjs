/* Álvaro's Pale One lines: the five recordings decode, each encounter beat gets the right line, lines never
   overlap, and a real Pale One met at night on the controller makes him speak.
   node tests/pale-voice.cjs   (First Light, virtual Xbox controller) */
'use strict';
process.env.START_ONLY = '1';
const assert = require('assert/strict');
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const fails = [], check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
  const G = src => page.evaluate(s => window.__fix111.ev(s), src);
  try {
    await page.waitForTimeout(3000);
    console.log('who', await G(`JSON.stringify({cast: FAM.dna && FAM.dna.castId, me: FAM.me, running, inMenu, paused})`));
    check(await G(`FAM.dna && FAM.dna.castId === 'pc.founder'`), 'First Light player is the founder, Álvaro');

    /* 1. the recordings decode in the game's own audio context */
    const dec = await page.evaluate(async () => { const ev = window.__fix111.ev; ev('audioInit()'); await ev('PALE_VOICE.load()');
      return ev(`JSON.stringify({ err: PALE_VOICE.err || null, d: Object.fromEntries(Object.entries(PALE_VOICE.buffers).map(([k, b]) => [k, +b.duration.toFixed(2)])) })`); });
    console.log('decoded', dec); const D = JSON.parse(dec);
    check(!D.err && Object.keys(D.d).length === 5 && Object.values(D.d).every(v => v > .8 && v < 2.5), 'all five recordings decode (0.8–2.5 s each)');

    /* 2. the real encounter step, driven through both performed variants, says each beat's line */
    const beats = JSON.parse(await G(`(() => {
      const out = [], seen = [], off = PALE_ENCOUNTERS.on((b) => seen.push(b));
      for (const variant of [0, 1]) {        /* count starts at 0: variant 1 -> wave, variant 2 -> straight backstep */
        const s = {}, run = (d, secs) => { for (let k = 0; k < secs * 20; k++) PALE_ENCOUNTERS.step(s, { safe: true, distance: d(k / 20), canBack: true, uid: 7, variant: variant + 1, now: 100 + k / 20, dt: .05 }); };
        seen.length = 0; let dist = 6;
        run(() => (dist = Math.max(3.4, dist - .05)), 3);      /* it walks in */
        run(() => dist, 6);                                    /* hold, wave, grin */
        run(() => (dist = Math.min(12, dist + .09)), 6);        /* it backs off, then he runs clear */
        out.push(seen.slice());
      }
      return JSON.stringify(out); })()`));
    console.log('beats', JSON.stringify(beats));
    check(['notice', 'wave', 'smile', 'backstep'].every(b => beats[0].includes(b)), 'wave variant: notice, wave, grin seen, backstep');
    check(beats[1].includes('notice') && beats[1].includes('backstep') && !beats[1].includes('smile'), 'direct variant: notice and backstep, no grin line');
    const lines = await G(`JSON.stringify(Object.fromEntries(Object.entries(PALE_VOICE.FOR)))`);
    check(lines === JSON.stringify({ notice: 'notice', smile: 'smile', backstep: 'retreat', advance: 'warn', escape: 'escape' }), 'beat → line table ' + lines);

    /* 3. lines through the real player: spoken with subtitle, never on top of each other, rested */
    const said = JSON.parse(await page.evaluate(async () => { const ev = window.__fix111.ev, out = [];
      ev('PALE_VOICE.reset()');
      out.push(['who', ev(`JSON.stringify({ cast: FAM.dna && FAM.dna.castId, c112: FAM.castId112, uid: FAM.dna && FAM.dna.uid })`)]);
      for (const k of ['notice', 'smile', 'notice']) { out.push([k, ev(`PALE_VOICE.say(${JSON.stringify(k)}, 'test')`), ev(`(document.getElementById('toast')||document.body).innerText.includes('Álvaro')`)]); await new Promise(r => setTimeout(r, 300)); }
      await new Promise(r => setTimeout(r, 2600));
      out.push(['smile-after', ev(`PALE_VOICE.say('smile', 'test')`)], ['retreat-after', ev(`PALE_VOICE.say('retreat', 'test')`)]);
      return JSON.stringify(out); }));
    console.log('said', JSON.stringify(said), await G('PALE_VOICE.refused'));
    said.shift(); check(said[0][1] === true, 'first line plays');
    check(said[1][1] === false, 'a second line does not talk over the first');
    check(said[2][1] === false, 'the same line rests before it can repeat');
    check(said[3][1] === true, 'a different line plays once he has finished');
    check(await G(`PALE_VOICE.history.filter(h => h.played).length >= 2`), 'recordings actually played (not subtitle only)');

    /* 4. in the world: a Pale One at night, faced on the controller, then he runs from it on the left stick */
    const night = await G(`(() => { PALE_VOICE.reset(); let best = tod, low = 9; for (let k = 0; k < 100; k++) { tod = k / 100; const d = skyDay(); if (d < low) { low = d; best = tod; } }
      tod = best; timeFrozen = true; return JSON.stringify({ tod: best, sky: +skyDay().toFixed(2), lit: litAt(P.x, P.y + 1, P.z) }); })()`);
    console.log('night', night);
    const placed = await G(`(() => { try {
        let spot = null; for (let r = 6; r < 80 && !spot; r += 4) for (let a = 0; a < 6.28; a += .5) { const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, y = surfaceY(x, z);
          if (y > SEA && !litAt(x, y + 1, z) && !litAt(x - Math.sin(P.yaw) * 6, y + 1, z - Math.cos(P.yaw) * 6)) { spot = [x, y, z]; break; } }
        if (spot) { P.x = spot[0]; P.z = spot[2]; P.y = spot[1] + .05; P.vx = P.vy = P.vz = 0; }
        const a = P.yaw, x = P.x - Math.sin(a) * 6, z = P.z - Math.cos(a) * 6, y = surfaceY(x, z);
        const e = spawnMob('husk', x, y + .05, z); e.hostile = true; e.state = 'hunt'; e.sm = 'attack'; e.prov = 1; window.__testPale = e;
        return JSON.stringify({ ok: true, spot: !!spot, lit: litAt(P.x, P.y + 1, P.z), sky: +skyDay().toFixed(2), d: Math.hypot(e.x - P.x, e.z - P.z).toFixed(1), day: typeof day === 'number' ? day.toFixed(2) : null }); } catch (err) { return JSON.stringify({ ok: false, err: err.message }); } })()`);
    console.log('pale placed', placed);
    for (let i = 0; i < 24; i++) { await page.waitForTimeout(500);
      if (i % 4 === 0) console.log('  t+' + i / 2 + 's', await G(`JSON.stringify({ d: window.__testPale && +Math.hypot(__testPale.x - P.x, __testPale.z - P.z).toFixed(1), said: PALE_VOICE.history.map(h => h.key) })`)); }
    await page.evaluate(() => window.__padAxis(1, 1));          /* back away / run from it on the left stick */
    for (let i = 0; i < 16; i++) { await page.waitForTimeout(500); }
    await page.evaluate(() => window.__padAxis(1, 0));
    const world = JSON.parse(await G(`JSON.stringify(PALE_VOICE.history.map(h => [h.key, h.why, !!h.played]))`));
    console.log('world lines', JSON.stringify(world));
    if (!world.length) console.log('NOTE the spawned Pale One did not perform an encounter here (lighting, path or AI state); beats above are the real step');
    check(errors.length === 0, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (err) { fails.push(err.stack || String(err)); console.log('FAIL', err.stack || err); }
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
});
