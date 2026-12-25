/* ===================== [WOUND MOTION 16] BEGIN · owner claudeA · HH.woundMotion16 =====================
   Jessie, 24 Dec 2026: "work on the corpses, and wound animations at once".

   What was wrong: a hurt person took one of five fixed poses, and only while running away or fighting; everyone who was killed was
   thrown off their feet the same instant, wherever they had been hit.

   What this does.
     hurt      whoever carries a fresh wound (055zzzzze) puts a hand on that wound, wherever it is, leans over it, breathes hard, and looks
               down at it now and then. A hurt arm is held across the body with the other hand on it. A hurt leg gives at every step.
     dying     how they go depends on where they were hit. A blow to the head: all at once, no struggle. The belly or the chest: a step or
               two, both hands to it, the knees go. From behind: the back arches and they fall on their face. A leg: down on that side.
               Then the body falls by its own weight, as before (the ragdoll of 040).
   The hand finds the wound by itself: the arm's four angles are solved once for each wound, when it is made, and kept.

   Research (docs/WOUNDS.md): [S] a hard blow to the head can end consciousness at once; a person bleeding inside may stay on their feet for a
   while. [G] the times here (1.3 to 2.6 seconds), the steps and the glances. No hand or walk clips are changed: this adds angles on top.
   Frame rules: nothing is made per frame; the angles are kept with the wound; nothing past 40 m. */
const WMOTION16 = { on: true, err: null, hurt: 0, dying: 0, solved: 0, last: null };
HH.woundMotion16 = (() => {
  const M = WMOTION16, W16 = HH.wounds16, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  /* ---------- the hand that finds the wound ---------- */
  const q3 = [0, 0, 0];
  /* where the palm is, from the chest, for these arm angles; R = Ry·Rx·Rz as the rig builds it (hTRS). side: -1 left, 1 right */
  function palm(D, side, la, ry, lz, lf, o) {
    const ab = D.mbS && typeof HMB !== 'undefined' ? HMB.ab : 0, rx = la * .86, rz = lz + (side > 0 ? ab : -ab), fl = D.fa + .075 * D.H / 1.75; /* the shoulder girdle takes a little of the lift */
    const lx = 0, ly = -D.ua - Math.cos(lf) * fl, lZ = -Math.sin(lf) * fl; let x = lx * Math.cos(rz) - ly * Math.sin(rz), y = lx * Math.sin(rz) + ly * Math.cos(rz), z = lZ; const y2 = y * Math.cos(rx) - z * Math.sin(rx), z2 = y * Math.sin(rx) + z * Math.cos(rx); const x3 = x * Math.cos(ry) + z2 * Math.sin(ry), z3 = -x * Math.sin(ry) + z2 * Math.cos(ry);
    o[0] = side * D.shX + x3; o[1] = D.torso - .035 + y2; o[2] = z3; return o; }
  const LIM = [[-.45, 2.7], [-.8, 1.25], [-.35, 1.0], [.1, 2.45]], REST = [.5, .35, .1, 1.5];
  /* angles are solved for the right arm's sense and mirrored for the left */
  function solve(D, side, tx, ty, tz) {
    const v = REST.slice(), err = a => { palm(D, side, a[0], a[1] * side, a[2] * side, a[3], q3); return (q3[0] - tx) ** 2 + (q3[1] - ty) ** 2 + (q3[2] - tz) ** 2 + .0016 * ((a[0] - .4) ** 2 + a[1] ** 2 + a[2] ** 2 * 2 + (a[3] - 1.4) ** 2); };
    let best = err(v); for (let st = .5; st > .012; st *= .62) for (let r = 0; r < 5; r++) { let moved = false; for (let i = 0; i < 4; i++) for (const s of [st, -st]) { const old = v[i]; v[i] = clamp(old + s, LIM[i][0], LIM[i][1]); const e = err(v); if (e < best) { best = e; moved = true; } else v[i] = old; } if (!moved) break; }
    M.solved++; return { a: v, miss: Math.sqrt(best) };
  }
  /* which hand, and where it goes: kept on the wound */
  function hold(w, D) {
    if (w.hold && w.hold.h === D.H) return w.hold; const K = D.H / 1.75, wa = .075 * K, s = Math.sin(w.th), c = Math.cos(w.th), h = { h: D.H, l: null, r: null, both: false, reach: 0 };
    if (w.p === 0) { const y = w.y - wa, x = s * .15 * K + c * w.s, z = c * .125 * K - s * w.s; if (w.bk) { const sd = x > 0 ? 1 : -1; h[sd > 0 ? 'r' : 'l'] = solve(D, sd, sd * .13 * K, Math.min(y, D.torso * .3), .14 * K); h.reach = 1; } else { const sd = x > .03 ? -1 : x < -.03 ? 1 : w.n % 2 ? 1 : -1; aim(h, D, sd, x, y, z - .03 * K, .025); if (w.v > .55) { aim(h, D, -sd, x - sd * .05 * K, y - .035 * K, z - .055 * K, .055, -sd * .03, -.03); h.both = true; } } }
    else if (w.p === 2) { const sd = s > .1 ? 1 : s < -.1 ? -1 : w.n % 2 ? 1 : -1; aim(h, D, sd, s * .15 * K, D.torso + D.neck + w.y, c * .16 * K, .035); }
    else if (w.p === 3 || w.p === 5) { const sd = w.p === 5 ? 1 : -1, k = -w.y, up = k < D.ua; h[sd > 0 ? 'r' : 'l'] = { a: [.28, .55, .12, 1.45], miss: 0 }; /* the hurt arm across the body, the other hand round it */
      palm(D, sd, .28, .55 * sd, .12 * sd, 1.45, q3); const px = q3[0], py = q3[1], pz = q3[2], ex = sd * D.shX, ey = D.torso - .035, u = up ? k / D.ua * .5 : .5 + (k - D.ua) / D.fa * .42, tx = up ? ex + (sd * .02) : ex + (px - ex) * (u - .5) * 2, ty = up ? ey - k : ey - D.ua * .97 + (py - ey + D.ua * .97) * (u - .5) * 2, tz = up ? -.03 * K : -.05 * K + (pz + .05 * K) * (u - .5) * 2; aim(h, D, -sd, tx - sd * .02, ty, tz - .045 * K, .03); }
    else { const sd = w.p === 9 ? 1 : -1; aim(h, D, sd, sd * D.hipX + s * .07 * K, Math.max(-wa + w.y, -wa - .30 * K), c * .08 * K, .03); h.leg = sd; if (w.v > .7) aim(h, D, -sd, sd * D.hipX * .7, Math.max(-wa + w.y, -wa - .24 * K), -.09 * K, .05, -sd * .04, .03); if (w.y < -.32 * K) h.n = 9; /* below the knee: they only reach towards it */ }
    return w.hold = h;
  }
  /* the rig bends in more places than the solver knows, so the hand is checked against the wound where it really is, a few times, and moved there */
  const TB = { B: null, o: null, K: 1 }, TW = [0, 0, 0, 0, 0, 0];
  function settle(h, w, D, uid, rt) {
    if (h.n >= 5 || !h.T || rt < h.next) return; const b = HH.blood16 && HH.blood16.bones.get(uid); if (!b || !b.o || rt - b.t > 3000) return; h.n++; h.next = rt + 220; TB.B = b.B; TB.o = b.o; TB.K = b.o.K; if (!HH.blood16.where(TB, w.p, w.y, HH.blood16.front(w.th), TW)) return;
    const B = b.B, K = TB.K; let left = 0;
    for (let i = 0; i < h.T.length; i++) { const q = h.T[i], m = q.sd > 0 ? 192 : 176, out = q.out * K, s2 = B[16] * B[16] + B[17] * B[17] + B[18] * B[18] || 1; const ex = TW[0] + TW[3] * out - (B[m + 4] * -.07 * K + B[m + 12]) + B[16] * q.dx * K + B[20] * q.dy * K, ey = TW[1] + TW[4] * out - (B[m + 5] * -.07 * K + B[m + 13]) + B[17] * q.dx * K + B[21] * q.dy * K, ez = TW[2] + TW[5] * out - (B[m + 6] * -.07 * K + B[m + 14]) + B[18] * q.dx * K + B[22] * q.dy * K;
      const lx = (ex * B[16] + ey * B[17] + ez * B[18]) / s2, ly = (ex * B[20] + ey * B[21] + ez * B[22]) / s2, lz = (ex * B[24] + ey * B[25] + ez * B[26]) / s2, e = Math.hypot(lx, ly, lz); left = Math.max(left, e); if (e < .02 || e > .9) continue; if (q.e !== undefined && e > q.e * 1.1) { q.x = q.gx; q.y = q.gy; q.z = q.gz; q.e = 0; h[q.sd > 0 ? 'r' : 'l'] = solve(D, q.sd, q.x, q.y, q.z); continue; } /* it got no closer: keep the best try */
      q.e = e; q.gx = q.x; q.gy = q.y; q.gz = q.z; const far = .14 * K; q.x = clamp(q.x + lx * .8, q.x0 - far, q.x0 + far); q.y = clamp(q.y + ly * .8, q.y0 - far, q.y0 + far); q.z = clamp(q.z + lz * .8, q.z0 - far, q.z0 + far); h[q.sd > 0 ? 'r' : 'l'] = solve(D, q.sd, q.x, q.y, q.z); }
    h.left = left; if (left < .025) h.n = 9;
  }
  const aim = (h, D, sd, x, y, z, out, dx, dy) => { (h.T || (h.T = [])).push({ sd, x, y, z, x0: x, y0: y, z0: z, e: undefined, gx: x, gy: y, gz: z, out: out ?? .03, dx: dx || 0, dy: dy || 0 }); h.n = 0; h.next = 0; h[sd > 0 ? 'r' : 'l'] = solve(D, sd, x, y, z); };
  const worst = r => { let b = null; for (const w of r.w) if (!b || w.v > b.v + .05 || Math.abs(w.v - b.v) <= .05 && w.t >= b.t) b = w; return b; };

  /* ---------- the pose: added over whatever they were doing ---------- */
  const HOLD_S = 150; /* seconds a fresh wound is held */
  function strength(w, rt) { const s = (rt - w.r) / 1000; const end = w.hs || HOLD_S, slow = w.hs ? .9 : 20; if (s < 0 || s > end) return 0; return clamp(.35 + w.v * .8, 0, 1) * sm((s - .28) / .5) * (1 - sm((s - end + slow) / slow)); } /* w.hs: the hands let go sooner */
  function arms(A, o, h, k) {
    const f = (cur, want) => cur + (want - cur) * k; if (h.r) { const a = h.r.a; A.ra = f(A.ra, a[0]); A.rf = f(A.rf, a[3]); A.rz = f(A.rz, a[2]); o._ry = a[1] * k; } if (h.l) { const a = h.l.a; A.la = f(A.la, a[0]); A.lf = f(A.lf, a[3]); A.lz = f(A.lz, -a[2]); o._ly = -a[1] * k; } }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!M.on || !dn || !o || o.corpse63 || o.viewmodel63 || o.armsOnly63 || o.player63 || !W16.by.size) return; const r = W16.by.get(dn.uid); if (!r || !r.w.length) return;
    try {
      const rt = performance.now(), t = rt / 1000, dy = DY.get(dn.uid); if (dy) return dying(A, D, dn, o, dy, t); if (r.dead) return; const st = o.fight && o.fight.st; if (st && st !== 'wounded' && st !== 'guard' || o.carry63 || o.ride || o.hold116) return; const w = worst(r), k0 = strength(w, rt); if (k0 < .03) return; const guard = st === 'guard' ? .25 : 1, k = k0 * guard, red = S.reduce ? .4 : 1, h = hold(w, D); M.hurt++; if (k > .8 && !o.work) settle(h, w, D, dn.uid, rt);
      arms(A, o, h, k * (o.work ? .5 : 1)); const br = Math.sin(t * 3.3 + w.n), look = sm((Math.sin(t * .37 + w.n) - .55) * 4), sh = Math.max(0, Math.sin(t * .9 + w.n * 2)) ** 18 * red, m = clamp(A.m || 0, 0, 1), side = Math.sin(w.th);
      const gut = w.z === 'gut' ? 1 : 0, leg = w.p > 6 ? 1 : 0, hd = w.p === 2 ? 1 : 0; A.T1[0] -= k * ((gut ? .34 : leg ? .14 : hd ? .1 : .17) + .035 * br * red + .06 * sh) * (w.bk ? -.55 : 1); A.T1[2] -= k * side * .1; A.T1[1] += k * side * .1; A.H1[0] -= k * (.1 + .3 * look * (w.bk || hd ? .2 : 1)); A.H1[1] -= k * look * side * .25; if (hd) A.H1[2] -= k * .12 * (side || .5); A.P0[0] -= k * .02 * (gut + leg);
      if (leg) { const sd = h.leg, walk16 = HH.stride16 && HH.stride16.on(), ph = Math.sin((A.ph || 0) + (sd > 0 ? Math.PI : 0) - (walk16 ? .95 : 0)), give = Math.max(0, ph) * m * (walk16 ? .6 : 1); if (walk16) HH.stride16.limp(o, sd, k); /* the hurt leg itself takes the short, quick step, and the dip comes while it is stood on */ A.P0[0] -= k * .05 * give; A.P0[3] += k * sd * -.075 * give; A.T1[2] += k * sd * .06 * give; if (sd > 0) A.kR = (A.kR || 0) + k * (.22 * give + .16 * (1 - m)); else A.kL = (A.kL || 0) + k * (.22 * give + .16 * (1 - m)); }
      if (r.loss > .45) { const sw = Math.sin(t * 1.15 + w.n) * (r.loss - .4) * .12 * red; A.P0[3] += sw * k; A.T1[2] -= sw * .7 * k; } o._w16 = 1;
    } catch (e) { M.err = 'pose ' + (e && e.message); }
  }, { id: 'claudeA/woundMotion16:pose', owner: 'claudeA', order: 99450 });

  /* ---------- dying: by where they were hit ---------- */
  const DY = new Map(); /* uid -> { e, w, t0, d, k } */
  const HOW = { head: ['drop', .12], gut: ['fold', 2.3], chest: ['fold', 1.9], back: ['arch', 1.35], leg: ['buckle', 1.7], arm: ['fold', 1.6], neck: ['fold', 1.5] };
  const LAST = { gut: ['No… no, no.', 'It’s cold.', 'Don’t leave me here.'], chest: ['I can’t…', 'Tell them where I am.', 'Don’t let go of my hand.'], leg: ['It won’t stop.', 'Tie it. Tie it off.'] };
  function plan(e) {
    if (!M.on || S.reduce && false || !e || e === P || e._dyW !== undefined || Math.hypot(e.x - P.x, e.z - P.z) > 40) return; const u = W16.uidOf(e), r = u != null && W16.by.get(u); if (!r || !r.w.length) return; let w = r.w.find(q => q.f) || worst(r); if (W16.now() - w.t > .2) return;
    const z = w.p === 2 ? (w.k === 'cut' && w.v < .6 ? 'neck' : 'head') : w.bk && w.p === 0 ? 'back' : w.z === 'gut' ? 'gut' : w.p === 0 ? 'chest' : w.p > 6 ? 'leg' : 'arm', [kind, d0] = HOW[z], d = d0 * (.85 + .3 * ((w.n * 7) % 10) / 10) * (S.reduce ? .6 : 1); e._dyW = 1; if (e.tdV || e.knT > .25 || e.brawl && e.brawl.ko > 0) return; /* already on the ground */
    DY.set(u, { e, u, w, t0: performance.now() / 1000, d, kind, z, said: false }); if (e._dyT !== undefined) e._dyT += d; M.dying++; M.last = { u, kind, z, d };
    e.vx = (e.vx || 0) * .55; e.vz = (e.vz || 0) * .55;
  }
  const after = old => function (e) { const had = e && e._dyT !== undefined, r = old.apply(this, arguments); try { if (e && !had && e._dyT !== undefined && !e.dead) plan(e); } catch (er) { M.err = 'plan ' + er.message; } return r; };
  murder = after(murder); killEnt = after(killEnt);
  /* the fall waits until the legs give; the ragdoll asks every tick, so holding it back is enough */
  { const old = rag119Start; rag119Start = function (e, kind, imp) { if (kind === 'die' && e && e !== P && DY.size) for (const q of DY.values()) if (q.e === e) { const s = performance.now() / 1000 - q.t0; if (s < q.d) return null; if (imp && imp.v && q.kind !== 'drop') { const f = q.kind === 'arch' ? .7 : .28; const yaw = e.yaw || 0, sg = q.kind === 'arch' || q.w.z === 'gut' ? 1 : .4; imp.v = [imp.v[0] * f - Math.sin(yaw) * .8 * sg, 0, imp.v[2] * f - Math.cos(yaw) * .8 * sg]; } DY.delete(q.u); break; } return old.apply(this, arguments); }; }
  HH.on('cbPoseOf:filter', function (r, e) { if (DY.size && e && e._dyW) for (const q of DY.values()) if (q.e === e) return { st: 'wounded', zone: q.w.z === 'chest' ? 'chest' : q.w.z, side: Math.sin(q.w.th) > 0 ? 1 : -1, w16: 1 }; return r; }, { id: 'claudeA/woundMotion16:die', owner: 'claudeA', order: 99451, stage: 'cbPoseOf#11', direct: 1 });
  function dying(A, D, dn, o, q, t) {
    const s = t - q.t0, u = clamp(s / q.d, 0, 1), w = q.w, h = hold(w, D), k = sm(s / .32), side = Math.sin(w.th) || .3, tr = Math.sin(t * 17 + w.n) * .02 * (1 - u) * (S.reduce ? .3 : 1), fold = sm((u - .38) / .62);
    arms(A, o, h, k); const L = A.legs || (A.legs = [0, 0, 0, 0]), step = Math.sin(clamp(u / .45, 0, 1) * Math.PI);
    if (q.kind === 'drop') { A.H1[0] -= .5 * u; A.T1[0] -= .2 * u; return; }
    if (q.kind === 'arch') { const a = sm(s / .25) * (1 - sm((u - .55) / .45) * .4); A.T1[0] += .42 * a + tr; A.H1[0] += .38 * a - .5 * sm((u - .6) / .4); L[0] = .28 * step - .15 * fold; L[1] = -.25 - .7 * fold; L[2] = -.2 * step + .1 * fold; L[3] = -.3 - .75 * fold; A.P0[0] -= .16 * fold; A.P0[1] -= .12 * fold; return; }
    if (q.kind === 'buckle') { const sd = h.leg || 1, i = sd > 0 ? 2 : 0, j = sd > 0 ? 0 : 2; L[i] = .35 + .25 * fold; L[i + 1] = -.7 - 1.0 * fold; L[j] = .12 + .55 * fold; L[j + 1] = -.3 - .95 * fold; A.P0[0] -= .06 * k + .34 * fold * D.legLen; A.P0[3] -= sd * (.12 * k + .1 * fold); A.T1[0] -= .3 * k + tr; A.H1[0] -= .25 * k; return; }
    /* fold: bent over the wound, a step to keep the balance, then both knees */
    A.T1[0] -= (w.z === 'gut' ? .28 + .10 * fold : .24) * k + .05 * fold + tr; A.T1[2] -= side * .12 * k; A.H1[0] -= .26 * k * (1 - .4 * fold) + .16 * fold; A.H1[1] -= side * .15 * k; L[0] = .22 * step + .72 * fold; L[1] = -.34 * k - 1.45 * fold; L[2] = -.16 * step + .5 * fold + .1 * k; L[3] = -.3 * k - 1.55 * fold; A.P0[0] -= (.03 * k + .47 * fold) * D.legLen; A.P0[3] += side * .05 * step; A.P0[1] -= .08 * fold;
  }
  let acc = 0; HH.on('combatTick:after', function (dt) {
    if (!DY.size) return; try { const t = performance.now() / 1000; for (const [u, q] of DY) { const s = t - q.t0, e = q.e; if (!ents.includes(e) || s > q.d + 1.2) { DY.delete(u); continue; } if (!q.said && s > .55 && q.kind !== 'drop') { q.said = true; if (typeof SFX !== 'undefined' && SFX.gasp) SFX.gasp(e, .75, e.x, e.y + 1.4, e.z); const L = LAST[q.z]; if (L && e.type === 'villager' && !(e.v && e.v.native63) && (e.v.age ?? 30) >= 16 && Math.random() < .4) npcSay(e, L[(Math.random() * L.length) | 0], 1800); } } } catch (e) { M.err = 'tick ' + (e && e.message); }
  }, { id: 'claudeA/woundMotion16:tick', owner: 'claudeA', order: 99452 });

  /* ---------- said aloud: the hurt, and whoever sees them ---------- */
  const HURT = { arrow: ['Leave it in. Don’t pull it.', 'It’s in deep.'], cut: ['Hold it closed. Hold it.', 'I’m bleeding.'], stab: ['It went right in.', 'I can’t catch my breath.'], chop: ['Look at it. Look at it.', 'Get a cloth. Anything.'], blunt: ['Everything’s ringing.', 'I think it’s broken.'], bite: ['It had hold of my arm.', 'Its teeth went right through.'], claw: ['It’s only skin. It’s only skin.'], scrape: ['I slipped. The rock just went.', 'I can stand. Give me a moment.'], leg: ['I can’t put my weight on it.'] };
  const SEEN = ['You’re bleeding. Sit down.', 'Who did that to you?', 'Let me see it. Move your hand.', 'Fetch water. Clean water.'];
  /* nobody passes the time of day while someone near them bleeds or lies dead from it (seen in play, 24 Dec: "You still owe me for that ale") */
  const NEAR = new Float32Array(16); let near = 0; const badHere = e => { for (let i = 0; i < near; i++) if ((NEAR[i * 2] - e.x) ** 2 + (NEAR[i * 2 + 1] - e.z) ** 2 < 200) return true; return false; };
  { const old = convStart; convStart = function (a, b) { if (near && (badHere(a) || badHere(b))) return; return old.apply(this, arguments); }; const ot = convTick; convTick = function () { if (near) for (const c of BUB.conv) if (badHere(c.a) || badHere(c.b || c.a)) c.i = 99; return ot.apply(this, arguments); };
    const os = dialogueAmbientSafe83; dialogueAmbientSafe83 = function (a, b) { return !(near && a && b && (badHere(a) || badHere(b))) && os.apply(this, arguments); }; }
  /* seen in play, 24 Dec: a tied captive was offered "Romance". Someone tied up, or bleeding, cannot be courted */
  { const old = canRomance; canRomance = function (e) { if (e && (e.hold63 || e._dyT !== undefined || near && badHere(e))) return false; return old.apply(this, arguments); }; }
  let talk = 0; HH.on('tick:filter', function (r, dt) {
    talk += dt || 0; if (talk < 2.2) return r; if (!W16.by.size) near = 0; if (!running || !W16.by.size || typeof bmOn !== 'undefined' && bmOn) return r; talk = 0;
    try { const rt = performance.now(); near = 0; for (const e of ents) { if (near > 7) break; if (e.type !== 'villager' || e.hidden || !e.v) continue; const q = W16.by.get(W16.uidOf(e)); if (q && q.w.length && (e.dead || q.dead || q.w.some(w => w.v > .3 && rt - w.r < 240000))) { NEAR[near * 2] = e.x; NEAR[near * 2 + 1] = e.z; near++; } }
      for (const e of ents) { if (e.type !== 'villager' || e.dead || e.hidden || !e.v || e.v.sleeping || e._dyT !== undefined || (e.x - P.x) ** 2 + (e.z - P.z) ** 2 > 200) continue; const q = W16.by.get(W16.uidOf(e)); if (!q || !q.w.length) continue; const w = worst(q), s = (rt - w.r) / 1000; if (s < 3 || s > 90 || w.v < .3) continue;
      if (!w.said && !e.v.native63 && (e.v.age ?? 30) >= 14) { w.said = 1; const L = w.p > 6 && Math.random() < .5 ? HURT.leg : HURT[w.k]; if (L) { npcSay(e, L[w.n % L.length], 2600); break; } }
      else if (!w.seen && s > 7) { for (const o of ents) if (o !== e && o.type === 'villager' && !o.dead && !o.hidden && o.v && !o.v.sleeping && !o.flee && !o.brawl && (o.v.age ?? 30) >= 14 && (o.x - e.x) ** 2 + (o.z - e.z) ** 2 < 36) { w.seen = 1; npcSay(o, o.v.native63 ? 'Vosa si kehelsa!' : SEEN[(w.n + (o.v.age | 0)) % SEEN.length], 2600); try { if (typeof remember68 === 'function') remember68(o, 'wound16', 'Saw ' + e.v.name + ' hurt: ' + W16.words(W16.uidOf(e))); } catch (_) {} break; } if (w.seen) break; } } } catch (e) { M.err = 'talk ' + (e && e.message); } return r;
  }, { id: 'claudeA/woundMotion16:talk', owner: 'claudeA', order: 99453 });
  return { state: M, solve, hold, palm, DY, plan, worst };
})();
window.WMOTION16 = WMOTION16;
/* ===================== [WOUND MOTION 16] END ===================== */
