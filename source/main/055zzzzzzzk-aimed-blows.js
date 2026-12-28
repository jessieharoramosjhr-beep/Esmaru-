/* ===================== [AIMED BLOWS 16] BEGIN · owner claudeA · HH.aimed16 =====================
   Jessie, 28 Dec 2026: "Also the Shepards pole and the knifes and stuff like that should also have that aim"; "I want the Shepards pole to have different buttons for hitting, stabbing, and jumping, also I want
   their to be weak spots that would just knock them out or slow them down but not kill them, if you hit those you won't get penalized for killing enemies"; "obviously hitting x in those knock out spots
   could still kill them"; "For the Shepards pole and knife I want the aiming and hitting those spots to be a general combat thing, however eagle eye will highlight those spots and slow them down so it's
   easier to get those spots".

     the pole   RT hits with the shaft, blunt. X stabs with the point; held in a fight it is the strong stab (it is the kick without the pole). A jumps or crosses a gap, as before (055zzzzzn).
     aiming     part of every fight, the Eagle Eye open or shut: a blow goes to the spot you look at, high, middle or low as you look up or down (the lock only turns you sideways, so the right stick is free for
                it). The Eye shows the spots, slows everybody down and forgives a wider miss. Aim at none and it lands as it always did.
     the shaft, a club, a stone, a fist      jaw: out cold. Pit of the stomach: bent double. Weapon hand: the blow they were making is lost. Knee, thigh: they fall, then limp. None of these kills. A quick
                blow of the shaft never kills at all: whoever has no strength left goes down senseless. A strong one (RT held) to the head can.
     the point, a blade                      heart, throat, belly, thigh as an arrow does (055zzzzzzzj); on a spot that only stops it still opens a wound that can kill. A knife finds the heart or the throat
                only on somebody held, staggered, from behind, or just after you slipped a blow.
     after      whoever is only stopped wakes, and remembers (011, 027). Hitting somebody peaceful is still seen as an assault. A child is never a target (008).

   Research: docs/EAGLE-EYE-SENSES.md, docs/WOUNDS.md. [G] how often a strong blow to the head kills (one in three), and all times.
   Performance: nothing outside a blow. Saves: nothing. Test: tests/aimed-blows.cjs. */
HH.aimed16 = (() => {
  const W16 = HH.weak16, A = { on: true, err: null, stops: 0, kos: 0, wounds: 0, last: null }, PT = [0, 0, 0], POINT = { ...WC.pole, dt: 'stab' }, SHAFT = { ...WC.pole, dt: 'blunt' };
  const isPole = w => !!(w && w.tool && w.tool.type === 'pole'), up = e => !(e.dead || e._dyT !== undefined || e.carcass72);
  const BLUNT = ['jaw', 'brain', 'pit', 'hand', 'thighL', 'thighR', 'kneeL', 'kneeR'], SHARP = ['heart', 'throat', 'belly', 'thighL', 'thighR', 'jaw', 'pit', 'hand', 'kneeL', 'kneeR'], ZONE = { jaw: 'head', brain: 'head', throat: 'head', heart: 'chest', pit: 'gut', belly: 'gut', hand: 'arm', thigh: 'leg', knee: 'leg' };
  const oops = x => { A.err = String(x && x.stack || x).slice(0, 300); }, bare = n => n.replace(/[LR]$/, '');

  /* ---------- the pole's three buttons ---------- */
  { const old = cbStart; cbStart = function (kind) {
    const w = cbWeapon(), pole = A.on && isPole(w), kick = pole && kickKind112(kind), strong = kind === 'heavykick'; const r = old.call(this, kick ? 'thrust' : kind), s = CB.swing;
    if (r && pole && s && s.w === w) { s.cls = s.kind === 'thrust' ? POINT : SHAFT; if (kick && strong) { s.heavy = true; s.wind *= 1.5; s.dur *= 1.3; } } return r; }; }

  /* ---------- which spot the blow goes to ---------- */
  const blunt = s => !s.kick && s.kind !== 'thrust' && s.cls.dt === 'blunt' || s.cls.cls === 'fists' && !s.kick, sharp = s => s.kind === 'thrust' || s.cls.cls === 'dagger';
  const behind = e => { const d = Math.hypot(P.x - e.x, P.z - e.z) || 1; return (-Math.sin(e.yaw || 0) * (P.x - e.x) - Math.cos(e.yaw || 0) * (P.z - e.z)) / d < -.3; };
  const given = (e, s) => s.rip || s.master || e.stunT > 0 || CB.grap && CB.grap.e === e || CB.dodge || behind(e) || e.brawl && (e.brawl.st === 'stagger' || e.brawl.st === 'grappled');
  function spot(s, e) {
    if (!A.on || !e || !W16.table(e) || !up(e) || e.knT > 0 || e.ko72) return null; const L = blunt(s) ? BLUNT : sharp(s) ? SHARP : null; if (!L) return null;
    const ld = lookDir(), wide = HH.oneEye16.on ? 2.2 : 1.6; let best = null, bs = 1;
    for (const n of L) { const q = W16.find(e, n); if (!q) continue; W16.at(e, q, PT); const x = PT[0] - camEx, y = PT[1] - camEy, z = PT[2] - camEz, t = x * ld[0] + y * ld[1] + z * ld[2]; if (t < .2) continue; const k = Math.hypot(x - ld[0] * t, y - ld[1] * t, z - ld[2] * t) / (q[4] * wide); if (k < bs) { bs = k; best = n; } }
    if (best && s.cls.cls === 'dagger' && (best === 'heart' || best === 'throat') && !given(e, s)) return null;   /* a knife needs an opening */
    return best && bare(best);
  }
  let now = null;   /* { s, e, spot, met } while a blow is being dealt */
  /* a blade in a spot: the wound is what kills, in its own time, so the blow itself takes only a part (as with an arrow, 055zzzzzzzj). Without this the strong stab in the belly killed on the spot.
     Not for the brain, nor for somebody nearly spent, who may well fall to it. Lawmen and outlaws keep their own reckoning of what a blow takes. */
  const SHARE = { heart: .55, throat: .45 };
  function spare(m, s, e) { if (blunt(s) || m.spot === 'brain' || e.type === 'reeve' || e.outlaw) return; const full = e.def && e.def.hp || 20, hp = e.hp ?? full; if (hp < full * .25) return; m.hp0 = hp; m.most = hp * Math.min(.8, (SHARE[m.spot] || .3) * (s.heavy ? 1.5 : 1)); e.hp = hp + 1000; }
  { const old = cbZone; cbZone = function (s, e) { const r = old.apply(this, arguments); if (now && now.s === s) { now.met = true; now.e = e; now.spot = spot(s, e); if (now.spot) { r.zone = ZONE[now.spot]; r.chin = now.spot === 'jaw'; if (now.hp0 === undefined) spare(now, s, e); } } return r; }; }

  const senseless = (e, why) => { if (!ko72(e, 'beaten')) return false; A.kos++; cbMsg(why, 'good'); return true; };
  { const old = cbResolve; cbResolve = function (s) {
    if (!A.on || !s || s.kick) return old.apply(this, arguments); const mine = now = { s, e: null, spot: null, met: false, hp0: undefined, most: 0 }, t = cbTarget(s.reach), soft = t && s.cls === SHAFT && !s.heavy && up(t) && t.type !== 'reeve' && !t.outlaw && !t.brawl; let hp0 = 0;
    /* a quick blow of the shaft: the strength it takes is taken, the life is not */
    if (soft) { hp0 = t.hp ?? (t.def.hp || 20); t.hp = hp0 + 1000; }
    let r; try { r = old.apply(this, arguments); } finally { now = null; if (mine.hp0 !== undefined) mine.e.hp = mine.hp0 - Math.min(mine.most, Math.max(0, mine.hp0 + 1000 - mine.e.hp)); if (soft && t.hp !== undefined) { const left = hp0 - Math.max(0, hp0 + 1000 - t.hp) * .5; t.hp = Math.max(1, left); if (mine.met && left <= 1 && up(t)) senseless(t, 'Down, but breathing'); } }
    try { if (mine.met && mine.e) after(mine); } catch (x) { oops(x); } return r; }; }

  function after(m) {
    const e = m.e, s = m.s, n = m.spot; if (!n) return; A.last = { e, spot: n, blunt: blunt(s), heavy: !!s.heavy }; const live = up(e) && !(e.hp <= 0) && !e.ko72;
    if (live) if (blunt(s)) {
      A.stops++;
      if (n === 'jaw' || n === 'brain') {
        const hard = s.cls.cls !== 'fists' && s.heavy;
        if (hard && Math.random() < .34) { e.hp = 0; if (e.type === 'villager') murder(e); else killEnt(e); cbMsg('Too hard', 'bad'); }
        else if (s.cls.cls !== 'fists' || s.heavy && n === 'jaw' && (!e.brawl || e.brawl.hp < e.brawl.hpMax * .5)) { if (e.brawl && !e.brawl.ko) cbKO(e); else senseless(e, 'Out cold'); }
        else cbStagger(e, .7);
      } else if (n === 'pit') { cbStagger(e, 2.1); e.slow16 = Math.max(e.slow16 || 0, cbNow() + 6); cbMsg('Winded', 'good'); }
      else if (n === 'hand') { cbStagger(e, .9); cbMsg('On the hand', 'good'); }
      else if (n === 'knee' || n === 'thigh') { cbWound(e, 'leg'); if (e.type !== 'deer' && e.type !== 'rabbit') { e.knT = e.knD = n === 'knee' ? 1.5 : 1; e.stunT = e.knT; e.wind = 0; } cbMsg('The leg goes', 'good'); }
    } else { A.wounds++; W16.wound(e, n, true); }
    W16.reward(e);
  }
  /* ---------- the stab as you see it: two hands on the shaft ----------
     The old thrust pushed one stiff arm out until its cut end showed, and led with the blunt end. The point is lashed at the butt (055zzzzzn), so: the lower end swings forward, the rear hand draws it back
     beside the cheek, and drives; the shaft runs through the leading hand, which hardly moves. Contact is the end of the wind-up (s.wind), where the harm is dealt.
     Metres from the eye: right, up, ahead. R the rear hand, T where the point looks (from R), l how far ahead the leading hand holds. a pole's own height: 0 where one hand carries it, the point at -.62. */
  const H16 = typeof HAND1214 !== 'undefined' ? HAND1214 : null, G16 = H16 && H16.GRIPS, V = { on: false, w: 0, frame: -1, r: { p: [0, 0, 0], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }, l: { p: [0, 0, 0], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }, slip: 0, er: [.12, -.20, -.16], el: [-.16, -.22, -.15], ax: [0, 1, 0] };
  const LOW = -.54, TOP = 1.07, LEFT = { k: 'grip', key: 'grip:pole2', ty: 'pole', g: null }, ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
  if (G16) { G16.pole = { id: 'pole', yc: 0, r: [[-2, .0150], [2, .0150]], y0: LOW, y1: TOP, mat: 4, col: [.46, .33, .18], bind: [LOW, LOW + .07, .0166, [.74, .64, .45]], skip: [] }; LEFT.g = G16.pole2 = { id: 'pole2', yc: 0, r: [[-2, .0150], [2, .0150]], y0: -.05, y1: .05, mat: 4, col: [.46, .33, .18], skip: [] }; }
  /* time (0 the press, 1 contact, 2 back in guard): rear hand, point, leading hand ahead of it, how much of this pose */
  const ST = [[0, .24, -.17, .30, -.10, .05, 1, .16, 0], [.45, .235, -.125, .12, -.20, .07, 1, .32, 1], [.72, .240, -.120, .08, -.20, .065, 1, .35, 1], [1, .150, -.145, .33, -.145, .115, 1, .16, 1], [1.12, .138, -.150, .40, -.125, .11, 1, .115, 1], [1.4, .20, -.145, .20, -.17, .08, 1, .24, 1], [2, .24, -.17, .30, -.10, .05, 1, .16, 0]], K8 = new Float64Array(8);
  function key(T, u) { let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], raw = Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0]))), k = b[0] === 1 ? raw * raw : a[0] >= 1 && b[0] < 1.2 ? 1 - (1 - raw) * (1 - raw) : raw * raw * (3 - 2 * raw); for (let j = 0; j < 8; j++) K8[j] = a[j + 1] + (b[j + 1] - a[j + 1]) * k; }   /* fast into the contact, spent just after it */
  /* a hand round the shaft: its thumb side along y, its back away from the forearm */
  function holdAt(h, y, el, w, R0) { const R = h.R; let zx = -el[0], zy = -el[1], zz = -el[2]; const l = Math.hypot(zx, zy, zz); zx = zx / l * w + R0[2][0] * (1 - w); zy = zy / l * w + R0[2][1] * (1 - w); zz = zz / l * w + R0[2][2] * (1 - w); const d = zx * y[0] + zy * y[1] + zz * y[2]; const Z = R[2], X = R[0], Y = R[1]; Z[0] = zx - y[0] * d; Z[1] = zy - y[1] * d; Z[2] = zz - y[2] * d; unit(Z); Y[0] = y[0]; Y[1] = y[1]; Y[2] = y[2]; X[0] = Y[1] * Z[2] - Y[2] * Z[1]; X[1] = Y[2] * Z[0] - Y[0] * Z[2]; X[2] = Y[0] * Z[1] - Y[1] * Z[0]; }
  { const old = vmPose; vmPose = function () {
    const base = old.apply(this, arguments); V.on = false; const w = cbWeapon(); if (!A.on || !G16 || !isPole(w)) return base; const s = CB.swing, g = G16.pole; g.y0 = LOW; g.y1 = TOP; g.bind[0] = LOW; g.bind[1] = LOW + .07; V.slip = 0;
    const B = vmEuler(base.r[0], base.r[1], base.r[2]); V.ax[0] = B[1][0]; V.ax[1] = B[1][1]; V.ax[2] = B[1][2]; for (let i = 0; i < 3; i++) V.r.p[i] = base.p[i]; if (!s || s.kick || s.kind !== 'thrust') return base;
    try {
      const u = s.t < s.wind ? s.t / s.wind : 1 + Math.min(1, (s.t - s.wind) / Math.max(.12, s.dur - s.wind)); key(ST, u); const k = K8[7], q = 1 - k, y = V.ax, tx = K8[3], ty = K8[4], tl = Math.hypot(tx, ty, 1);
      /* the shaft turns through upright: the point comes forward past her shins, not over her head */
      const ux = 2 * k * q * .1, uy = 2 * k * q * 1.3; y[0] = q * q * B[1][0] + ux - k * k * tx / tl; y[1] = q * q * B[1][1] + uy - k * k * ty / tl; y[2] = q * q * B[1][2] - k * k / tl; unit(y);
      for (let i = 0; i < 3; i++) V.r.p[i] = base.p[i] * q + K8[i] * k; V.slip = .34 * k; g.y0 = LOW - V.slip; g.y1 = TOP - V.slip; g.bind[0] = g.y0; g.bind[1] = g.y0 + .07;
      holdAt(V.r, y, V.er, k, B); const up = ss(.25, .9, k); for (let i = 0; i < 3; i++) V.l.p[i] = (V.r.p[i] - y[i] * K8[6]) * up + (i === 0 ? -.14 : i === 1 ? -.46 : .34) * (1 - up); holdAt(V.l, y, V.el, 1, B); V.w = k; V.on = true;
    } catch (x) { V.on = false; oops(x); }
    return base; }; }
  { const old = vmHand105; vmHand105 = function (g, side, skin, vb, pose) { if (V.on && side > 0) return old.call(this, V.r, side, skin, vb, pose); return old.apply(this, arguments); }; }
  { const old = vmArm; let busy = false; vmArm = function (h, side, el, skin, sleeve, cuff, vb) { if (!V.on || busy || side < 0) return old.apply(this, arguments);
      const r = old.call(this, V.r.p, side, V.w > .05 ? V.er : el, skin, sleeve, cuff, vb); if (V.w > .25) { busy = true; try { vmHand105(V.l, -1, skin, vb, LEFT); old.call(this, V.l.p, -1, V.el, skin, sleeve, cuff, vb); } finally { busy = false; } } return r; }; }
  /* the bone point, round and drawn to a tip; 055zzzzzn leaves shaft and point to this module */
  const TIP = { p: [0, 0, 0], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }, BONE = [.86, .83, .72], SEG = [[.035, .024], [.035, .019], [.03, .013], [.024, .007]];
  function point(vb) { const y = V.ax, R = TIP.R, Z = R[2], X = R[0], Y = R[1]; Z[0] = -y[0]; Z[1] = -y[1]; Z[2] = -y[2]; X[0] = Math.abs(Z[0]) > .8 ? 0 : 1; X[1] = Math.abs(Z[0]) > .8 ? 1 : 0; X[2] = 0; const d = X[0] * Z[0] + X[1] * Z[1]; X[0] -= Z[0] * d; X[1] -= Z[1] * d; X[2] -= Z[2] * d; unit(X); Y[0] = Z[1] * X[2] - Z[2] * X[1]; Y[1] = Z[2] * X[0] - Z[0] * X[2]; Y[2] = Z[0] * X[1] - Z[1] * X[0];
    const a = V.slip - LOW - .012; for (let i = 0; i < 3; i++) TIP.p[i] = V.r.p[i] - y[i] * a; let z = 0; const m = vm105().taper; for (const q of SEG) { vmBox(TIP, 0, 0, z + q[0] / 2, q[1], q[1], q[0] + .002, BONE, vb, 0, 0, m); z += q[0]; } }
  /* what the screen and the guide say of it */
  { const old = promptContext70; promptContext70 = function () { const c = old.apply(this, arguments); if (A.on && c && c.fight && c.rows) for (const r of c.rows) if (r[1] === 'Kick' && isPole(cbWeapon())) r[1] = 'Stab'; return c; }; }
  { const old = rdGuideFight; rdGuideFight = function (row) { const b = bnP; return old.apply(this, arguments) + `<h3>The shepherd's pole</h3>${row(b(7), 'Hit with the shaft. Quick blows never kill: they knock down and knock out. Hold for a strong blow.')}${row(b(2), 'Stab with the point, in place of a kick. It can kill. Hold for a strong stab.')}${row(b(0), 'Jump, or cross a gap on it.')}
  <h3>Weak spots</h3><ol><li><b>Aim.</b> In any fight a blow or an arrow goes where you look. Look up or down while you are locked on.</li><li><b>Spots that stop.</b> Jaw: knocked out. Under the ribs: bent double. The hand with the weapon: their blow is lost. Knee or thigh: they fall, then limp. Hit them with the shaft, a club, a stone or your fists.</li><li><b>Spots that kill.</b> Heart, head, throat, belly, inner thigh: with an arrow, the point or a blade. A knife finds the heart or the throat only when they are held, staggering, turned away, or just after you stepped aside.</li><li><b>The Eagle Eye.</b> You don’t need it to hit them. It shows them and slows everybody down, so they are easier to hit. A clean hit in a fight opens it for a moment by itself.</li><li><b>Afterwards.</b> Whoever you only stopped wakes up, and remembers you.</li></ol>`; }; }
  return Object.assign(A, { spot, POINT, SHAFT, BLUNT, SHARP, view: V, point: G16 ? point : null });
})();
/* ===================== [AIMED BLOWS 16] END ===================== */
