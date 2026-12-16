/* Álvaro's everyday voice (055zzt, ALVARO_LIFE16): Jessie's nine recordings of 16 Dec and the six thorn lines decode, and each comes from the
   real thing in the world, played as Álvaro on the virtual Xbox controller:
     pet an animal (its Pet choice) · wake from a short sleep (not a full night) · drink when thirsty (not when not) ·
     his blow blocked by a person (not by an animal) · a body in front of him (once, not twice) · a fall that hurts but
     doesn't kill · the dark under rock with no light (not with a lantern in hand) · a Pale One stalking behind him in
     the dark (the stone it disturbs) · getting away hurt from a foe still after him.
   Screenshots: qa/alvaro-life-voice/.  Run: node tests/alvaro-life-voice.cjs   (SEED=n for a fixed island) */
'use strict';
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.PERSIST = process.env.PERSIST ?? '1'; process.env.MUTE = process.env.MUTE ?? '1';
if (!process.argv[2]) process.argv[2] = 'First Light';
const path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, '..', 'qa', 'alvaro-life-voice'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const ticks = async n => { const t0 = Number(await G(`TC112.ticks||0`)); for (let i = 0; i < 30; i++) { await page.waitForTimeout(600); if (Number(await G(`TC112.ticks||0`)) - t0 >= n) return; }
    console.log('   (no game time: ' + await G(`JSON.stringify({running,inMenu,paused,cine:!!(CINE84.on||CINE69.scene),dead:!!P.dead,panel:[...document.querySelectorAll('.panel,#screen:not(.hidden)')].filter(e=>e.getClientRects().length).map(e=>(e.id||e.className)+':'+e.textContent.slice(0,60)).slice(0,3)})`) + ')'); await run(); };
  const run = async () => { for (let i = 0; i < 25; i++) {
    const r = await G(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`); if (r === true && i > 1) return true;
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /Skip opening|^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume|Return to the island)/i.test(b.textContent.trim())); if (b) b.click(); else if (window.__padPress) window.__padPress(9); });
    await page.waitForTimeout(2500); } return false; };
  /* clear the one voice so each trigger is heard on its own; then: was this line said since? */
  const fresh = () => G(`(()=>{ PALE_VOICE.reset(); PALE_VOICE.refused=''; return 1; })()`);
  const said = k => G(`PALE_VOICE.history.some(h => h.key === '${k}')`);
  const waitSaid = async (k, n = 12) => { for (let i = 0; i < n; i++) { if (await said(k) === true) return true; await ticks(4); } return await said(k) === true; };
  try {
    ok(await run(), 'the game is running');
    ok(await G(`FAM.dna && FAM.dna.castId === 'pc.founder'`) === true, 'the player is Álvaro');
    /* 1. the recordings decode */
    const dec = JSON.parse(await page.evaluate(async () => { const ev = window.__fix111.ev; ev('audioInit()'); await ev('PALE_VOICE.load()');
      return ev(`JSON.stringify(Object.fromEntries(Object.keys(ALVARO_LIFE16.VO).map(k => [k, PALE_VOICE.buffers[k] ? +PALE_VOICE.buffers[k].duration.toFixed(2) : 0])))`); }));
    console.log('decoded', JSON.stringify(dec));
    ok(Object.keys(dec).length === 15 && Object.values(dec).every(v => v > .3 && v < 6), 'the fifteen recordings decode (0.3–6 s each)');
    await run();

    /* 2. pet: a stray brought to his hand; the Pet choice the action menu offers */
    await fresh();
    /* a stray only offers Pet when nothing else is on offer there (027), so find a quiet spot inland, away from the canoe */
    await G(`(()=>{ window.__home = { x: P.x, y: P.y, z: P.z }; return 1; })()`);
    const pet = await G(`(()=>{ const a = (STRAY107.list||[]).find(a => !a.dead && !a.gone); if (!a) return 'no stray'; const x0 = P.x, z0 = P.z; let last = '';
      for (let k = 0; k < 60; k++) { const g = k * 2.4, r = 12 + k * 1.5, x = x0 + Math.cos(g) * r, z = z0 + Math.sin(g) * r, y = surfaceY(x, z); if (!(y > SEA + 1) || waterAt(x, y + .5, z)) continue;
        Object.assign(P, { x, z, y: y + .02, vx: 0, vz: 0 }); a.x = P.x - Math.sin(P.yaw) * 1.1; a.z = P.z - Math.cos(P.yaw) * 1.1; a.y = surfaceY(a.x, a.z); a.st = 'idle'; a.t = 5;
        tgtEnt = null; tgt = null; const o = actionsFor(); const c = o.find(q => /^Pet /.test(q.n)); if (c) { c.fn(); return c.n; } last = o.map(q => q.n).join('/'); }
      return 'no Pet in ' + last; })()`);
    console.log('pet', pet);
    await run();
    ok(/^Pet /.test(pet) && await waitSaid('lifePet'), 'petting an animal: «Ven aquí, pequeño.» (' + pet + ')');

    /* 3. drink: thirsty, then not */
    await G(`(()=>{ const h = window.__home; Object.assign(P, { x: h.x, y: h.y, z: h.z, vx: 0, vz: 0 }); return 1; })()`); await ticks(4);
    await fresh(); console.log('drink', await G(`(()=>{ P.thirst = 30; drink(); return 'thirst 30 -> ' + Math.round(P.thirst) + ' refused ' + PALE_VOICE.refused; })()`));
    ok(await waitSaid('lifeDrink'), 'drinking while thirsty: «Ah… mucho mejor.»');
    await fresh(); await G(`(()=>{ P.thirst = 90; drink(); return 1; })()`); await ticks(8);
    ok(await said('lifeDrink') === false, 'drinking when not thirsty says nothing');

    /* 3b. thorns: walk into a cardón (its spines and milk, 036) and pick dates from a palm; the plant lines, never the plain
       grunt, and over a run of hurts all five lines come up, never one twice running */
    const TH = ['thornMadre', 'thornIsland', 'thornPlant', 'thornCry', 'thornSpines', 'thornHiss'];
    const cardon = await G(`(()=>{ const f = (F119.plan || []).filter(f => f.kind === 'cardon').sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!f) return null; window.__cardon = f; return JSON.stringify({ x: +f.x.toFixed(1), z: +f.z.toFixed(1), s: f.s }); })()`);
    console.log('cardon', cardon);
    const thornKeys = [];
    if (cardon) {
      for (let k = 0; k < 11; k++) { await fresh();
        await G(`(()=>{ const f = __cardon; P.hp = 100; PALE_VOICE.hurt.hp = 100; Object.assign(P, { x: f.x + .15, z: f.z + .1, vx: 0, vz: 0 }); P.y = surfaceY(P.x, P.z) + .02; F119.scratchT = -99; return 1; })()`);
        await ticks(10);
        const got = JSON.parse(await G(`JSON.stringify({ keys: PALE_VOICE.history.map(h => h.key), why: PALE_VOICE.history.map(h => h.why).join('/'), hp: +P.hp.toFixed(1) })`));
        const tk = got.keys.find(q => TH.includes(q)); thornKeys.push(tk || '-'); if (got.keys.some(q => /^(hurt|hit)/.test(q))) thornKeys.push('GRUNT:' + got.keys.join('/') + '@' + got.why);
        await G(`(()=>{ P.x += 3; P.y = surfaceY(P.x, P.z) + .02; return 1; })()`); await ticks(2); }
      await G(`(()=>{ const f = __cardon; P.x = f.x + Math.sin(P.yaw) * 2.5; P.z = f.z + Math.cos(P.yaw) * 2.5; P.y = surfaceY(P.x, P.z) + .02; P.pitch = -.1; return 1; })()`); await ticks(3);
      await shot('0-cardon.png');
    }
    console.log('thorn lines', thornKeys.join(' '));
    ok(thornKeys.length > 0 && thornKeys.every(k => TH.includes(k)), 'each cardón scratch gets a thorn line, never the plain «¡Ah, mierda!»');
    ok(thornKeys.every((k, i) => i === 0 || k !== thornKeys[i - 1]), 'never the same thorn line twice running');
    ok(TH.every(k => thornKeys.includes(k)), 'all six thorn lines come up (' + TH.filter(k => !thornKeys.includes(k)).join(', ') + ' missing)');
    /* the coast-hazard plants (055zg's rules): a young palm's spines while picking, the spiny rush underfoot */
    const haz = JSON.parse(await G(`JSON.stringify((()=>{ const out = {}; PALE_VOICE.reset(); PALE_VOICE.history.length = 0; C113.plantHit('palm', 'gather', { young: true }); return out; })())`));
    await ticks(4); const hzPalm = await G(`PALE_VOICE.history.map(h => h.key + ':' + h.why).join('/')`); console.log('young palm', hzPalm);
    ok(/thorn\w+:plant palm gather/.test(hzPalm), 'a young palm\'s spines while picking dates (055zg): a thorn line');
    await fresh(); await G(`(()=>{ ALVARO_LIFE16.thorn.minorT = -1e9; for (let k = 0; k < 6; k++) C113.plantHit('rush', 'walk', { wet: true }); return 1; })()`); await ticks(4);
    const hzRush = await G(`PALE_VOICE.history.filter(h => /^thorn/.test(h.key)).length`); console.log('rush lines', hzRush);
    ok(hzRush <= 1, 'six steps through spiny rush: one line at most, not a stream (' + hzRush + ')');

    /* 4. woke: a full night says nothing; two and a half hours broken off does */
    await fresh(); await G(`(()=>{ SLEEP65.phase = 'running'; SLEEP65.kind = 'bed'; SLEEP65.start = sleepClock65() - 8; finishSleep65(''); return 1; })()`); await ticks(8);
    ok(await said('lifeWoke') === false, 'a full night\'s sleep: no complaint');
    await run(); await fresh(); await G(`(()=>{ SLEEP65.phase = 'running'; SLEEP65.kind = 'bed'; SLEEP65.start = sleepClock65() - 2.5; finishSleep65('woken'); return 1; })()`);
    await run();
    ok(await waitSaid('lifeWoke'), 'woken after 2.5 h: «No he dormido una mierda.»');

    /* 5. blocked: by a person, not by a goat */
    await fresh();
    const blk = await G(`(()=>{ const e = villagers().find(e => e.v && !e.dead && ALVARO_COMBAT_VOICE.isPerson(e)); if (!e) return 'none'; window.__blk = e; let n = 0;
      for (; n < 12 && !PALE_VOICE.history.some(h => h.key === 'lifeBlocked'); n++) { PALE_VOICE.reset(); fireCombatHit102(P, e, { blocked: true }); } return e.v.name + ' after ' + n + ' person ' + ALVARO_COMBAT_VOICE.isPerson(e) + ' refused ' + PALE_VOICE.refused + ' said ' + PALE_VOICE.history.map(h => h.key).join('/'); })()`);
    console.log('blocked', blk);
    ok(await said('lifeBlocked') === true, 'his blow blocked by a man: «¡Quedaos quieto, cabrón!» (' + blk + ')');
    await fresh(); await G(`(()=>{ const a = ents.find(e => !e.dead && e.type !== 'villager' && e.type !== 'husk'); for (let n = 0; n < 12 && a; n++) { PALE_VOICE.reset(); fireCombatHit102(P, a, { blocked: true }); } return 1; })()`);
    ok(await said('lifeBlocked') === false, 'blocked by an animal: nothing');

    /* 6. a body in front of him, once */
    await fresh();
    const body = await G(`(()=>{ ALVARO_LIFE16.fight = null; P.pitch = -.35; const x = Math.floor(P.x - Math.sin(P.yaw) * 4), z = Math.floor(P.z - Math.cos(P.yaw) * 4), g = Math.floor(groundY(x, z));
      const b = addProp('body', x, g + 1, z, 0, { victim: 'Juan Perera', bornDay: dayCount, dayDied: dayCount, found: true }); window.__body = b; return b ? JSON.stringify({ id: b.id, cx: b.cx, cz: b.cz, d: +Math.hypot(b.cx - P.x, b.cz - P.z).toFixed(1) }) : 'none'; })()`);
    console.log('body', body);
    ok(await waitSaid('lifeCorpse'), 'a body in front of him: «¿Pero qué mierda…?»');
    await shot('1-corpse.png');
    await fresh(); await ticks(12);
    ok(await said('lifeCorpse') === false, 'the same body does not make him say it again');
    await G(`(()=>{ const b = window.__body; if (b) { const i = props.indexOf(b); if (i >= 0) props.splice(i, 1); } return 1; })()`);

    /* 7. a fall that hurts but won't kill */
    await fresh();
    const f0 = JSON.parse(await G(`(()=>{ const h = window.__home; P.x = h.x; P.z = h.z; P.hp = 100; const g = surfaceY(P.x, P.z); P.y = g + 12; P.vy = 0; P.onGround = false; return JSON.stringify({ g, dmg: +landingDamage1145(0, 12).toFixed(1) }); })()`));
    let land = null; for (let i = 0; i < 30; i++) { await ticks(3); land = JSON.parse(await G(`JSON.stringify({ on: !!P.onGround, hp: +P.hp.toFixed(1), y: +P.y.toFixed(2) })`)); if (land.on) break; }
    console.log('fall', JSON.stringify(f0), JSON.stringify(land));
    ok(await said('lifeFall') === true && land.on && land.hp > 0, 'a twelve-block fall he survives: «¡Ah, coño!» (hp ' + land.hp + ')');

    /* 8. the dark: a cave chamber under rock with a lantern (nothing), then with empty hands (the line) */
    const C = JSON.parse(await G(`JSON.stringify((()=>{ if (typeof CAVES16 === 'undefined' || !CAVES16.chambers || !CAVES16.chambers.length) return null; let best = null, bd = 1e9;
      for (const c of CAVES16.chambers) for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) { const x = Math.floor(c.x) + dx, z = Math.floor(c.z) + dz;
        for (let y = 3; y < terrainHeights[x + z * SX] - 3; y++) { if (world[IDX(x, y, z)] !== AIR || world[IDX(x, y + 1, z)] !== AIR || world[IDX(x, y - 1, z)] === AIR || world[IDX(x, y - 1, z)] === WATER) continue;
          if (sunFrac(x, y + 1, z) > 0) continue; const d = Math.hypot(dx, dz); if (d < bd) { bd = d; best = { x, y, z }; } break; } } return best; })())`));
    console.log('dark spot', JSON.stringify(C));
    if (C) {
      await G(`(()=>{ const id = Object.keys(ITEMS).find(k => /lantern|torch/.test(k)); inv[id] = (inv[id] || 0) + 1; hotbar[sel] = id; tod = .5; return id; })()`);
      await fresh(); await G(`(()=>{ ALVARO_LIFE16.dark.armed = true; ALVARO_LIFE16.dark.in = false; Object.assign(P, { x: ${C.x} + .5, y: ${C.y} + .05, z: ${C.z} + .5, vx: 0, vy: 0, vz: 0 }); return 1; })()`);
      await ticks(14);
      ok(await said('lifeDark') === false, 'under rock with a lantern in hand: nothing');
      await G(`(()=>{ hotbar[sel] = null; ALVARO_LIFE16.dark.in = false; ALVARO_LIFE16.dark.t = 0; return 1; })()`);
      const dk = await waitSaid('lifeDark', 16); console.log('dark why', await G(`JSON.stringify({ why: ALVARO_LIFE16.darkWhy(), d: ALVARO_LIFE16.dark, held: (held()||{}).id || null, refused: PALE_VOICE.refused })`));
      ok(dk, 'under rock in the dark with empty hands: «No veo un carajo.»');
      await shot('2-dark.png');
      /* 9. a Pale One watching from behind him in the dark: the stone it disturbs, and his line */
      await fresh();
      const pale = await G(`(()=>{ const x = P.x + Math.sin(P.yaw) * 9, z = P.z + Math.cos(P.yaw) * 9; let e = null; try { e = spawnMob('husk', x, P.y, z); } catch (er) { return 'spawn ' + er.message; }
        if (!e) e = ents[ents.length - 1]; Object.assign(e, { x, z, y: P.y, hidden: false, hostile: false, watch: 'stand', wT: 600 }); window.__pale = e; ALVARO_LIFE16.noiseNext = 0; return e.type; })()`);
      console.log('pale', pale);
      let heard = false; for (let i = 0; i < 24 && !heard; i++) { await G(`(()=>{ const e = window.__pale; if (e) { e.x = P.x + Math.sin(P.yaw) * 9; e.z = P.z + Math.cos(P.yaw) * 9; e.watch = 'stand'; e.hidden = false; } ALVARO_LIFE16.noiseNext = 0; return 1; })()`); await ticks(3); heard = await said('lifeNoise') === true; }
      ok(heard, 'a Pale One stalking behind him in the dark: a stone shifts, «¿Qué coño ha sido eso?»');
      await G(`(()=>{ const e = window.__pale; if (e) { e.dead = true; e.hidden = true; } return 1; })()`);
    } else ok(false, 'a cave chamber to stand in (new worlds have caves)');

    /* 10. getting away hurt from a man still after him */
    await fresh();
    await G(`(()=>{ const e = window.__blk; e.hostile = true; e.dead = false; e.x = P.x + 2; e.z = P.z; e.y = P.y; P.hp = 90; ALVARO_LIFE16.fight = null; return 1; })()`);
    await ticks(6);
    await G(`(()=>{ P.hp = 70; return 1; })()`); await ticks(4);
    const f1 = await G(`JSON.stringify(window.__life16().fight)`); console.log('fight', f1);
    await fresh();
    let esc = false; for (let i = 0; i < 20 && !esc; i++) { await G(`(()=>{ const e = window.__blk; e.x = P.x + 22; e.z = P.z; e.vx = e.vz = 0; e.hostile = true; return 1; })()`); await ticks(30); esc = await said('lifeEscape') === true; }
    ok(esc, 'got away hurt from a man still after him: «Por poco…»');
    await G(`(()=>{ const e = window.__blk; if (e) e.hostile = false; return 1; })()`);

    const st = JSON.parse(await G(`JSON.stringify(window.__life16())`)); console.log('life16', JSON.stringify(st));
    ok(!st.err, 'no errors in the watch (' + (st.err || 'none') + ')');
    await shot('3-end.png');
  } catch (e) { console.log('ERROR', e.message); fails++; }
  const pe = errors.filter(e => !/favicon|net::ERR/.test(e)); ok(pe.length === 0, 'no page errors ' + pe.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); process.exit(fails ? 1 : 0);
});
