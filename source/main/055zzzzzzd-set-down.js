/* ===================== [DOWN 16] BEGIN · owner claudeA · HH.down16 =====================
   Jessie, 25 Dec 2026: "Make y to be to put them down peacefully and B to throw them disrespectfully".

   With somebody dead in your arms:
     Y        lays them down, always. Down on a knee, they go to the ground, your hand goes over their face and closes their eyes (LIFT16, 055zzzzzzc). Before, Y on open
              ground opened a list and by the water it offered to throw them in. On the pad the list (a grave here, an unmarked one) is now under a held Y.
     B        held for a third of a second, throws them: you swing them back, and let go. What happens then is the falling body's own physics (RAG119, 040): a limp
              body turns in the air, lands, rolls and stays exactly as it landed, down a slope or off an edge too. By the water they go in, and the current has them (030).
              Let go of B sooner and they only slip: you catch them. A thumb that brushed the button must not do this to anybody.
     no       Nobody throws their own: Lisuna can't throw Aulinai, and you can't throw your family. Your arms close instead.
   What it costs. Whoever is awake and sees it remembers: the family worst of all, then the Keilan, then the settlers. One of them says so. With the Pale or a fight
   on you, dropping the dead to live is held against nobody. Laid down gently in front of somebody is remembered too.

   Research: a limp body has no bracing reflex, so it lands on what comes first and the head last [S, docs/BURIAL.md "Lifting somebody"]; a grown body thrown from the arms
   leaves them at a walking pace, two metres a second or so [G]. Eyes don't stay shut by themselves; they are held or weighed [S, the same].
   Performance: one body in the air at a time; the physics are the ones the dying already use; nothing is allocated while nobody is thrown. */
HH.down16 = (() => {
  const D = { on: true, err: null, st: { laid: 0, thrown: 0, slips: 0, no: 0, water: 0, seen: 0 }, hold: .32, rel: .42, dur: 1.75, speed: 2.5, lift: 1.7, last: null, ph: '' };
  const bad = e => { D.err = String(e && e.stack || e).slice(0, 300); }, L16 = HH.lift16, M = L16.mod, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const snd = (k, v) => { try { effect112(k, { level: v, cooldown: 0 }); } catch (_) {} }, buzz = (a, b, ms) => { try { rumble(a, b, ms); } catch (_) {} };
  const dead = () => { const d = BODY63.carry; return d && !d.living63 && !d.hog118 ? d : null; };
  const free = () => D.on && running && !inMenu && !paused && !bmOn && !IN.on && !BODY63.phase && !(HH.bury16 && (HH.bury16.state.act || HH.bury16.state.dip));

  /* ---------- whose they are ---------- */
  const lisuna = () => { try { return playerDNA().castId === 'orig.lisuna'; } catch (_) { return false; } };
  function own(d) { try { if (lisuna()) return /^(Aulinai|Mira Vale|Ralena)/.test(d.victim); if (FAM.partner === d.victim) return true; for (const k of FAM.kids || []) if ((k.name || k.n || k) === d.victim) return true; for (const k of FAM.parents || []) if ((k.name || k.n || k) === d.victim) return true; } catch (_) {} return false; }

  /* ---------- the swing, the slip ---------- */
  let held = 0, looks = 0, slipT = 0, tight = 0, told = null, yT = -1;
  const F = { on: false, R: null, d: null, t: 0, hit: 0, e: null, yaw: 0, gy: 0, from: 0 };
  function slip() { D.st.slips++; slipT = .62; snd('stepSand', .3); buzz(.2, .5, 120); }
  function refuse(d) { D.st.no++; tight = 1.4; held = 0; buzz(.12, .2, 260); if (told === d.victim) return; told = d.victim; try { say(lisuna() ? '“I’ve got you. I’ve got you.”' : 'Not ' + d.victim.split(' ')[0] + '.', 3600); } catch (_) {} }
  let capT = 0; const say = (s, ms) => { caption(s); clearTimeout(capT); capT = setTimeout(() => { const c = document.querySelector('#caption'); if (c && c.textContent === s) c.classList.add('hidden'); }, ms); };
  function toss() {
    const d = dead(); if (!d || !free()) return false; if (own(d)) { refuse(d); return false; } try { releaseHeldInput(); } catch (_) {}
    Object.assign(BODY63, { phase: 'toss16', t: 0, dur: D.dur, drop: null }); D.ph = 'swing'; D.pitch = P.pitch; D.danger = danger(); D.st.thrown++; held = 0; snd('swingWeapon', .22); return true;
  }
  /* the moment your hands open: the bones as they are drawn in your arms become the falling body */
  function letGo() {
    const d = BODY63.carry; D.ph = 'open'; L16.loose(d); const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), k = D.speed, J = RJ119, e = F.e = { type: 'toss16', x: P.x + fx * .5, z: P.z + fz * .5, vx: 0, vz: 0 }, s = L16.state.side || 1;
    /* thrown from the middle: the hips go first, the legs and the head trail and whip over */
    const R = rag119Start(e, 'die', [{ v: [fx * k, D.lift, fz * k] }, { v: [fx * .9, .5, fz * .9], pts: { [J.PEL]: 1, [J.LHP]: 1, [J.RHP]: 1, [J.CHE]: .5 } }, { v: [-fz * .5 * s, -.9, fx * .5 * s], pts: { [J.HED]: 1, [J.TOP]: 1.3, [J.LWR]: 1, [J.RWR]: 1.4 } }, { v: [fx * .3, .7, fz * .3], pts: { [J.LAN]: 1.2, [J.RAN]: .7 } }]);
    F.d = d; F.t = F.hit = 0; F.R = R; F.yaw = 0; F.from = P.y; if (!R) { drop(); return; }
    if (R.uid != null && RAG119.byUid.get(R.uid) === R) RAG119.byUid.delete(R.uid); R.uid = d.bodyDNA63.uid; RAG119.byUid.set(R.uid, R); buzz(.3, .5, 90);
  }
  /* no physics (switched off in the settings, or they were never drawn): they fall where you stand */
  function drop() { const x = P.x - Math.sin(P.yaw) * 1.1, z = P.z - Math.cos(P.yaw) * 1.1; if (F.R) { try { rag119Stop(F.R.e); } catch (_) {} F.R = null; } F.on = false; BODY63.carry = null; lay(F.d, x, z, P.yaw + 1.2, null); after(); }
  function lay(d, x, z, yaw, R) {
    let s = null; for (let r = 0; r < 4 && !s; r++) for (let i = -r; i <= r && !s; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = Math.floor(x) + i, Z = Math.floor(z) + j; if (X < 1 || Z < 1 || X >= SX - 2 || Z >= SZ - 3) continue; const y = groundY(X, Z) + 1; if (y > SEA && canPlaceProp(PROP_TYPES.body, X, y, Z, 0) === null) { s = [X, y, Z]; break; } }
    if (!s) { const X = cl(Math.floor(x), 1, SX - 3), Z = cl(Math.floor(z), 1, SZ - 4); s = [X, groundY(X, Z) + 1, Z]; }
    const p = addProp('body', s[0], s[1], s[2], 0, d); if (!p) return null; p.rx116 = x; p.rz116 = z; p.ryaw116 = yaw; p.found = true; p.own16 = 0;
    if (R) { p.rag116 = { w119: R.p.map(a => a.slice()), sc119: R.sc, at119: [x, z] }; R.prop = p; } D.last = p; return p;
  }
  function land() {
    const R = F.R, h = R.p[RJ119.PEL], k = Math.min(1, .35 + F.fall * .16); snd('hitFistHeavy', .55 * k + .15); snd(floorIs(h[0], h[2]), .9 * k); buzz(.55 * k, .3, 140);
    try { const V = VX89.dust; if (V && V.length < 90) for (let i = 0; i < 9; i++) { const a = i * .7; V.push({ x: h[0] + Math.cos(a) * .3, y: rag119Ground(h[0], h[2]) + .06, z: h[2] + Math.sin(a) * .3, a: 0, life: .9, s: .13, vx: Math.cos(a) * .7, vz: Math.sin(a) * .7 }); } } catch (_) {}
  }
  const floorIs = (x, z) => { try { const b = get(Math.floor(x), groundY(Math.floor(x), Math.floor(z)), Math.floor(z)); return b === SAND ? 'stepSand' : b === GRASS ? 'stepGrass' : 'stepGravel'; } catch (_) { return 'stepSand'; } };
  const wet = (x, z) => { try { return st116Wet(x, z); } catch (_) { return false; } };

  /* ---------- who saw ---------- */
  function danger() { try { if (CB.lock || CB.grap) return true; for (const e of ents) { if (e.dead || e.hidden || e.ko72 || Math.hypot(e.x - P.x, e.z - P.z) > 20) continue; if (e.type === 'husk' || e.type === 'burster' || e.brawl && e.brawl.t !== undefined && !e.brawl.ko) return true; } } catch (_) {} return false; }
  const LINES = {
    kin: n => ['That’s ' + n + '. Pick them up. Pick them up!', 'What is wrong with you? That’s ' + n + '!', 'Don’t you touch ' + n + ' again.'],
    native: () => ['We don’t throw our dead. Pick them up.', 'Somebody carried that one when they were small.', 'Their feet go to the sea. Not there. Not like that.'],
    settler: () => ['Christ. Have some respect.', 'That was somebody, once.', 'My God. Put them down like a man, not a sack.']
  };
  function seen(gentle) {
    const d = F.d || D.data, B = HH.bury16; if (!d || !B) return 0; let n = 0, near = null, nd = 99, nk = ''; const g = B.who({ n: d.victim }), px = P.x, pz = P.z, one = d.victim.split(' ')[0];
    for (const e of ents) { if (!B.awake(e)) continue; const q = Math.hypot(e.x - px, e.z - pz); if (q > (gentle ? 9 : 15) || !lawLOS(e.x, e.y + 1.4, e.z, px, P.y + 1, pz)) continue; const kin = B.kinOf(e, g), nat = !!e.v.native63; n++;
      if (gentle) { try { addFriend(e, kin ? 4 : 1); remember68(e, 'laidDown16', 'You laid ' + d.victim + ' down gently, and closed their eyes.'); } catch (_) {} if (!kin) continue; }
      else { try { addFriend(e, kin ? -25 : nat && d.bodyDNA63 && B.native(d) ? -12 : -7); remember68(e, 'threw16', 'You threw ' + d.victim + ' down like a sack.'); if (kin) bumpFeel(e, 'anger', 45, 'saw ' + one + ' thrown down'); } catch (_) {} }
      const w = q - (kin ? 40 : 0); if (w < nd) { nd = w; near = e; nk = kin ? 'kin' : nat ? 'native' : 'settler'; } }
    D.st.seen = n; if (near) try { if (gentle) npcSay(near, 'You closed their eyes. Thank you.', 3600); else { const a = LINES[nk](one); npcSay(near, a[(Math.random() * a.length) | 0], 4200); } } catch (_) {}
    if (!gentle && n) { try { deed72('threw16', -4, 'threw the body of ' + d.victim + ' down in front of people'); } catch (_) {} }
    return n;
  }
  function after() { const d = F.d; try { event71('threw16', { person: d.bodyDNA63 && d.bodyDNA63.uid || 0, name: d.victim }); } catch (_) {} if (!D.danger) seen(false); else D.st.seen = 0; }

  /* ---------- time ---------- */
  function tick(dt) {
    const ph = BODY63.phase, d = dead(); dt = Math.min(dt, .1); if (d && ph !== 'lower' && d.bodyDNA63 && d.bodyDNA63.laid16) d.bodyDNA63.laid16 = 0;
    if (D.was === 'lower' && !ph && !BODY63.carry && D.data && !(HH.bury16 && HH.bury16.state.w.some(w => w.n === D.data.victim))) { D.st.laid++; if (D.data.bodyDNA63) D.data.bodyDNA63.laid16 = 1; F.d = null; try { event71('laidDown16', { name: D.data.victim }); } catch (_) {} seen(true); } if (ph === 'lower') D.data = BODY63.carry; D.was = ph;
    /* what the arms do: held is the start of the swing, so the thumb feels it coming */
    let f = 0, h = 0, r = 0; if (ph === 'toss16') { const t = BODY63.t, back = ss(t / .3), push = ss((t - .28) / .16); f = -.11 * back + .42 * push; h = .16 * back - .3 * push; r = .22 * back - .5 * push; }
    else if (d) { const k = ss(held / D.hold); f = -.06 * k; h = .08 * k; r = .1 * k; if (slipT > 0) { slipT = Math.max(0, slipT - dt); const q = 1 - slipT / .62, s = Math.sin(Math.min(1, q * 1.6) * Math.PI) * (q < .625 ? 1 : 0) - .12 * Math.sin(q * 9) * q * (1 - q); h += .17 * s; r += .34 * s; f += .05 * s; } if (tight > 0) { tight = Math.max(0, tight - dt); const s = Math.sin(Math.PI * Math.min(1, tight / 1.4)); f -= .13 * s; h -= .12 * s; r += .2 * s; } }
    else { held = slipT = tight = 0; } M.f = f; M.h = h; M.roll = r;
    if (ph === 'toss16') {
      const t = BODY63.t; if (D.ph === 'swing') { P.pitch = D.pitch + (-.42 - D.pitch) * ss(t / .28) + .34 * ss((t - .28) / .14); if (t >= D.rel && BODY63.carry) letGo(); }
      else if (D.ph === 'open') { F.wait = (F.wait || 0) + 1; if (F.R && F.R.init) { BODY63.carry = null; F.on = true; F.t = 0; F.fall = 0; F.wait = 0; D.ph = 'fly'; const h = F.R.p[RJ119.PEL]; F.top = h[1]; } else if (F.wait > 6) { F.wait = 0; drop(); D.ph = 'done'; } }
    } else if (D.ph && !F.on) D.ph = '';
    if (F.on) fly(dt);
  }
  function fly(dt) {
    const R = F.R; F.t += dt; if (!R || !R.on) { lay(F.d, P.x - Math.sin(P.yaw) * 1.6, P.z - Math.cos(P.yaw) * 1.6, P.yaw, null); F.on = false; after(); return; }
    const h = R.p[RJ119.PEL], c = R.p[RJ119.CHE], g = rag119Ground(h[0], h[2]); F.e.x = h[0]; F.e.z = h[2]; F.top = Math.max(F.top, h[1]);
    if (wet(h[0], h[2]) && h[1] < waterTop(h[0], h[2]) + .1) { /* in: the water has them (030) */
      const d = F.d; D.st.water++; F.on = false; try { rag119Stop(R.e); } catch (_) {} snd('swimEnter', .8); const ph = BODY63.phase, t = BODY63.t; BODY63.carry = d; ST116.act = { kind: 'throw', t: 0, dur: 0, w: { x: Math.floor(h[0]), z: Math.floor(h[2]) } }; try { st116ThrowDone(); } catch (e) { bad(e); BODY63.carry = null; } BODY63.phase = ph; BODY63.t = t; try { event71('threw16', { name: d.victim }); } catch (_) {} return; }
    if (!F.hit && (h[1] < g + .3 || c[1] < g + .3)) { F.hit = F.t; F.fall = Math.max(0, F.top - h[1]) * 2 + 1; land(); }
    /* your eyes go with them until they lie still */
    if (BODY63.phase === 'toss16') { const X = h[0] - P.x, Z = h[2] - P.z, a = cl(-Math.atan2(P.y + P.eye - h[1], Math.max(.5, Math.hypot(X, Z))), -1, .3); P.pitch += (a - P.pitch) * Math.min(1, dt * 5); }
    if (R.sleep >= 1 || F.hit && F.t - F.hit > 1.5 || F.t > 4) { const f = rag119Frame(R.p, RJ119.PEL, RJ119.CHE, RJ119.LHP, RJ119.RHP); lay(F.d, h[0], h[2], Math.atan2(f.Y[0], f.Y[2]), R); F.on = false; after(); }
  }
  const waterTop = (x, z) => { try { return st116Surface(x, z); } catch (_) { return SEA + .9; } };

  /* ---------- drawing ---------- */
  const CO = { fight: { st: 'die', k: 1 }, corpse63: true };
  HH.on('drawProps:filter', r => { if (!F.on || !HU.frame || S.people === false) return r; const h = F.R.p[RJ119.PEL], d = F.d, res = HU.res; try { HU.res = Math.max(1, HU.res); drawHumanMesh(d.bodyDNA63, d.bodyAge63 || 30, 'everyday', null, h[0], rag119Ground(h[0], h[2]), h[2], F.yaw, 0, 0, performance.now() / 1000, CO, rideL(1)); } catch (e) { bad(e); } finally { HU.res = res; restoreProgE(); } return r; }, { id: 'down16/fly', owner: 'claudeA', order: 11664 });
  /* first person: your arms after they have let go, open, and falling to your sides */
  const O = { hand: 'open', roll: 1.2, out: .2, back: .04, low: .2, wrist: .2, clear: true };
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (!running || BODY63.phase !== 'toss16' || BODY63.carry || thirdPerson63() || S.viewmodel === false || !L16.on) return was.apply(this, arguments);
    try { const q = BODY63.t - D.rel, a = ss(q / .16), b = ss((q - .3) / .5); if (b >= 1) return; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), cx = Math.cos(P.yaw), cz = -Math.sin(P.yaw), f = .5 + .16 * a - .4 * b, w = .2 + .1 * a, y = P.y + P.eye - .5 + .2 * a - .75 * b, k = 1; O.roll = 1.2 - .9 * b;
      L16.arms(P.x + fx * f - cx * w, y, P.z + fz * f - cz * w, P.x + fx * f + cx * w * k, y, P.z + fz * f + cz * w, L16.lit(sk, amb, fogCol), O); } catch (e) { bad(e); } }; }
  /* third person: they come off your shoulder (040 carries them there) */
  HH.on('poseBones:pose', (A, d, dn, o) => { if (!o || !o.player63 || BODY63.phase !== 'toss16' || !thirdPerson63() || typeof A.la !== 'number') return; const t = BODY63.t, back = ss(t / .3), push = ss((t - .28) / .16), end = ss((t - .75) / .6), u = back * (1 - end), p = push * (1 - end); A.T1[0] = -.12 * u - .42 * p; A.T1[1] = .34 * u - .62 * p; A.la = 2.3 * u - .9 * p; A.lf = 1.5 * u - 1.2 * p; A.ra = 1.1 * u + .5 * p; A.rf = 1.4 * u - 1.1 * p; A.H1[0] = -.2 * p; }, { id: 'poseBones:pose@down16', owner: 'claudeA', order: 990010 });
  if (typeof st116PhaseLabel === 'function') { const was = st116PhaseLabel; st116PhaseLabel = function () { return BODY63.phase === 'toss16' ? ' ' : was.apply(this, arguments); }; }

  /* ---------- the buttons ---------- */
  const atHimal = d => { try { return !!HH.bury16.spot(d); } catch (_) { return false; } }, dig = () => { try { return st116Diggable(); } catch (_) { return false; } };
  /* B: held, they are thrown; let go too soon, they only slip. Her own days call this too (055zzzzzze) */
  function hold(on, q) { if (on) { if (held >= 0) { held += q; looks++; if (held >= D.hold && looks > 2) { held = -1; if (!toss()) looks = 0; } } } else { if (held > .02) slip(); held = 0; looks = 0; } }
  /* Y, tapped: down, gently, wherever you are */
  function lay16() { const d = dead(); if (!d || !free()) return false; if (atHimal(d) && HH.bury16.layDown()) return true; return setBodyDown63(!!nearBurial63()); }
  function list() { const o = st116CarryActs(); if (!o.length) return lay16(); o.unshift({ n: 'Lay them down', ic: '', fn: lay16 }); o.name = BODY63.carry.victim; openPie(o); return true; }
  { const was = padWalkRD; padWalkRD = function (B, pr, rl, lx, ly, rx, ry, dt) {
    const d = dead(); if (!d || !D.on || BODY63.phase) { held = looks = 0; yT = -1; return was.apply(this, arguments); }
    const y = pr(3), r = was.call(this, B, i => i === 3 ? false : pr(i), rl, lx, ly, rx, ry, dt), q = Math.min(.09, dt || .016); if (!free()) return r;   /* looking round and the rest as before; Y is ours */
    if (y) { if (dig() && !atHimal(d)) yT = 0; else lay16(); } else if (yT >= 0) { if (!B[3]) { yT = -1; lay16(); } else if ((yT += q) > .42) { yT = -1; list(); } }
    hold(B[1] && yT < 0, q); return r; }; }
  /* keys and touch have one button: the list has both ways of putting them down in it, in words */
  if (typeof st116Use === 'function') { st116Use = function () { const o = st116CarryActs().filter(a => !/^Throw /.test(a.n)), d = BODY63.carry; o.unshift({ n: 'Lay them down', ic: '', fn: lay16 }, { n: st116WaterAhead() ? 'Throw them into the water' : 'Throw them down', ic: '', fn: toss }); o.name = d.victim; openPie(o); return true; }; }
  { const was = promptContext70, rows = [[3, 'Lay them down'], [1, 'Throw them down']], more = [[3, 'Lay them down'], [3, 'Hold: a grave here'], [1, 'Throw them down']], sea = [[3, 'Lay them down'], [1, 'Throw them in the water']], ctx = { who: null, title: '', rows, plain: true, down16: 1 }, none = { who: null, title: '', rows: [], plain: true };
    promptContext70 = function () { const d = D.on && dead(); if (D.on && BODY63.phase === 'lift' && !inMenu && !IN.on && !bmOn) return none; if (!d || inMenu || IN.on || bmOn) return was.apply(this, arguments); if (BODY63.phase) return none; ctx.rows = st116WaterAhead() ? sea : atHimal(d) || nearBurial63() || !dig() ? rows : more; return ctx; }; }
  { const was = rdHints; rdHints = function () { return D.on && BODY63.phase === 'lift' ? [] : dead() && D.on ? (BODY63.phase ? [] : promptContext70().rows) : was.apply(this, arguments); }; }

  HH.on('tick:filter', (r, dt) => { if (running && !bmOn && !paused) try { tick(dt || 0); } catch (e) { bad(e); } return r; }, { id: 'down16/tick', owner: 'claudeA', order: 99465 });
  /* saved while they are in the air: they are still in your arms */
  HH.on('extSave:filter', d => { if (F.on && F.d) d.bodyCarry63 = F.d; return d; }, { id: 'down16/save', owner: 'claudeA', order: 180352 });
  HH.on('startGame:before', () => { F.on = false; F.R = F.d = null; D.ph = ''; D.data = null; held = slipT = tight = 0; told = null; yT = -1; M.f = M.h = M.roll = 0; }, { id: 'down16/reset', owner: 'claudeA', order: 180352 });
  return Object.assign(D, { toss, hold16: hold, tick, lay: lay16, list, own, danger, fly: F, slip, seen });
})();
/* ===================== [DOWN 16] END ===================== */
