/* ===================== [WEAK SPOTS 16] BEGIN · owner claudeA · HH.weak16 =====================
   Jessie, 28 Dec 2026: "Add the enemies hearts, brains, weak spots that the player can aim at and hit, hitting it can bring the eagle eye up".

   This is where the spots are, what is shown, and the bow; the pole, the knives and hands are 055zzzzzzzk.
     where    brain, heart, throat, belly, weapon hand, thigh and knee, set on the body by its height and the way it faces. A deer and a rabbit have a heart behind the foreleg and a brain.
     arrows   the spot is the one the arrow's own line passes through, whether the Eye is open or not. A guided arrow (marked in the Eye) goes to the spot that was marked.
     what     brain: down at once. Heart: they bleed out inside in a few seconds and may still come on, or run. Throat and inner thigh: heavy bleeding, slower. Belly: slow and bent, fatal later.
              Hand: the blow they were making is lost. Knee: they fall, then limp. A weak shot is turned by ribs or skull.
     shows    only with the Eye open, only on who is fighting you, on Pale Ones and, with a bow in hand, on animals. Never on a child, never on people at peace. The heart is a dark pulse that beats with the
              one you hear, quicker in fear and pain, weaker with blood lost; the rest a slight warmth where your aim comes near. Heart and brain from the start, the others with the Eye's levels.
     pays     a clean hit in a fight opens the Eye by itself for two seconds, for nothing: once in eight seconds for each of them.

   Research: docs/EAGLE-EYE-SENSES.md, docs/WOUNDS.md. [S] only the brain or upper spine stops somebody at once; somebody whose heart is destroyed can act for about 10 to 15 s more. [G] shortened here to
   3 to 6 s, and every size and flow. Bleeding, death, witnesses and the carcass are the game's own (008, 011, 055zzzzzh).
   Performance: twenty-two small marks made once and moved; sight lines looked at five times a second; nothing while the Eye is shut. Saves: nothing. Test: tests/weak-spots.cjs. */
HH.weak16 = (() => {
  const A = { on: true, err: null, hits: 0, lent: 0, last: null, turned: 0 }, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* name, height, to their right, forward (parts of the height), radius (m), from which level the Eye shows it, 1 when an arrow does not look for it */
  const MAN = [['brain', .935, 0, .02, .1, 0], ['heart', .725, -.025, .03, .1, 0], ['throat', .845, 0, .03, .065, 1], ['belly', .6, 0, .04, .13, 2], ['hand', .47, .15, .07, .09, 2], ['thighL', .42, -.055, .02, .085, 3], ['thighR', .42, .055, .02, .085, 3], ['kneeL', .27, -.06, .03, .08, 1], ['kneeR', .27, .06, .03, .08, 1], ['jaw', .875, 0, .05, .075, 0, 1], ['pit', .655, 0, .05, .1, 0, 1]];   /* the last two only stop: for the pole, a club and hands (055zzzzzzzk) */
  const DEER = [['brain', .97, 0, .52, .1, 0], ['heart', .6, 0, .2, .13, 0]], SMALL = [['brain', .75, 0, .4, .07, 0], ['heart', .45, 0, .12, .08, 0]];
  const pale = e => e.type === 'husk' || e.type === 'wanderer', beast = e => e.type === 'deer' || e.type === 'rabbit', H = e => (e.def && e.def.h || 1.7) * (e.sz111 || 1);
  const table = e => e.type === 'deer' ? DEER : e.type === 'rabbit' ? SMALL : e.type === 'burster' ? null : e.def ? MAN : null;
  const down = e => e.knT > 0 || e.ko72 || e.carcass72 || e._dyT !== undefined || e.brawl && e.brawl.ko, kid = e => { try { return !!(e.v && ((e.v.age ?? 30) < 18 || isKid(e))); } catch (_) { return true; } };
  /* Where a spot really is: on the body as it was last drawn. A height table said where a tall man's head would be, and the Pale One it was meant for stoops, lunges and is a hand shorter: the
     glow stood in the air above its head (28 Dec 2026). So the bodies asked about keep their joints from the moment they are drawn (HM.w); eight places, nothing made in play. Joint, then
     metres to their right, up and back for somebody of 1.75 m; `t`: up is a share of the trunk; `to`: that far on the way to the next joint. Not drawn for a third of a second and three pictures: the table again (time
     alone was wrong where a picture takes longer than that: after a hitch the glow jumped off the head and back). */
  const BONE = { brain: { j: 2, x: 0, y: .135, z: -.02 }, jaw: { j: 2, x: 0, y: .018, z: -.065 }, throat: { j: 2, x: 0, y: -.03, z: -.045 }, heart: { j: 1, x: -.03, y: .64, z: -.07, t: 1 }, pit: { j: 1, x: 0, y: .4, z: -.09, t: 1 }, belly: { j: 1, x: 0, y: .18, z: -.1, t: 1 },
    hand: { j: 21, x: 0, y: -.06, z: 0 }, thighL: { j: 7, x: 0, y: 0, z: 0, to: 8 }, thighR: { j: 9, x: 0, y: 0, z: 0, to: 10 }, kneeL: { j: 8, x: 0, y: 0, z: -.03 }, kneeR: { j: 10, x: 0, y: 0, z: -.03 } };
  const NJ = [1, 2, 7, 8, 9, 10, 21], KEEP = []; for (let i = 0; i < 8; i++) KEEP.push({ u: null, t: -1e9, k: 1, torso: .5, m: new Float32Array(16 * NJ.length), asked: -1e9, p: -9, a: -99 }); for (const n in BONE) { BONE[n].j = NJ.indexOf(BONE[n].j); if (BONE[n].to) BONE[n].to = NJ.indexOf(BONE[n].to); }
  { const old = poseBones; poseBones = function (base, D, dn, anim, mvf, t, o) { const r = old.apply(this, arguments);
    if (A.on && dn && dn.uid != null && !(o && (o.armsOnly63 || o.viewmodel63))) for (let i = 0; i < 8; i++) { const K = KEEP[i]; if (K.u !== dn.uid) continue; const now = performance.now(); if (now - K.asked > 2000 && pic - K.a > 60) break; K.t = now; K.p = pic; K.k = D.H / 1.75; K.torso = D.torso; for (let j = 0; j < NJ.length; j++) { const w = HM.w[NJ[j]]; if (w) for (let c = 0; c < 16; c++) K.m[j * 16 + c] = w[c]; } break; }
    return r; }; }
  /* Pictures are counted, not ticks (a slow picture has several). And whoever fights you within five steps, or is under your bow, is kept before anybody asks: a joint is only written down once it has
     been asked for, so the first blow of a fight went by the height table and missed a jaw it was looking straight at (28 Dec 2026). One look round every fifth of a second, distance first */
  let pic = 0, faced = -1e9; HH.on('drawAmbient:after', () => { pic++; if (!running || paused || inMenu || !A.on) return; const now = performance.now(); if (now - faced < 200) return; faced = now;
    const h = AIM.hov && AIM.hov.e; if (h && table(h) === MAN) seek(h); for (const e of ents) { const dx = e.x - camEx, dz = e.z - camEz; if (dx * dx + dz * dz < 30 && e !== h && table(e) === MAN && shows(e)) seek(e); } }, { id: 'weak16@picture', owner: 'claudeA', order: 9990 });
  let lastE = null, lastK = null, lastT = -1e9;          /* the eleven spots of one body are asked for one after the other: found once */
  function drawn(e) { const at0 = performance.now(); if (e === lastE && at0 - lastT < 3) return lastK; lastE = e; lastT = at0; return lastK = seek(e); }
  function seek(e) { let u = null; try { u = st116Uid(e); } catch (_) {} if (u == null) return null; const now = performance.now(); let free = KEEP[0]; for (let i = 0; i < 8; i++) { const K = KEEP[i]; if (K.u === u) { K.asked = now; K.a = pic; return now - K.t < 340 || pic - K.p < 4 ? K : null; } if (K.asked < free.asked) free = K; } free.u = u; free.t = -1e9; free.p = -9; free.asked = now; free.a = pic; return null; }
  function at(e, q, o) { const b = q.length > 5 && BONE[q[0]], K = b && table(e) === MAN ? drawn(e) : null;
    if (K) { const m = K.m, i = b.j * 16, x = b.x * K.k, y = b.t ? b.y * K.torso : b.y * K.k, z = b.z * K.k; for (let c = 0; c < 3; c++) o[c] = m[i + c] * x + m[i + 4 + c] * y + m[i + 8 + c] * z + m[i + 12 + c]; if (b.to) { const n = b.to * 16 + 12; for (let c = 0; c < 3; c++) o[c] += (m[n + c] - o[c]) * .45; } return o; }
    const h = H(e), y = e.yaw || 0, s = Math.sin(y), c = Math.cos(y), r = q[2] * h, f = q[3] * h; o[0] = e.x + c * r - s * f; o[1] = e.y + q[1] * h; o[2] = e.z - s * r - c * f; return o; }
  const find = (e, n) => { const t = table(e); if (t) for (const q of t) if (q[0] === n) return q; return null; };
  const PT = [0, 0, 0];
  { const old = partPt; partPt = function (e, part) { if (part !== 'head' && part !== 'chest') { const q = find(e, part); if (q) return at(e, q, [0, 0, 0]); } return old.apply(this, arguments); }; }

  /* ---------- whose spots the Eye may show ---------- */
  function shows(e) { if (!e || e.dead || e.hidden || !table(e) || down(e) || !(e.hp === undefined || e.hp > 0) || kid(e)) return false; if (pale(e)) return true; if (beast(e)) return !!cbBow(); try { return tgtThreat(e) && tgtOK(e); } catch (_) { return false; } }
  const level = () => EAGLE1.S.lvl, open = () => HH.oneEye16 && HH.oneEye16.on;
  /* what the look ray passes nearest: a spot counts before the head and chest of 010 */
  { const old = rayHover; rayHover = function (maxD) {
    const r = old.apply(this, arguments); if (!A.on || !open()) return r;
    const ld = lookDir(), lv = level(); let best = null, bs = 1;
    for (const e of ents) { const dx = e.x - camEx, dz = e.z - camEz; if (dx * dx + dz * dz > maxD * maxD || !shows(e)) continue;
      for (const q of table(e)) { if (q[5] > lv || q[6]) continue; at(e, q, PT); const vx = PT[0] - camEx, vy = PT[1] - camEy, vz = PT[2] - camEz, t = vx * ld[0] + vy * ld[1] + vz * ld[2]; if (t < 1) continue; const k = Math.hypot(vx - ld[0] * t, vy - ld[1] * t, vz - ld[2] * t) / Math.max(q[4] * 1.35, t * .009); if (k < bs) { bs = k; best = { e, part: q[0], d: t }; } } }
    return best || r; }; }
  { const old = retUI; retUI = function () { const r = old.apply(this, arguments); const hv = AIM.hov; if (retEl && hv && (hv.part === 'brain' || hv.part === 'heart' || hv.part === 'throat')) retEl.classList.add('head'); return r; }; }

  /* ---------- an arrow lands ---------- */
  function struck(e, a) {
    const t = table(e); if (!t || down(e)) return null; if (a.guide && a.guide.e === e) { const q = find(e, a.guide.part); if (q) return q; if (a.guide.part === 'head') return find(e, 'brain'); }
    const v = Math.hypot(a.vx, a.vy, a.vz) || 1, dx = a.vx / v, dy = a.vy / v, dz = a.vz / v; let best = null, bs = 1;
    for (const q of t) { if (q[6]) continue; at(e, q, PT); const x = PT[0] - a.x, y = PT[1] - a.y, z = PT[2] - a.z, u = cl(x * dx + y * dy + z * dz, -1.6, 1.6), k = Math.hypot(x - dx * u, y - dy * u, z - dz * u) / q[4]; if (k < bs) { bs = k; best = q; } } return best;
  }
  const hpOf = e => e.hp ?? (e.def.hp || 20), bleed = (e, secs, inner) => { const hp = Math.max(.5, hpOf(e)); e.bleed = { t: secs * 1.6, dps: hp / secs, in16: inner }; };
  const SAY = { brain: 'Through the skull', heart: 'Through the heart', throat: 'Through the throat', belly: 'In the belly', hand: 'Through the hand', thigh: 'In the thigh', knee: 'In the knee', jaw: 'In the jaw', pit: 'Under the ribs' };
  /* an arrow took the last of the strength of a Pale One or an animal, and nobody noticed: the older code let them die at the next drop of blood, so one that did not bleed (a clean shot in the head) stood there dead on their feet.
     The law's men, outlaws and villagers have their own ends (008, 009, murder) */
  function fell(e) { try { if (e && !e.dead && e._dyT === undefined && e.hp <= 0 && !e.carcass72 && !e.v && !e.outlaw && !e.cop) killEnt(e); } catch (x) { A.err = String(x && x.stack || x).slice(0, 300); } }
  { const old = cbArrowHit; cbArrowHit = function (e, a) {
    let q = null, dmg = 0; const speed = Math.hypot(a.vx, a.vy, a.vz);
    try { if (A.on && e && !e.dead && e._dyT === undefined && a.dmg > 0) q = struck(e, a); } catch (x) { A.err = String(x && x.stack || x).slice(0, 300); }
    if (!q) { const r = old.apply(this, arguments); fell(e); return r; }
    const spot = q[0].replace(/[LR]$/, ''), hard = spot === 'brain' || spot === 'heart', weak = hard && speed < 20 && a.dmg < 7;
    /* a half drawn bow does not get through bone */
    if (weak) { A.turned++; cbMsg(spot === 'brain' ? 'It slid off the bone' : 'A rib turned it', 'bad'); return old.apply(this, arguments); }
    dmg = a.dmg; const hp0 = hpOf(e), f = e.type === 'villager' ? 2 : 1; if (e.hp === undefined) e.hp = hp0;
    a.dmg = spot === 'brain' ? Math.max(dmg, hp0 * 2.2) : Math.min(dmg, hp0 * (spot === 'heart' ? .55 : spot === 'throat' ? .45 : .3) / f);   /* the wound does the rest */
    /* the older rules (007, 008, 009) tell the head from the chest by height alone, as if everybody were of one size and stood upright: in somebody tall the heart counted as the head, was paid double and killed on the spot. They get a height inside the right part */
    const h = e.def && e.def.h || 1.8, y = a.y, hi = spot === 'brain' || spot === 'jaw' ? 1 : spot === 'thigh' || spot === 'knee' ? .44 : spot === 'belly' || spot === 'pit' ? .59 : .79, lo = hi === 1 ? .83 : hi === .44 ? .05 : hi === .59 ? .46 : .61; a.y = e.y + h * cl((y - e.y) / h, lo, hi);
    let r; try { r = old.apply(this, arguments); } finally { a.dmg = dmg; a.y = y; }
    fell(e); try { land(e, spot, q, a, hp0); } catch (x) { A.err = String(x && x.stack || x).slice(0, 300); } return r; }; }
  /* what an open wound in each spot does. point: from a hand that holds the weapon; there the jaw, the pit of the stomach, a hand and a knee are only spots that stop, and still bleed (Jessie: "could still kill them") */
  function wound(e, spot, point) {
    if (spot === 'heart') { bleed(e, 3 + Math.random() * 3, 1); e.lastHitBy = 'player'; } else if (spot === 'throat') bleed(e, 7 + Math.random() * 3); else if (spot === 'thigh') { bleed(e, 11 + Math.random() * 5); cbWound(e, 'leg'); }
    else if (spot === 'belly' || spot === 'pit') { bleed(e, 34 + Math.random() * 14, 1); cbWound(e, 'gut'); e.slow16 = cbNow() + 60; }
    else if (spot === 'hand') { e.wind = 0; if (e.brawl) { e.brawl.st = 'stagger'; e.brawl.t = .9; } else e.stunT = Math.max(e.stunT || 0, .9); cbWound(e, 'arm'); }
    else if (spot === 'knee') { cbWound(e, 'leg'); if (!beast(e)) { e.knT = 1.3; e.knD = 1.3; e.stunT = 1.3; e.wind = 0; } }
    if (point && (spot === 'jaw' || spot === 'hand' || spot === 'knee') && Math.random() < .5) bleed(e, 24 + Math.random() * 12);
    if (point && SAY[spot]) cbMsg(SAY[spot], 'good');
  }
  function land(e, spot, q, a, hp0) {
    A.hits++; A.last = { e, spot, type: e.type }; if (!a.guide || spot === 'brain' || spot === 'heart') cbMsg(SAY[spot], 'good');
    const live = !e.dead && e._dyT === undefined && e.hp > 0 && !e.carcass72;
    if (live) wound(e, spot);
    reward(e);
  }
  const PAID = new WeakMap();
  /* a clean hit in a fight opens the Eye for two seconds; also used by the pole and the knives */
  function reward(e) { const E = HH.oneEye16, t = performance.now(); if (!E || beast(e) || t - (PAID.get(e) ?? -1e9) < 8000) return false; PAID.set(e, t); focusGain(8); if (E.on ? E.fight : E.threat()) { E.lend(2); A.lent++; return true; } return false; }
  /* somebody hit in the belly cannot hurry */
  { const old = steer; steer = function (e, x, z, v, dt) { if (e && e.slow16 && cbNow() < e.slow16) v *= .5; return old(e, x, z, v, dt); }; }

  /* ---------- what is seen ---------- */
  const st = document.createElement('style');
  /* the steady spots (jaw, pit, hand, knee) were cream on a pale body and could not be seen: warm in the middle with a dark rim, they read on pale skin and on dark cloth alike */
  /* a fight that locks on hides every layer of the page that 039 does not know (body.br119>*); the spots belong to the fight, so they answer for themselves */
  st.textContent = 'body.br119 #weak16 i{visibility:visible}#weak16{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}#weak16 i{position:absolute;left:0;top:0;width:100px;height:100px;margin:-50px 0 0 -50px;border-radius:50%;opacity:0;will-change:transform,opacity}' +
    '#weak16 .beat{background:radial-gradient(circle,#4a0507e6 0,#5c0a0ab0 34%,#6b12104d 62%,#0000 76%)}#weak16 .still{background:radial-gradient(circle,#ffe0a0d9 0,#e8a850a6 26%,#4a240e8c 48%,#2a14085c 58%,#0000 74%)}#weak16 .warm{background:radial-gradient(circle,#e08a5a80 0,#c8643c4d 45%,#0000 74%)}';
  document.head.appendChild(st); let box = null; const EL = [], SEEN = [null, null], CAN = [false, false]; let lookT = 0, shown = false, lastBeat = 0;
  { const E = HH.oneEye16; if (E) { const b = E.beat; E.beat = function (f) { lastBeat = performance.now(); if (b) b(f); }; } }
  function build() { box = document.createElement('div'); box.id = 'weak16'; for (let i = 0; i < 22; i++) { const el = document.createElement('i'); box.appendChild(el); EL.push({ el, c: '', o: -1 }); } document.body.appendChild(box); }
  function put(n, cls, x, y, size, o) { const m = EL[n]; if (!m) return; if (m.c !== cls) { m.c = cls; m.el.className = cls; } o = Math.round(o * 50) / 50; if (m.o !== o) { m.o = o; m.el.style.opacity = o; } if (o > 0) m.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (size / 100).toFixed(3) + ')'; }
  /* the two who matter most: nearest your aim, then nearest */
  function pick() { let a = null, b = null, sa = 1e9, sb = 1e9; const ld = lookDir(), R = EAGLE1.LV[level()].range; for (const e of ents) { const dx = e.x - camEx, dz = e.z - camEz, d = Math.hypot(dx, dz); if (d > R || !shows(e)) continue; const f = (dx * ld[0] + dz * ld[2]) / (d * Math.hypot(ld[0], ld[2]) || 1); if (f < .5) continue; const s = d * (2.2 - f * 1.6); if (s < sa) { b = a; sb = sa; a = e; sa = s; } else if (s < sb) { b = e; sb = s; } } SEEN[0] = a; SEEN[1] = b;
    for (let i = 0; i < 2; i++) { const e = SEEN[i]; CAN[i] = !!e && rayClear(camEx, camEy, camEz, e.x, e.y + H(e) * .7, e.z); } }
  function draw() {
    const on = A.on && open() && running && !paused && !inMenu; if (!on) { if (shown) { shown = false; for (let i = 0; i < EL.length; i++) put(i, EL[i].c, 0, 0, 0, 0); } return; } if (!box) build(); shown = true;
    const now = performance.now(); if (now - lookT > 200) { lookT = now; pick(); } let n = 0; const w = CB.aim ? null : cbWeapon(), t0 = w && w.tool.type === 'pole' ? 3 : !w || CB.aim ? cbBow() ? 1 : 2 : WC[w.tool.type].dt === 'blunt' ? 2 : 1, k = HH.oneEye16.k, lv = level(), cx = innerWidth / 2, cy = innerHeight / 2, beat = Math.exp(-(now - lastBeat) / 170), m = mVP, pxm = Math.hypot(m[1], m[5], m[9]) * innerHeight / 2;
    for (let i = 0; i < 2; i++) { const e = SEEN[i]; if (!e || !CAN[i] || !shows(e)) continue; const full = (e.def && e.def.hp) || 20, left = cl(hpOf(e) / full, .15, 1);
      for (const q of table(e)) { if (q[5] > lv || n >= EL.length) continue; const stop = q[6] || q[0] === 'hand' || q[0][0] === 'k'; if (t0 === 1 ? q[6] : t0 === 2 && !stop && q[0] !== 'brain') continue; at(e, q, PT); const s = toScreen(PT[0], PT[1], PT[2]); if (!s) continue; const d = Math.hypot(PT[0] - camEx, PT[1] - camEy, PT[2] - camEz), size = Math.max(7, 2.6 * q[4] * pxm / d), near = cl(1 - (Math.hypot(s[0] - cx, s[1] - cy) - size) / Math.max(90, size * 3), 0, 1);
        if (q[0] === 'heart') put(n++, 'beat', s[0], s[1], size * (.92 + .22 * beat), k * (.42 + .4 * beat * left)); else if (stop && t0 > 1) put(n++, 'still', s[0], s[1], size, k * (.5 + .42 * near)); else put(n++, 'warm', s[0], s[1], size, k * (q[0] === 'brain' ? .16 + .4 * near : .5 * near)); } }
    for (; n < EL.length; n++) put(n, EL[n].c, 0, 0, 0, 0);
  }
  { const old = eagleTick; eagleTick = function () { const r = old.apply(this, arguments); try { draw(); } catch (e) { A.err = String(e && e.stack || e).slice(0, 300); } return r; }; }
  return Object.assign(A, { shows, struck, reward, wound, at, drawn, find, table, draw, MAN, SEEN, CAN, EL });
})();
/* ===================== [WEAK SPOTS 16] END ===================== */
