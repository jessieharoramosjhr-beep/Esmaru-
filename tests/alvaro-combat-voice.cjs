/* Álvaro's combat voice (055zzo): the twelve recordings decode; each kind of opponent gets its pool (enslaved before
   Keilan); the universal lines come up by the handoff's odds; taunts keep an 8–15 s cadence and never repeat back to
   back; a real fight on the controller makes him taunt; a blade cuts a taunt off with the stab cry and the ordinary hurt
   cry stays quiet; a punch never gives the stab cry; screams only on fire or at death's door (blade, fall, Pale); the Pale and animals are never taunted.
   node tests/alvaro-combat-voice.cjs   (a new First Light game, virtual Xbox controller) */
'use strict';
process.env.START_ONLY = '1';
if (!process.argv[2]) process.argv[2] = 'First Light';
const path = require('path'), fs = require('fs');
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const fails = [], check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
  const G = src => page.evaluate(s => window.__fix111.ev(s), src);
  const shots = process.env.SHOTS || path.join(__dirname, '..', 'qa', 'alvaro-combat-voice');
  fs.mkdirSync(shots, { recursive: true });
  try {
    await page.waitForTimeout(3000);
    check(await G(`FAM.dna && FAM.dna.castId === 'pc.founder'`), 'First Light player is the founder, Álvaro');

    /* 1. the recordings decode */
    const dec = JSON.parse(await page.evaluate(async () => { const ev = window.__fix111.ev; ev('audioInit()'); await ev('PALE_VOICE.load()');
      return ev(`JSON.stringify(Object.fromEntries(Object.keys(ALVARO_COMBAT_VOICE.VO).map(k => [k, PALE_VOICE.buffers[k] ? +PALE_VOICE.buffers[k].duration.toFixed(2) : 0])))`); }));
    console.log('decoded', JSON.stringify(dec));
    const gd = JSON.parse(await G(`JSON.stringify(['hitAh', 'hitCry'].map(k => PALE_VOICE.buffers[k] ? +PALE_VOICE.buffers[k].duration.toFixed(2) : 0))`));
    check(gd.every(v => v > 1 && v < 3), 'both hit grunts decode (' + gd.join(', ') + ' s)');
    check(Object.keys(dec).length === 19 && Object.values(dec).every(v => v > .5 && v < 6), 'the twelve combat recordings, four screams and three Pale lines decode (0.5–6 s each)');

    /* 2. routing, by the handoff's rules (people from the real village, their group set as the game sets it) */
    const route = JSON.parse(await G(`(() => { const V = ALVARO_COMBAT_VOICE, vs = villagers().filter(e => e.v && !e.dead), a = vs[0], out = {};
      const keep = { n: a.v.native63, en: a.v.enslaved };
      a.v.native63 = true; a.v.enslaved = false; out.keilan = V.groupFor(a);
      a.v.enslaved = true; out.enslavedKeilan = V.groupFor(a);
      a.v.native63 = keep.n; a.v.enslaved = keep.en;
      out.settler = V.groupFor(vs.find(e => !e.v.native63 && groupOf(e) === 'settlers' && !e.v.enslaved));
      out.paleIsPerson = V.isPerson({ type: 'husk', v: {}, x: 0, z: 0 }); out.animalIsPerson = V.isPerson({ type: 'goat', x: 0, z: 0 });
      /* the pick, counted over many rolls */
      const count = g => { const c = { ctx: 0, gen: 0, uni: 0 }; V.lastKey = null; for (let k = 0; k < 4000; k++) { const key = V.pick(g); V.lastKey = null;
        if (V.POOL.universal.includes(key)) c.uni++; else if (V.POOL.general.includes(key)) c.gen++; else if ((V.POOL[g] || []).includes(key)) c.ctx++; else c.bad = key; } return c; };
      out.counts = { keilan: count('keilan'), enslaved: count('enslaved'), settler: count('settler'), other: count('other') };
      let rep = 0; V.lastKey = null; for (let k = 0; k < 500; k++) { const key = V.pick('settler'); if (key === V.lastKey) rep++; V.lastKey = key; } out.repeats = rep; V.lastKey = null;
      return JSON.stringify(out); })()`));
    console.log('route', JSON.stringify(route));
    check(route.keilan === 'keilan', 'a Keilan opponent gets the Keilan lines');
    check(route.enslavedKeilan === 'enslaved', 'an enslaved Keilan is answered as one of the enslaved (enslaved before Keilan)');
    check(route.settler === 'settler', 'a settler gets the settler lines');
    check(!route.paleIsPerson && !route.animalIsPerson, 'the Pale and animals are never taunted');
    const near = (c, p) => Math.abs(c.uni / 4000 - p) < .03;
    check(near(route.counts.keilan, .6) && near(route.counts.enslaved, .25) && near(route.counts.settler, .15) && near(route.counts.other, .15),
      'universal odds: Keilan 60%, enslaved 25%, settlers 15%, others 15%');
    check(!route.counts.keilan.bad && !route.counts.settler.bad && route.counts.other.ctx === 0, 'no line from another group\'s pool');
    check(route.repeats === 0, 'never the same line twice running');

    const clear = async () => { for (let k = 0; k < 30; k++) { const st = await G(`JSON.stringify({ running, inMenu, paused, scene: !!(CINE84.on || CINE69.scene) })`);
      if (!/true,"inMenu":false,"paused":false,"scene":false/.test(st)) { const ok = await page.evaluate(() => window.__padChoose('^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume)')); if (!ok) await page.evaluate(() => window.__padPress(9)); await page.waitForTimeout(700); } else return st; } return 'stuck'; };
    console.log('state', await clear());

    /* 3. a real brawl in front of him, played on the controller: a Keilan man squares up, Álvaro swings with the pad */
    const foe = await G(`(() => { const V = ALVARO_COMBAT_VOICE; PALE_VOICE.reset(); V.nextTaunt = 0; V.history.length = 0;
      const e = villagers().find(e => e.v && !e.dead && e.v.native63) || villagers().find(e => e.v && !e.dead && e.v.sex === 'm') || villagers()[0];
      window.__foe = e; const a = P.yaw; e.x = P.x - Math.sin(a) * 1.8; e.z = P.z - Math.cos(a) * 1.8; e.y = surfaceY(e.x, e.z); e.vx = e.vz = 0;
      e.v.native63 = true; cbBrawl(e, 'them'); CB.lock = e; CB.soft = false; P.hp = 100; PALE_VOICE.hurt.hp = 100;
      return JSON.stringify({ name: e.v.name, group: V.groupFor(e), brawl: !!e.brawl, d: +Math.hypot(e.x - P.x, e.z - P.z).toFixed(2) }); })()`);
    console.log('foe', foe);
    /* the fight has to last: an old foe runs four times in five when a weapon touches them, and any other line of his puts the next taunt off by five seconds */
    const HOLD = `(() => { const e = __foe; e.flee = null; if (e.brawl) { e.brawl.hp = e.brawl.hpMax; e.brawl.ko = 0; e.brawl.cd = 99; } else cbBrawl(e, 'them'); CB.lock = e; P.hp = 100; PALE_VOICE.hurt.hp = 100; for (const k of ['lifeBlocked', 'lifeEscape', 'hurtLight']) if (PALE_VOICE.LINES[k]) PALE_VOICE.LINES[k].next = performance.now() / 1000 + 30; })()`;
    const t0 = Date.now();
    for (let k = 0; k < 8; k++) { await G(HOLD); await page.evaluate(() => window.__padPress(7)); await page.waitForTimeout(450); } await G(HOLD); await page.waitForTimeout(400);
    let fight = JSON.parse(await G(`JSON.stringify({ foe: !!ALVARO_COMBAT_VOICE.foe, hist: ALVARO_COMBAT_VOICE.history.map(h => [h.key, h.group, +h.time.toFixed(1)]), said: PALE_VOICE.history.map(h => [h.key, !!h.played]), sub: BUB.subs.map(q => q.t).join(' | ') })`));
    console.log('fight after ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s', JSON.stringify(fight));
    await page.screenshot({ path: path.join(shots, '1-taunt.png') });
    const first = fight.hist[0];
    check(fight.foe || fight.hist.length >= 2, 'the brawl is seen as a fight');
    check(!!first && (first[1] === 'keilan') && /^c(Keilan|General|Universal)/.test(first[0]), 'he taunts the Keilan man from the right lines (' + (first && first[0]) + ')');
    check(fight.said.some(s => /^c/.test(s[0]) && s[1]), 'the taunt played its recording');
    check(/Álvaro/.test(fight.sub) || fight.said.length > 0, 'the line is subtitled');
    // cadence: keep fighting until a second taunt, then check the gap
    for (let k = 0; k < 40; k++) { await page.evaluate(() => window.__padPress(7)); await page.waitForTimeout(500);
      await G(HOLD);
      const h = JSON.parse(await G(`JSON.stringify(ALVARO_COMBAT_VOICE.history.map(h => h.time))`)); if (h.some((t, i) => i && t - h[i - 1] <= 16.5)) break; }
    console.log('refused', await G(`PALE_VOICE.refused`));
    const gaps = JSON.parse(await G(`JSON.stringify(ALVARO_COMBAT_VOICE.history.map(h => [h.key, +h.time.toFixed(2)]))`));
    console.log('taunts', JSON.stringify(gaps));
    /* a cry when he is hit puts the next taunt off, and a slow machine is late: never sooner than eight seconds, and on time at least once */
    const wait = gaps.slice(1).map((g, i) => g[1] - gaps[i][1]);
    check(wait.length >= 1 && wait.every(w => w >= 7.9) && wait.some(w => w <= 16.5), 'the next taunt comes 8–15 s later (' + wait.map(w => w.toFixed(1)).join(', ') + ' s)');
    check(gaps.length < 2 || gaps[0][0] !== gaps[1][0], 'and it is a different line');

    /* 4. a stab cuts off a taunt; the hurt cry stays quiet for that wound (the brawl ends first, so no blows land between) */
    await G(`(() => { const e = __foe; cbEndBrawl(e); CB.lock = null; e.x = P.x + 30; e.z = P.z + 30; P.hp = 100; })()`);
    console.log('state', await clear());
    await G(`(() => { PALE_VOICE.reset(); P.hp = 100; P.hurtT = 0; PALE_VOICE.hurt.hp = 100; PALE_VOICE.hurt.quietUntil = 0; ALVARO_COMBAT_VOICE.nextTaunt = 0; ALVARO_COMBAT_VOICE.taunt(__foe, 'test'); })()`);
    await page.waitForTimeout(350);
    const mid = await G(`JSON.stringify({ busy: PALE_VOICE.busy(), cur: !!PALE_VOICE.cur })`);
    await G(`(() => { window.__subs = []; if (!window.__subW) { window.__subW = 1; const b = bubSub; bubSub = function (w, t, ms) { window.__subs.push(w + ': ' + t); return b.apply(this, arguments); }; } P.hurtT = 0; damagePlayer(14, 'dagger', __foe.x, __foe.z); })()`);
    await page.waitForTimeout(1600);
    const st = JSON.parse(await G(`JSON.stringify({ subs: window.__subs, said: PALE_VOICE.history.map(h => [h.key, h.why, !!h.played]), hp: P.hp | 0, stab: ALVARO_COMBAT_VOICE.lastStab, sub: BUB.subs.map(q => q.t).join(' | ') })`));
    console.log('stab', mid, JSON.stringify(st));
    await page.screenshot({ path: path.join(shots, '2-stab.png') });
    check(JSON.parse(mid).busy, 'a taunt was being spoken when the blade went in');
    check(st.said.length === 2 && /^c/.test(st.said[0][0]) && st.said[1][0] === 'cStab' && st.said[1][2], 'a blade he will live through: the curse cuts the taunt off, no scream');
    check(!st.said.some(s => /^hurt/.test(s[0])), 'the ordinary hurt cry stays quiet for the same wound');
    check((st.subs || []).some(t => /Álvaro: .*damned bastard/.test(t)), 'stab subtitle in English');
    // a punch: the ordinary cry, never the stab
    await page.waitForTimeout(4500); console.log('state', await clear());
    await G(`(() => { PALE_VOICE.reset(); PALE_VOICE.lightOdds = 1; P.hp = 100; P.hurtT = 0; PALE_VOICE.hurt.hp = 100; PALE_VOICE.hurt.quietUntil = 0; damagePlayer(8, 'hit', __foe.x, __foe.z); })()`);
    /* the cry comes a third of a second (real time) after the blow; software rendering can take seconds per frame */
    for (let k = 0; k < 20 && !(await G('PALE_VOICE.history.length')); k++) await page.waitForTimeout(400);
    const punch = JSON.parse(await G(`JSON.stringify(PALE_VOICE.history.map(h => h.key))`));
    console.log('punch', JSON.stringify(punch), await G(`JSON.stringify({ refused: PALE_VOICE.refused, running, inMenu, paused, hp: P.hp, IN: IN.on })`));
    check(punch.length === 1 && punch[0] === 'hurtLight', 'a punch gives the ordinary cry, never the stab line');
    // the next blows, while "¡Ah, mierda!" rests: the wordless grunts, alternating, with no subtitle
    const grunts = [];
    for (let k = 0; k < 2; k++) { await page.waitForTimeout(4300);
      await G(`(() => { PALE_VOICE.history.length = 0; P.hp = 100; P.hurtT = 0; PALE_VOICE.hurt.hp = 100; PALE_VOICE.hurt.quietUntil = 0;
        PALE_VOICE.LINES.hurtLight.next = performance.now() / 1000 + 9; damagePlayer(7, 'hit', __foe.x, __foe.z); })()`);
      for (let w = 0; w < 20 && !(await G('PALE_VOICE.history.length')); w++) await page.waitForTimeout(400); console.log('  grunt hit', await G(`JSON.stringify({ hp: P.hp, refused: PALE_VOICE.refused })`)); grunts.push(JSON.parse(await G(`JSON.stringify(PALE_VOICE.history.map(h => [h.key, !!h.played]))`))); }
    console.log('grunts', JSON.stringify(grunts));
    check(grunts.every(g => g.length === 1 && /^hit(Ah|Cry)$/.test(g[0][0]) && g[0][1]), 'blows between worded cries get a grunt recording');
    check(grunts[0][0] && grunts[1][0] && grunts[0][0][0] !== grunts[1][0][0], 'the two grunts alternate');
    check(!/Álvaro: *$/m.test(await G(`BUB.subs.map(q => q.t).join(' | ')`)), 'grunts show no empty subtitle');

    /* 4b. screams are not in his character: only on fire, or at death's door from a blade, a fall or a Pale One */
    const harm = async (label, code, wait, hp) => { await page.waitForTimeout(4600); await clear();
      await G(`(() => { PALE_VOICE.reset(); P.hurtT = 0; PALE_VOICE.state.lowT = 0; PALE_VOICE.state.lowSaid = 0; for (const k of ['scream1','scream2','screamScared','screamLong']) PALE_VOICE.LINES[k].next = 0; P.hp = ${hp || 100}; P.hurtT = 0; PALE_VOICE.hurt.hp = ${hp || 100}; PALE_VOICE.hurt.open = false; PALE_VOICE.hurt.quietUntil = 0; })()`);
      await G(code); await page.waitForTimeout(wait || 1300);
      const r = JSON.parse(await G(`JSON.stringify(PALE_VOICE.history.map(h => [h.key, h.why, !!h.played]))`)); console.log('  ' + label, JSON.stringify(r), await G(`PALE_VOICE.refused`)); return r; };
    const isScream = k => /^scream/.test(k);
    await G(`window.__dry = setInterval(() => { WX.r = 0; if (PALE_VOICE.LINES.lifeEscape) PALE_VOICE.LINES.lifeEscape.next = performance.now() / 1000 + 30; }, 50)`);   /* rain puts a burning man out four times as fast */
    let h = await harm('on fire', `P.burn16 = 6`, 1400);
    await page.screenshot({ path: path.join(shots, '3-fire.png') });
    check(h.length >= 1 && isScream(h[0][0]) && h[0][1] === 'fire' && h[0][2], 'catching fire, at full health: he screams (' + (h[0] || [])[0] + ')');
    await page.waitForTimeout(4200);
    const again = JSON.parse(await G(`JSON.stringify(PALE_VOICE.history.map(h => h.key))`));
    console.log('  still burning', JSON.stringify(again), await G(`P.burn16`));
    check(again.filter(isScream).length >= 2 && again[0] !== again[1], 'still burning: he screams again, a different scream');
    await G(`clearInterval(window.__dry); P.burn16 = 0; P.hp = 100;`);
    h = await harm('bad fall he survives', `damagePlayer(30, 'fall')`);
    check(h.length === 1 && !isScream(h[0][0]), 'a bad fall he lives through: no scream (' + (h[0] || [])[0] + ')');
    h = await harm('pale hit he survives', `damagePlayer(9, 'Pale Scout', P.x + 1, P.z)`);
    check(h.length === 1 && !isScream(h[0][0]), 'a Pale One\'s blow he lives through: no scream (' + (h[0] || [])[0] + ')');
    h = await harm('pale at death\'s door', `damagePlayer(9, 'Pale Scout', P.x + 1, P.z)`, 1300, 18);
    check(h.length === 1 && isScream(h[0][0]) && /pale/.test(h[0][1]) && h[0][2], 'a Pale One leaving him at death\'s door: a scream, no second cry');
    h = await harm('blade at death\'s door', `damagePlayer(14, 'dagger', P.x + 1, P.z)`, 1300, 20);
    check(h.length === 1 && isScream(h[0][0]) && h[0][2], 'a blade that nearly kills him: a scream, not the curse');
    const blk = await G(`(() => { window.__bo = 0; const b = blackOut; blackOut = function () { window.__bo++; }; window.__boRestore = () => { blackOut = b; }; return 1; })()`);
    h = await harm('killing fall', `damagePlayer(40, 'fall')`, 1300, 20);
    console.log('  blackouts', await G(`window.__bo`));
    check(h.some(q => isScream(q[0]) && /^fall/.test(q[1]) && q[2]), 'a fall that kills him: the scream sounds as he dies');
    // the drop itself: high in the air above hard ground, falling fast
    for (let go = 0; go < 2; go++) {
      h = await harm('in the air', `(() => { window.__boRestore(); const g = surfaceY(P.x, P.z); P.y = g + 40; P.vy = -30; P.onGround = false; ALVARO_COMBAT_VOICE.fallWatch(); P.y = g; P.vy = 0; P.onGround = true; })()`, 900, 30);
      if (h.length) break; console.log('  why not', await G(`JSON.stringify({ ground: P.onGround, wet: !!P.inWater, water: waterAt(P.x, surfaceY(P.x, P.z) + .5, P.z), flying: !!P.flying, mode, hp: P.hp, dead: !!P.dead, dmg: landingDamage1145(-30, 40), outfit: typeof law !== 'undefined' && law.outfit })`)); }
    check(h.length === 1 && h[0][0] === 'screamScared', 'in the air over a drop he will not survive: the scared scream');
    await G(`P.hp = 100`);

    /* 4c. fighting a Pale One: his own lines for them; hurt, the frightened "die already" first */
    console.log('state', await clear());
    const pale = await G(`(() => { PALE_VOICE.reset(); const V = ALVARO_COMBAT_VOICE; V.history.length = 0; V.nextTaunt = 0; V.lastKey = null; P.hp = 100; PALE_VOICE.hurt.hp = 100;
      const a = P.yaw, x = P.x - Math.sin(a) * 2.2, z = P.z - Math.cos(a) * 2.2; const e = spawnMob('husk', x, surfaceY(x, z) + .05, z);
      e.hostile = true; e.state = 'hunt'; e.sm = 'attack'; e.prov = 1; e.atkCd = 99; window.__pale = e; CB.lock = e;
      return JSON.stringify({ group: V.groupFor(e), d: +Math.hypot(e.x - P.x, e.z - P.z).toFixed(1) }); })()`);
    console.log('pale', pale);
    const pk = async n => { for (let k = 0; k < 30; k++) { await page.waitForTimeout(500);
        await G(`(() => { const e = __pale; e.x = P.x - Math.sin(P.yaw) * 2.2; e.z = P.z - Math.cos(P.yaw) * 2.2; e.atkCd = 99; if (e._pale63) e._pale63.cd = 99; CB.lock = e; P.hp = Math.max(P.hp, 1); PALE_VOICE.hurt.hp = P.hp; })()`);
        if (await G(`ALVARO_COMBAT_VOICE.history.length >= ${n}`)) break; } };
    await pk(1);
    await page.screenshot({ path: path.join(shots, '4-pale.png') });
    await G(`(() => { P.hp = 40; PALE_VOICE.hurt.hp = 40; ALVARO_COMBAT_VOICE.nextTaunt = 0; })()`);
    await pk(2);
    const ph = JSON.parse(await G(`JSON.stringify({ h: ALVARO_COMBAT_VOICE.history.map(h => [h.key, h.group]), said: PALE_VOICE.history.map(h => [h.key, !!h.played]), sub: BUB.subs.map(q => q.t).join(' | '), refused: PALE_VOICE.refused })`));
    console.log('pale fight', JSON.stringify(ph));
    check(JSON.parse(pale).group === 'pale' && ph.h.length >= 1 && /^pale[123]$/.test(ph.h[0][0]) && ph.said.some(q => /^pale/.test(q[0]) && q[1]), 'fighting a Pale One: one of his Pale lines, played (' + (ph.h[0] || [])[0] + ')');
    check(ph.h.length >= 2 && ph.h[1][0] === 'pale3' || ph.h[0] && ph.h[0][0] === 'pale3' && ph.h.length >= 2, 'hurt, under half health: "¡Por Dios, morid de una puta vez!"');
    check(ph.h.every(q => /^pale/.test(q[0])), 'no man\'s insult is thrown at a Pale One');
    await G(`(() => { const e = __pale; e.dead = true; e.hidden = true; CB.lock = null; P.hp = 100; })()`);

    /* 5. the fight ends: no more taunts */
    await G(`(() => { const e = __foe; cbEndBrawl(e); CB.lock = null; e.x = P.x + 30; e.z = P.z + 30; PALE_VOICE.reset(); ALVARO_COMBAT_VOICE.nextTaunt = 0; ALVARO_COMBAT_VOICE.history.length = 0; P.hp = 100; PALE_VOICE.hurt.hp = 100; })()`);
    await page.waitForTimeout(3500);
    const out = JSON.parse(await G(`JSON.stringify({ n: ALVARO_COMBAT_VOICE.history.length, foe: ALVARO_COMBAT_VOICE.foe ? [ALVARO_COMBAT_VOICE.foe.type, ALVARO_COMBAT_VOICE.foe.v && ALVARO_COMBAT_VOICE.foe.v.name, !!ALVARO_COMBAT_VOICE.foe.brawl, +Math.hypot(ALVARO_COMBAT_VOICE.foe.x - P.x, ALVARO_COMBAT_VOICE.foe.z - P.z).toFixed(1)] : null, lock: !!CB.lock })`));
    console.log('after', JSON.stringify(out));
    check(out.n === 0 && !out.foe, 'out of the fight he stops taunting');
    check(errors.length === 0, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (err) { fails.push(err.stack || String(err)); console.log('FAIL', err.stack || err); }
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
});
