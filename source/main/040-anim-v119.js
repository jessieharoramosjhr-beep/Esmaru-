/* ===================== [ANIM v119] END ===================== */

/* ===================== [RAG v119] BEGIN · lead (Claude, solo) · ragdoll physics for everyone who goes down =====================
   Jessie: "create ragdoll physics"; everyone who goes down: knockouts, deaths, hard knockdowns, tackles, NPCs and the player.
   From the study (A 1.07-1.6, A 12.5-13.0, B 23.0-23.6): knees buckle first, the hips drop, the body falls as one heavy mass, the head
   bounces, the arms go limp and splay; then the body settles and lies as physics left it.
   A verlet body of 17 points (hips, chest, neck, head, crown, shoulders, elbows, wrists, hip joints, knees, ankles) held by the bone
   lengths and bracing, knees that only bend forward and elbows that only bend back, the ground (the game's own walking surface) and
   solid blocks, friction. It starts from the pose the person was drawn in last, with the blow's push. The rig is then written from the
   points: each bone aims at its child point, twisted by the hinge it bends about; hands, feet, fingers and face follow their parents.
   Getting up blends from where the body lies into the game's own get-up. The dead keep the pose they landed in. */
const RAG119 = { list: new Map(), byUid: new Map(), player: null, G: -12.5, IT: 6, M: new Float32Array(16), cap: 8 };
const RJ119 = { PEL: 0, CHE: 1, NEC: 2, HED: 3, TOP: 4, LSH: 5, LEL: 6, LWR: 7, RSH: 8, REL: 9, RWR: 10, LHP: 11, LKN: 12, LAN: 13, RHP: 14, RKN: 15, RAN: 16 };
const RAG119_SRC = [[RJ119.PEL, 0], [RJ119.CHE, 1], [RJ119.NEC, 13], [RJ119.HED, 2], [RJ119.LSH, 3], [RJ119.LEL, 4], [RJ119.LWR, 19], [RJ119.RSH, 5], [RJ119.REL, 6], [RJ119.RWR, 21], [RJ119.LHP, 7], [RJ119.LKN, 8], [RJ119.LAN, 22], [RJ119.RHP, 9], [RJ119.RKN, 10], [RJ119.RAN, 24]];
const RAG119_RAD = [.11, .13, .07, .11, .09, .07, .05, .045, .07, .05, .045, .08, .06, .05, .08, .06, .05];
const RAG119_LINKS = [[0, 11], [0, 14], [11, 14], [11, 12], [12, 13], [14, 15], [15, 16], [0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [1, 8], [5, 8], [2, 5], [2, 8], [5, 6], [6, 7], [8, 9], [9, 10],
  [11, 1], [14, 1], [11, 5], [14, 8], [11, 8], [14, 5], [0, 2], [0, 5], [0, 8], [4, 5], [4, 8], [3, 1]];

function rag119Get(e) { return e === P ? RAG119.player : RAG119.list.get(e); }
/* start: the next time this body is drawn, its points are taken from the drawn bones */
function rag119Start(e, kind, imp) {
  try { if (!e || S.ragdoll119 === false) return null; let R = rag119Get(e);
    if (R && R.on && !R.rel) { if (imp) rag119Push(R, imp); R.kind = kind === 'die' ? 'die' : R.kind; R.sleep = 0; return R; }
    R = { e, kind, on: true, init: false, imp: imp || null, p: null, q: null, rest: null, sleep: 0, still: 0, t: 0, rel: 0, uid: null, acc: 0 };
    if (e === P) { try { R.uid = playerDNA().uid; } catch (_) {} RAG119.player = R; } else { R.uid = st116Uid(e); RAG119.list.set(e, R); if (R.uid != null) RAG119.byUid.set(R.uid, R); }
    /* keep the number of moving bodies sane on a phone: the oldest settle in place */
    let live = 0; for (const r of RAG119.list.values()) if (r.init && r.sleep < 1) live++; if (live > RAG119.cap) for (const r of RAG119.list.values()) { if (r !== R && r.init) { r.sleep = 1; if (--live <= RAG119.cap) break; } }
    return R; } catch (err) { try { logErr(err && err.message, 'rag119start'); } catch (_) {} return null; }
}
function rag119Stop(e) { const R = rag119Get(e); if (!R) return; if (e === P) RAG119.player = null; else { RAG119.list.delete(e); if (R.uid != null && RAG119.byUid.get(R.uid) === R) RAG119.byUid.delete(R.uid); } }
/* a push in m/s on chosen points (all by default) */
function rag119Push(R, imp) { if (!R.init) { R.imp = R.imp ? (Array.isArray(R.imp) ? R.imp : [R.imp]) : []; R.imp.push(imp); return; }
  const dt = 1 / 60, pts = imp.pts || null; for (let i = 0; i < 17; i++) { const s = pts ? (pts[i] || 0) : 1; if (!s) continue; const q = R.q[i]; q[0] -= imp.v[0] * s * dt; q[1] -= imp.v[1] * s * dt; q[2] -= imp.v[2] * s * dt; } R.sleep = 0; R.still = 0; }
function rag119Init(R, base) {
  const W = HM.w, K = Math.hypot(base[4], base[5], base[6]) || 1; R.sc = K; R.p = []; R.q = [];
  for (const [i, b] of RAG119_SRC) { const m = W[b]; R.p[i] = [m[12], m[13], m[14]]; }
  const h = W[2], cl = .24; R.p[RJ119.TOP] = [h[12] + h[4] * cl, h[13] + h[5] * cl, h[14] + h[6] * cl];
  const v = R.e === P ? [P.vx || 0, 0, P.vz || 0] : [R.e.vx || 0, 0, R.e.vz || 0], dt = 1 / 60;
  for (let i = 0; i < 17; i++) R.q[i] = [R.p[i][0] - v[0] * dt, R.p[i][1], R.p[i][2] - v[2] * dt];
  R.rest = RAG119_LINKS.map(([a, b]) => Math.hypot(R.p[a][0] - R.p[b][0], R.p[a][1] - R.p[b][1], R.p[a][2] - R.p[b][2]));
  /* forward of the body when it started: the knees fold this way (they buckle first) */
  const f = rag119Frame(R.p, RJ119.PEL, RJ119.CHE, RJ119.LHP, RJ119.RHP); R.f0 = [-f.Z[0], -f.Z[1], -f.Z[2]];
  R.init = true; const imps = R.imp ? (Array.isArray(R.imp) ? R.imp : [R.imp]) : []; R.imp = null; for (const im of imps) rag119Push(R, im);
  /* the knees go first */
  if (R.kind !== 'thrown') rag119Push(R, { v: [R.f0[0] * 1.6, -.6, R.f0[2] * 1.6], pts: { [RJ119.LKN]: 1, [RJ119.RKN]: 1, [RJ119.PEL]: .35 } });
}
function rag119Frame(p, o, up, l, r) { const Y = rag119N([p[up][0] - p[o][0], p[up][1] - p[o][1], p[up][2] - p[o][2]]); let X = [p[r][0] - p[l][0], p[r][1] - p[l][1], p[r][2] - p[l][2]]; X = rag119Orth(X, Y); const Z = rag119C(X, Y); return { X, Y, Z }; }
function rag119N(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function rag119C(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function rag119D(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function rag119Orth(x, y) { const d = rag119D(x, y); return rag119N([x[0] - y[0] * d, x[1] - y[1] * d, x[2] - y[2] * d]); }
function rag119Ground(x, z) { let g; try { g = surfY(x, z); } catch (_) { g = -1e9; } if (!(g > -1e8)) { try { g = groundY(Math.floor(x), Math.floor(z)) + 1; } catch (_) { g = 0; } } return g; }
function rag119Step(R, dt) {
  const gravity=R.e===P ? RAG119.G : -GRAVITY1145;
  const p = R.p, q = R.q, n = 17, G = gravity * dt * dt, damp = .992;
  for (let i = 0; i < n; i++) { const a = p[i], b = q[i]; const vx = (a[0] - b[0]) * damp, vy = (a[1] - b[1]) * damp, vz = (a[2] - b[2]) * damp; b[0] = a[0]; b[1] = a[1]; b[2] = a[2]; a[0] += vx; a[1] += vy + G; a[2] += vz; }
  const gy = R.gy || (R.gy = new Float32Array(n)); for (let i = 0; i < n; i++) gy[i] = rag119Ground(p[i][0], p[i][2]);
  const L = RAG119_LINKS, rest = R.rest, sc = R.sc || 1;
  for (let it = 0; it < RAG119.IT; it++) {
    for (let c = 0; c < L.length; c++) { const a = p[L[c][0]], b = p[L[c][1]], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.hypot(dx, dy, dz) || 1e-6, k = (d - rest[c]) / d * .5;
      a[0] += dx * k; a[1] += dy * k; a[2] += dz * k; b[0] -= dx * k; b[1] -= dy * k; b[2] -= dz * k; }
    /* joints that only bend one way: knees forward of the hip-ankle line, elbows behind the shoulder-wrist line */
    const fp = rag119Frame(p, RJ119.PEL, RJ119.CHE, RJ119.LHP, RJ119.RHP), fc = rag119Frame(p, RJ119.CHE, RJ119.NEC, RJ119.LSH, RJ119.RSH), F = [-fp.Z[0], -fp.Z[1], -fp.Z[2]], Fc = [-fc.Z[0], -fc.Z[1], -fc.Z[2]];
    for (const [h, k2, a] of [[RJ119.LHP, RJ119.LKN, RJ119.LAN], [RJ119.RHP, RJ119.RKN, RJ119.RAN]]) { const m = [(p[h][0] + p[a][0]) / 2, (p[h][1] + p[a][1]) / 2, (p[h][2] + p[a][2]) / 2], v = [p[k2][0] - m[0], p[k2][1] - m[1], p[k2][2] - m[2]], d = rag119D(v, F), lim = .02 * sc;
      if (d < lim) { const s = (lim - d) * .8; p[k2][0] += F[0] * s; p[k2][1] += F[1] * s; p[k2][2] += F[2] * s; }
      /* the thigh cannot swing far behind the hip */
      const th = rag119N([p[k2][0] - p[h][0], p[k2][1] - p[h][1], p[k2][2] - p[h][2]]), back = rag119D(th, F); if (back < -.42) { const s = (-.42 - back) * .12 * sc; p[k2][0] += F[0] * s; p[k2][1] += F[1] * s; p[k2][2] += F[2] * s; } }
    for (const [s0, e0, w0] of [[RJ119.LSH, RJ119.LEL, RJ119.LWR], [RJ119.RSH, RJ119.REL, RJ119.RWR]]) { const m = [(p[s0][0] + p[w0][0]) / 2, (p[s0][1] + p[w0][1]) / 2, (p[s0][2] + p[w0][2]) / 2], v = [p[e0][0] - m[0], p[e0][1] - m[1], p[e0][2] - m[2]], d = rag119D(v, Fc), lim = .015 * sc;
      if (d > lim) { const s = (d - lim) * .8; p[e0][0] -= Fc[0] * s; p[e0][1] -= Fc[1] * s; p[e0][2] -= Fc[2] * s; } }
    /* the head and the spine fold only so far */
    const hd = rag119N([p[RJ119.TOP][0] - p[RJ119.NEC][0], p[RJ119.TOP][1] - p[RJ119.NEC][1], p[RJ119.TOP][2] - p[RJ119.NEC][2]]); if (rag119D(hd, fc.Y) < .25) { const s = (.25 - rag119D(hd, fc.Y)) * .1 * sc; p[RJ119.TOP][0] += fc.Y[0] * s; p[RJ119.TOP][1] += fc.Y[1] * s; p[RJ119.TOP][2] += fc.Y[2] * s; }
    if (rag119D(fp.Y, fc.Y) < .2) { const s = (.2 - rag119D(fp.Y, fc.Y)) * .08 * sc; p[RJ119.NEC][0] += fp.Y[0] * s; p[RJ119.NEC][1] += fp.Y[1] * s; p[RJ119.NEC][2] += fp.Y[2] * s; }
    /* the ground and solid blocks, with friction once touching */
    for (let i = 0; i < n; i++) { const a = p[i], b = q[i], r = RAG119_RAD[i] * sc; let floor = gy[i] + r;
      try { const bx = Math.floor(a[0]), by = Math.floor(a[1] - r), bz = Math.floor(a[2]); if (solidAt(bx, by, bz)) { if (!solidAt(bx, by + 1, bz) && a[1] - r > by + .4) floor = Math.max(floor, by + 1 + r); else { a[0] = b[0]; a[2] = b[2]; } } } catch (_) {}
      if (a[1] < floor) { a[1] = floor; const fr = .55; b[0] += (a[0] - b[0]) * fr; b[2] += (a[2] - b[2]) * fr; if (b[1] < a[1] - .02) b[1] = a[1] - (a[1] - b[1]) * .3; } }
  }
  /* settle: once nothing has moved for a moment, stop simulating */
  let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(p[i][0] - q[i][0]) + Math.abs(p[i][1] - q[i][1]) + Math.abs(p[i][2] - q[i][2])); R.still = mx < .0016 ? R.still + dt : 0; if (R.still > .7 && R.t > 1) R.sleep = 1;
}
function rag119Tick(dt) {
  if (!running) return; dt = Math.min(.05, Math.max(0, dt || 0));
  const each = R => { if (!R.on || !R.init) return; R.t += dt; if (R.rel > 0) { R.rel = Math.max(0, R.rel - dt); if (R.rel <= 0) { rag119Stop(R.e); } return; } if (R.sleep >= 1) return; R.acc = Math.min(.1, R.acc + dt); while (R.acc >= 1 / 60) { R.acc -= 1 / 60; rag119Step(R, 1 / 60); } };
  for (const R of [...RAG119.list.values()]) each(R); if (RAG119.player) each(RAG119.player);
  /* who goes down: knockdowns, knockouts, takedowns and deaths; who gets up */
  for (const e of ents) { if (!e || e.hidden || !(e.type === 'villager' || e.type === 'reeve' || e.type === 'husk' || e.type === 'wanderer')) continue; if (Math.hypot(e.x - P.x, e.z - P.z) > 60) continue;
    const R = RAG119.list.get(e), dying = e._dyT !== undefined || e.dead, down = dying || e.knT > .25 || e.ko72 || e.brawl && (e.brawl.ko > 0 || e.brawl.st === 'ko') || e.tdV && e.tdV.k > 0;
    if (down && !R && !e.carried63 && !e.hold63 && !e.hanged109) { const v = e._hit119 && br119Now() - e._hit119.t < .6 ? e._hit119 : null, dir = v ? [v.dx, v.dz] : rag119N([e.vx || 0, 0, e.vz || 0]).filter((_, i) => i !== 1), hv = v && v.heavy ? 1.4 : 1;
      const zone = v && v.zone === 'head' || v && v.kind !== 'hitgut' ? 'head' : 'body', pts = zone === 'head' ? { [RJ119.HED]: 1.2, [RJ119.TOP]: 1.4, [RJ119.NEC]: .9, [RJ119.CHE]: .6, [RJ119.LSH]: .6, [RJ119.RSH]: .6, [RJ119.PEL]: .25 } : { [RJ119.CHE]: 1, [RJ119.PEL]: .9, [RJ119.NEC]: .7, [RJ119.HED]: .5 };
      rag119Start(e, dying ? 'die' : 'down', { v: [dir[0] * 2.6 * hv, .4, dir[1] * 2.6 * hv], pts }); }
    else if (R && !down && R.kind !== 'die' && !R.rel && R.init) { R.rel = .5; R.relT = .5; }
    else if (R && R.on && R.init && !R.rel && R.sleep < 1) { /* the body is where its hips are */ const pel = R.p[RJ119.PEL]; e.x += (pel[0] - e.x) * .5; e.z += (pel[2] - e.z) * .5; e.vx = e.vz = 0; }
    if (R && (e.carried63 || e.hold63)) rag119Stop(e); }
  for (const [e, R] of [...RAG119.list]) { if (ents.includes(e)) continue; if (R.kind !== 'die' || R.t > 40) { rag119Stop(e); continue; }
    if (R.prop && R.init && R.prop.rag116) { R.prop.rag116.w119 = R.p.map(a => a.slice()); if (R.sleep >= 1 && !R.saved) { R.saved = 1; } } }
}
/* write the drawn bones from the points; k blends from the animated pose (k=1 all ragdoll) */
function rag119Write(R, base, k, Lc) {
  const W = HM.w, p = R.p, sc = Math.hypot(base[4], base[5], base[6]) || R.sc || 1, par = RIG97.par, order = RIG97.order;
  const set = (i, X, Y, Z, pos) => { const m = RAG119.M; m[0] = X[0] * sc; m[1] = X[1] * sc; m[2] = X[2] * sc; m[3] = 0; m[4] = Y[0] * sc; m[5] = Y[1] * sc; m[6] = Y[2] * sc; m[7] = 0; m[8] = Z[0] * sc; m[9] = Z[1] * sc; m[10] = Z[2] * sc; m[11] = 0; m[12] = pos[0]; m[13] = pos[1]; m[14] = pos[2]; m[15] = 1; R.W[i].set(m); };
  if (!R.W) R.W = Array.from({ length: 56 }, () => new Float32Array(16));
  const tpos = (i, pi) => { const M = R.W[pi], t = Lc[i]; return [M[0] * t[12] + M[4] * t[13] + M[8] * t[14] + M[12], M[1] * t[12] + M[5] * t[13] + M[9] * t[14] + M[13], M[2] * t[12] + M[6] * t[13] + M[10] * t[14] + M[14]]; };
  const fp = rag119Frame(p, RJ119.PEL, RJ119.CHE, RJ119.LHP, RJ119.RHP), fc = rag119Frame(p, RJ119.CHE, RJ119.NEC, RJ119.LSH, RJ119.RSH);
  const lerpF = (a, b, u) => { const Y = rag119N([a.Y[0] + (b.Y[0] - a.Y[0]) * u, a.Y[1] + (b.Y[1] - a.Y[1]) * u, a.Y[2] + (b.Y[2] - a.Y[2]) * u]); const X = rag119Orth([a.X[0] + (b.X[0] - a.X[0]) * u, a.X[1] + (b.X[1] - a.X[1]) * u, a.X[2] + (b.X[2] - a.X[2]) * u], Y); return { X, Y, Z: rag119C(X, Y) }; };
  const own = new Set([0, 11, 12, 1, 13, 14, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  /* hinge limbs: the bone points down its local -Y at its child; the hinge axis is local X */
  const limb = (a, b, c, sgn, ref) => { const u = rag119N([p[b][0] - p[a][0], p[b][1] - p[a][1], p[b][2] - p[a][2]]), cc = rag119N([p[c][0] - p[b][0], p[c][1] - p[b][1], p[c][2] - p[b][2]]), n = rag119C(u, cc), nl = Math.hypot(n[0], n[1], n[2]);
    const Y = [-u[0], -u[1], -u[2]], Yc = [-cc[0], -cc[1], -cc[2]]; const xr = rag119Orth(ref, Y); let X = xr; if (nl > .02) { const xn = [n[0] / nl * sgn, n[1] / nl * sgn, n[2] / nl * sgn], w = Math.min(1, nl / .2); X = rag119Orth([xr[0] * (1 - w) + xn[0] * w, xr[1] * (1 - w) + xn[1] * w, xr[2] * (1 - w) + xn[2] * w], Y); }
    return { up: { X, Y, Z: rag119C(X, Y) }, lo: (() => { const X2 = rag119Orth(X, Yc); return { X: X2, Y: Yc, Z: rag119C(X2, Yc) }; })() }; };
  const arm = [limb(RJ119.LSH, RJ119.LEL, RJ119.LWR, 1, fc.X), limb(RJ119.RSH, RJ119.REL, RJ119.RWR, 1, fc.X)], leg = [limb(RJ119.LHP, RJ119.LKN, RJ119.LAN, -1, fp.X), limb(RJ119.RHP, RJ119.RKN, RJ119.RAN, -1, fp.X)];
  const head = (() => { const Y = rag119N([p[RJ119.TOP][0] - p[RJ119.HED][0], p[RJ119.TOP][1] - p[RJ119.HED][1], p[RJ119.TOP][2] - p[RJ119.HED][2]]), X = rag119Orth(fc.X, Y); return { X, Y, Z: rag119C(X, Y) }; })();
  const neck = (() => { const Y = rag119N([p[RJ119.HED][0] - p[RJ119.NEC][0], p[RJ119.HED][1] - p[RJ119.NEC][1], p[RJ119.HED][2] - p[RJ119.NEC][2]]), X = rag119Orth(fc.X, Y); return { X, Y, Z: rag119C(X, Y) }; })();
  const FR = { 0: fp, 11: lerpF(fp, fc, .33), 12: lerpF(fp, fc, .66), 1: fc, 13: neck, 14: lerpF(neck, head, .5), 2: head, 3: arm[0].up, 4: arm[0].lo, 5: arm[1].up, 6: arm[1].lo, 7: leg[0].up, 8: leg[0].lo, 9: leg[1].up, 10: leg[1].lo };
  for (let n = 0; n < order.length; n++) { const i = order[n], pi = par[i];
    if (own.has(i)) { const f = FR[i], pos = i === 0 ? p[RJ119.PEL] : tpos(i, pi); set(i, f.X, f.Y, f.Z, pos); }
    else hMul(R.W[i], pi < 0 ? base : R.W[pi], Lc[i]); }
  /* blend with the animated bones (getting up), then hand them to the GPU */
  for (let i = 0; i < 56; i++) { const A = W[i], B = R.W[i]; if (k < 1) { for (let j = 0; j < 16; j++) A[j] = A[j] + (B[j] - A[j]) * k; rag119Ortho(A, sc); } else A.set(B); HU.bones.set(A, i * 16); }
}
function rag119Ortho(m, sc) { const X = rag119N([m[0], m[1], m[2]]); let Y = rag119Orth([m[4], m[5], m[6]], X); const Z = rag119C(X, Y); m[0] = X[0] * sc; m[1] = X[1] * sc; m[2] = X[2] * sc; m[4] = Y[0] * sc; m[5] = Y[1] * sc; m[6] = Y[2] * sc; m[8] = Z[0] * sc; m[9] = Z[1] * sc; m[10] = Z[2] * sc; }
/* the rig: after the animated pose is written, a ragdolled body takes the bones */
{ const old = rig97Write; rig97Write = function (base, L, D, dn, o) { const r = old.apply(this, arguments); AN119.noPlant = 0;
  try { if (!o || o.viewmodel63 || o.armsOnly63) return r; let R = null;
    if (o.player63) R = RAG119.player; else { const we = AN119.who.get(o); if (we) R = RAG119.list.get(we); } if (!R && dn && dn.uid != null && !o.player63) { const r2 = RAG119.byUid.get(dn.uid); if (r2 && (!o.corpse63 || r2.kind === 'die')) R = r2; }
    if (!R && o.corpse63 && o.fight && o.fight.rag116 && o.fight.rag116.w119) { const s = o.fight.rag116; if (Math.hypot(base[12] - s.at119[0], base[14] - s.at119[1]) < .6) { if (!s.R) s.R = { p: s.w119, sc: s.sc119, on: true, init: true }; rag119Write(s.R, base, 1, L); } return r; }
    if (!R || !R.on) return r;
    if (!R.init) { rag119Init(R, base); }
    /* a carried or moved corpse is no longer where its body fell */
    if (o.corpse63 && R.init && Math.hypot(base[12] - R.p[RJ119.PEL][0], base[14] - R.p[RJ119.PEL][2]) > 1.1) { R.on = false; rag119Stop(R.e); return r; }
    const k = R.rel > 0 ? Math.max(0, R.rel / (R.relT || .5)) : 1; rag119Write(R, base, k * k * (3 - 2 * k), L);
  } catch (err) { try { logErr(err && err.message, 'rag119write'); } catch (_) {} }
  return r; }; }
/* the dead keep their pose: the corpse remembers the points where it fell */
{ const old = st116RagRest; st116RagRest = function (e, p) { const r = old.apply(this, arguments); try { const R = RAG119.list.get(e); if (R && R.init) { R.prop = p; p.rag116 = p.rag116 || {}; p.rag116.w119 = R.p.map(a => a.slice()); p.rag116.sc119 = R.sc; p.rag116.at119 = [p.rx116 ?? e.x, p.rz116 ?? e.z]; } } catch (_) {} return r; }; }
/* blows on a body that is down move it: stomps, mounted punches, tackles */

/* ---------- the player goes down: lose a fist fight and you drop like anyone else ---------- */
function rag119PlayerDown(src, dur) { const dx = P.x - (src && src.x != null ? src.x : P.x - Math.sin(P.yaw)), dz = P.z - (src && src.z != null ? src.z : P.z - Math.cos(P.yaw)), l = Math.hypot(dx, dz) || 1;
  rag119Start(P, 'pko', { v: [dx / l * 2.8, .3, dz / l * 2.8], pts: { [RJ119.HED]: 1.2, [RJ119.TOP]: 1.4, [RJ119.NEC]: .9, [RJ119.CHE]: .6, [RJ119.LSH]: .5, [RJ119.RSH]: .5, [RJ119.PEL]: .2 } }); BR119.pko = { t: 0, dur: dur || 3.4 }; }
{ const old = cbLose; cbLose = function (e) { const r = old.apply(this, arguments); try { if (S.ragdoll119 !== false) rag119PlayerDown(e, 3.4); } catch (_) {} return r; }; }
function rag119PlayerTick(dt) { const R = RAG119.player, K = BR119.pko;
  if (R && R.init && R.on && !R.rel && (K || BR119.dm)) { const pel = R.p[RJ119.PEL], mx = (pel[0] - P.x) * .4, mz = (pel[2] - P.z) * .4; if (Math.abs(mx) + Math.abs(mz) > .002) { try { moveBody(P, mx, 0, mz, P.hw, P.h); } catch (_) {} } P.vx = P.vz = 0; }
  if (K) { K.t += dt; if (K.t >= K.dur) { BR119.pko = null; if (R) { R.rel = .7; R.relT = .7; } } } }
/* ---------- dying in a fight (C 92.4-94.2): a red flash, a close slow fall, the colour drains, then the game's own death ---------- */
const DM119 = { el: null, last: null };
{ const old = damagePlayer; damagePlayer = function (n, src, fx, fz) { try { DM119.last = { t: performance.now() / 1000, src: String(src || ''), x: fx, z: fz }; } catch (_) {} return old.apply(this, arguments); }; }
function dm119Combat() { const L = DM119.last; if (!L || performance.now() / 1000 - L.t > 4) return br119Fighting(); return !/fall|drown|starv|hunger|thirst|cold|freez|sick|poison|cure|river/i.test(L.src); }
{ const old = blackOut; blackOut = function () { if (BR119.dm) return; if (!BR119.dmPass && running && !inMenu && S.deathMoment119 !== false && dm119Combat()) { dm119Start(() => { BR119.dmPass = true; try { old.apply(this, arguments); } finally { BR119.dmPass = false; } }); return; } return old.apply(this, arguments); }; }
function dm119Start(done) {
  const L = DM119.last, dx = L && L.x != null ? P.x - L.x : -Math.sin(P.yaw), dz = L && L.z != null ? P.z - L.z : -Math.cos(P.yaw), l = Math.hypot(dx, dz) || 1;
  BR119.dm = { t0: performance.now() / 1000, done, side: Math.random() < .5 ? -1 : 1, ang: Math.atan2(dx, dz) + Math.PI / 2 };
  P.hurtT = 99; P.hp = Math.min(P.hp, 0); releaseHeldInput && releaseHeldInput();
  rag119Start(P, 'die', { v: [dx / l * 2.4, .2, dz / l * 2.4], pts: { [RJ119.HED]: 1.1, [RJ119.TOP]: 1.3, [RJ119.NEC]: .8, [RJ119.CHE]: .7, [RJ119.PEL]: .3 } });
  if (!DM119.el) { const d = document.createElement('div'); d.id = 'dm119'; d.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,#a0101860,#5a0008e0)'; document.body.appendChild(d); DM119.el = d; }
  try { CBS.grunt(); if (PAD.on) rumble(1, .9, 420); } catch (_) {}
  BR119.dm.dur = S.reduce ? 1.4 : 2.6; /* ended by the game clock (dm119Check, every combat tick); the timer is only a fallback */
  setTimeout(() => dm119Finish(), (BR119.dm.dur + 2) * 1000);
}
function dm119Finish() { const D = BR119.dm; if (!D) return; dm119End(); try { D.done(); } catch (err) { try { logErr(err && err.message, 'dm119'); } catch (_) {} } }
function dm119Check() { const D = BR119.dm; if (D && performance.now() / 1000 - D.t0 >= (D.dur || 2.6)) dm119Finish(); }
function dm119End() { BR119.dm = null; VB.hs = 0; const g = document.getElementById('gl'); if (g) g.style.filter = ''; if (DM119.el) DM119.el.style.opacity = '0'; rag119Stop(P); P.hurtT = 0; }
function dm119Frame() { const D = BR119.dm; if (!D) return null; const u = performance.now() / 1000 - D.t0, R = RAG119.player;
  /* slow motion for the fall (the game's own hit-stop slows the world to 15%) */
  if (!S.reduce && u < 2.1) VB.hs = Math.max(VB.hs || 0, .05);
  const g = document.getElementById('gl'), sat = Math.max(0, 1 - u / 1.6); if (g) g.style.filter = 'saturate(' + sat.toFixed(2) + ') contrast(' + (1 + .12 * (1 - sat)).toFixed(2) + ')';
  if (DM119.el) DM119.el.style.opacity = (u < .12 ? u / .12 : Math.max(.25, 1 - (u - .12) / .5)).toFixed(2);
  const c = R && R.init ? R.p[RJ119.CHE] : [P.x, P.y + 1, P.z], a = D.ang + u * .25 * D.side, dist = 2.1 - Math.min(.6, u * .35), cx = c[0] + Math.sin(a) * dist, cz = c[2] + Math.cos(a) * dist, cy = c[1] + .75 - Math.min(.35, u * .2);
  let x = cx, y = cy, z = cz; try { if (cameraBlocked104(x, y, z, .25)) { const q = cameraClearOrbit104(x, y, z, c[0], c[1] + .3, c[2], .25); x = q.x; y = q.y; z = q.z; } } catch (_) {}
  const vx = c[0] - x, vy = c[1] - .1 - y, vz = c[2] - z; CAMERA63.dist = Math.max(1, Math.hypot(vx, vz)); return { x, y, z, yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)), kind: 'death119' }; }
{ const old = fightFrame106; fightFrame106 = function () { try { const f = dm119Frame(); if (f) return f; } catch (_) {} return old.apply(this, arguments); }; }
{ const old = thirdPerson63; thirdPerson63 = function () { if (running && (BR119.dm || BR119.pko || RAG119.player && RAG119.player.on)) return true; return old.apply(this, arguments); }; }
{ const old = body106Recovering; body106Recovering = function (e) { if (e === P && (BR119.pko || BR119.dm || RAG119.player && RAG119.player.on)) return true; return old.apply(this, arguments); }; }
HH.on('combatTick:after', function (dt) { try { dm119Check(); rag119Tick(typeof dt === 'number' ? dt : .016); rag119PlayerTick(typeof dt === 'number' ? Math.min(.05, dt) : .016); } catch (err) { try { logErr(err && err.message, 'rag119tick'); } catch (_) {} } }, { id: 'combatTick@rag119', owner: 'lead', order: 121 });
/* ===================== [RAG v119] END ===================== */
/* ===================== [OUTLAW v119.1] BEGIN · lead (Claude, solo) · the RDR2 clip: dot, knife, lasso, hogtie, carry, witnesses, HUD, walk =====================
   Jessie, 27 Nov 2026, with an RDR2 clip (Saint Denis courtyard: two stabbings, a lasso, a hogtie, the pickup and the shoulder carry):
   "a small clear dot in the middle that turns red when you are aiming with a weapon or rope on something, add that, it always there and
   that's also how the game knows who your interacting with"; "Recreate the stabbing animation even the HUD layout"; "Hog tie and picking
   people that are tied up should look and feel exactly like this"; "Use these clip to improve the walking too, for everyone"; "The button
   for the weapon wheel should be the same as ours". Controls are unchanged (L2/LT aims and targets, R2/RT throws the rope, Square/X reels,
   Circle/B lets go, L1/LB ties, D-pad Up holds the weapon wheel). Frame-by-frame notes: docs/ANIM-STUDY-v119.md, part 2.
   Sections: 1 the dot and who you are dealing with, 2 the HUD layout, 3 the knife, 4 the lasso, 5 the hogtie, 6 the pickup and the
   shoulder carry, 7 witnesses, 8 the walk, 9 settings and QA. */
const OL119 = { dot: { e: null, aim: false, red: false, el: null, k: '', rmb: false, t: 0 }, hud: { el: null, last: {} }, ex: null, tie: null, lift: null, set: null, wit: new Map(), stat: { stabs: 0, ties: 0, lifts: 0, yanks: 0, reacts: 0 } };
function ol119Now() { return performance.now() / 1000; }
function ol119Ang(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
function ol119Person(e) { return !!(e && !e.dead && !e.hidden && e.v && (e.type === 'villager' || e.type === 'reeve') && e._dyT === undefined); }
function ol119Beast(e) { try { return typeof rope118Animal === 'function' && rope118Animal(e); } catch (_) { return false; } }
function ol119Foe(e) { return !!(e && !e.dead && !e.hidden && e._dyT === undefined && e.def && (e.v || e.type === 'husk' || e.type === 'wanderer' || e.hostile || e.outlaw || e.cop)); }

/* ---------- 1. the dot ----------
   Always at the exact centre of the screen. Small and white; aiming (L2 / LT / right mouse, the rope's aim, a drawn bow) it grows a dark
   ring; on a person or an animal under it, it turns red. Whoever is under the dot is who you deal with: talking, the action menu, the
   lock-on, the lasso, the hogtie. In third person the old look target came from the head, a little off the screen centre; now it is the
   camera's own ray, so what the dot covers is what you get. */
function ol119Aiming() {
  try { if (typeof LASSO118 !== 'undefined' && LASSO118.ph === 'aim') return true; if (CB.aim) return true; if (OL119.dot.rmb) return true;
    if (PAD.on && navigator.getGamepads) { const g = navigator.getGamepads()[PAD.idx]; if (g && g.buttons[6] && (g.buttons[6].pressed || g.buttons[6].value > .35)) return true; } } catch (_) {}
  return false;
}
function ol119Range(aim) {
  if (!aim) return 4.6; try { if (typeof lasso118Held === 'function' && lasso118Held()) return 16; if (cbBow()) return 55; } catch (_) {} return 10;
}
/* the person or animal whose body passes nearest the camera's ray, by the size of the miss against how wide they are */
function ol119Pick(aim) {
  const d = lookDir(), ox = camEx, oy = camEy, oz = camEz, maxD = ol119Range(aim); let best = null, bs = 1e9;
  for (const e of ents) {
    if (!e || e.dead || e.hidden || e._dyT !== undefined || !e.def || e.carried63 || e.mount || e.onHorse72) continue;
    const person = ol119Person(e) || !!(e.hold63 && e.v && !e.dead), beast = !e.v && (ol119Beast(e) || e.type === 'deer' || e.type === 'rabbit' || e.fauna72), foe = !person && !beast && ol119Foe(e);
    if (!person && !beast && !foe) continue;
    const pd = Math.hypot(e.x - P.x, e.z - P.z); if (pd > maxD + .6) continue;
    const h = e.def.h || 1.7, w = Math.max(.25, e.def.w || .3), lying = e.hold63 || e.down72 || e.knT > 0, low = lying || (e.brawl && e.brawl.ko > 0) ? .05 : .2;
    /* not aiming, the dot reaches a little over a head and under the feet: someone on lower ground, or a child, was untargetable unless you
       looked down at them (playthrough 119.2, Ivo in the lane half a metre below) */
    const top = (lying ? .55 : h - .05) + (aim ? 0 : .6), lowA = aim ? low : -.35;
    /* the closest approach between the ray and the body's upright segment */
    const ax = e.x - ox, az = e.z - oz, ay0 = e.y + lowA - oy, ay1 = e.y + top - oy;
    const t = ax * d[0] + az * d[2] + ((ay0 + ay1) / 2) * d[1]; if (t < .3) continue;
    const py = oy + d[1] * t, yy = Math.max(e.y + lowA, Math.min(e.y + top, py)), qx = ox + d[0] * t - e.x, qy = py - yy, qz = oz + d[2] * t - e.z;
    const miss = Math.hypot(qx, qy, qz), tol = w * .85 + .1 + (aim ? Math.min(.45, t * .018) : .22); if (miss > tol) continue;
    let los = true; try { if (typeof lawLOS === 'function') los = lawLOS(ox, oy, oz, e.x, e.y + Math.min(top, 1.2), e.z) || lawLOS(ox, oy, oz, e.x, e.y + .5, e.z); } catch (_) {}
    if (!los) continue;
    const s = miss / tol + pd * .02; if (s < bs) { bs = s; best = e; }
  }
  return best;
}
function ol119DotTick(dt) {
  const D = OL119.dot; D.t -= dt; const aim = ol119Aiming(); D.aim = aim;
  if (D.t <= 0 || aim) { D.t = .05; try { D.e = running && !inMenu ? ol119Pick(aim) : null; } catch (_) { D.e = null; } }
  let red = aim && !!D.e; try { if (aim && CB.lock && !CB.lock.dead && typeof fightActive75 === 'function' && fightActive75(CB.lock)) red = true; } catch (_) {}
  D.red = red; ol119DotUI();
}
function ol119DotShow() {
  if (!running || inMenu || paused || bmOn || (typeof IN !== 'undefined' && IN.on)) return false; const m = S.dot119 || 'always'; if (m === 'off') return false;
  try { if (CINE84.on || CINE69.scene || CAS.on || (typeof MAP113 !== 'undefined' && MAP113.open) || (typeof padRoot === 'function' && padRoot())) return false; if (CB.wheel) return false; if (typeof KC !== 'undefined' && KC.on) return false;
    if (typeof lisScene78 === 'function' && lisScene78()) return false; if (typeof CONV78 !== 'undefined' && CONV78.e) return false; if (P.dead) return false; } catch (_) {}
  if (m === 'aim' && !OL119.dot.aim) return false; return true;
}
function ol119DotUI() {
  const D = OL119.dot; let el = D.el; if (!el) { el = D.el = document.createElement('div'); el.id = 'dot119'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i>'; document.body.appendChild(el); }
  const show = ol119DotShow(), k = show ? (D.red ? 'red' : D.aim ? 'aim' : 'idle') : 'off'; if (k === D.k) return; D.k = k; el.className = k;
}
addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse' && ev.button === 2) OL119.dot.rmb = true; }, true);
addEventListener('pointerup', ev => { if (ev.pointerType === 'mouse' && ev.button === 2) OL119.dot.rmb = false; }, true);
addEventListener('blur', () => { OL119.dot.rmb = false; });
/* who you deal with: in third person the person under the dot becomes the look target (talk, actions, hogtie, carry) */
{ const old = updateTarget; updateTarget = function () { const r = old.apply(this, arguments);
    try { if (thirdPerson63() && S.dot119 !== 'off' && !BODY63.carry && !BODY63.phase && !CB.grap && !(typeof CARRY63 !== 'undefined' && CARRY63.task)) { /* carrying or holding someone, the menu is about them */ const D = OL119.dot; let e = D.aim ? null : D.e;
        /* the thing you are looking at in front of someone wins (playthrough 119.2: the supper tally with Fray standing behind it gave you Fray's 23 options) */
        const pr = tgt && tgt.prop; if (pr && e && !CB.lock && !(typeof PAD !== 'undefined' && (PAD.l2 || PAD.l2Was))) { const dp = Math.hypot(pr.cx - camEx, pr.cz - camEz), de = Math.hypot(e.x - camEx, e.z - camEz); if (dp + .3 < de) { if (tgtEnt === e) tgtEnt = null; D.e = null; e = null; } }
        /* the dot is on a thing and on nobody: the game's own nearest-person pick does not override it */
        if (!e && !D.aim && pr && tgtEnt && tgtEnt.v && !CB.lock && !(typeof PAD !== 'undefined' && (PAD.l2 || PAD.l2Was))) tgtEnt = null; /* not while LT focuses someone */
        if (e && Math.hypot(e.x - P.x, e.z - P.z) < (isCreative() ? 6 : 4.6) && !(e.onHorse72 || e.drag72 || e.hidden)) tgtEnt = e; } } catch (_) {}
    return r; }; }
/* the lock-on (L2 with no weapon drawn, or with a blade): the person under the dot first */
{ const old = cbFind; cbFind = function (maxD, cone, skip) { try { const D = OL119.dot, e = D.e; if (D.aim && e && e !== skip && !e.dead && !e.hidden && cbFoe(e) && Math.hypot(e.x - P.x, e.z - P.z) <= maxD) return e; } catch (_) {} return old.apply(this, arguments); }; }
/* the lasso goes to whoever the dot is on */
if (typeof lasso118Target === 'function') { const old = lasso118Target; lasso118Target = function () { try { const e = OL119.dot.e; if (e && (ol119Person(e) && (e.v.age ?? 30) >= 18 || ol119Beast(e)) && Math.hypot(e.x - P.x, e.z - P.z) <= 16) return e; } catch (_) {} return old.apply(this, arguments); }; }
/* the hogtie prompt: the person under the dot when more than one is down in reach */
if (typeof bind118Who === 'function') { const old = bind118Who; bind118Who = function () { const w = old.apply(this, arguments);
    try { const e = OL119.dot.e; if (w && w.how === 'down' && e && e !== w.e && !e.hold63 && livingPerson63(e) && bind118Down(e) && Math.hypot(e.x - P.x, e.z - P.z) < 2.6) return { e, how: 'down', animal: false }; } catch (_) {}
    return w; }; }

/* ---------- 2. the HUD, laid out like the clip ----------
   Bottom left: a round chart (the [MINIMAP v111] chart, cut round) with three small cores in a row above it: health (heart), stamina
   (bolt), focus (eye). The outer ring of each is the bar, the fill inside is the core ([COMBAT PHASE 3 v49] cores). Top right: the law
   banner, a stamped red word on a dark strip with one line under it (WITNESS, CRIME REPORTED, WANTED: the titles the law already uses).
   Bottom right: the prompts (already in the clip's style). Bottom centre: subtitles. The rest of the screen stays clear. In a fight the
   cores stand in for the two bars of 119.0. */
(function () {
  const st = document.createElement('style'); st.id = 'ol119css';
  st.textContent = `
#dot119{position:fixed;left:50%;top:50%;width:0;height:0;z-index:30;pointer-events:none}
#dot119 i{position:absolute;left:0;top:0;width:4px;height:4px;border-radius:50%;transform:translate(-50%,-50%);background:#fffdf6;box-shadow:0 0 0 1px #0000008c,0 0 3px #00000080;opacity:.82;transition:width .1s,height .1s,background .08s,box-shadow .12s}
#dot119.off{display:none}
#dot119.aim i{width:6px;height:6px;opacity:1;box-shadow:0 0 0 1.2px #000000a6,0 0 0 6px #0000002e,0 0 7px 5px #00000040}
#dot119.red i{width:7px;height:7px;opacity:1;background:#e3243b;box-shadow:0 0 0 1.4px #2a0006cc,0 0 0 6px #00000033,0 0 8px 4px #00000045}
#aimRet:not(.head) .h{display:none}
#cross{display:none!important}
#hud119{position:fixed;left:max(16px,calc(env(safe-area-inset-left) + 10px));bottom:max(14px,env(safe-area-inset-bottom));z-index:5;pointer-events:none;display:flex;gap:7px;transition:opacity .3s,bottom .2s}
#hud119.off{opacity:0;transition:none}
/* playthrough 119.2: the old touch FOCUS bubble sat over the world next to you during fights; on a controller LT is focus and the prompt list says so */
body.pad #bFocus{display:none!important}
/* playthrough 119.2: long scene lines (Kellan's count) ran off the top of a 390 px screen and long choices overlapped; they now step down in size */
#scene69 .sceneLine69[data-len119="2"]{font-size:17px!important;line-height:1.28!important}
#scene69 .sceneLine69[data-len119="3"]{font-size:14.5px!important;line-height:1.26!important}
#scene69 .sceneChoices69[data-long119="1"] .t78{font-size:12.5px!important;line-height:1.18!important}
/* playthrough 119.2: cinema mode (the director mode) still showed the cores, centre dot, prompt list, quest diamond, status chip and speech over the shot */
body.cm117 #hud119,body.cm117 #dot119,body.cm117 #pr70,body.cm117 #mark837,body.cm117 #hyg108,body.cm117 #subs,body.cm117 #bubbles,body.cm117 #caption,body.cm117 #lawHud{display:none!important}
#hud119 .c{position:relative;width:25px;height:25px;filter:drop-shadow(0 1px 1.5px #000c)}
#hud119 svg{position:absolute;inset:0;width:25px;height:25px}
#hud119 .c.low .ring{animation:hud119Pulse 1s ease-in-out infinite}@keyframes hud119Pulse{50%{opacity:.45}}
#hud119 .c.gold .bg{stroke:#e8c25a}
body.hud119 #mm111{width:168px!important;height:184px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;overflow:visible!important}
body.hud119 #mm111 canvas{border-radius:50%;border:0!important;box-shadow:0 0 0 2px #3c2a18,0 0 0 4px #e9dcb8d9,0 0 0 5.5px #3c2a1899,0 3px 12px #0007}
body.hud119 #mm111 .mm111here{background:none!important;color:#f4ead6!important;text-shadow:0 1px 2px #000,0 0 6px #000c;margin-top:5px;font-size:11px!important}
@media (max-height:500px){body.hud119 #mm111{width:128px!important;height:144px!important}}
body.hud119 #lawHud{left:auto!important;right:max(12px,env(safe-area-inset-right))!important;top:max(10px,env(safe-area-inset-top))!important;transform:none!important;background:linear-gradient(90deg,#0000,#0c0807e6 14%,#0c0807f2 86%,#0000)!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:6px 26px 7px!important;max-width:none!important;min-width:0!important}
body.hud119 #lawHud canvas,body.hud119 #lawHud .lm,body.hud119 #lawHud small{display:none!important}
body.hud119 #lawHud .lt{display:flex!important;flex-direction:column;align-items:center;min-width:0!important}
body.hud119 #lawHud .lt b{font:900 26px/1 Impact,Haettenschweiler,"Arial Narrow Bold","Franklin Gothic Heavy",sans-serif!important;letter-spacing:.06em;color:#d51d2a!important;text-shadow:0 1px 0 #3a0006,0 0 1px #3a0006!important;text-transform:uppercase}
body.hud119 #lawHud.white .lt b,body.hud119 #lawHud.grey .lt b{color:#f1ede4!important}
body.hud119 #lawHud .lt span{display:block!important;margin-top:4px;padding-top:3px;border-top:1px solid #f1ede499;font:700 10.5px/1.15 Georgia,"Iowan Old Style",Palatino,serif!important;font-variant:small-caps;letter-spacing:.05em;color:#f1ede4!important;white-space:nowrap}
body.hud119.combat66 #lawHud .lt span{display:block!important}body.hud119.combat66 #lawHud .lt b{font-size:22px!important}
body.hud119 #br119Bars,body.hud119 #br119Dot{display:none!important}
`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'hud119'; el.className = 'off'; el.setAttribute('aria-hidden', 'true');
  const icon = { h: '<path d="M12.5 17.3 7.6 12.6a2.9 2.9 0 0 1 4.9-3.1 2.9 2.9 0 0 1 4.9 3.1z"/>', s: '<path d="M13.5 6.4 8.3 13.6h3.4l-.9 5.1 5.5-7.5h-3.6z"/>', f: '<path d="M6.3 12.5c1.6-2.6 3.8-3.9 6.2-3.9s4.6 1.3 6.2 3.9c-1.6 2.6-3.8 3.9-6.2 3.9s-4.6-1.3-6.2-3.9z"/><circle cx="12.5" cy="12.5" r="1.9" fill="#1a120c"/>' };
  const C = 2 * Math.PI * 11;
  el.innerHTML = ['h', 's', 'f'].map(k => `<div class="c ${k}"><svg viewBox="0 0 25 25"><circle class="bg" cx="12.5" cy="12.5" r="11" fill="#120c08d9" stroke="#f1e6d040" stroke-width="1.6"/>`
    + `<circle class="ring" cx="12.5" cy="12.5" r="11" fill="none" stroke="#f4ecdc" stroke-width="1.8" stroke-linecap="round" transform="rotate(-90 12.5 12.5)" stroke-dasharray="${C.toFixed(1)} ${C.toFixed(1)}"/>`
    + `<clipPath id="ol119c${k}"><rect class="core" x="0" y="0" width="25" height="25"/></clipPath><g fill="#f4ecdc" opacity=".28">${icon[k]}</g><g fill="#f4ecdc" clip-path="url(#ol119c${k})">${icon[k]}</g></svg></div>`).join('');
  document.body.appendChild(el);
  OL119.hud.el = el; OL119.hud.C = C; OL119.hud.ring = {}; OL119.hud.core = {}; OL119.hud.box = {};
  for (const k of ['h', 's', 'f']) { const b = el.querySelector('.c.' + k); OL119.hud.box[k] = b; OL119.hud.ring[k] = b.querySelector('.ring'); OL119.hud.core[k] = b.querySelector('.core'); }
})();
function ol119HudShow() {
  if (!running || inMenu || paused || bmOn || (typeof IN !== 'undefined' && IN.on) || P.dead || S.hud119 === 'off') return false;
  try { if (CINE84.on || CINE69.scene || CAS.on || (typeof MAP113 !== 'undefined' && MAP113.open) || (typeof DEMO94 !== 'undefined' && DEMO94.on)) return false; if (typeof padRoot === 'function' && padRoot()) return false;
    if (typeof lisScene78 === 'function' && lisScene78()) return false; if (typeof OPEN105 !== 'undefined' && OPEN105.cover) return false; } catch (_) {}
  return true;
}
/* fit long conversation lines and choices to the screen (see the CSS above); cheap: only while a scene is open */
function ol119SceneFit() {
  if (!document.body.classList.contains('scene69')) return; const ln = document.querySelector('#scene69 .sceneLine69'); if (ln) { const n = (ln.textContent || '').length, k = n > 230 ? '3' : n > 140 ? '2' : '1'; if (ln.dataset.len119 !== k) ln.dataset.len119 = k; }
  const ch = document.querySelector('#scene69 .sceneChoices69'); if (ch) { let long = 0; for (const t of ch.querySelectorAll('.t78')) if ((t.textContent || '').length > 46) { long = 1; break; } const k = String(long); if (ch.dataset.long119 !== k) ch.dataset.long119 = k; }
}
function ol119HudTick() {
  const H = OL119.hud, el = H.el; if (!el) return; const L = H.last, show = ol119HudShow(); if (L.show !== show) { L.show = show; el.classList.toggle('off', !show); } if (!show) return;
  /* sit just above the round chart when it shows */
  const nowT = performance.now(); let bottom = L.bottom == null ? 14 : L.bottom; if (L.bottom == null || nowT - (L.mt || 0) > 250) { L.mt = nowT; bottom = 14; try { const mm = document.getElementById('mm111'); if (mm && !mm.classList.contains('hidden') && !mm.classList.contains('yield')) { const r = mm.getBoundingClientRect(); if (r.height > 30 && r.top > 0) { const c = mm.querySelector('canvas'), cr = c ? c.getBoundingClientRect() : r, top = Math.min(r.top, cr.top - 6); /* measure the viewport's bottom where this fixed element actually sits: on iPhones innerHeight can differ from the layout viewport, which put the rings on the map */ const er = el.getBoundingClientRect(), cb = parseFloat(getComputedStyle(el).bottom); const vb = er.height > 0 && isFinite(cb) ? er.bottom + cb : innerHeight; bottom = Math.round(vb - top + 6); } } } catch (_) {} } /* measured four times a second: layout reads are not free */
  if (L.bottom == null || Math.abs(L.bottom - bottom) > 1) { L.bottom = bottom; el.style.bottom = 'max(' + bottom + 'px, env(safe-area-inset-bottom))'; }
  let core = { h: 100, s: 100, f: 100 }, gold = {}; try { core = { h: CORE.h, s: CORE.s, f: CORE.f }; gold = { h: CORE.gh > 0, s: CORE.gs > 0, f: CORE.gf > 0 }; } catch (_) {}
  let foc = 0; try { foc = FOC.v; } catch (_) {}
  const bar = { h: Math.max(0, Math.min(100, P.hp || 0)), s: Math.max(0, Math.min(100, P.stam || 0)), f: Math.max(0, Math.min(100, foc || 0)) };
  for (const k of ['h', 's', 'f']) {
    const r = (H.C * bar[k] / 100).toFixed(1); if (L['r' + k] !== r) { L['r' + k] = r; H.ring[k].setAttribute('stroke-dasharray', r + ' ' + H.C.toFixed(1)); }
    const c = Math.round(Math.max(0, Math.min(100, core[k] ?? 100)) / 100 * 13); if (L['c' + k] !== c) { L['c' + k] = c; const y = 19 - c; H.core[k].setAttribute('y', String(y)); H.core[k].setAttribute('height', String(25 - y)); }
    const low = k === 'h' ? bar.h < 25 : k === 's' ? bar.s < 8 && !isCreative() : false; if (L['l' + k] !== low) { L['l' + k] = low; H.box[k].classList.toggle('low', low); }
    const g = !!gold[k]; if (L['g' + k] !== g) { L['g' + k] = g; H.box[k].classList.toggle('gold', g); }
  }
}
/* ---------- 3. the knife ----------
   The clip (19.0 to 25.5 s): the knife is out, held low by the right hip, blade forward. From behind: the left hand takes the far shoulder,
   the chest comes to their back, three short pumps from the hip into the side (about 0.25 s apart); they arch on the first, their knees go,
   they fold to their knees and fall. From the front: the left hand takes the collar and pulls them onto the blade, three upward pumps into
   the gut, they double over onto your shoulder, you shove them off and they drop. Then the knife comes out and back to the hip.
   In the game: with the dagger (the island's knife) out, press the strike button on someone standing within reach who is not squared up to
   fight you, or on anyone down, grabbed or reeling. This is the [COMBAT v49] execution, which could never start: melee111 only asked for it
   with no weapon in hand, and the execution needs one (fixed here). Children are never a target. A knife kills; the law sees what it sees. */
const OL119_STAB = { dur: 1.55, hits: [.3, .47, .64], kinds: ['stab', 'stab', 'stab'] };
function ol119Dagger() { try { const w = cbWeapon(); return !!(w && w.tool && w.tool.type === 'dagger'); } catch (_) { return false; } }
function ol119StabOK(e) {
  if (!ol119Person(e) || e.exV || e.tdV || e.carried63 || e.hanged109) return false; if ((e.v.age ?? 30) < 18) return false;
  const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 1.75 || Math.abs(e.y - P.y) > 1.2) return false;
  if (cbFacing(e) < .45 && OL119.dot.e !== e) return false;
  /* squared up to you with their guard up: a fight, not a stabbing */
  const B = e.brawl; if (B && !(B.ko > 0) && ['guard', 'block', 'dodge', 'evade'].includes(B.st) && !(e.stunT > 0)) return false;
  return true;
}
{ const old = exFind; exFind = function () { const r = old.apply(this, arguments); if (r) return r;
    try { if (!ol119Dagger() || CB.td || CB.ex || CB.swing) return null; const D = OL119.dot.e; if (D && ol119StabOK(D)) return D;
      let best = null, bd = 1.75; for (const e of ents) { if (!ol119StabOK(e)) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } } return best; } catch (_) { return null; } }; }
{ const old = exTry; exTry = function () {
    const e = EX.e; if (!e) return old.apply(this, arguments); const dagger = ol119Dagger(), down = e.knT > 0 || !!(e.brawl && e.brawl.ko > 0), y0 = e.yaw;
    /* from behind: is the person facing away from you? */
    const fx = -Math.sin(e.yaw || 0), fz = -Math.cos(e.yaw || 0), dx = P.x - e.x, dz = P.z - e.z, dl = Math.hypot(dx, dz) || 1, back = !down && (fx * dx + fz * dz) / dl < -.25;
    const r = old.apply(this, arguments); if (!r || !CB.ex) return r;
    try { if (dagger) { const X = CB.ex; X.K = OL119_STAB; X.dur = OL119_STAB.dur; X.ol119 = { back, down, x: e.x, z: e.z, yaw: back ? y0 : e.yaw }; if (back) e.yaw = y0;
        /* stand close: from behind at the shoulder, from the front chest to chest */
        if (!down) { const ux = (P.x - e.x) / (Math.hypot(P.x - e.x, P.z - e.z) || 1), uz = (P.z - e.z) / (Math.hypot(P.x - e.x, P.z - e.z) || 1), gap = back ? .5 : .46; P.x = e.x + ux * gap; P.z = e.z + uz * gap; }
        VB.slow = .82; OL119.stat.stabs++; try { cbMsg(back ? 'Stab' : 'Knife', 'master'); } catch (_) {} ol119Alarm(e.x, e.z, 'stab', e); } } catch (_) {}
    return r; }; }
/* the execution could not start with a weapon in hand: ask for it before the blow when someone is there to take */
{ const old = melee111; melee111 = function (kick, strong, fight) { try { if (!kick && cbWeapon() && !CB.ex && !CB.swing && !EX.e) EX.e = exFind(); if (!kick && cbWeapon() && EX.e && !CB.ex && !CB.swing && !(typeof cbMash === 'function' && cbMash()) && exTry()) return true; } catch (_) {} return old.apply(this, arguments); }; }
/* the victim is held still where they were grabbed; at the end they are on their knees, and the ragdoll takes the fall from there */
HH.on('combatTick:before', function (dt) { try { const X = CB.ex; if (!X || !X.ol119) return; const e = X.e, O = X.ol119; e.x = O.x; e.z = O.z; e.vx = e.vz = 0; e.yaw = O.yaw; e.dirx = e.dirz = 0;
    if (!O.hitT) O.hitT = []; const k = X.t / X.dur; if (k > .9 && !O.push) { O.push = 1; const dx = e.x - P.x, dz = e.z - P.z, l = Math.hypot(dx, dz) || 1; e._hit119 = { t: br119Now(), dx: dx / l * .55, dz: dz / l * .55, heavy: false, zone: 'body', kind: 'hitgut' }; }
  } catch (_) {} }, { id: 'combatTick@outlaw119-stab', owner: 'lead', order: 117 });
an119Def('stab', [
  [0, { y: -.04, tp: -.08, ty: 0, hp: -.06, la: .35, lf: .55, lz: .12, ra: .5, rf: 1.45, rz: -.18, ry: 0, L: [.25, -.3, -.05, -.25] }],
  [.16, { y: -.08, tp: -.16, ty: -.12, la: 1.45, lf: .45, lz: .05, ra: .2, rf: 1.65, rz: -.3, L: [.45, -.45, -.12, -.35] }],
  [.34, { ty: -.3, ra: -.25, rf: 1.85, rz: -.32 }],
  [.465, { ty: .08, tp: -.22, ra: .95, rf: .5, rz: -.05, ry: .2 }, 'out'],
  [.6, { ty: -.22, ra: -.1, rf: 1.75, rz: -.3, ry: 0 }],
  [.73, { ty: .1, tp: -.24, ra: .98, rf: .45, rz: -.04, ry: .22 }, 'out'],
  [.87, { ty: -.2, ra: -.05, rf: 1.7, rz: -.28, ry: 0 }],
  [.99, { ty: .12, tp: -.26, ra: 1.0, rf: .42, rz: -.03, ry: .24 }, 'out'],
  [1.2, { ty: .05, tp: -.2, la: 1.35, lf: .15, ra: .75, rf: .8 }],
  [1.38, { y: -.05, tp: -.1, ty: 0, la: .5, lf: .5, lz: .12, ra: .35, rf: 1.4, rz: -.2, ry: 0, L: [.2, -.25, -.08, -.22] }],
  [1.55, { y: -.03, tp: -.06, la: .2, lf: .35, ra: .42, rf: 1.35, rz: -.18, L: [.12, -.18, -.04, -.18] }]]);
/* from the front the blade goes in low and up, the left hand pulls the collar toward you */
an119Def('stabFront', [
  [0, { y: -.04, tp: -.08, la: .5, lf: .6, lz: .1, ra: .45, rf: 1.4, rz: -.2, L: [.25, -.3, -.05, -.25] }],
  [.16, { y: -.08, tp: -.12, ty: -.1, la: 1.5, lf: .9, lz: -.05, ra: .1, rf: 1.75, rz: -.28, L: [.45, -.45, -.12, -.35] }],
  [.34, { ty: -.24, la: 1.3, lf: 1.3, ra: -.2, rf: 1.95, rz: -.3 }],
  [.465, { ty: .1, tp: -.2, ra: .75, rf: 1.1, rz: -.02, ry: .25 }, 'out'],
  [.6, { ty: -.2, ra: -.1, rf: 1.9, rz: -.28, ry: 0 }],
  [.73, { ty: .12, tp: -.22, ra: .78, rf: 1.05, rz: -.02, ry: .25 }, 'out'],
  [.87, { ty: -.18, ra: -.05, rf: 1.85, rz: -.26, ry: 0 }],
  [.99, { ty: .14, tp: -.26, ra: .8, rf: 1.0, ry: .28, la: 1.25, lf: 1.4 }, 'out'],
  [1.22, { ty: .02, tp: -.12, la: 1.4, lf: .1, lz: .05, ra: .6, rf: .9 }],
  [1.4, { y: -.05, tp: -.08, ty: 0, la: .45, lf: .5, lz: .12, ra: .4, rf: 1.4, rz: -.2, ry: 0, L: [.2, -.25, -.08, -.22] }],
  [1.55, { y: -.03, tp: -.06, la: .2, lf: .35, ra: .42, rf: 1.35, rz: -.18, L: [.12, -.18, -.04, -.18] }]]);
/* the victim, stabbed from behind: the shoulders jump at the grab, an arch at each blow, the knees go, onto the knees folding forward */
an119Def('stabbedBack', [
  [0, { y: 0, tp: 0, hp: 0, la: 0, lf: .2, lz: .1, ra: 0, rf: .2, rz: -.1, L: [0, -.05, 0, -.05] }],
  [.2, { tp: .05, hp: .12, hy: -.25, la: .3, lf: .6, lz: .3, ra: .3, rf: .6, rz: -.3 }],
  [.5, { tp: .28, hp: .35, tr: .1, la: .55, lf: .4, lz: .65, ra: .45, rf: .5, rz: -.6, L: [.05, -.12, .02, -.1] }, 'out'],
  [.62, { tp: .1, hp: .1, la: .4, lz: .45, ra: .3, rz: -.4 }],
  [.76, { y: -.06, tp: .3, hp: .38, tr: -.1, la: .6, lz: .7, ra: .5, rz: -.65, L: [.18, -.35, .12, -.3] }, 'out'],
  [.9, { y: -.12, tp: .05, hp: .05, L: [.3, -.6, .25, -.55] }],
  [1.02, { y: -.2, tp: .26, hp: .32, la: .7, lf: 1.0, lz: .3, ra: .65, rf: 1.1, rz: -.3, L: [.45, -.95, .4, -.9] }, 'out'],
  [1.3, { y: -.44, tp: -.35, hp: -.3, tr: .12, la: .55, lf: 1.5, lz: -.05, ra: .6, rf: 1.55, rz: .05, L: [.22, -1.55, .18, -1.5] }],
  [1.55, { y: -.5, tp: -.6, hp: -.5, tr: .2, la: .4, lf: .9, lz: .2, ra: .45, rf: .8, rz: -.15, L: [.2, -1.62, .16, -1.6] }]]);
/* the victim, stabbed from the front: hands come up at the grab, folding over the blade at each pump, onto the knees */
an119Def('stabbedFront', [
  [0, { y: 0, tp: .05, hp: 0, la: .3, lf: .5, lz: .15, ra: .3, rf: .5, rz: -.15, L: [0, -.05, 0, -.05] }],
  [.22, { tp: .18, hp: .15, la: 1.0, lf: 1.6, lz: .25, ra: 1.0, rf: 1.6, rz: -.25, L: [-.05, -.08, .1, -.12] }],
  [.5, { y: -.05, tp: -.38, hp: -.25, la: .9, lf: 1.3, lz: -.1, ra: .95, rf: 1.25, rz: .1, L: [.2, -.3, .15, -.28] }, 'out'],
  [.64, { tp: -.18, hp: -.05 }],
  [.76, { y: -.08, tp: -.48, hp: -.32, L: [.28, -.42, .22, -.4] }, 'out'],
  [.9, { tp: -.3, hp: -.15 }],
  [1.02, { y: -.14, tp: -.6, hp: -.4, la: .75, lf: 1.5, ra: .8, rf: 1.45, L: [.4, -.7, .35, -.68] }, 'out'],
  [1.3, { y: -.42, tp: -.55, hp: -.45, la: .6, lf: 1.65, lz: -.1, ra: .62, rf: 1.6, rz: .1, L: [.25, -1.5, .2, -1.48] }],
  [1.55, { y: -.5, tp: -.75, hp: -.55, la: .45, lf: 1.0, lz: .15, ra: .5, rf: .9, rz: -.12, L: [.2, -1.62, .16, -1.6] }]]);

/* ---------- 4. the lasso ----------
   The clip (31.5 to 38 s): aiming, the right arm goes up and the loop circles over the head; the throw whips the arm forward and it ends
   pointing at them; the loop lands and they are yanked off their feet at once. Then both hands on the rope at the waist, leaning back,
   walking in hand over hand. [ROPE v118] (claudeB) keeps the rules, the rope and the controls; this adds the body and the yank. */
an119Def('lassoSpin', [[0, { tp: .04, ty: .12, hp: .02, hy: -.1, la: .55, lf: 1.35, lz: .18, ra: 2.75, rf: .45, rz: -.22, L: [.18, -.12, -.14, -.08] }]]);
an119Def('lassoThrow', [
  [0, { tp: .06, ty: .2, la: .55, lf: 1.35, lz: .18, ra: 2.7, rf: .5, rz: -.25, ry: -.3, L: [.18, -.12, -.14, -.08] }],
  [.12, { tp: -.12, ty: -.18, ra: 1.75, rf: .12, rz: -.05, ry: .1, la: .3, lf: 1.0, L: [.42, -.35, -.25, -.12] }, 'out'],
  [.3, { tp: -.14, ty: -.22, ra: 1.55, rf: .05, rz: 0, ry: .12, la: .35, lf: 1.1 }],
  [.55, { tp: -.04, ty: -.05, ra: 1.1, rf: .6, la: .6, lf: 1.25, L: [.3, -.25, -.15, -.1] }]]);
an119Def('lassoHold', [[0, { y: -.05, tp: .2, ty: .12, hp: -.12, hy: -.1, la: .75, lf: 1.15, lz: .05, ra: .95, rf: .95, rz: -.08, L: [.42, -.32, -.32, -.12] }]]);
an119Def('lassoReel', [
  [0, { y: -.06, tp: .26, ty: .16, hp: -.14, la: .55, lf: 1.45, lz: .05, ra: 1.2, rf: .55, rz: -.1, L: [.42, -.36, -.34, -.12] }],
  [.5, { tp: .3, ty: .04, la: 1.2, lf: .55, ra: .55, rf: 1.45 }],
  [1, { tp: .26, ty: .16, la: .55, lf: 1.45, ra: 1.2, rf: .55 }]], { loop: true });
/* the yank: caught, they come off their feet toward you within a quarter second */
function ol119LassoTick(dt) { try { const L = LASSO118; if (L.ph !== 'held' || !L.e || L.down || !L.e.v || L.t < .2) return; const e = L.e;
    L.down = true; e.knT = Math.max(e.knT || 0, .7); const dx = P.x - e.x, dz = P.z - e.z, l = Math.hypot(dx, dz) || 1; e._hit119 = { t: br119Now(), dx: dx / l * 1.15, dz: dz / l * 1.15, heavy: true, zone: 'body', kind: 'hitgut' };
    try { CBS.blunt(); } catch (_) {} try { npcSay(e, pick(['Ahh!', 'No!', 'Let me go!']), 1800); } catch (_) {} OL119.stat.yanks++; ol119Alarm(e.x, e.z, 'rope', e); } catch (_) {} }

/* ---------- 5. the hogtie ----------
   The clip (40.3 to 47.3 s): he stands at their legs and bends over them, back nearly flat, knees soft, both hands working at the wrists and
   ankles in small pulls and wraps with the body bobbing; a last hard tug; he straightens and coils the rope in the left hand. About five
   seconds; here the tie takes 3.6 s (it was 1.8). They lie face down, wrists tied behind to the ankles, knees bent so the feet are up, and
   fight it: the head lifts to look for you, the body rocks, the legs kick. */
an119Def('tie', [
  [0, { y: 0, pp: 0, tp: 0, hp: 0, la: .1, lf: .3, lz: .1, ra: .1, rf: .3, rz: -.1, L: [0, -.05, 0, -.05] }],
  [.45, { y: -.16, pp: -.62, tp: -.32, hp: -.42, la: 1.05, lf: .55, lz: .12, ra: 1.0, rf: .6, rz: -.12, L: [1.05, -.95, .8, -.7] }],
  [.8, { y: -.19, tp: -.36, la: .85, lf: .95, ra: 1.15, rf: .4 }],
  [1.15, { y: -.15, tp: -.3, la: 1.15, lf: .35, ra: .85, rf: 1.0 }],
  [1.4, { y: -.13, tp: -.18, hp: -.3, la: .7, lf: 1.35, ra: .7, rf: 1.3 }, 'out'],
  [1.7, { y: -.19, tp: -.36, hp: -.42, la: 1.1, lf: .5, ra: .95, rf: .8 }],
  [2.0, { y: -.16, tp: -.32, la: .85, lf: 1.0, ra: 1.15, rf: .45 }],
  [2.3, { y: -.18, tp: -.34, la: 1.15, lf: .4, ra: .85, rf: 1.0 }],
  [2.6, { y: -.12, tp: -.16, hp: -.28, la: .68, lf: 1.4, ra: .66, rf: 1.35 }, 'out'],
  [2.9, { y: -.18, tp: -.33, hp: -.4, la: 1.05, lf: .6, ra: 1.0, rf: .65 }],
  [3.15, { y: -.1, tp: -.12, la: .6, lf: 1.45, ra: .62, rf: 1.4 }, 'out'],
  [3.6, { y: -.02, pp: 0, tp: -.04, hp: -.18, la: .45, lf: 1.25, lz: .1, ra: .2, rf: .35, rz: -.12, L: [.08, -.1, -.04, -.08] }]]);
/* coiling the rope after: the left hand holds the coil, the right hand loops it */
an119Def('coil', [[0, { hp: -.15, la: .5, lf: 1.3, lz: .1, ra: .65, rf: 1.15, rz: -.05 }], [.4, { la: .55, lf: 1.25, ra: .3, rf: .9, rz: -.25 }], [.8, { la: .5, lf: 1.3, ra: .65, rf: 1.15, rz: -.05 }]], { loop: true });
/* the person being tied: face down, fighting it, the arms being pulled behind */
function ol119ProneBase(A) { A.P0[0] = .12; A.P0[1] = -1.5; A.P0[2] = 0; A.P0[3] = 0; A.kL = A.kR = 0; }
function ol119HogPose(A, o, t, awake, tieK) {
  const red = S.reduce ? .45 : 1, s1 = awake ? Math.sin(t * 2.7) * red : 0, jk = awake ? Math.pow(Math.max(0, Math.sin(t * 4.9)), 3) * red : 0, kick = awake ? Math.sin(t * 7.3) * Math.max(0, Math.sin(t * 1.7)) * red : 0;
  ol119ProneBase(A); A.P0[3] = .12 * s1; A.P0[2] = .05 * Math.sin(t * 1.3) * red;
  A.T1[0] = awake ? .22 + .2 * jk : .05; A.T1[1] = .1 * s1; A.T1[2] = 0;
  A.H1[0] = awake ? .45 + .25 * jk : .1; A.H1[1] = awake ? .7 * Math.sin(t * .9) : .4; A.H1[2] = 0;
  const k = tieK == null ? 1 : tieK; /* arms: from pushing at the ground to tied behind */
  const arms = (a, b) => a + (b - a) * k;
  A.la = A.ra = arms(1.2, -.28 - .05 * jk); A.lf = A.rf = arms(.9, 1); A.lz = arms(.35, .43); A.rz = arms(-.35, -.49); o._ly = arms(0, -1.23); o._ry = arms(0, 1.3); /* tied: as in hog118Pose, over the small of the back */
  const kn = arms(-.3 - .3 * Math.max(0, kick), -1.95 - .25 * kick); A.legs = [arms(-.05 + .25 * kick, -.08 + .06 * s1), kn, arms(-.05 - .25 * kick, -.08 + .06 * s1), arms(-.3 - .3 * Math.max(0, -kick), -1.95 + .25 * kick)];
  if (o.face) { o.face.brow = awake ? .6 : 0; o.face.wide = awake ? .35 + .25 * jk : 0; o.face.lid = awake ? 0 : .9; } else o.face = awake ? { brow: .6, wide: .4, jaw: .1 + .2 * jk } : { lid: .9, jaw: .1 };
}

/* ---------- 6. the pickup and the shoulder carry ----------
   The clip (51.3 to 59.3 s): he steps to the body, squats deep with the knees bent, gets the arms under it (about 1.5 s down there), then
   heaves: the body swings up above head height and lands over the LEFT shoulder, head and arms hanging down his back, legs in front, his
   left arm wrapped over the legs, the right arm free; a slight forward lean as he walks. Third person only: in first person the old carry
   in your arms stays (you could not see a body on your shoulder). The lift takes 2.1 s here (it was 1.2). */
an119Def('lift', [
  [0, { y: 0, pp: 0, tp: 0, hp: -.15, la: .1, lf: .3, lz: -.1, ra: .1, rf: .3, rz: .1, L: [0, -.05, 0, -.05] }],
  [.45, { y: -.42, pp: -.45, tp: -.3, hp: -.35, la: 1.0, lf: .45, lz: -.05, ra: 1.0, rf: .45, rz: .05, L: [1.55, -1.95, 1.35, -1.8] }],
  [1.15, { y: -.44, pp: -.42, tp: -.26, la: .95, lf: .85, ra: .95, rf: .85 }],
  [1.45, { y: -.22, pp: -.2, tp: -.05, hp: -.05, la: 1.35, lf: 1.35, lz: .12, ra: 1.3, rf: 1.4, rz: -.05, L: [.75, -1.0, .6, -.85] }, 'out'],
  [1.7, { y: -.02, pp: .02, tp: .14, ty: .25, hp: .08, hy: -.15, la: 2.3, lf: 1.65, lz: -.08, ra: 2.05, rf: 1.75, rz: -.1, L: [.1, -.15, .05, -.1] }, 'out'],
  [2.1, { y: -.02, pp: -.02, tp: -.06, ty: .05, hp: -.04, hy: -.25, la: 1.4, lf: 1.95, lz: -.045, ra: .1, rf: .35, rz: .12, L: [.06, -.08, .02, -.06] }]]);
an119Def('shoulderCarry', [[0, { tp: -.07, ty: .04, hp: -.02, hy: -.22, hr: -.08, la: 1.4, lf: 1.95, lz: -.045, ra: .1, rf: .35, rz: .12 }]], { parts: 'upper' });
an119Def('setDown', [
  [0, { y: 0, pp: 0, tp: -.07, ty: .04, hp: -.02, hy: -.22, hr: -.08, la: 1.4, lf: 1.95, lz: -.045, ra: .1, rf: .35, rz: .12, L: [.06, -.08, .02, -.06] }],
  [.45, { y: -.22, pp: -.25, tp: -.12, la: 1.8, lf: 1.55, lz: -.03, ra: 1.5, rf: 1.4, L: [.8, -1.05, .6, -.9] }],
  [.85, { y: -.36, pp: -.35, tp: -.22, hp: -.3, la: 1.0, lf: .6, ra: 1.0, rf: .6, L: [1.3, -1.7, 1.1, -1.55] }],
  [1.3, { y: 0, pp: 0, tp: 0, ty: 0, hy: 0, hr: 0, hp: -.12, la: .15, lf: .3, lz: -.1, ra: .1, rf: .3, rz: .1, L: [0, -.05, 0, -.05] }]]);

// Keep the load supported with the left arm. The free right hand trails the right foot.
function shoulderStep16(A,o){
  const weight=Math.min(1,(o.spd||0)/2.2)*(A.m||0);
  const drive=walk124Key(WALK124_ARM,(A.ph||0)+Math.PI);
  A.ra+=.19*drive*weight;
  A.rf+=(.11+.10*drive)*weight;
  A.T1[2]+=.035*weight;
}
/* the body on the shoulder: folded at the hips over it, head and arms hanging down the back, legs down the front, and if awake a squirm */
function ol119ShoulderBody(A, o, t, awake) {
  const red = S.reduce ? .45 : 1, sq = awake ? Math.sin(t * 2.3) * red : 0, kk = awake ? Math.sin(t * 6.1) * Math.max(0, Math.sin(t * 1.4)) * red : 0;
  A.P0[0] = 0; A.P0[1] = -1.5; A.P0[2] = 0; A.P0[3] = .06 * sq; A.kL = A.kR = 0;
  A.T1[0] = -.75 + .18 * Math.max(0, sq); A.T1[1] = .08 * sq; A.T1[2] = 0; A.H1[0] = awake ? -.05 + .3 * Math.max(0, sq) : -.35; A.H1[1] = awake ? .3 * Math.sin(t * .8) : .1; A.H1[2] = 0;
  const bound = !!(o.bound63 || (o.livingCarried63 && o.livingCarried63.bound63));
  if (bound) { A.la = A.ra = -.28; A.lf = A.rf = 1; A.lz = .43; A.rz = -.49; o._ly = -1.23; o._ry = 1.3; A.legs = [1.35 + .12 * kk, -1.0 - .2 * kk, 1.35 - .12 * kk, -1.0 + .2 * kk]; }
  else { const sw = Math.sin(t * 1.9) * .08; A.la = 1.15 + sw; A.ra = 1.15 - sw; A.lf = A.rf = .15; A.lz = .1; A.rz = -.1; o._ly = o._ry = 0; A.legs = [1.45 + .15 * kk, -.25 - .3 * Math.max(0, kk), 1.45 - .15 * kk, -.25 - .3 * Math.max(0, -kk)]; }
  // Unfold as the hips approach the ground. Keeping the hanging pose all the way down buries the legs.
  const u=o.shoulder119.s,fold=u*u*(3-2*u);
  if(fold<1){
    A.T1[0]*=fold;A.H1[0]*=fold;
    if(!bound){A.la*=fold;A.ra*=fold}
    for(let i=0;i<4;i++)A.legs[i]*=fold;
  }
  if (awake) { if (o.face) { o.face.brow = .55; o.face.wide = .3; } else o.face = { brow: .55, wide: .3, jaw: .15 }; } else o.face = { lid: .9, jaw: .15 };
}
/* where the body is drawn: k 0 lying in front of you on the ground, 1 over your left shoulder */
const OL119_SH = { up: .91, side: -.205, fwd: .21, lay: .75 };
function ol119ShoulderXform(k, D) {
  const y = P.yaw, fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y), H = (D && D.H ? D.H / 1.75 : 1);
  const carrier=bodyDims(playerDNA(),FAM.age);
  const side=OL119_SH.side*carrier.H/1.72,front=OL119_SH.fwd*H;
  const sx=P.x+rx*side+fx*front,sz=P.z+rz*side+fz*front,sy=P.y+OL119_SH.up*carrier.H*HSC;
  const gx = P.x + fx * OL119_SH.lay, gz = P.z + fz * OL119_SH.lay, gy = P.y + .02;
  const e = k * k * (3 - 2 * k), arc = Math.sin(Math.PI * Math.min(1, k * 1.15)) * .35;
  return { x: gx + (sx - gx) * e, y: gy + (sy - gy) * e + arc, z: gz + (sz - gz) * e, yaw: y + Math.PI, k: e };
}

/* ---------- 7. witnesses ----------
   The clip: the woman by the fountain walks off fast glancing back; after the lasso a woman in red freezes at the alley mouth and backs
   away; the second man in the alley freezes with his hands up near his chest and steps back before the knife comes to him. Anyone who sees
   a stabbing, a lasso or a hogtie close by: a startle (lean back, hands up toward the chest, the head snaps to it), then they back away or
   run, looking back over the shoulder as they go. The law's own witnesses still run to report as before; they get the look back too. */
function ol119Alarm(x, z, kind, src) {
  try { const now = ol119Now(); for (const e of ents) { if (!ol119Person(e) || e === src || e.hold63 || e.carried63 || e.v.sleeping || e.exV || e === P) continue; const d = Math.hypot(e.x - x, e.z - z); if (d > 20) continue;
      if (typeof lawLOS === 'function' && !lawLOS(e.x, e.y + 1.5, e.z, x, (src ? src.y : P.y) + 1.1, z)) continue; const R = OL119.wit.get(e); if (R && now - R.t0 < 6) { R.x = x; R.z = z; continue; }
      OL119.wit.set(e, { t0: now + Math.min(.35, d * .02), x, z, kind, fled: false, dur: 14 + Math.random() * 4, ph: Math.random() * 6 }); OL119.stat.reacts++; } } catch (_) {}
}
function ol119WitTick() { const now = ol119Now();
  for (const [e, R] of [...OL119.wit]) { if (!e || e.dead || !ents.includes(e) || now - R.t0 > R.dur || e.hold63 || e.carried63) { OL119.wit.delete(e); continue; }
    const u = now - R.t0; if (u < 0) continue;
    if (!R.fled && u > .85) { R.fled = true; try { const busy = (e.v.report && e.v.report.prog != null) || e.cop || e.brawl; if (!busy && typeof cbFlee === 'function') cbFlee(e, 12 + Math.random() * 4, 'fight'); } catch (_) {} } } }
function ol119WitPose(A, o, e, R, now) {
  const u = now - R.t0; if (u < 0) return false; const red = S.reduce ? .5 : 1;
  const face = Math.atan2(-(R.x - e.x), -(R.z - e.z)), turn = Math.max(-1.3, Math.min(1.3, ol119Ang(face - (e.yaw || 0)))), spd = o.spd || Math.hypot(e.vx || 0, e.vz || 0);
  if (u < .9) { /* the startle */ const k = Math.min(1, u / .14) * (u > .65 ? 1 - (u - .65) / .25 * .4 : 1) * red;
    A.T1[0] += (.22 - A.T1[0] * 0) * k * .9; A.H1[1] += turn * .7 * k; A.T1[1] += turn * .3 * k; A.H1[0] += .08 * k;
    A.la += (1.1 - A.la) * k; A.lf += (1.85 - A.lf) * k; A.lz += (.28 - A.lz) * k; A.ra += (1.05 - A.ra) * k; A.rf += (1.9 - A.rf) * k; A.rz += (-.28 - A.rz) * k; return true; }
  const fade = Math.max(0, Math.min(1, (R.dur - u) / 2)) * red;
  if (spd > 1.1) { /* running off, looking back over the shoulder every so often */ const lb = Math.pow(Math.max(0, Math.sin(u * 1.7 + R.ph)), 4) * fade, side = Math.sin(R.ph) > 0 ? 1 : -1;
    A.H1[1] += side * 1.25 * lb; A.T1[1] += side * .45 * lb; A.T1[0] -= .06 * fade; return true; }
  /* standing: frozen, hands up near the chest, watching it */ const k = Math.min(1, fade) * .85;
  A.H1[1] += turn * .75 * k; A.T1[1] += turn * .25 * k; A.T1[0] += .1 * k; A.la += (.9 - A.la) * k; A.lf += (1.9 - A.lf) * k; A.lz += (.22 - A.lz) * k; A.ra += (.85 - A.ra) * k; A.rf += (1.9 - A.rf) * k; A.rz += (-.22 - A.rz) * k; return true;
}

/* ---------- 8. the walk, for everyone ----------
   The clip's walk (Arthur and the townsfolk, 9 to 19 s, 26 to 31 s): a slight forward set of the chest, the arms hanging a little away
   from the body with soft elbows and the hands loose by the thighs, a steady head; running, the forearms come up and pump, the chest
   leans in, the shoulders roll a touch. On top of [WALK v119] (claudeA: weight shift, hip roll, arm swing), never over its exceptions. */
function ol119GaitSkip(o) { try { if (typeof wk119Skip === 'function' && wk119Skip(o)) return true; } catch (_) {} return !o || o.fight || o.carry63 || o.livingCarried63 || o.shoulder119 || o.lasso118 || o.bound63 || o.hold116 || o.ol119; }
function ol119Gait(A, dn, o, who) {
  if (S.walk119 === false || ol119GaitSkip(o) || !(A.m > .12)) return; try { if (who && typeof pk119Terrain === 'function') pk119Terrain(A, o, who); } catch (_) {} const run = typeof gait99RunAmt === 'function' ? gait99RunAmt(o.spd, A.m) : Math.max(0, Math.min(1, ((o.spd || 0) - 3) / 2.5));
  const fem = typeof wk119Fem === 'function' ? wk119Fem(dn) : false, k = Math.min(1, A.m), w = k * (1 - run), c = Math.cos(A.ph || 0);
  A.T1[0] -= (.05 * w + .16 * run * k); A.H1[0] += .03 * w + .1 * run * k;
  A.lz = (A.lz || 0) + (fem ? .02 : .07) * w; A.rz = (A.rz || 0) - (fem ? .02 : .07) * w;
  A.lf = Math.max(A.lf || 0, .28 * w + (1.25 + .2 * Math.max(0, c)) * run * k); A.rf = Math.max(A.rf || 0, .28 * w + (1.25 + .2 * Math.max(0, -c)) * run * k);
  if (run > 0) { A.T1[1] += Math.sin(A.ph || 0) * .08 * run * k; }
}
/* ---------- 10. parkour: vaults, climbs, ledge grabs, step-ups, scrambling, rolls (Jessie's GTA 6 clip, 27 Nov) ----------
   The clip (docs/ANIM-STUDY-v119.md part 3): a waist-high rail taken with a left-hand plant and both legs swinging over (0.9 s); a 2 m
   wall: jump, both hands catch the top, the feet scramble on the face, the chest comes over, the right knee goes up onto it, stand
   (2.5 s); curbs and knee-high steps taken in stride; boulders walked with high knees and short steps; a low wall vaulted onto the
   sidewalk. Jessie's choices: ledges up to about 3 m like GTA (house walls up to about 4 m with a kick off the wall, so roofs are
   reachable: "You should be able to climb onto houses, lots of parkour"); press jump at it (LB / Space / the jump button), steps under
   knee height are automatic; steep hillsides are scrambled up slowly on hands and feet with stamina, too steep and you slide back.
   How: the jump press probes ahead of you (the walked surface: blocks and the smooth terrain alike, [TRAVERSAL v111]) for a face, its
   top, standing room on top and what lies beyond. A vault, a climb or a step is then a scripted move along a path through the obstacle's
   edge, with its own hand-made clip; gravity and collision wait until it lands, where the room was checked first. In the air, jump held
   into a ledge within reach grabs it. A hard landing with the stick held rolls and takes much less fall damage. */
const PK119 = { a: null, fx: null, jPrev: false, eat: false, stuck: 0, scr: null, slide: 0, airT: 0, stat: { vault: 0, climb: 0, step: 0, mantle: 0, wmantle: 0, grab: 0, roll: 0, scramble: 0, slide: 0 }, last: '' };
function pk119Blocked(x, y, z, hw, h) { try { return bodyBlocked111(x, y, z, hw, h, true); } catch (_) { return coll(x, y, z, hw, h); } }
function pk119Ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
function pk119Seg(u, a, b) { return pk119Ease((u - a) / Math.max(1e-4, b - a)); }
function pk119Stick() { let kx = 0, kz = 0; try { [kx, kz] = kbMove(); } catch (_) {} const ix = (inp.mx || 0) + kx, iz = (inp.mz || 0) + kz, m = Math.min(1, Math.hypot(ix, iz));
  if (m > .2) { const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), wx = -sy * iz + cy * ix, wz = -cy * iz - sy * ix, l = Math.hypot(wx, wz) || 1; return [wx / l, wz / l, m]; }
  const y = typeof BR119 !== 'undefined' && BR119.bodyYaw != null ? BR119.bodyYaw : P.yaw; return [-Math.sin(y), -Math.cos(y), 0]; }
function pk119Free() {
  try { if (!running || inMenu || bmOn || (typeof IN !== 'undefined' && IN.on) || P.flying || P.dead || (typeof riding === 'function' && riding())) return false;
    if (BODY63.carry || BODY63.phase || CB.grap || CB.choke || CB.ex || CB.td || CB.swing || OL119.heave || (typeof CAP64 !== 'undefined' && CAP64.phase)) return false;
    if (typeof LASSO118 !== 'undefined' && LASSO118.ph === 'held') return false; if (CINE84.on || CINE69.scene) return false; if (S.parkour119 === false) return false; } catch (_) { return false; }
  return true; }
/* what is in front: the face, its top, room to stand on it, how thick it is and where you would land beyond */
function pk119Probe(fx, fz, y0, maxH, reach) {
  const hw = P.hw || .27; let d = null;
  for (let s = hw + .03; s <= hw + (reach || .8); s += .05) { if (pk119Blocked(P.x + fx * s, y0 + .28, P.z + fz * s, .07, Math.min(1.2, maxH))) { d = s; break; } }
  if (d == null) return null;
  const px = P.x + fx * (d + .2), pz = P.z + fz * (d + .2); let top = null;
  for (let y = y0 + .15; y <= y0 + maxH + .05; y += .05) { if (!pk119Blocked(px, y, pz, .07, .05)) { top = y; break; } }
  if (top == null) return null;
  /* settle onto the exact surface (block tops are whole numbers, the terrain is a mesh) */
  for (let k = 0; k < 6 && top - .01 > y0 && !pk119Blocked(px, top - .01, pz, .07, .02); k++) top -= .01;
  const sup = typeof terrainSupport111 === 'function' ? terrainSupport111(px, pz, .07) : null; if (sup != null && Math.abs(sup - top) < .08) top = sup;
  const H = top - y0, lx = P.x + fx * (d + .45), lz = P.z + fz * (d + .45);
  let landY = top; const ls = typeof terrainSupport111 === 'function' ? terrainSupport111(lx, lz, hw) : null; if (ls != null && Math.abs(ls - top) < .35) landY = Math.max(top, ls);
  const stand = !pk119Blocked(lx, landY + .03, lz, hw, P.h || 1.75);
  /* the climber's own column on the way up (head room under an overhang) */
  const head = !pk119Blocked(P.x + fx * (d - hw - .02), y0 + 1.0, P.z + fz * (d - hw - .02), hw * .8, Math.max(.5, H + .7));
  let th = null; for (let s = d + .08; s <= d + 1.45; s += .07) { if (!pk119Blocked(P.x + fx * s, top - .1, P.z + fz * s, .07, .08)) { th = s - d; break; } }
  let far = null; if (th != null && th <= 1.25) { const bx = P.x + fx * (d + th + .42), bz = P.z + fz * (d + th + .42);
    for (let y = top + .05; y >= top - 3.4; y -= .05) { if (pk119Blocked(bx, y - .04, bz, hw * .8, .04)) { far = y; break; } }
    if (far != null && pk119Blocked(bx, far + .03, bz, hw, P.h || 1.75)) far = null; }
  return { d, top, H, stand, head, landY, th, far, fx, fz, x: P.x, y: y0, z: P.z };
}
/* the moves; each is a path [forward along f, up] over u in 0..1 from where you started */
const PK119_MOVES = {
  step: { dur: H => .3 + .12 * H, path(u, p) { const L = p.d + .38; return [L * pk119Ease(u), p.H * pk119Seg(u, 0, .62)]; } },
  mantle: { dur: H => .55 + .14 * H, path(u, p) { const L = p.d + .42, f = u < .3 ? (p.d - .3) * pk119Seg(u, 0, .3) : (p.d - .3) + (L - p.d + .3) * pk119Seg(u, .45, 1); return [f, p.H * pk119Seg(u, .14, .66)]; } },
  vault: { dur: () => .82, path(u, p) { const L = p.d + p.th + .45, land = p.far - p.y; let f, up;
      if (u < .22) { f = (p.d - .25) * pk119Seg(u, 0, .22); up = p.H * .45 * pk119Seg(u, 0, .22); }
      else if (u < .58) { const k = pk119Seg(u, .22, .58); f = (p.d - .25) + (p.th * .5 + .25) * k; up = p.H * .45 + (p.H + .12 - p.H * .45) * Math.sin(k * Math.PI / 2); }
      else { const k = (u - .58) / .42; f = p.d + p.th * .5 + (L - p.d - p.th * .5) * pk119Ease(k); up = (p.H + .12) + (land - p.H - .12) * (k * k); }
      return [f, up]; } },
  climb: { dur: H => 1.3 + .3 * Math.max(0, H - 1.3), path(u, p) { const L = p.d + .45, hang = Math.max(0, p.H - 2.05), wall = p.d - .32;
      if (u < .14) return [wall * pk119Seg(u, 0, .14), hang * pk119Seg(u, .02, .14)];
      if (u < .42) return [wall, hang + .12 * pk119Seg(u, .14, .42)];
      if (u < .68) return [wall + .2 * pk119Seg(u, .42, .68), hang + .12 + (p.H - .62 - hang - .12) * pk119Seg(u, .42, .68)];
      if (u < .86) return [wall + .2 + (p.d + .14 - wall - .2) * pk119Seg(u, .68, .86), (p.H - .62) + (.6) * pk119Seg(u, .68, .86)];
      return [p.d + .14 + (L - p.d - .14) * pk119Seg(u, .86, 1), p.H - .02 + .02 * pk119Seg(u, .86, 1)]; } },
  wmantle: { dur: H => .9 + .15 * Math.max(0, H), path(u, p) { const L = p.d + .42, wall = Math.max(0, p.d - .3); return [u < .55 ? wall * pk119Seg(u, 0, .25) : wall + (L - wall) * pk119Seg(u, .55, 1), p.H * pk119Seg(u, .18, .78)]; } }
};
PK119_MOVES.grab = PK119_MOVES.climb;
function pk119Start(kind, p) {
  const M = PK119_MOVES[kind]; PK119.a = { kind, p, t: 0, dur: M.dur(Math.max(0, p.H)), M, yaw: Math.atan2(-p.fx, -p.fz) }; PK119.stat[kind] = (PK119.stat[kind] || 0) + 1; PK119.last = kind;
  P.vx = P.vy = P.vz = 0; PK119.eat = true;
  try { if (kind === 'climb' || kind === 'grab' || kind === 'wmantle') { if (!isCreative()) P.stam = Math.max(0, P.stam - (kind === 'wmantle' ? 8 : 10 + 3 * Math.max(0, p.H - 1.5))); CBS.grunt(); } else if (kind === 'vault' || kind === 'mantle') { try { sfx.step(); } catch (_) {} } } catch (_) {}
  try { if (PAD.on) rumble(.12, .18, 70); } catch (_) {}
  return true;
}
function pk119Tick(dt) { const A = PK119.a; if (!A) return false; A.t += dt; const u = Math.min(1, A.t / A.dur), p = A.p, q = A.M.path(u, p);
  P.x = p.x + p.fx * q[0]; P.z = p.z + p.fz * q[0]; P.y = p.y + q[1]; P.vx = P.vy = P.vz = 0; P.onGround = false;
  try { P.inWater = waterAt(P.x, P.y + .5, P.z); P.headWater = waterAt(P.x, P.y + P.eye, P.z); } catch (_) {}
  if (u >= 1) { PK119.a = null; P.onGround = true; P.vy = 0; const f = pk119Stick(); if (f[2] > .3 && A.kind !== 'climb' && A.kind !== 'grab') { P.vx = f[0] * 2.2; P.vz = f[1] * 2.2; } }
  return true; }
/* jump pressed on the ground: vault, climb or step onto what is in front, else an ordinary jump */
function pk119OnJump() {
  if (!pk119Free() || !P.onGround || P.inWater) return false; const f = pk119Stick(); const p = pk119Probe(f[0], f[1], P.y, 4.3, f[2] > .3 ? 1.2 : .8); if (!p || p.H < .28 || !p.head) return false;
  if (p.H <= 1.4) { const thin = p.th != null && p.th <= 1.22 && p.far != null && p.far - P.y < p.H - .2 && p.far - P.y > -3.2;
    if (thin && (f[2] > .3 || !p.stand)) return pk119Start('vault', p); if (p.stand) return pk119Start(p.H <= .72 ? 'step' : 'mantle', p); return false; }
  if (p.stand) return pk119Start('climb', p); return false;
}
/* in the air, jump held into a ledge within reach of the hands: grab it and climb up */
function pk119AirGrab() {
  if (!pk119Free() || P.onGround || P.inWater || P.vy > 3) return false; const f = pk119Stick(); if (f[2] < .3) return false; const p = pk119Probe(f[0], f[1], P.y, 2.3);
  if (!p || !p.stand || !p.head || p.H < .9 || p.d > (P.hw || .27) + .55) return false; return pk119Start('grab', p);
}
/* swimming at a ledge: rise (jump) into it and haul out with the arms (replaces the jump-out in [SWIM v119]) */
function pk119WaterOut(pressed) {
  if (!(typeof SW119 !== 'undefined' && (SW119.swim || SW119.wade)) || !running || inMenu || P.flying) return false; if (S.parkour119 === false) return false;
  const f = pk119Stick(); if (f[2] < .3 && !pressed) return false; const surf = SW119.surf != null ? SW119.surf : P.y + 1.2;
  /* 2.55 m above the surface: a plank pier and a stone quay, not a high bridge you swim under */
  const p = pk119Probe(f[0], f[1], P.y, 3.4); if (!p || !p.stand || p.top - surf > 2.55 || p.top < surf - .3 || p.H < .4) return false; return pk119Start('wmantle', p);
}
/* the knee-high step, taken without a press while you walk into it; with the auto jump setting on, a one-block ledge is mantled the same way */
function pk119AutoStep(dt) {
  if (!pk119Free() || !P.onGround || P.inWater || !(P.hitX || P.hitZ)) { PK119.stuck = 0; return false; } const f = pk119Stick(); if (f[2] < .35) { PK119.stuck = 0; return false; }
  PK119.stuck += dt; const p = pk119Probe(f[0], f[1], P.y, 1.12); if (!p || !p.stand || !p.head || p.H < .28) return false;
  if (p.H <= .72) return pk119Start('step', p); if ((S.autojump || PK119.stuck > .45) && p.H <= 1.08) return pk119Start('mantle', p); return false;
}
/* steep natural slopes: scramble up on hands and feet; too steep, or out of breath, and you slide back */
function pk119Scramble(dt) {
  PK119.scr = null; if (!pk119Free() || P.inWater || !(P.hitX || P.hitZ) || !P.onGround) return false; const f = pk119Stick(); if (f[2] < .4) return false;
  if (typeof terrainPoint111 !== 'function' || terrainPoint111(P.x + f[0] * .5, P.z + f[1] * .5) === null) return false;
  if (!isCreative() && P.stam < 2) { PK119.slide = .5; return false; }
  const sp = .95 * dt, nx = P.x + f[0] * sp, nz = P.z + f[1] * sp, top = terrainSupport111(nx, nz, P.hw); if (top == null) return false;
  const rise = top - P.y; if (rise <= 0 || rise > sp * 4.2) return false; /* a sheer face is a climb, not a scramble */
  if (pk119Blocked(nx, top + .0001, nz, P.hw, P.h)) return false;
  P.x = nx; P.z = nz; P.y = top + .0001; P.onGround = true; P.vy = 0; if (!isCreative()) P.stam = Math.max(0, P.stam - 9 * dt);
  PK119.scr = { ph: ((PK119.scr && PK119.scr.ph) || 0) }; PK119.scrPh = (PK119.scrPh || 0) + dt * 1.6; PK119.scrT = ol119Now(); PK119.stat.scramble += dt; return true;
}
// The canoe landing and the sliding body need the same gradient. Sample
// the rendered surface around the feet, even at the edge of a voxel.
function pk119Grade(x,z,out){
  const c=terrainPoint111(x,z);if(c===null)return null;
  const e=.3,dx=((terrainPoint111(x+e,z)??c)-(terrainPoint111(x-e,z)??c))/(2*e);
  const dz=((terrainPoint111(x,z+e)??c)-(terrainPoint111(x,z-e)??c))/(2*e);
  if(out){out.gx=dx;out.gz=dz}
  return Math.hypot(dx,dz);
}
function pk119Slide(dt) {
  if (!P.onGround || P.inWater || !pk119Free() || typeof terrainPoint111 !== 'function') { PK119.slide = Math.max(0, PK119.slide - dt); return; }
  const g=pk119Grade(P.x,P.z,PK119);
  if(g===null){PK119.slide=Math.max(0,PK119.slide-dt);return}
  const scrambling = PK119.scrT && ol119Now() - PK119.scrT < .2;
  if (g > 2.3 && !scrambling) PK119.slide = Math.min(1, PK119.slide + dt * 3);
  if (PK119.slide <= 0) return; PK119.slide = Math.max(0, PK119.slide - dt * (g > 2.3 ? 0 : 2)); if (g < .3) return;
  const sp = 2.6 * dt * Math.min(1, PK119.slide * 2), nx = P.x - PK119.gx / g * sp, nz = P.z - PK119.gz / g * sp, top = terrainSupport111(nx, nz, P.hw);
  if (top != null && top < P.y + .02 && !pk119Blocked(nx, top + .0001, nz, P.hw, P.h)) { P.x = nx; P.z = nz; P.y = top + .0001; PK119.stat.slide += dt; PK119.slideT = ol119Now(); }
}
/* the movement itself: the scripted move replaces a frame of walking; otherwise walking runs and the checks follow it */
{ const old = updatePlayer; updatePlayer = function (dt) {
    const j = !!(inp.jump || keys.Space), pressed = j && !PK119.jPrev; PK119.jPrev = j; if (!j) PK119.eat = false;
    try { if (PK119.a) { pk119Tick(dt); return; }
      if (pressed) { if (pk119WaterOut(true)) return; if (pk119OnJump()) return; }
      else if (j && !P.onGround && PK119.airT > .08 && pk119AirGrab()) return;
      if (typeof SW119 !== 'undefined' && (SW119.swim || SW119.wade) && pk119WaterOut(false) && PK119.a) return; } catch (err) { try { logErr(err && err.message, 'pk119'); } catch (_) {} }
    const ks = keys.Space, ij = inp.jump, vy0 = P.vy || 0, g0 = P.onGround; if (PK119.eat) { keys.Space = false; inp.jump = false; }
    try { pk119DodgeEdge(); } catch (_) {}
    let r; try { r = old.apply(this, arguments); } finally { if (PK119.eat) { keys.Space = ks; inp.jump = ij; } }
    try { pk119Bump(); } catch (_) {}
    try { if (!g0 && P.onGround && vy0 < -9 && !P.inWater && !(PK119.fx && PK119.fx.kind === 'roll')) PK119.fx = { kind: 'land', t: 0, dur: vy0 < -13 ? .55 : .38 };
      PK119.airT = P.onGround ? 0 : PK119.airT + dt; if (!PK119.a) { if (!pk119AutoStep(dt)) pk119Scramble(dt); pk119Slide(dt); } } catch (err) { try { logErr(err && err.message, 'pk119b'); } catch (_) {} }
    return r; }; }
/* you no longer walk through people (playthrough 119.2: walking up to Ivo the player stood inside him): a soft push keeps you
   just outside anyone standing, so a crowd bumps you like it does in GTA; people down on the ground, held, or in a grab, tackle,
   stab or carry are left alone */
/* a step aside stops at a drop (playthrough 119.2: three step-asides in Ivo's test carried you off the lane, 2.5 m down into a bush
   by the stream); like GTA and RDR2 the dodge plays but you keep your footing at the edge */
function pk119DodgeEdge() {
  const d = CB.dodge; if (!d || d.t >= .22 || !P.onGround || P.inWater) return;
  const hw = P.hw || .27;
  for (const s of [hw + .25, hw + .6]) { const px = P.x + d.x * s, pz = P.z + d.z * s; let floor = false;
    for (let y = P.y + .35; y >= P.y - 1.1; y -= .1) { if (pk119Blocked(px, y, pz, .07, .05)) { floor = true; break; } }
    if (!floor) { P.vx = 0; P.vz = 0; d.t = Math.max(d.t, .22); PK119.stat.edge = (PK119.stat.edge || 0) + 1; try { if (typeof tk119Spar === 'function') tk119Spar('edge'); } catch (_) {} return; } }
}
function pk119Bump() {
  if (HH.islandNight?.active) return; // The frozen daytime cast is replaced by staged actors.
  if (!running || P.flying || P.riding || PK119.a) return; try { if (CB.ex || CB.grap || CB.choke || CB.td || BODY63.phase || (typeof BR119 !== 'undefined' && BR119.tk) || (typeof lisScene78 === 'function' && lisScene78())) return; } catch (_) {}
  const hw = P.hw || .27;
  for (const e of ents) { if (!e || e === P || e.dead || e.hidden || e.carried63 || e.mount || e.onHorse72 || !e.v || e._dyT !== undefined) continue;
    if (e.hold63 || e.knT > 0 || e.down72 || (e.brawl && e.brawl.ko > 0) || e.exV) continue; if (Math.abs((e.y || 0) - P.y) > 1.2) continue;
    const dx = P.x - e.x, dz = P.z - e.z, dd = dx * dx + dz * dz, r = hw + Math.max(.2, ((e.def && e.def.w) || .55) * .45); if (dd >= r * r || dd < 1e-8) continue;
    const d = Math.sqrt(dd), k = Math.min(1, (r - d) / r) * .5 + .5, nx = P.x + dx / d * (r - d) * k, nz = P.z + dz / d * (r - d) * k;
    if (!pk119Blocked(nx, P.y + .02, nz, hw, P.h || 1.75)) { P.x = nx; P.z = nz; } }
}
/* a hard landing with the stick held is a roll: most of the fall damage goes */
{ const old = damagePlayer; damagePlayer = function (n, src) { try { if (src === 'fall' && !HH.softLanding16?.done && S.parkour119 !== false && pk119Stick()[2] > .3 && !P.inWater) { n *= .35; PK119.fx = { kind: 'roll', t: 0, dur: .72 }; PK119.stat.roll++; } } catch (_) {} return old.apply(this, arguments); }; }
/* the clips (u from 0 to 1 across the move) */
const PK_N = { y: 0, pp: 0, py: 0, pr: 0, tp: -.06, ty: 0, tr: 0, hp: 0, hy: 0, la: .15, lf: .35, lz: .1, ra: .15, rf: .35, rz: -.1, L: [.1, -.15, -.05, -.12] };
an119Def('pkStep', [[0, PK_N], [.35, { tp: -.14, la: .4, lf: .45, ra: -.2, rf: .3, L: [1.15, -1.5, -.15, -.2] }], [.7, { tp: -.16, la: -.1, ra: .35, L: [.35, -.4, .3, -.85] }], [1, PK_N]]);
an119Def('pkMantle', [[0, { tp: -.12, la: .9, lf: .4, ra: .9, rf: .4, L: [.3, -.4, 0, -.2] }],
  [.25, { tp: -.42, hp: .12, la: 1.15, lf: .3, ra: 1.15, rf: .3, L: [.7, -.9, .2, -.4] }],
  [.5, { tp: -.55, hp: .05, la: .35, lf: .15, ra: .35, rf: .15, L: [.3, -.4, 1.4, -1.9] }],
  [.75, { y: -.15, tp: -.35, la: .2, lf: .3, ra: .2, rf: .3, L: [.9, -1.3, 1.1, -1.6] }], [1, PK_N]]);
/* the side vault: the left hand plants, the body turns side-on over it, both legs tucked and swung over together, a crouched landing */
an119Def('pkVault', [[0, { tp: -.18, la: .85, lf: .4, lz: .1, ra: .3, rf: .6, L: [.5, -.6, -.2, -.3] }],
  [.25, { y: .05, py: -.35, pr: .35, tp: -.42, ty: -.3, tr: .25, hp: .05, la: .55, lf: .05, lz: .4, ra: .9, rf: .7, rz: -.6, L: [1.4, -1.75, 1.5, -1.85] }],
  [.5, { py: -.7, pr: .55, tp: -.25, ty: -.35, tr: .35, la: .4, lf: .05, lz: .5, ra: 1.1, rf: .4, rz: -1.0, L: [1.3, -.75, 1.4, -.9] }],
  [.78, { y: -.18, py: -.1, pr: 0, tp: -.32, ty: -.15, tr: .1, la: .6, lf: .5, lz: .2, ra: .7, rf: .6, rz: -.3, L: [.8, -1.2, .45, -.9] }], [1, PK_N]]);
/* the climb: crouch, spring, both hands catch the top, feet scramble on the face, pull with the elbows bending, chest over, the right knee
   up onto the top, the left foot under, stand */
an119Def('pkClimb', [[0, { y: -.12, tp: -.15, hp: .25, la: .2, lf: .4, ra: .2, rf: .4, L: [.7, -1.0, .5, -.9] }],
  [.1, { y: 0, tp: .12, hp: .45, la: 2.95, lf: .15, lz: .12, ra: 2.95, rf: .15, rz: -.12, L: [.25, -.35, .05, -.15] }],
  [.22, { tp: .05, hp: .3, la: 2.85, lf: .35, ra: 2.85, rf: .35, L: [1.0, -1.4, .2, -.5] }],
  [.34, { la: 2.75, lf: .6, ra: 2.8, rf: .55, L: [.3, -.6, 1.05, -1.45] }],
  [.46, { tp: -.05, hp: .2, la: 2.3, lf: 1.5, ra: 2.3, rf: 1.5, L: [.9, -1.3, .4, -.8] }],
  [.6, { tp: -.4, hp: -.05, la: 1.1, lf: 1.9, lz: .3, ra: 1.1, rf: 1.9, rz: -.3, L: [.5, -.9, .9, -1.3] }],
  [.7, { tp: -.55, hp: -.15, la: .35, lf: .6, lz: .15, ra: .35, rf: .6, rz: -.15, L: [.3, -.5, 1.5, -2.1] }],
  [.82, { y: -.25, tp: -.4, la: .3, lf: .5, ra: .25, rf: .45, L: [.7, -1.2, 1.3, -2.2] }],
  [.92, { y: -.12, tp: -.25, la: .25, lf: .4, ra: .2, rf: .4, L: [1.0, -1.3, .4, -.7] }], [1, PK_N]]);
/* the tall wall: one kick off the face before the hands reach the top */
an119Def('pkKick', [[0, { y: -.15, tp: -.2, la: .1, lf: .5, ra: .3, rf: .5, L: [.8, -1.1, .4, -.8] }], [.5, { y: 0, tp: .05, hp: .4, la: 2.2, lf: .4, ra: 2.5, rf: .3, L: [1.4, -1.3, -.2, -.3] }], [1, { tp: .12, hp: .45, la: 2.95, lf: .15, ra: 2.95, rf: .15, L: [.25, -.35, .05, -.15] }]]);
/* hauling out of the water: forearms onto the edge, a press, a knee up, stand */
an119Def('pkWMantle', [[0, { tp: -.3, hp: .3, la: 2.4, lf: .4, ra: 2.4, rf: .4, L: [-.2, -.4, -.2, -.4] }],
  [.3, { tp: -.2, la: 1.6, lf: 1.7, ra: 1.6, rf: 1.7, L: [.2, -.6, .4, -.8] }],
  [.55, { tp: -.55, la: .4, lf: .2, ra: .4, rf: .2, L: [.4, -.7, 1.4, -2.0] }],
  [.8, { y: -.2, tp: -.35, la: .3, lf: .4, ra: .3, rf: .4, L: [.9, -1.3, 1.1, -1.8] }], [1, PK_N]]);
an119Def('pkRoll', [[0, { y: -.3, pp: -.3, tp: -.4, hp: -.5, la: 1.2, lf: .6, ra: 1.2, rf: .6, L: [1.4, -1.9, 1.4, -1.9] }],
  [.3, { y: -.72, pp: -2.2, tp: -.6, hp: -.7, la: 1.6, lf: 1.4, ra: 1.6, rf: 1.4, L: [1.8, -2.3, 1.8, -2.3] }],
  [.6, { y: -.62, pp: -4.4, tp: -.6, L: [1.7, -2.3, 1.7, -2.3] }],
  [.85, { y: -.3, pp: -6.0, tp: -.4, hp: -.2, la: .8, lf: .8, ra: .8, rf: .8, L: [1.2, -1.6, .6, -1.0] }],
  [1, { y: 0, pp: -6.283, tp: -.1, hp: 0, la: .2, lf: .4, ra: .2, rf: .4, L: [.2, -.3, -.1, -.2] }]]);
an119Def('pkScramble', [[0, { y: -.12, tp: -.62, hp: .38, la: 1.55, lf: .3, lz: .12, ra: .85, rf: .9, rz: -.12, L: [1.35, -1.6, .45, -.5] }],
  [.5, { la: .85, lf: .9, ra: 1.55, rf: .3, L: [.45, -.5, 1.35, -1.6] }], [1, { la: 1.55, lf: .3, ra: .85, rf: .9, L: [1.35, -1.6, .45, -.5] }]], { loop: true });
/* a drop off a wall: the knees take it, the hands come down and out, then up (clip 6, 42 to 44 s) */
an119Def('pkLand', [[0, { y: -.36, tp: -.38, hp: .1, la: .65, lf: .6, lz: .3, ra: .6, rf: .6, rz: -.3, L: [1.2, -1.65, 1.0, -1.45] }], [.45, { y: -.25, tp: -.3 }], [1, PK_N]]);
an119Def('pkSlide', [[0, { y: -.35, tp: .12, hp: .05, la: .7, lf: .5, lz: .5, ra: .7, rf: .5, rz: -.5, L: [1.2, -1.5, 1.35, -1.6] }]]);
/* into the water: the first moments of swimming lean forward with the arms reaching ahead */
an119Def('swimIn', [[0, { tp: -.35, hp: .25, la: 2.7, lf: .2, lz: .1, ra: 2.5, rf: .3, rz: -.1, L: [-.1, -.2, .3, -.5] }]]);
function pk119Pose(A, D, dn, o) {
  const a = PK119.a; if (a) { const u = Math.min(1, a.t / a.dur);
    if (a.kind === 'climb' && a.p.H > 3.05 && u < .14) { an119Apply(A, o, 'pkKick', u / .14, 1, dn, D); return true; }
    an119Apply(A, o, { step: 'pkStep', mantle: 'pkMantle', vault: 'pkVault', climb: 'pkClimb', grab: 'pkClimb', wmantle: 'pkWMantle' }[a.kind], a.kind === 'grab' ? .2 + u * .8 : u, 1, dn, D); return true; }
  const f = PK119.fx; if (f && f.kind === 'roll') { an119Apply(A, o, 'pkRoll', Math.min(1, f.t / f.dur), 1, dn, D); return true; }
  if (f && f.kind === 'land') { an119Apply(A, o, 'pkLand', Math.min(1, f.t / f.dur), 1, dn, D, false, (o.spd || 0) > 1.5 ? 'upper' : 'all'); return true; }
  const now = ol119Now(); if (PK119.scrT && now - PK119.scrT < .18) { an119Apply(A, o, 'pkScramble', (PK119.scrPh || 0) % 1, 1, dn, D); return true; }
  if (PK119.slideT && now - PK119.slideT < .15) { an119Apply(A, o, 'pkSlide', 0, 1, dn, D); A.T1[1] += Math.sin(now * 7) * .04; return true; }
  if (typeof SW119 !== 'undefined' && SW119.swim) { if (!PK119.swimT0) PK119.swimT0 = now; const k = now - PK119.swimT0; if (k < .8 && PK119.wadeT && PK119.swimT0 - PK119.wadeT < .6) { an119Apply(A, o, 'swimIn', 0, 1 - k / .8, dn, D, false, 'upper'); return true; } }
  else PK119.swimT0 = 0;
  if (typeof SW119 !== 'undefined' && SW119.wade) PK119.wadeT = now;
  return false;
}
HH.on('combatTick:before', function (dt) { try { const f = PK119.fx; if (f) { f.t += Math.min(.1, dt || 0); if (f.t >= f.dur) PK119.fx = null; } } catch (_) {} }, { id: 'combatTick@parkour119', owner: 'lead', order: 119 });

/* ---------- 11. walking the island: slopes, rocks and water, for everyone ----------
   Up a slope the chest leans in and the knees lift; down one the body sits back a little on softer knees with shorter steps; on rough
   rock the arms come out for balance. Wading (shin to waist deep) the knees come high, the arms lift out to the sides above the water, the
   body slows (the clip, 23 to 26.5 s). NPCs and you alike. */
function pk119Slope(x, z, vx, vz) { const s = Math.hypot(vx, vz); if (s < .3 || typeof terrainSupport111 !== 'function') return 0; const dx = vx / s, dz = vz / s;
  const a = terrainSupport111(x + dx * .45, z + dz * .45, .1), b = terrainSupport111(x - dx * .45, z - dz * .45, .1); if (a == null || b == null) return 0; return Math.max(-1.6, Math.min(1.6, (a - b) / .9)); }
function pk119Terrain(A, o, who) {
  if (!(A.m > .12) || S.walk119 === false) return; let x, z, vx, vz, wade = 0;
  if (who === P) { x = P.x; z = P.z; vx = P.vx || 0; vz = P.vz || 0; if (typeof SW119 !== 'undefined' && SW119.wade) wade = Math.max(0, Math.min(1, ((SW119.s || 0) - .2) / .85)); }
  else { x = who.x; z = who.z; vx = who.vx || 0; vz = who.vz || 0; try { if (waterAt(x, who.y + .35, z)) wade = waterAt(x, who.y + .85, z) ? .9 : .45; } catch (_) {} }
  const sl = pk119Slope(x, z, vx, vz), k = Math.min(1, A.m);
  if (sl > .05) { A.T1[0] -= .26 * sl * k; A.H1[0] += .1 * sl * k; A.legs[0] += .35 * sl * Math.max(0, A.legs[0] + .1) * k; A.legs[2] += .35 * sl * Math.max(0, A.legs[2] + .1) * k; A.legs[1] -= .25 * sl * k; A.legs[3] -= .25 * sl * k; }
  else if (sl < -.05) { const d = -sl; A.T1[0] += .1 * d * k; A.legs[1] -= .16 * d * k; A.legs[3] -= .16 * d * k; A.lz += .06 * d * k; A.rz -= .06 * d * k; }
  if (Math.abs(sl) > .55) { A.lz += .1 * k; A.rz -= .1 * k; A.lf = Math.max(A.lf, .5); A.rf = Math.max(A.rf, .5); }
  if (wade > 0) { const w = wade * k; A.legs[0] += .55 * w * Math.max(0, A.legs[0] + .15); A.legs[2] += .55 * w * Math.max(0, A.legs[2] + .15); A.legs[1] -= .4 * w; A.legs[3] -= .4 * w;
    A.la += (.55 - A.la) * w; A.ra += (.55 - A.ra) * w; A.lz += (.62 - A.lz) * w; A.rz += (-.62 - A.rz) * w; A.lf += (.75 - A.lf) * w; A.rf += (.75 - A.rf) * w; A.T1[0] -= .08 * w; A.T1[1] += Math.sin(A.ph || 0) * .1 * w; }
}
/* ---------- 12. the island has places for all of it (Jessie: "Make sure the world is suitable"; "it's an island full of hills and rocks
   lol and water too"; she chose: add features, keep the land) ----------
   Laid at world generation, on natural ground, away from the start clearing, trees and anything built:
   - rock outcrops on the hills: basalt knolls and tors of one to three metres, part of the walked terrain, so you scramble them, climb
     their faces and the ground shader paints their steep sides as rock ([GROUND v119]);
   - riprap on the shore: boulder banks running into the water, to wade in among and haul out onto;
   - paredes de piedra seca: Canarian dry-stone field walls, knee to waist high (step and vault), a few with a head-high stretch (climb);
   - bancales: stone-faced terraces on the slopes, a two or three metre wall with a level grassy terrace behind it (climb, drop, roll);
   - a stone quay at the shore nearest the start, a metre above the water (haul out from a swim), with a sand ramp beside it into the water.
   Only new worlds get them, and saves made with them keep them (feat119 in the save); an older save keeps its land exactly as it was. */
const PKW119 = { allow: true, placed: 0, log: [] };
{ const old = startGame; startGame = function (newMode, cont) { try { if (cont) { const sv = loadSave(); PKW119.allow = !!(sv && sv.feat119); } else PKW119.allow = true; } catch (_) { PKW119.allow = false; } return old.apply(this, arguments); }; }
{ const old = worldSnapshot63; worldSnapshot63 = function () { const r = old.apply(this, arguments); try { if (r && PKW119.placed) r.feat119 = 1; } catch (_) {} return r; }; }
function pkw119R(x, z, k) { return hash3(x, z, 700 + k, SEED); }
function pkw119Clear(x, z) {
  if (x < 6 || z < 6 || x >= SX - 6 || z >= SZ - 6) return false; const h = terrainHeights[x + z * SX]; if (!(h > 0 && h < SY - 8)) return false;
  if (HH.herShore16 && HH.herShore16.near(x, z)) return false;   /* Lisuna's bay is made whole already (055zzzzzzzm): a boulder bank here stood between her and the sea */
  const top = world[IDX(x, h, z)]; if (!(top === GRASS || top === DIRT || top === SAND || top === STONE)) return false;
  for (let y = h + 1; y <= Math.min(SY - 1, h + 5); y++) { const b = world[IDX(x, y, z)]; if (b && b !== WATER) return false; }
  if (typeof roadT !== 'undefined' && roadT[x + z * SX]) return false; return true; }
function pkw119Away(x, z, C, r) { return Math.hypot(x - C[0], z - C[1]) > r; }
function pkw119Raise(x, z, add, mat) { const i = x + z * SX, h = terrainHeights[i]; if (add <= 0) return; const nh = Math.min(SY - 9, h + add);
  for (let y = h; y <= nh; y++) world[IDX(x, y, z)] = y === nh ? mat : STONE; if (nh <= SEA) for (let y = nh + 1; y <= SEA; y++) world[IDX(x, y, z)] = WATER; terrainHeights[i] = nh; }
function pkw119Build() {
  PKW119.placed = 0; PKW119.log = []; const C = (() => { try { if (typeof spawn !== 'undefined' && spawn && Number.isFinite(spawn.x)) return [spawn.x, spawn.z]; } catch (_) {} return [SX / 2, SZ / 2]; })();
  const busy = new Uint8Array(SX * SZ), mark = (x, z) => { for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Z = z + dz; if (X >= 0 && Z >= 0 && X < SX && Z < SZ) busy[X + Z * SX] = 1; } };
  const free = (x, z) => pkw119Clear(x, z) && !busy[x + z * SX]; const touched = new Set(), touch = (x, z) => touched.add(x + z * SX);
  const slopeAt = (x, z) => { const h = terrainHeights[x + z * SX]; let m = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m = Math.max(m, Math.abs(terrainHeights[(x + dx) + (z + dz) * SX] - h)); return m; };
  const coast = (x, z) => { const h = terrainHeights[x + z * SX]; if (h < SEA - 1 || h > SEA + 2) return false; for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (get(x + dx, SEA, z + dz) === WATER) return true; return false; };
  /* 1. outcrops on the hills, 2. riprap on the shore */
  let out = 0, rip = 0;
  for (let n = 0; n < 9000 && (out < 46 || rip < 28); n++) {
    const x = 8 + Math.floor(pkw119R(n, 1, 1) * (SX - 16)), z = 8 + Math.floor(pkw119R(n, 2, 2) * (SZ - 16)); if (!free(x, z) || !pkw119Away(x, z, C, 34)) continue;
    const h = terrainHeights[x + z * SX], shore = coast(x, z); if (!shore && (h <= SEA + 2 || out >= 46)) continue; if (shore && rip >= 28) continue; if (!shore && slopeAt(x, z) < 1 && pkw119R(x, z, 3) > .35) continue;
    const r = shore ? 2.2 + pkw119R(x, z, 4) * 2.2 : 1.6 + pkw119R(x, z, 4) * 2.4, hi = shore ? 1 + Math.floor(pkw119R(x, z, 5) * 2.4) : 1 + Math.floor(pkw119R(x, z, 5) * 3.2);
    const R = Math.ceil(r) + 1; let ok = true; for (let dz = -R; dz <= R && ok; dz++) for (let dx = -R; dx <= R; dx++) { const X = x + dx, Z = z + dz; if (Math.hypot(dx, dz) > r + .5) continue; if (busy[X + Z * SX]) { ok = false; break; } }
    if (!ok) continue; const sx = (pkw119R(x, z, 6) - .5) * 1.2, sz = (pkw119R(x, z, 7) - .5) * 1.2;
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const X = x + dx, Z = z + dz; const d = Math.hypot(dx + sx * dz * .3, dz + sz * dx * .3) / r; if (d > 1) continue;
      if (!pkw119Clear(X, Z) && !(shore && get(X, terrainHeights[X + Z * SX] + 1, Z) === WATER)) continue;
      const bumpy = (pkw119R(X, Z, 8) - .5) * .9, add = Math.round(hi * (1 - d * d) + bumpy); if (add <= 0) continue;
      pkw119Raise(X, Z, add, STONE); touch(X, Z); }
    mark(x, z); for (let dz = -R; dz <= R; dz += 2) for (let dx = -R; dx <= R; dx += 2) mark(x + dx, z + dz);
    if (shore) rip++; else out++; PKW119.log.push([shore ? 'riprap' : 'outcrop', x, z, hi]);
  }
  /* 3. dry-stone walls */
  const COB = BID.cobble; let walls = 0;
  for (let n = 0; n < 4000 && walls < 18; n++) {
    const x = 8 + Math.floor(pkw119R(n, 11, 1) * (SX - 16)), z = 8 + Math.floor(pkw119R(n, 12, 2) * (SZ - 16)); if (!free(x, z) || !pkw119Away(x, z, C, 40)) continue;
    const h0 = terrainHeights[x + z * SX]; if (h0 <= SEA + 2 || slopeAt(x, z) > 1) continue;
    const dir = [[1, 0], [0, 1], [1, 1], [1, -1]][Math.floor(pkw119R(x, z, 13) * 4)], len = 7 + Math.floor(pkw119R(x, z, 14) * 9), tall = pkw119R(x, z, 15) < .3, gap = 2 + Math.floor(pkw119R(x, z, 16) * (len - 4));
    const cells = []; for (let k = 0; k < len; k++) { const X = x + dir[0] * k, Z = z + dir[1] * k; if (!free(X, Z)) break; cells.push([X, Z, k]); } if (cells.length < 6) continue;
    for (const [X, Z, k] of cells) { if (k === gap) continue; const h = terrainHeights[X + Z * SX], up = tall && k > 1 && k < cells.length - 2 ? 2 : 1; for (let y = 1; y <= up; y++) world[IDX(X, h + y, Z)] = COB; touch(X, Z); }
    for (const [X, Z] of cells) mark(X, Z); walls++; PKW119.log.push(['wall', x, z, cells.length, tall ? 2 : 1]);
  }
  /* 4. terraces: a stone face along the contour with level ground behind it */
  let ter = 0;
  for (let n = 0; n < 5000 && ter < 9; n++) {
    const x = 10 + Math.floor(pkw119R(n, 21, 1) * (SX - 20)), z = 10 + Math.floor(pkw119R(n, 22, 2) * (SZ - 20)); if (!free(x, z) || !pkw119Away(x, z, C, 40)) continue;
    const h0 = terrainHeights[x + z * SX]; if (h0 <= SEA + 3) continue; const gx = terrainHeights[(x + 1) + z * SX] - terrainHeights[(x - 1) + z * SX], gz = terrainHeights[x + (z + 1) * SX] - terrainHeights[x + (z - 1) * SX];
    if (Math.hypot(gx, gz) < 1) continue; const ux = Math.abs(gx) >= Math.abs(gz) ? Math.sign(gx) : 0, uz = ux ? 0 : Math.sign(gz), ax = uz ? 1 : 0, az = ux ? 1 : 0; /* uphill u, along the contour a */
    const wallH = 2 + (pkw119R(x, z, 23) < .45 ? 1 : 0), lvl = h0 + wallH, len = 6 + Math.floor(pkw119R(x, z, 24) * 5), half = Math.floor(len / 2); let ok = true;
    for (let k = -half; k <= half && ok; k++) for (let r = 0; r <= 4; r++) { const X = x + ax * k + ux * r, Z = z + az * k + uz * r; if (!free(X, Z)) { ok = false; break; } if (terrainHeights[X + Z * SX] > lvl + 1) { ok = false; break; } }
    if (!ok) continue;
    /* nobody walls up a cliff: where the ground falls away below it the terrace ends, and what would be left of it must still be a terrace (31 Dec 2026: a slab of masonry seven metres high stood on the beach by the
       south rocks). Its place stays taken either way, so nothing else on the island moves */
    let fit = 0; for (let k = -half; k <= half; k++) { const q = lvl - terrainHeights[(x + ax * k) + (z + az * k) * SX]; if (q > 0 && q <= 3) fit++; }
    if (fit >= 5) for (let k = -half; k <= half; k++) { const X = x + ax * k, Z = z + az * k, h = terrainHeights[X + Z * SX]; if (lvl - h > 3) continue; for (let y = h + 1; y <= lvl; y++) world[IDX(X, y, Z)] = COB; touch(X, Z);
      for (let r = 1; r <= 4; r++) { const X2 = X + ux * r, Z2 = Z + uz * r, i2 = X2 + Z2 * SX, h2 = terrainHeights[i2]; if (h2 < lvl) { for (let y = h2; y <= lvl; y++) world[IDX(X2, y, Z2)] = y === lvl ? GRASS : DIRT; terrainHeights[i2] = lvl; } touch(X2, Z2); } }
    for (let k = -half - 1; k <= half + 1; k++) for (let r = -1; r <= 5; r++) mark(x + ax * k + ux * r, z + az * k + uz * r); ter++; PKW119.log.push(['terrace', x, z, wallH]);
  }
  /* 5. the quay and the sand ramp beside it, at the shore nearest the start */
  let best = null, bd = 1e9; for (let z = 8; z < SZ - 8; z += 2) for (let x = 8; x < SX - 8; x += 2) { const h = terrainHeights[x + z * SX]; if (h < SEA + 1 || h > SEA + 3 || busy[x + z * SX] || HH.herShore16 && HH.herShore16.near(x, z)) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let deep = true; for (let k = 2; k <= 7; k++) { const X = x + dx * k, Z = z + dz * k; if (X < 4 || Z < 4 || X >= SX - 4 || Z >= SZ - 4 || terrainHeights[X + Z * SX] > SEA - 1) { deep = false; break; } }
      if (!deep) continue; const d = Math.hypot(x - C[0], z - C[1]); if (d > 30 && d < bd) { bd = d; best = [x, z, dx, dz]; } } }
  if (best) { const [x, z, dx, dz] = best, ax = dz ? 1 : 0, az = dx ? 1 : 0, SB = BID.stone_brick || COB;
    for (let k = 0; k <= 6; k++) for (let w = -1; w <= 1; w++) { const X = x + dx * k + ax * w, Z = z + dz * k + az * w, i = X + Z * SX, h = terrainHeights[i]; for (let y = Math.max(1, h - 1); y <= SEA + 1; y++) world[IDX(X, y, Z)] = SB; terrainHeights[i] = Math.max(h, SEA + 1); touch(X, Z); }
    for (let k = 0; k <= 7; k++) for (let w = 3; w <= 5; w++) { const X = x + dx * k + ax * w, Z = z + dz * k + az * w, i = X + Z * SX; if (X < 4 || Z < 4 || X >= SX - 4 || Z >= SZ - 4) continue; const h = terrainHeights[i], want = Math.max(SEA - 3, SEA + 1 - k);
      if (k > 0 && Math.abs(h - want) > 4) continue; for (let y = 1; y <= Math.max(h, want) + 1; y++) { const b = y <= want ? (y === want ? SAND : STONE) : (y <= SEA ? WATER : AIR); if (y > want && get(X, y, Z) !== WATER && y > SEA) world[IDX(X, y, Z)] = AIR; else world[IDX(X, y, Z)] = b; }
      terrainHeights[i] = want; touch(X, Z); }
    PKW119.log.push(['quay', x, z, dx, dz]); }
  for (const i of touched) recalcCol(i % SX, (i / SX) | 0);
  PKW119.placed = touched.size; try { worldVer++; } catch (_) {}
}
{ const old = generate; generate = function (seed) { const r = old.apply(this, arguments); try { if (PKW119.allow) pkw119Build(); else PKW119.placed = 0; } catch (err) { PKW119.err = String(err && err.message || err); } return r; }; }
/* ---------- the wiring: timings, poses, the carried body, facing, ticks ---------- */
/* the tie takes 3.6 s and the lift 1.3 s (the heave onto the shoulder plays after it, 0.8 s) */
{ const old = beginLiving63; beginLiving63 = function (e, kind) { const r = old.apply(this, arguments);
    try { if (r && CARRY63.task && CARRY63.task.e === e) { const dur = kind === 'bind' ? 3.6 : kind === 'lift' ? 1.3 : null; if (dur) { CARRY63.task.dur = dur; BODY63.dur = dur; }
        if (kind === 'bind') { OL119.tie = { e, x0: P.x, z0: P.z, t: 0 }; OL119.stat.ties++; } if (kind === 'lift') OL119.stat.lifts++; } } catch (_) {}
    return r; }; }
{ const old = beginBodyLift63; beginBodyLift63 = function (p) { const r = old.apply(this, arguments); try { if (r && BODY63.phase === 'lift') { BODY63.dur = 1.3; OL119.stat.lifts++; } } catch (_) {} return r; }; }
/* the body stays on the ground while you get under it (third person); the heave is drawn from the shoulder transform */
HH.on('drawProps:before', function () { try { if (BODY63.phase === 'lift' && BODY63.target && thirdPerson63() && S.carry119 !== false) BODY63.target.lift63 = 0; } catch (_) {} }, { id: 'drawProps@outlaw119', owner: 'lead', order: 119 });
/* while the heave plays you stand still */
{ const old = updatePlayer; updatePlayer = function (dt) { if (!OL119.heave) return old.apply(this, arguments); const x = inp.mx, z = inp.mz; inp.mx = inp.mz = 0; P.vx = P.vz = 0; try { return old.apply(this, arguments); } finally { inp.mx = x; inp.mz = z; } }; }
function ol119Phase() { const ph = BODY63.phase, k = ph ? Math.max(0, Math.min(1, BODY63.t / (BODY63.dur || 1))) : 1; return { ph, k }; }
/* the carried body, third person: over the left shoulder; first person keeps the old carry in your arms */
{ const old = carryWorld63; carryWorld63 = function (d, L) {
    if (S.carry119 === false || !thirdPerson63()) return old.apply(this, arguments); const { ph, k } = ol119Phase(); if (ph === 'bury' || ph === 'grave116') return old.apply(this, arguments);
    let s = 1; if (OL119.heave) s = Math.max(0, Math.min(1, OL119.heave.t / OL119.heave.dur * 1.25)); if (ph === 'lower') s = 1 - Math.max(0, Math.min(1, (k * 1.3 - .2) / .65));
    let X; try { const D = meshFor(d.bodyDNA63, d.bodyAge63, 'everyday', null).D; X = ol119ShoulderXform(s, D); } catch (_) { X = ol119ShoulderXform(s, null); }
    /* setting down: the last part goes to where the body will be laid */
    if (ph === 'lower' && OL119.set) { const u = 1 - s; X.x += (OL119.set.x - X.x) * u * u; X.z += (OL119.set.z - X.z) * u * u; }
    const awake = !!(d.living63 && !d.ko118 && !(d.asleep)), o = { shoulder119: { awake, s }, corpse63: !d.living63, livingCarried63: d.living63 ? d : null, bound63: !!d.bound63, fight: { st: 'die', k: 1 } };
    if (s < .04 && ph === 'lower') { o.shoulder119 = null; return drawHumanMesh(d.bodyDNA63, d.bodyAge63, 'everyday', null, X.x, P.y + .02, X.z, P.yaw + Math.PI / 2, 0, 0, cbNow(), { fight: { st: 'die', k: 1 }, corpse63: !d.living63, livingCarried63: d.living63 ? d : null, bound63: !!d.bound63 }, L); }
    return drawHumanMesh(d.bodyDNA63, d.bodyAge63, 'everyday', null, X.x, X.y, X.z, X.yaw, 0, 0, cbNow(), o, L); }; }
/* a living person being lifted stays on the ground until the heave (third person): the old lift slid them up into your arms */
{ const old = drawHumanMesh; drawHumanMesh = function () { const o = arguments[11]; if (o && o.handling63 && o.handling63.kind === 'lift' && S.carry119 !== false && thirdPerson63()) { const h = o.handling63; o.handling63 = null; try { return old.apply(this, arguments); } finally { o.handling63 = h; } } return old.apply(this, arguments); }; }
/* the player's body faces what it works on */
function ol119Face() {
  const at = e => e ? Math.atan2(-(e.x - P.x), -(e.z - P.z)) : null;
  try { if (PK119.a) return PK119.a.yaw; if (PK119.scrT && ol119Now() - PK119.scrT < .2) { const f = pk119Stick(); return Math.atan2(-f[0], -f[1]); } const X = CB.ex; if (X && X.ol119 && X.e) return at(X.e);
    const T = CARRY63.task; if (BODY63.phase === 'bind' && T && T.e) return at(T.e); if (BODY63.phase === 'lift') { if (T && T.e) return at(T.e); if (BODY63.target) return Math.atan2(-((BODY63.target.rx116 ?? BODY63.target.cx) - P.x), -((BODY63.target.rz116 ?? BODY63.target.cz) - P.z)); }
    const L = LASSO118; if (L.ph === 'held' && L.e) return at(L.e); if ((L.ph === 'aim' || L.ph === 'fly') && typeof lasso118Held === 'function' && lasso118Held()) return OL119.dot.e && OL119.dot.aim ? at(OL119.dot.e) : P.yaw;
    if (OL119.heave || BODY63.carry) return null; } catch (_) {}
  return null;
}
if (typeof br119BodyTarget === 'function') { const old = br119BodyTarget; br119BodyTarget = function () { const f = ol119Face(); if (f != null) return { yaw: f, rate: 14 }; return old.apply(this, arguments); }; }
/* the player's clips (third person) */
function ol119PlayerPose(A, D, dn, o) {
  if (!thirdPerson63()) return false; const now = ol119Now(); if (pk119Pose(A, D, dn, o)) return true;
  const X = CB.ex; if (X && X.ol119) { an119Apply(A, o, X.ol119.back || X.ol119.down ? 'stab' : 'stabFront', X.t, 1, dn, D); if (X.ol119.down) { A.P0[0] -= .18; A.T1[0] -= .3; A.legs = [.95, -1.25, .55, -.85]; } return true; }
  const T = CARRY63.task; if (BODY63.phase === 'bind' && T && T.kind === 'bind') { an119Apply(A, o, 'tie', Math.min(3.6, T.t * 3.6 / (T.dur || 3.6)), 1, dn, D); return true; }
  if (BODY63.phase === 'lift') { an119Apply(A, o, 'lift', BODY63.t * 1.3 / (BODY63.dur || 1.3), 1, dn, D); return true; }
  if (OL119.heave) { an119Apply(A, o, 'lift', 1.3 + OL119.heave.t, 1, dn, D); return true; }
  if (BODY63.phase === 'lower') { an119Apply(A, o, 'setDown', BODY63.t * 1.3 / (BODY63.dur || 1.3), 1, dn, D); return true; }
  if (BODY63.carry && !BODY63.phase && S.carry119 !== false) { an119Apply(A, o, 'shoulderCarry', 0, 1, dn, D, false, 'upper'); shoulderStep16(A,o); return true; }
  const L = LASSO118; let rope = false; try { rope = typeof lasso118Held === 'function' && lasso118Held(); } catch (_) {}
  const mv = (o.spd || 0) > .45 ? 'upper' : 'all';
  if (rope && L.ph === 'aim') { an119Apply(A, o, 'lassoSpin', 0, 1, dn, D, false, mv); o._ry = Math.sin(L.spin) * .75; A.rz += Math.cos(L.spin) * .12; return true; }
  if (rope && (L.ph === 'fly' || L.ph === 'miss')) { an119Apply(A, o, 'lassoThrow', Math.min(.55, .1 + (L.ph === 'fly' ? L.t : .3 + L.t)), 1, dn, D, false, mv); return true; }
  if (rope && L.ph === 'held') { if (L.reel) an119Apply(A, o, 'lassoReel', (L.reelT * 1.7) % 1, 1, dn, D, false, mv); else an119Apply(A, o, 'lassoHold', 0, 1, dn, D, false, mv); return true; }
  if (OL119.coil && now - OL119.coil < 1.6) { an119Apply(A, o, 'coil', (now - OL119.coil) % .8, Math.min(1, (1.6 - (now - OL119.coil)) * 3), dn, D, false, 'upper'); return true; }
  return false;
}
HH.on('poseBones:pose', function (A, D, dn, o) { try {
  if (!o || BR119.noPose) return; const now = ol119Now();
  if (o.shoulder119) { ol119ShoulderBody(A, o, now, o.shoulder119.awake); o._an119 = true; o.ol119 = 1; return; }
  if (o.player63) { OL119.pc = (OL119.pc || 0) + 1; OL119.pv = [!!o.viewmodel63, !!o.armsOnly63, thirdPerson63()]; if (!o.viewmodel63 && !o.armsOnly63 && ol119PlayerPose(A, D, dn, o)) { o._an119 = true; o.ol119 = 1; OL119.pl = (OL119.pl || 0) + 1; } return; }
  // Pale capture and cloth wrappers clone the options, losing WeakMap identity.
  const scene=o.paleReaction11410;
  if(scene && scene===CB.ex && scene.ol119){
    const clip=scene.ol119.back?'stabbedBack':'stabbedFront';
    const f={...an119Sample(AN119.clips[clip],scene.t)};
    const q=o.paleEntry11410;
    if(q && scene.t<.2 && !scene.ol119.down){
      const t=Math.max(0,scene.t/.2),w=t*t*(3-2*t),red=S.reduce?.45:1;
      for(const k of ['la','ra','lf','rf','lz','rz'])f[k]=q[k]+(f[k]-q[k])*w;
      f.tp=q.lean*red*(1-w)+f.tp*w;
      f.hp=q.headPitch*red*(1-w)+f.hp*w;
    }
    // The final knee drop cannot accelerate faster than free fall from
    // the preceding key. Preserve the original endpoint and event clock.
    if(scene.t>1.02 && f.y!=null){
      const start=an119Sample(AN119.clips[clip],1.02).y;
      f.y=Math.max(f.y,start-.5*GRAVITY1145*(scene.t-1.02)**2*1.75/(D.H||1.75));
    }
    an119Write(A,o,D,f,1,'all');o._an119=true;o.ol119=1;return;
  }
  const X = CB.ex, him = X && X.ol119 && (o.who119 || AN119.who.get(o)); if (him && X.e === him) { an119Apply(A, o, X.ol119.back ? 'stabbedBack' : 'stabbedFront', X.t, 1, dn, D); o._an119 = true; o.ol119 = 1; return; }
  const e = AN119.who.get(o); if (!e) { ol119Gait(A, dn, o, null); return; }
  const T = CARRY63.task; if (T && T.kind === 'bind' && T.e === e && BODY63.phase === 'bind') { ol119HogPose(A, o, now + (e.seed72 || 0), true, Math.max(0, Math.min(1, (T.t - .9) / 2.2))); o._an119 = true; o.ol119 = 1; return; }
  const h = o.hold116; if (h && typeof hog118On === 'function' && hog118On(h) && o.bound63 && S.carry119 !== false) { ol119HogPose(A, o, h.str118 ? h.str118.t : now, !o.ko118, 1); o._an119 = true; o.ol119 = 1; return; }
  const R = OL119.wit.get(e); if (R && !o.fight && !o.carry63) { if (ol119WitPose(A, o, e, R, now)) o.ol119 = 1; }
  ol119Gait(A, dn, o, e);
} catch (err) { try { logErr(err && err.message, 'ol119pose'); } catch (_) {} } }, { id: 'poseBones:pose@outlaw119', owner: 'lead', order: 1190 });
/* the player's own gait layer runs from the same hook (o.player63 returns above when a clip plays) */
HH.on('poseBones:pose', function (A, D, dn, o) { try { if (o && o.player63 && !o.ol119 && !o.viewmodel63) ol119Gait(A, dn, o, P); } catch (_) {} }, { id: 'poseBones:pose@outlaw119-gait', owner: 'lead', order: 1191 });
/* the tie: walk to their legs over the first moment, then hold */
function ol119TieTick(dt) { const Ti = OL119.tie, T = CARRY63.task;
  if (!Ti) return; if (!T || T.kind !== 'bind' || T.e !== Ti.e) { OL119.tie = null; if (Ti.e && Ti.e.hold63) OL119.coil = ol119Now(); return; }
  Ti.t += dt; const e = Ti.e; if (OL119_TIE.walk && Ti.t < .45 && thirdPerson63()) { const spot = ol119TieSpot(e), u = Math.min(1, dt * 7); if (spot) { const nx = P.x + (spot[0] - P.x) * u, nz = P.z + (spot[1] - P.z) * u; try { if (!pk119Blocked(nx, P.y + .02, nz, P.hw || .27, P.h || 1.75) && !(typeof bodyBlocked111 === 'function' && bodyBlocked111(nx, P.y + .02, nz, P.hw || .27, P.h || 1.75, false))) { P.x = nx; P.z = nz; } } catch (_) {} T.x = P.x; T.z = P.z; /* the task cancels if you move 0.9 m from where it started */ } } }
/* where to stand to tie them: beside their legs, on your side of the body */
/* walk: off by default (119.1): stepping to the legs mid-bind made the 118.7 playthrough's capture flaky; the body faces the legs instead */
const OL119_TIE = { back: .55, side: .52, walk: false };
function ol119TieSpot(e) { const fx = -Math.sin(e.yaw || 0), fz = -Math.cos(e.yaw || 0), rx = Math.cos(e.yaw || 0), rz = -Math.sin(e.yaw || 0);
  const lx = e.x - fx * OL119_TIE.back, lz = e.z - fz * OL119_TIE.back, sd = ((P.x - lx) * rx + (P.z - lz) * rz) >= 0 ? 1 : -1; return [lx + rx * OL119_TIE.side * sd, lz + rz * OL119_TIE.side * sd]; }
/* set down: where the body will lie */
function ol119SetTick() { const { ph } = ol119Phase(); if (ph === 'lower') { if (!OL119.set) { let s = null; try { s = BODY63.carry && BODY63.carry.living63 ? personDropSpot63() : (BODY63.drop || bodyDropSpot63()); } catch (_) {} OL119.set = s ? { x: s.x + .5, z: s.z + .5 } : null; } } else OL119.set = null; }
function ol119HeaveTick(dt) { const ph = BODY63.phase;
  if (OL119.prevPh === 'lift' && !ph && BODY63.carry && thirdPerson63() && S.carry119 !== false) OL119.heave = { t: 0, dur: .8 };
  OL119.prevPh = ph; const H = OL119.heave; if (!H) return; H.t += dt; P.vx = P.vz = 0; if (H.t >= H.dur || !BODY63.carry || BODY63.phase) OL119.heave = null; }
HH.on('combatTick:before', function (dt) { try { if (!running || inMenu) return; const d = Math.min(.1, Math.max(0, dt || 0));
    ol119DotTick(d); ol119LassoTick(d); ol119TieTick(d); ol119HeaveTick(d); ol119SetTick(); ol119WitTick(); ol119HudTick();
  } catch (err) { try { logErr(err && err.message, 'ol119tick'); } catch (_) {} } }, { id: 'combatTick@outlaw119', owner: 'lead', order: 118 });
/* the dot and the HUD also update when combat does not tick (menus closing, the town view) */
HH.on('render:after', function () { try { if (!running) { if (OL119.dot.el) OL119.dot.el.className = 'off'; if (OL119.hud.el) OL119.hud.el.classList.add('off'); OL119.hud.last.show = false; return; } ol119DotUI(); ol119HudTick(); try { ol119SceneFit(); } catch (_) {} /* every frame: shown or hidden with menus and cinematics, and seated above the round chart (playthrough 119.2: they sat on the chart until the first combat tick) */ } catch (_) {} }, { id: 'render@outlaw119', owner: 'lead', order: 119 });
/* the layout's class on the body: the round chart and the banner restyle only apply with it */
function ol119Layout() { try { document.body.classList.toggle('hud119', S.hud119 !== 'off'); } catch (_) {} }
ol119Layout();

/* ---------- 9. settings and QA ---------- */
HH.on('settingsScreen:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#ol119Dot')) return;
  const anchor = p.querySelector('#br119Hud') ? p.querySelector('#br119Hud').closest('.row') : (p.querySelector('h3') || p);
  const mk = (id, label, help, opts, cur, set) => { const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<label>${label}<small>${help}</small></label><select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`).join('')}</select>`; row.querySelector('select').onchange = ev => { set(ev.target.value); try { saveSettings(); } catch (_) {} ol119Layout(); }; anchor.after ? anchor.after(row) : p.appendChild(row); };
  mk('ol119Walk', 'Walk', 'Modern: the townsfolk and you walk like the reference (a slight forward set, soft elbows, arms pumping when running).', [['on', 'Modern'], ['off', 'Classic']], S.walk119 === false ? 'off' : 'on', v => { S.walk119 = v !== 'off'; });
  mk('ol119Carry', 'Carrying people', 'Over the shoulder: in third person bodies and captives go over your left shoulder, and a hogtied person lies face down.', [['on', 'Over the shoulder'], ['off', 'In your arms']], S.carry119 === false ? 'off' : 'on', v => { S.carry119 = v !== 'off'; });
  mk('ol119Hud', 'Screen layout', 'Outlaw: a round chart with three cores above it, the law banner top right. Classic: the square chart.', [['on', 'Outlaw'], ['off', 'Classic']], S.hud119 === 'off' ? 'off' : 'on', v => { S.hud119 = v; });
  mk('ol119Pk', 'Climbing and vaulting', 'On: press jump at a wall, rock or roof edge up to about 4 m to climb it, at a low wall to vault it.', [['on', 'On'], ['off', 'Off']], S.parkour119 === false ? 'off' : 'on', v => { S.parkour119 = v !== 'off'; });
  mk('ol119Dot', 'Centre dot', 'The dot at the centre of the screen picks who you deal with. Red when you aim at someone.', [['always', 'Always'], ['aim', 'Only while aiming'], ['off', 'Off']], S.dot119 || 'always', v => { S.dot119 = v; });
} catch (_) {} }, { id: 'settingsScreen@outlaw119', owner: 'lead', order: 121, stage: 'settingsScreen#menu94' });
/* playthrough 119.2: Ivo talks about his staff before the lane test, so he carries it until the test is done
   (the Originals' fight poses already draw it once the test starts) */
HH.on('humanDraw:after', function (e) { try {
  if (!e || !e.v || e.v.name !== 'Ivo Reed' || e.dead || e.carried63 || e.hold63 || e.knT > 0 || e._dyT !== undefined) return;
  if (typeof FIGHT106S === 'undefined' || FIGHT106S.done) return;
  const q = HU.q[HU.q.length - 1]; if (!q || q.e !== e || !q.o || q.o.fight || q.o.obj106) return;
  q.o.obj106 = b106Obj('staff'); q.o.hand104 = 'grip';
} catch (_) {} }, { id: 'lead/ivoStaff119', owner: 'lead', order: 107 });
HH.outlaw119 = {
  stat: () => Object.assign({}, OL119.stat, { pk: Object.assign({}, PK119.stat), world: PKW119.placed, worldLog: PKW119.log.length, worldErr: PKW119.err || null }), pk: () => PK119.a ? { kind: PK119.a.kind, t: +PK119.a.t.toFixed(2), dur: +PK119.a.dur.toFixed(2), H: +PK119.a.p.H.toFixed(2) } : null, probe: (yaw, maxH) => { const p = pk119Probe(-Math.sin(yaw), -Math.cos(yaw), P.y, maxH || 4.3); return p && { d: +p.d.toFixed(2), H: +p.H.toFixed(2), stand: p.stand, head: p.head, th: p.th, far: p.far }; }, jump: () => pk119OnJump(), worldLog: () => PKW119.log.slice(), dot: () => ({ e: OL119.dot.e ? (OL119.dot.e.v ? OL119.dot.e.v.name : OL119.dot.e.type) : null, aim: OL119.dot.aim, red: OL119.dot.red, cls: OL119.dot.el ? OL119.dot.el.className : null }),
  clips: () => Object.keys(AN119.clips), dbg: () => ({ pc: OL119.pc || 0, pl: OL119.pl || 0, pv: OL119.pv || null, lasso: typeof lasso118Held === 'function' && lasso118Held(), ph: LASSO118.ph }), alarm: ol119Alarm, wit: () => [...OL119.wit.keys()].map(e => e.v && e.v.name), heave: () => OL119.heave ? Object.assign({}, OL119.heave) : null, face: ol119Face, tieSpot: ol119TieSpot, sh: OL119_SH, tie: OL119_TIE
};

/* ---------- doors that mean it (playthrough 119.2, Jessie: "the doors are useless") ----------
   Before: the leaf jumped between two fixed boxes, a shut door opened itself the moment you walked at it, and people walked
   through it shut. Now the leaf swings on its hinge, a shut door stops you until you open it (A), and people open the door
   they walk through and pull it shut behind them if it was shut. A barred door stays barred as before. */
const DOOR119 = { assist: false };
function door119Frame(p) { const own = HH.rooms16?.door?.(p) ? 1 : 0; if (p._fr119 === p.t && (p._own16 | 0) === own) return; const base = PROP_TYPES.door.parts; p.t = Object.assign({}, p.t, { parts: own ? [] : base.slice(0, 3) }); p._fr119 = p.t; p._own16 = own; } /* a Keilan house near you draws its own wooden door (055zzzzzzh) */
function door119Want(p) { return p.open105 === false ? 0 : 1; }
function door119Shut(p) { return (p.sw119 == null ? door119Want(p) : p.sw119) < .55; }
/* the leaf swings away from whoever opens it (dir119: -1 into local -z, 1 toward +z). The leaf fills the opening between the jambs (.74 wide, 1.64 tall; prop parts are stored centred and scaled by .9), hinged on the left jamb, swinging toward the local +z side */
function door119DrawLeaf(p) {
  if (p._own16) return;
  const s = p.sw119 == null ? door119Want(p) : p.sw119, f = s * s * (3 - 2 * s), dir = p.dir119 || -1, ph = f * Math.PI * .5 * dir;
  const a = p.rot * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a), lx = -.37 + .37 * Math.cos(ph), lz = .37 * Math.sin(ph);
  setTRS(tA, p.cx + c * lx + sn * lz, p.y + .83, p.cz - sn * lx + c * lz, a - ph, .74, 1.64, .06);
  gl.uniformMatrix4fv(progE.u.uModel, false, tA); const col = K.wood; gl.uniform4f(progE.u.uColor, col[0] * .72, col[1] * .72, col[2] * .72, 1); gl.uniform1f(progE.u.uEmit, 0); gl.drawArrays(gl.TRIANGLES, 0, cubeV.length / 6);
  /* the latch bar across the middle, so a shut leaf reads as a door and not a board */
  const bx = -.37 + .55 * Math.cos(ph) - .04 * Math.sin(ph), bz = .55 * Math.sin(ph) + .04 * Math.cos(ph);
  setTRS(tA, p.cx + c * bx + sn * bz, p.y + .95, p.cz - sn * bx + c * bz, a - ph, .3, .07, .05);
  gl.uniformMatrix4fv(progE.u.uModel, false, tA); const d = K.woodD || col; gl.uniform4f(progE.u.uColor, d[0], d[1], d[2], 1); gl.drawArrays(gl.TRIANGLES, 0, cubeV.length / 6);
}
{ const old = drawProps; drawProps = function () { try { for (const p of props) if (p.tid === 'door') door119Frame(p); } catch (_) {} /* before the frames are drawn, so none is ever seen in its old shape */ const r = old.apply(this, arguments); try { const far = (FARS[S.dist] || 66) + 6;
  for (const p of props) { if (p.tid !== 'door') continue; const dx = p.cx - camEx, dz = p.cz - camEz; if (dx * dx + dz * dz > far * far) continue; door119DrawLeaf(p); } } catch (err) { try { logErr(err && err.message, 'door119'); } catch (_) {} } return r; }; }
/* walking into a shut door pushes it open like RDR2 and GTA: the leaf swings and holds you until it is past half open
   (so you never pass through a closed leaf), and if it was shut it swings shut again once you are through.
   A barred door still stops you with its own line. */
{ const old = doorAssist107; doorAssist107 = function () { DOOR119.assist = true; try { return old.apply(this, arguments); } finally { DOOR119.assist = false; } }; }
{ const old = door105; door105 = function (p) { const push = DOOR119.assist && p && p.open105 === false;
  const r = old.apply(this, arguments); try { if (p && p.tid === 'door') { door119Frame(p); p.npc119 = 0; p.push119 = push ? 1 : 0; if (p.open105 !== false) door119Dir(p, P); } } catch (_) {} return r; }; }
function door119Dir(p, who) { const a = p.rot * Math.PI / 2, lz = (who.x - p.cx) * Math.sin(a) + (who.z - p.cz) * Math.cos(a); p.dir119 = lz >= 0 ? -1 : 1; }
/* the leaf as a wall: the doorway plane is closed while the leaf is shut */
function door119Block(px, pz) {
  const hw = P.hw || .27;
  for (const p of props) { if (p.tid !== 'door' || !door119Shut(p)) continue; if (P.y < p.y - .6 || P.y > p.y + 1.6) continue;
    const alongZ = (p.rot | 0) % 2 === 0, cx = p.cx, cz = p.cz, lat = alongZ ? P.x - cx : P.z - cz; if (Math.abs(lat) > .45) continue;
    const b0 = alongZ ? pz - cz : px - cx, b1 = alongZ ? P.z - cz : P.x - cx, lim = hw + .05;
    if (Math.abs(b0) > 1.2) continue; const side = b0 === 0 ? (b1 >= 0 ? 1 : -1) : Math.sign(b0);
    if (side * b1 < lim) { const tgt = side * b0 < lim ? b0 : side * lim; if (side * b1 < side * tgt) { if (alongZ) { P.z = cz + tgt; P.vz = 0; } else { P.x = cx + tgt; P.vx = 0; } } } }
}
{ const old = updatePlayer; updatePlayer = function (dt) { const x0 = P.x, z0 = P.z; const r = old.apply(this, arguments); try { if (!P.flying && !(typeof isCreative === 'function' && isCreative() && P.flying)) door119Block(x0, z0); } catch (_) {} return r; }; }
/* the swing, people using doors, and the tip timer */
function door119Tick(dt) {
  for (const p of props) { if (p.tid !== 'door') continue; door119Frame(p);
    /* someone walking through: open it, and shut it again behind them if it was shut */
    let near = false; for (const e of ents) { if (!e || e === P || e.dead || e.hidden || e.type !== 'villager') continue; const dx = e.x - p.cx, dz = e.z - p.cz; if (dx * dx + dz * dz < 1.5 && Math.abs((e.y || 0) - p.y) < 1.2 && Math.hypot(e.x - (e._dx119 ?? e.x), e.z - (e._dz119 ?? e.z)) > .002) { near = e; break; } }
    if (near) { if (p.open105 === false) { p.open105 = true; p.npc119 = 1; if (near.x != null) door119Dir(p, near); } p.npcT119 = 1.6; }
    else if (p.npc119) { p.npcT119 = (p.npcT119 || 0) - dt; if (p.npcT119 <= 0) { const pd = Math.hypot(P.x - p.cx, P.z - p.cz); if (pd > 1.3) { p.open105 = false; p.npc119 = 0; } } }
    if (p.push119 && !IN.on) { const pd = Math.hypot(P.x - p.cx, P.z - p.cz); if (pd > 1.7) { p.open105 = false; p.push119 = 0; } }
    const want = door119Want(p); if (p.sw119 == null) p.sw119 = want; const k = dt * (S.reduce ? 8 : 2.6); p.sw119 += Math.max(-k, Math.min(k, want - p.sw119)); }
}
HH.on('tick:after', function (dt) { try { if (running) { door119Tick(typeof dt === 'number' && dt < 1 ? dt : .016); for (const e of ents) if (e && e.type === 'villager') { e._dx119 = e.x; e._dz119 = e.z; } } } catch (err) { try { logErr(err && err.message, 'door119t'); } catch (_) {} } }, { id: 'lead/door119', owner: 'lead', order: 121 });

/* ---------- new lines written during the 119.2 playthrough (Jessie: "write dialogue as you interact with people") ----------
   Spoken through the same opener as [STORY v118] (each once, keyed in S118.said), and spar barks through fightSay105. */
const TALK119 = { cd: 0, n: {} };
function tk119Pick(kind, list) { const i = (TALK119.n[kind] = ((TALK119.n[kind] ?? -1) + 1)) % list.length; return list[i]; }
function tk119Opener(e) {
  const cid = s118Cid(e); if (!cid) return null; const hr = gameHour(), F = typeof FIGHT106S !== 'undefined' ? FIGHT106S : null, sup = CAMP70 && CAMP70.supper;
  const once = (key, line) => (s118Once(key) ? { key, line } : null);
  if (cid === 'orig.ivo-reed' && F && F.done && !s118Once('ivo-after')) {
    const dusk = hr >= 18.5 || hr < 5;
    if (dusk) { const o = once('ivo119-dusk' + dayCount, s118L('He watches the tree line, not you.', 'Bar the door before the last light. If someone calls your name out there, do not answer. Nobody here uses a name after dark.')); if (o) return o; }
    if (dayCount >= 2) { const o = once('ivo119-day', s118L('', 'You slept. Willa says the bar held. That makes two things I know about you.')); if (o) return o; }
    if (sup && sup.status === 'planned') { const o = once('ivo119-supper', s118L('', 'Supper is at the long table. Sit where Amara puts you, not where you like. That is how you learn who is angry with you.')); if (o) return o; }
    const o = once('ivo119-staff', s118L('He turns the staff so the worn end faces you.', 'My grandmother cut this. She called it a fence you carry. Next time, hit the fence first.')); if (o) return o;
  }
  return null;
}
{ const old = s118Opener; s118Opener = function (e) { let o = null; try { o = tk119Opener(e); } catch (err) { try { s118Err(err, 'tk119'); } catch (_) {} } return o || old.apply(this, arguments); }; }
/* Ivo talks while you spar: one line at a time, never over his own lesson prompts */
const TK119_SPAR = {
  hitHim: ['Better. Again.', 'There. Now do it before I see it coming.', 'You found the gap. Do not stare at it.'],
  hitYou: ['Hands up. I said it once.', 'Feet under you, not beside you.', 'You watched the staff. Watch the shoulders.'],
  guard: ['Good. Eyes on the hands.', 'Yes. That is most of it.', 'Hold it. Breathe behind it.'],
  down: ['Up. The ground is no place to think.', 'Get up slowly. Fast is how you fall twice.', 'Again. Night will not wait for you to be ready.'],
  step: ['Step, do not run. The lane is narrow at night.', 'Good feet.'],
  edge: ['Mind the bank. The stream does not spar.']
};
function tk119Spar(kind) { try { if (!FIGHT106.on || FIGHT106.real || TALK119.cd > 0) return; const e = FIGHT106.e || ivo106(); if (!e || e.dead) return;
  if (FIGHT106.li >= 0 && FIGHT106.li < 5 && kind !== 'down' && kind !== 'edge') return; /* the lesson prompts talk first */
  TALK119.cd = kind === 'down' || kind === 'edge' ? 3.5 : 5.5; fightSay105(e, tk119Pick(kind, TK119_SPAR[kind]), 2300); } catch (_) {} }
function tk119Me(id) { try { return id === hookId102(P); } catch (_) { return false; } }
function tk119Ivo(id) { try { const e = FIGHT106.e; return !!(e && id === hookId102(e)); } catch (_) { return false; } }
HH.on('combat:hit', function (ev) { if (!ev) return; if (tk119Me(ev.attacker) && tk119Ivo(ev.defender)) tk119Spar('hitHim'); else if (tk119Ivo(ev.attacker) && tk119Me(ev.defender)) tk119Spar('hitYou'); }, { id: 'lead/tk119hit', owner: 'lead', order: 300 });
HH.on('combat:guard', function (ev) { if (ev && tk119Me(ev.who)) tk119Spar('guard'); }, { id: 'lead/tk119guard', owner: 'lead', order: 300 });
HH.on('combat:parry', function (ev) { if (ev && tk119Me(ev.who)) tk119Spar('guard'); }, { id: 'lead/tk119parry', owner: 'lead', order: 300 });
HH.on('combat:down', function (ev) { if (ev && (tk119Me(ev.who) || tk119Me(ev.defender))) tk119Spar('down'); }, { id: 'lead/tk119down', owner: 'lead', order: 300 });
HH.on('combat:dodge', function (ev) { if (ev && tk119Me(ev.who)) tk119Spar('step'); }, { id: 'lead/tk119dodge', owner: 'lead', order: 300 });
HH.on('tick:after', function (dt) { TALK119.cd = Math.max(0, TALK119.cd - (typeof dt === 'number' && dt < 1 ? dt : .016)); }, { id: 'lead/tk119cd', owner: 'lead', order: 300 });
/* ---------- the first supper, reshot (playthrough 119.2) ----------
   The v86 reel filmed from inside the ferns round the table, from 6.5 m up through a canopy and into the low sun, so most of it
   was white glare and leaves. Same scene, same lines, acted by the real people at their real places: every camera is checked
   for walls, canopy, bushes within reach of the lens and the sun in the lens, and the shots on a person follow that person. */
function sup119Ok(c, look, strict) {
  try { if (cameraBlocked63(c[0], c[1], c[2])) return false; if (typeof crownBlocked78 === 'function' && crownBlocked78(c[0], c[1], c[2])) return false;
    const sy = surfY(c[0], c[2]); if (sy !== null && c[1] < sy + .45) return false; if (!los86(c, look)) return false;
    if (strict) { if (plant106(c[0], c[1] - .3, c[2], .55) || plant106(c[0], c[1] - .9, c[2], .9)) return false; /* no bush within reach of the lens */
      for (let i = 1; i < 6; i++) { const t = i / 8; if (plant106(c[0] + (look[0] - c[0]) * t, c[1] + (look[1] - c[1]) * t, c[2] + (look[2] - c[2]) * t, .05)) return false; }
      let sd = null; try { sd = sunDir(); } catch (_) {} if (sd && sd[1] < .45) { const vx = look[0] - c[0], vz = look[2] - c[2], l = Math.hypot(vx, vz) || 1, sl = Math.hypot(sd[0], sd[2]) || 1; if ((vx * sd[0] + vz * sd[2]) / (l * sl) > .55) return false; } }
    return true; } catch (_) { return false; }
}
function sup119Pick(look, dist, h, a0) {
  for (const strict of [true, false]) for (const k of [1, .85, 1.2, .7]) for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8;
    const c = [look[0] + Math.sin(a) * dist * k, look[1] + h, look[2] + Math.cos(a) * dist * k]; if (sup119Ok(c, look, strict)) return { c, a, k }; }
  return null;
}
function reelSupper119() {
  const T = supperTable86(); if (!T) return null; const q = T.q, { x, y, z } = T, mid = [x, y + .35, z];
  const who = n => villagers().find(e => e.v && e.v.name === n && !e.dead && Math.hypot(e.x - x, e.z - z) < 9);
  const amara = who('Amara Vale'), willa = who('Willa Reed');
  /* the empty place: an invited spot nobody is standing at, else the far end */
  let empty = null; try { for (const [id, s] of Object.entries(q.spots || {})) { if (q.people[id]) continue; if (!villagers().some(e => Math.hypot(e.x - s.x, e.z - s.z) < .8)) { empty = s; break; } } } catch (_) {}
  const ex = empty ? empty.x : x + 1.5, ez = empty ? empty.z : z, bx = x + (ex - x) * .7, bz = z + (ez - z) * .7;
  let pa = Math.atan2(P.x - x, P.z - z); try { const sd = sunDir(); if (sd && sd[1] < .45) pa = Math.atan2(-sd[0], -sd[2]); } catch (_) {} /* low sun: film with it behind the lens */
  const w = sup119Pick(mid, 6.2, 2.3, pa); if (!w) return null; const wa = w.a;
  const t0 = performance.now() / 1000, drawBowl = () => { try { bowl86(bx, y, bz, performance.now() / 1000 - t0); } catch (_) {} };
  const shots = [];
  const wc = w.c, wc2 = [x + Math.sin(wa) * 4.6, y + 1.7, z + Math.cos(wa) * 4.6];
  shots.push({ tag: 'table-down', keys: [{ p: wc, l: mid }, { p: sup119Ok(wc2, mid, false) ? wc2 : wc, l: [x, y + .25, z] }], dur: 9, fov: 40, cut: 'fade', caption: caption105('table-down'), cue: { set: 'hearth', secs: 22 }, stage: drawBowl, force: true });
  /* Amara, filmed across the table so we see her face, following her if she moves */
  const onPerson = (e, tag, cap, dur, d0, side) => { if (!e) return null; const s = { tag, keys: null, dur, fov: 32, dof: .7, dofRange: 3, cut: 'fade', caption: cap, force: true, e119: e };
    const frame = () => { let hh = 1.5; try { hh = bodyDims(dnaOf(e), e.v.age).H * (typeof HSC === 'number' ? HSC : 1) * .9; } catch (_) {} const head = [e.x, (e.y || y) + hh, e.z], a0 = (e.yaw || 0) + Math.PI + (side || .35); /* in front of the face they actually turned, not the table side */ if (!s._a) { const p = sup119Pick(head, d0, .05, a0); s._a = p ? p.a : a0; s._k = p ? p.k : 1; }
      const c = [e.x + Math.sin(s._a) * d0 * s._k, head[1] + .05, e.z + Math.cos(s._a) * d0 * s._k], c2 = [e.x + Math.sin(s._a + .06) * d0 * s._k * .92, head[1] + .04, e.z + Math.cos(s._a + .06) * d0 * s._k * .92];
      s.keys = [{ p: c, l: head }, { p: c2, l: [head[0], head[1] - .02, head[2]] }]; };
    frame(); s.stage = () => { frame(); drawBowl(); }; return s; };
  const s2 = onPerson(amara, 'amara', 'AMARA VALE: “Bring something useful to the table. We will remember who actually came.”', 7, 2.3, .3); if (s2) shots.push(s2);
  /* the bowl at the empty place */
  /* (a low shot down the table at the empty place was tried; under the trees at dusk it read as a dark bush, so the line rides on Amara) */
  if (amara) shots.push(Object.assign(onPerson(amara, 'amara2', caption105('extra-bowl') + '  AMARA: “Leave it. You don’t have to like why.”', 6.5, 1.9, -.35), {}));
  const s4 = onPerson(willa, 'willa', 'WILLA (very low): “She used to sit there. She would have taken the bread first and told us it was for luck.”', 8, 2.0, -.4); if (s4) shots.push(s4);
  /* back to you: over your shoulder toward the host, and the game returns from this view */
  const host = amara || willa; if (host) { const hx = host.x, hz = host.z, a = Math.atan2(P.x - hx, P.z - hz), c = [P.x + Math.sin(a) * 1.1 + Math.cos(a) * .45, (P.y || y) + 1.75, P.z + Math.cos(a) * 1.1 - Math.sin(a) * .45], l = [hx, (host.y || y) + 1.45, hz];
    if (sup119Ok(c, l, false)) shots.push({ tag: 'seat', keys: [{ p: c, l }, { p: [c[0], c[1] - .03, c[2]], l }], dur: 6, fov: 36, dof: .5, dofRange: 3, cut: 'fade', caption: (host === amara ? 'AMARA' : 'WILLA') + ': “Sit. Eat what is in front of you. Tomorrow you can tell me what you thought of it.”', force: true }); }
  return shots;
}
{ const old = reelSupper86; reelSupper86 = function () { let r = null; try { r = reelSupper119(); } catch (err) { try { logErr(err && err.message, 'sup119'); } catch (_) {} } return r && r.length >= 3 ? r : old.apply(this, arguments); };
  try { window.VX84.reels.supper = reelSupper86; } catch (_) {} }
/* the tally: Kellan's count scene (piece 02) answered the first Use on the provision chest and never read the tally, so
   "Compare the tally with who came" stayed open after the scene (playthrough 119.2). Read it first, as the plain panel does. */
{ const old = openCount70; openCount70 = function () { try { if (typeof campaignOn70 === 'function' && campaignOn70() && (nearDesk70() || nearStoryActor69(campaignPerson70('Kellan Fen')))) readTally70(); } catch (_) {} return old.apply(this, arguments); }; }
/* witnesses answer in person: "what did you see?" was a menu card over a dark screen; with the witness beside you it is now an
   acted conversation (their face, their gesture, the same words and the same buttons as choices) */
{ const old = askWitness70; askWitness70 = function (e) { let use = false; try { use = !!(e && e.v && nearStoryActor69(e) && safeSceneActor69(e)); } catch (_) {}
  if (!use) return old.apply(this, arguments); const P70 = panel70;
  panel70 = function (title, html, buttons) { panel70 = P70; try { const tmp = document.createElement('div'); tmp.innerHTML = html; const line = [...tmp.querySelectorAll('p')].map(p => p.textContent.trim()).filter(Boolean).join(' ');
      const choices = (buttons || []).filter(b => b && !b[3]).map(b => ({ id: 'w119-' + b[0], text: b[1], run: b[2] }));
      const r = playStoryScene69({ id: 'w119-' + uid68(e), actor: e, title, gesture: 'talk', line, choices }); if (r !== false) return r; } catch (_) {} return P70.apply(this, arguments); };
  try { return old.apply(this, arguments); } finally { panel70 = P70; } }; }
/* a key light on whoever is speaking after dark (film practice; playthrough 119.2: night conversations were a dark silhouette on a dark
   ground). A soft lantern-coloured light about a metre from their face on the camera side, faded in by night; nothing in daylight. */
HH.on('light116:lights', function (list) { try {
  const sc = typeof CINE69 !== 'undefined' && CINE69.scene, sh = typeof CINE84 !== 'undefined' && CINE84.on && CINE84.cur && CINE84.cur.shot;
  const e = (sc && sc.actor) || (sh && sh.e119) || null; if (!e || e.dead) return list; const night = 1 - (typeof skyDay === 'function' ? skyDay() : 1); if (night < .15) return list;
  const dx = camEx - e.x, dz = camEz - e.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, d) / d;
  list.unshift({ x: e.x + dx * k + dz / d * .35, y: (e.y || 0) + 1.75, z: e.z + dz * k - dx / d * .35, r: 4.2, c: [1, .74, .5], i: .95 * night, ph: 0 });
} catch (_) {} return list; }, { id: 'lead/key119', owner: 'lead', order: 50 });
