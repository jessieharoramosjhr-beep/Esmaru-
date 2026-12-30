/* Álvaro's Pale One lines: the five recordings decode, each encounter beat gets the right line, lines never
   overlap, and a real Pale One met at night on the controller makes him speak.
   node tests/pale-voice.cjs   (a new First Light game, virtual Xbox controller) */
'use strict';
process.env.START_ONLY = '1';
/* Álvaro is only played in First Light itself; The Heir's Time (the harness default) hands over to his child at once. */
if (!process.argv[2]) process.argv[2] = 'First Light';
const assert = require('assert/strict');
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const fails = [], check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
  const G = src => page.evaluate(s => window.__fix111.ev(s), src);
  try {
    await page.waitForTimeout(3000);
    console.log('who', await G(`JSON.stringify({cast: FAM.dna && FAM.dna.castId, me: FAM.me, running, inMenu, paused})`));
    check(await G(`FAM.dna && FAM.dna.castId === 'pc.founder'`), 'First Light player is the founder, Álvaro');

    /* the test counts seconds: nothing is drawn but its own photographs, or one picture of a computer without a graphics chip is longer than a line of his */
    const draw = on => page.evaluate(on => { const x = document.getElementById('gl').getContext('webgl').getExtension('ANGLE_instanced_arrays');
      for (const [P, ks] of [[WebGLRenderingContext.prototype, ['drawArrays', 'drawElements']], [x && Object.getPrototypeOf(x), ['drawArraysInstancedANGLE', 'drawElementsInstancedANGLE']]]) if (P) for (const k of ks) { P['_' + k] = P['_' + k] || P[k]; P[k] = on ? P['_' + k] : function () {}; } }, on);
    await draw(false);
    /* 1. the recordings decode in the game's own audio context */
    const dec = await page.evaluate(async () => { const ev = window.__fix111.ev; ev('audioInit()'); await ev('PALE_VOICE.load()');
      return ev(`JSON.stringify({ err: PALE_VOICE.err || null, d: Object.fromEntries(Object.entries(PALE_VOICE.buffers).map(([k, b]) => [k, +b.duration.toFixed(2)])) })`); });
    console.log('decoded', dec); const D = JSON.parse(dec);
    const enc = ['notice', 'smile', 'retreat', 'warn', 'escape', 'hurtLight', 'hurtHard', 'hurtSevere', 'lowBlood', 'lowDying', 'stamOut', 'stamGone'];
    check(!D.err && enc.every(k => D.d[k] > .8 && D.d[k] < 5), 'all twelve encounter and injury recordings decode (0.8–5 s each)');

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

    const clear = async () => { for (let k = 0; k < 30; k++) { const st = await G(`JSON.stringify({ running, inMenu, paused, scene: !!(CINE84.on || CINE69.scene) })`); if (!/true,"inMenu":false,"paused":false,"scene":false/.test(st)) { if (/"scene":true/.test(st) && /"inMenu":false/.test(st)) { await page.evaluate(() => window.__padPress(0)); await page.waitForTimeout(900); continue; }
        const ok = await page.evaluate(() => window.__padChoose('^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume)')); if (!ok) await page.evaluate(() => window.__padPress(9)); await page.waitForTimeout(700); } else return st; } return G(`JSON.stringify({ running, inMenu, paused, scene: !!(CINE84.on || CINE69.scene), scene69: CINE69.scene && (CINE69.scene.id || CINE69.scene.key || 'on') })`); };
    console.log('state before speaking', await clear());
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

    /* 3b. injury from any source: a blow, a thorn's single point, a slow hunger drain (silent), a heavy blow */
    console.log('state before injury', await clear());
    console.log('damage gates', await G(`JSON.stringify({ inside: !!IN.on, creative: isCreative(), build: !!bmOn, gentle: gentleNow(), mode, hurtT: P.hurtT, armor: typeof law !== 'undefined' && law.outfit })`));
    console.log('blow lands?', await G(`(() => { const h0 = P.hp; P.hurtT = 0; damagePlayer(5, 'test', P.x + 1, P.z); const h1 = P.hp; P.hurtT = 0; damagePlayer(5, 'husk', P.x + 1, P.z); const h2 = P.hp; P.hp = h0; P.hurtT = 0;
      return JSON.stringify({ h0, h1, h2, spirit: typeof CMX !== 'undefined' && CMX.spirit, cap: typeof CAP64 !== 'undefined' && CAP64.phase, inside: IN.on }); })()`));
    const H = async (label, code, wait) => { await G(`PALE_VOICE.reset(); PALE_VOICE.refused = ''; P.hp = 100; P.hurtT = 0; PALE_VOICE.hurt.hp = 100; PALE_VOICE.hurt.open = false;`); await page.waitForTimeout(300);
      await G(code); await page.waitForTimeout(wait || 1200);
      const r = JSON.parse(await G(`JSON.stringify({ said: PALE_VOICE.history.map(h => [h.key, h.why, !!h.played, h.silent || '']), hp: P.hp | 0, refused: PALE_VOICE.refused || '' })`));
      console.log('  ' + label, JSON.stringify(r)); return r; };
    /* Jessie, Dec 16: "he over used the ah mierda line": six small knocks in a row give one worded cry at most, the rest are grunts */
    const many = JSON.parse(await G(`(async () => { PALE_VOICE.reset(); P.hp = 100; P.hurtT = 0; PALE_VOICE.hurt.hp = 100; PALE_VOICE.hurt.open = false; for (let k = 0; k < 6; k++) { PALE_VOICE.hurt.quietUntil = 0; P.hp -= 3; await new Promise(r => setTimeout(r, 2600)); P.hp = 100; PALE_VOICE.hurt.hp = 100; } return JSON.stringify(PALE_VOICE.history.map(h => h.key)); })()`));
    console.log('  six small knocks', JSON.stringify(many));
    check(many.filter(k => k === 'hurtLight').length <= 1 && many.length >= 2, 'small knocks: "¡Ah, mierda!" at most once, grunts between (' + many.join(', ') + ')');
    await G(`PALE_VOICE.lightOdds = 1`); /* the checks below test that each line can play */
    let r = await H('blow 8', `damagePlayer(8, 'test', P.x + 1, P.z)`);
    check(r.said.length === 1 && r.said[0][0] === 'hurtLight' && r.said[0][2], 'a light blow: "¡Ah, mierda…!" plays');
    r = await H('thorn 1', `P.hp -= 1`);
    check(r.said.length === 1 && r.said[0][0] === 'hurtLight', 'the world hurting him a single point (thorn) speaks too');
    r = await H('hunger drain', `(() => { let k = 0; const id = setInterval(() => { P.hp -= .05; if (++k > 40) clearInterval(id); }, 16); })()`, 1500);
    check(r.said.length === 0, 'slow drains (hunger, cold) stay silent');
    r = await H('blow 18', `damagePlayer(18, 'test', P.x + 1, P.z)`);
    check(r.said.length === 1 && r.said[0][0] === 'hurtHard', 'a real wound: "¡Maldita sea! ¡Cómo duele…!"');
    r = await H('blow 35', `damagePlayer(35, 'test', P.x + 1, P.z)`);
    check(r.said.length === 1 && r.said[0][0] === 'hurtSevere', 'a bad wound: "¡Me cago en el diablo…!"');
    r = await H('three quick hits', `(() => { damagePlayer(4, 'test'); setTimeout(() => damagePlayer(4, 'test'), 90); setTimeout(() => damagePlayer(4, 'test'), 180); })()`, 1400);
    check(r.said.length === 1, 'a flurry of hits is one cry, not three');
    r = await H('low health 20', `P.hp = 20; PALE_VOICE.hurt.hp = 20;`, 2800);
    check(r.said.length === 1 && /^low(Blood|Dying)$/.test(r.said[0][0]) && r.said[0][2], 'low health: a weak, frightened line plays (' + (r.said[0] || [])[0] + ')');
    r = await H('dying 8', `P.hp = 8; PALE_VOICE.hurt.hp = 8; PALE_VOICE.state.lowT = 0;`, 2800);
    check(r.said.length === 1 && r.said[0][0] === 'lowDying', 'near death: "No… no quiero morir…"');
    r = await H('stamina spent', `P.stam = 60; setTimeout(() => { P.stam = 0; setTimeout(() => { window.__st0 = [P.stam, PALE_VOICE.state.stamFull]; }, 120); }, 400);`, 1400);
    console.log('  stamina after', await G(`JSON.stringify(window.__st0)`));
    check(r.said.length === 1 && r.said[0][0] === 'stamOut' && r.said[0][2], 'stamina spent: "Joder… un momento…"');
    r = await H('stamina stays at 0', `P.stam = 0;`, 1200);
    check(r.said.length === 0, 'sitting at zero stamina does not repeat');
    await G(`P.hp = 100; P.stam = 100; PALE_VOICE.reset();`);

    /* 3c. the HUD: the rings by the map are the only stats, and they answer the voice */
    const shots = process.env.SHOTS || require('path').join(__dirname, '..', 'qa', 'voice-hud');
    const ringShot = async name => { const box = await page.evaluate(() => { const a = document.getElementById('hud119').getBoundingClientRect(), m = document.getElementById('mm111'); const b = m && !m.classList.contains('hidden') ? m.getBoundingClientRect() : a;
        const x = Math.max(0, Math.min(a.left, b.left) - 16), y = Math.max(0, Math.min(a.top, b.top) - 70); return { x, y, width: Math.min(innerWidth - x, Math.max(a.right, b.right) - x + 260), height: Math.min(innerHeight - y, Math.max(a.bottom, b.bottom) - y + 16) }; });
      await draw(true); await page.waitForTimeout(400);
      await page.screenshot({ path: require('path').join(shots, name + '.png'), clip: box }).catch(e => console.log('shot', e.message)); await draw(false); };
    const hud = () => G(`JSON.stringify({ stats: getComputedStyle(document.getElementById('stats')).display, rings: !document.getElementById('hud119').classList.contains('off'),
      h: document.querySelector('#hud119 .c.h').className, s: document.querySelector('#hud119 .c.s').className, hcore: +document.querySelector('#hud119 .c.h .core').getAttribute('y'), scoreY: +document.querySelector('#hud119 .c.s .core').getAttribute('y'),
      htext: document.querySelector('#hud119 .c.h').getAttribute('aria-valuetext'), sub: (document.getElementById('subs') || {}).innerText || '' })`).then(JSON.parse);
    await G(`P.hunger = 90; P.thirst = 90; CORE.h = 90; CORE.s = 90;`); await page.waitForTimeout(600);
    let h = await hud(); console.log('hud fed', JSON.stringify(h));
    check(h.stats === 'none', 'old top-left HP/FOOD/WATER/STAM bars are retired');
    check(h.rings, 'the white rings by the map are showing');
    await ringShot('1-fed');
    await G(`P.hunger = 8; P.thirst = 90;`); await page.waitForTimeout(600);
    const h2 = await hud(); console.log('hud hungry', JSON.stringify(h2));
    check(h2.hcore > h.hcore && /hungry/.test(h2.h) && /hungry/.test(h2.htext), 'hunger empties the health core (y ' + h.hcore + ' → ' + h2.hcore + ')');
    await ringShot('2-hungry');
    await G(`P.hunger = 90; PALE_VOICE.reset(); P.hp = 100; PALE_VOICE.hurt.hp = 100;`); await page.waitForTimeout(400);
    await G(`P.hp -= 30`); await page.waitForTimeout(500);
    const h3 = await hud(); console.log('hud hit', JSON.stringify(h3));
    check(/hit3/.test(h3.h), 'a bad wound flashes and shakes the health ring');
    check(/Álvaro/.test(h3.sub) && /I shit on the devil/.test(h3.sub) && !/Me cago/.test(h3.sub), 'his line is subtitled like speech: ' + h3.sub.replace(/\s+/g, ' ').slice(0, 80));
    await ringShot('3-hit');
    await page.waitForTimeout(2600); await G(`PALE_VOICE.reset(); P.hp = 14; PALE_VOICE.hurt.hp = 14; PALE_VOICE.state.lowT = 0;`); await page.waitForTimeout(2600);
    const h4 = await hud(); console.log('hud low', JSON.stringify(h4));
    check(/fear/.test(h4.h) && /\blow\b/.test(h4.h), 'low health: the health ring beats like a heart while he is afraid');
    await ringShot('4-low');
    await page.waitForTimeout(4200); await G(`PALE_VOICE.reset(); P.hp = 100; PALE_VOICE.hurt.hp = 100; P.stam = 70;`); await page.waitForTimeout(500); await G(`P.stam = 0`); await page.waitForTimeout(900);
    const h5 = await hud(); console.log('hud spent', JSON.stringify(h5));
    check(/gasp/.test(h5.s), 'spent stamina heaves on the stamina ring');
    await ringShot('5-spent');
    await G(`P.hp = 100; P.stam = 100; PALE_VOICE.reset();`);

    /* 4. the game's own Pale One brain (hh31PaleFight, wrapped by the encounter) with a real Pale One in the dark:
       it performs, then he runs clear on the left stick. Day and light are passed as night/unlit; the story clock resets tod. */
    console.log('state before world', await clear());
    const placed = await G(`(() => { PALE_VOICE.reset(); const a = P.yaw, x = P.x - Math.sin(a) * 6, z = P.z - Math.cos(a) * 6, y = surfaceY(x, z);
      const e = spawnMob('husk', x, y + .05, z); e.hostile = true; e.state = 'hunt'; e.sm = 'attack'; e.prov = 1; e._hhVictim = P; window.__testPale = e;
      const S0 = PALE_CAPTURE.on; return JSON.stringify({ capture: S0, d: +Math.hypot(e.x - P.x, e.z - P.z).toFixed(1) }); })()`);
    console.log('pale placed', placed);
    console.log('encounter gates', await G(`(() => { const e = __testPale, f = e._pale63; return JSON.stringify({ capture: PALE_CAPTURE.on, dead: e.dead, hidden: e.hidden, watch: e.watch, creep: e.creep, snatch: e.snatch, carry: e.carry, raid: e.raid, flee: e.flee, sm: e.sm, state: e.state, hostile: e.hostile,
      cry: e.cryUntil69 > clock69(), stun: e.stunT, kn: e.knT, hit: e.hitT, dy: e._dyT, brawl: e.brawl, victim: e._hhVictim && e._hhVictim !== P, fight: f && f.phase, gentle: gentleNow(), prov: e.prov,
      los: lawLOS(e.x, e.y + 1.2, e.z, P.x, P.y + 1.2, P.z), type: e.type }); })()`));
    const brain = async (secs, away) => { let r; for (let q = 0; q < secs; q++) { r = await G(`(() => { const e = __testPale, out = []; for (let k = 0; k < 20; k++) {
        if (${away}) { const d0 = Math.hypot(P.x - e.x, P.z - e.z) || 1; P.x += (P.x - e.x) / d0 * .4; P.z += (P.z - e.z) / d0 * .4; }
        const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz); e._hhVictim = P; const r = hh31PaleFight(e, d, dx, dz, .05, false, 0);
        e.x += (e.vx || 0) * .05; e.z += (e.vz || 0) * .05; if (k % 20 === 0) out.push(+d.toFixed(1)); }
      return JSON.stringify({ d: out, said: PALE_VOICE.history.map(h => h.key + (h.played ? '' : '(' + (h.silent || 'silent') + ')')), refused: PALE_VOICE.refused }); })()`); await page.waitForTimeout(1000); } return r; };
    console.log('  meets it', await brain(9, false));
    await page.evaluate(() => window.__padAxis(1, 1));
    console.log('  runs clear', await brain(3, true));
    await page.evaluate(() => window.__padAxis(1, 0));
    const world = JSON.parse(await G(`JSON.stringify(PALE_VOICE.history.map(h => [h.key, h.why, !!h.played]))`));
    console.log('world lines', JSON.stringify(world));
    check(world.some(w => w[0] === 'notice'), 'meeting a real Pale One: "¿Quién anda ahí?"');
    check(world.length >= 2 && world.every(w => w[2]), 'every world line played its recording (' + world.map(w => w[0]).join(', ') + ')');
    check(errors.length === 0, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (err) { fails.push(err.stack || String(err)); console.log('FAIL', err.stack || err); }
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
});
