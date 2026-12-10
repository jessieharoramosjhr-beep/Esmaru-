/* ===================== [CITY CARS v1.12] =====================
   The 2026 city's ordinary cars, moving and parked, made and set on the road the way the black SUV (54m) is. They used
   to be flat-shaded boxes drawn 10 cm above the road, with a flat disc painted on each side for a wheel.
   - Six kinds, after the commonest shapes on the island's streets in 2026 (American by then, so SUVs and pickups are common): a family hatchback, a small city car, a compact
     crossover, a square-cut 4x4 with its spare wheel on the tailgate, a panel van and a double-cab pickup. Each has
     its own real proportions: wheelbase and overhangs, ground clearance, the height of the belt and the roof, the rake
     of the windscreen and the tail, the size of its tyres. No make and no badge.
   - Each body is one smooth surface, a distance field meshed with surface nets at 4 cm (54m's mesher), with wheel
     arches and their lips, bumpers, door mirrors, a hood that falls to the nose, and the pickup's open bed.
   - The finish is 54m's: clear-coat that mirrors the sky, glass with its frames and B-pillar, headlamps with a lens
     and a daytime strip, tail lamps, grille, plate, sills, door shut lines and handles, worked out per pixel from each
     kind's own measures. Each car has its paint (no black: 54j).
   - Grounding, as the SUV: every wheel stands on the ground right under it, tilted to it; the body rides above on its
     springs; the tyres flatten where they meet the road; a near-black contact shadow under each tyre and the body's
     shadow laid over the ground. Moving cars carry the road's small ride (a few millimetres of heave, pitch and roll)
     and their wheels turn with the distance driven. They stand on the paving, which is 10 cm over the island's ground.
   Nothing here is saved. */
const CC112 = { K: {}, err: '', ms: 0 };
/* in metres. L length, W width, belt (the body's top at the windscreen's foot), roof, cl ground clearance, wr tyre
   radius, fo front overhang, wb wheelbase, zc and rk the windscreen (its foot's z and how far back it runs per metre
   up), zt and rt the tail (the same, the rear glass leaning forward as it rises), hd how far the hood falls to the nose,
   nose how far the front leans back above the bumper, tum tumblehome, rnd the roundness in plan, bp the B-pillar's z,
   df the tyre's give under the car's weight, bed the pickup's open bed, spare a wheel on the tailgate */
const CC_KINDS112 = {
  hatch: { L: 4.25, W: 1.79, belt: .98, roof: 1.46, cl: .14, wr: .315, fo: .9, wb: 2.62, zc: 1.15, rk: 1.73, zt: -2.0, rt: .58, hd: .2, nose: .3, tum: .3, rnd: .22, bp: -.26, df: .015 },
  city: { L: 3.65, W: 1.68, belt: .95, roof: 1.5, cl: .14, wr: .3, fo: .72, wb: 2.4, zc: 1.0, rk: 1.6, zt: -1.72, rt: .35, hd: .18, nose: .35, tum: .28, rnd: .3, bp: -.32, df: .014 },
  suv: { L: 4.55, W: 1.86, belt: 1.08, roof: 1.66, cl: .19, wr: .36, fo: .92, wb: 2.68, zc: 1.2, rk: 1.4, zt: -2.12, rt: .35, hd: .14, nose: .25, tum: .26, rnd: .24, bp: -.2, df: .017 },
  jeep: { L: 4.3, W: 1.88, belt: 1.18, roof: 1.84, cl: .23, wr: .4, fo: .85, wb: 2.6, zc: 1.0, rk: .55, zt: -2.08, rt: 0, hd: .06, nose: .08, tum: .14, rnd: .12, bp: -.25, df: .02, spare: 1 },
  van: { L: 5.0, W: 1.95, belt: 1.05, roof: 1.95, cl: .17, wr: .34, fo: .85, wb: 3.25, zc: 1.55, rk: 1.0, zt: -2.45, rt: .05, hd: .25, nose: .3, tum: .08, rnd: .18, bp: .29, df: .019 },
  pickup: { L: 5.3, W: 1.9, belt: 1.18, roof: 1.82, cl: .23, wr: .39, fo: .95, wb: 3.1, zc: 1.25, rk: 1.15, zt: -.55, rt: .08, hd: .08, nose: .12, tum: .14, rnd: .14, bp: .15, df: .02, bed: 1 } };
function ccSdf112(K) { const hl = K.L / 2, hw = K.W / 2, rc = K.rnd, r = K.rnd * .4 + .035, R = K.wr + .075, nw = Math.hypot(1, K.rk), nt = Math.hypot(1, K.rt);
  const zwB = K.zc, mz = zwB - .1;
  return (x, y, z) => { const ax = Math.abs(x);
    /* the tub: rounded in plan, the front leaning back above the bumper, the hood falling to the nose */
    const zz = z > 0 ? z + Math.max(0, y - (K.belt - .3)) * K.nose : z - Math.max(0, y - (K.belt - .25)) * .08;
    const qx = ax - (hw - rc), qz = Math.abs(zz) - (hl - rc), d2 = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rc;
    const ytop = K.belt - K.hd * bcSm112(K.zc - .1, hl, z), wx = d2 + r, wy = Math.abs(y - (K.cl + ytop) / 2) - (ytop - K.cl) / 2 + r;
    let d = Math.min(Math.max(wx, wy), 0) + Math.hypot(Math.max(wx, 0), Math.max(wy, 0)) - r;
    /* the glasshouse: sides leaning in, the windscreen and the tail raked, the roof with a little crown */
    const half = hw - .03 - Math.max(0, y - K.belt) * K.tum, side = (ax - half) * .97, roof = y - (K.roof + .015 * (1 - x * x / (hw * hw)));
    const ws = ((z - K.zc) + (y - K.belt) * K.rk) / nw, tg = (-(z - K.zt) + (y - K.belt) * K.rt) / nt;
    let cab = bcSmax112(bcSmax112(side, roof, .07), bcSmax112(ws, tg, .05), .05); cab = Math.max(cab, K.belt - .1 - y);
    d = bcSmin112(d, cab, .03);
    /* the pickup's bed: open behind the cab, a floor and four walls */
    if (K.bed) { const inner = Math.max(Math.max(ax - (hw - .07), z - (K.zt - .07)), Math.max(-hl + .07 - z, K.cl + .45 - y)); d = bcSmax112(d, -inner, .015); }
    /* bumpers a little proud of the body */
    { const q = Math.max(ax - (hw - .04), Math.abs(z - hl) - .05, Math.abs(y - (K.cl + .17)) - .12); d = bcSmin112(d, q - .012, .02); }
    { const q = Math.max(ax - (hw - .04), Math.abs(z + hl) - .05, Math.abs(y - (K.cl + .19)) - .12); d = bcSmin112(d, q - .012, .02); }
    /* the 4x4's spare wheel on its tailgate */
    if (K.spare) { const yc = K.belt - .08, cy = Math.max(Math.hypot(x, y - yc) - (K.wr + .02), Math.abs(z + hl + .1) - .11); d = bcSmin112(d, cy - .015, .03); }
    /* door mirrors on short arms, just behind the windscreen's foot */
    { const px = (ax - (hw + .07)) / .085, py = (y - (K.belt + .1)) / .065, pz = (z - mz) / .045, e = (Math.hypot(px, py, pz) - 1) * .045;
      const arm = Math.max(Math.abs(y - (K.belt + .06)) - .02, Math.abs(z - mz - .01) - .03, ax - (hw + .05), hw - .1 - ax); d = bcSmin112(d, Math.min(e, arm), .015); }
    /* wheel arches cut through the sides, with a rolled lip round each */
    for (const za of [K.zf, K.zr]) { const rr = Math.hypot(y - K.wr, z - za); const lip = Math.max(Math.hypot(rr - (R + .03), ax - (hw - .015)) - .03, K.cl + .05 - y); d = bcSmin112(d, lip, .02);
      d = bcSmax112(d, -Math.max(rr - R, (hw - .4) - ax), .025); }
    return d; }; }
/* the body's vertices say shell (0) or the dark wheel wells and underside (10); the rest is worked out per pixel */
const ccMat112 = K => (x, y, z, nx, ny, nz) => { const ax = Math.abs(x), R = K.wr + .075;
  for (const za of [K.zf, K.zr]) if (Math.hypot(y - K.wr, z - za) < R + .012 && ax < K.W / 2 - .3) return 10;
  if (ny < -.45 && y < K.cl + .1) return 10; if (K.bed && y < K.cl + .47 && z < K.zt - .06 && ax < K.W / 2 - .06 && ny > .5) return 10; return 0; };
/* make one kind once: its body, its two wheels (54m's wheel, scaled to its tyre), one buffer */
function ccBuild112(kind) { const have = CC112.K[kind]; if (have) return have; const t0 = performance.now(), D = CC_KINDS112[kind] || CC_KINDS112.hatch;
  const hl = D.L / 2, hw = D.W / 2, zf = hl - D.fo, zr = zf - D.wb, P = Object.assign({}, D, { zf, zr }), wk = D.wr / BC_WR112;
  const H = gl.getExtension('OES_element_index_uint') ? .04 : .05, X0 = -hw - .22, Y0 = D.cl - .06, Z0 = -hl - .3, NX = Math.ceil((2 * hw + .44) / H) + 1, NY = Math.ceil((D.roof + .12 - Y0) / H) + 1, NZ = Math.ceil((D.L + .55) / H) + 1;
  const body = bcMB112(); bcNets112(ccSdf112(P), X0, Y0, Z0, H, NX, NY, NZ, ccMat112(P), body);
  const wl = bcMB112(), wr = bcMB112(); bcWheel112(wl, -1); bcWheel112(wr, 1);
  const list = [['body', body], ['wl', wl], ['wr', wr]]; for (const [, b] of list) b.fix();
  let nv = 0, ni = 0; for (const [, b] of list) { nv += b.P.length / 3; ni += b.I.length; }
  const V = new Float32Array(nv * 7), I32 = nv > 65535, I = I32 ? new Uint32Array(ni) : new Uint16Array(ni), parts = {}; let vo = 0, io = 0;
  for (const [k, b] of list) { const n = b.P.length / 3; for (let i = 0; i < n; i++) { const o = (vo + i) * 7; V[o] = b.P[i * 3]; V[o + 1] = b.P[i * 3 + 1]; V[o + 2] = b.P[i * 3 + 2]; V[o + 3] = b.N[i * 3]; V[o + 4] = b.N[i * 3 + 1]; V[o + 5] = b.N[i * 3 + 2]; V[o + 6] = b.M[i]; }
    parts[k] = { off: io, n: b.I.length }; for (let i = 0; i < b.I.length; i++) I[io + i] = b.I[i] + vo; vo += n; io += b.I.length; }
  const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  const K = CC112.K[kind] = { kind, mesh: { vb, ib, I32, parts, nv, ni }, T: hw - .143 * wk - .006, zf, zr, wr: D.wr, ph: D.belt * .6, df: D.df, sx: hw + .1, sz: hl + .12, sh: D.roof * .5,
    u1: new Float32Array([D.belt, D.roof, hw, hl]), u2: new Float32Array([D.zc, D.rk, D.zt, D.rt]), u3: new Float32Array([D.tum, D.cl, D.bed ? 1 : 0, D.bp]), u4: new Float32Array([zf, zr, D.wr, 0]) };
  CC112.ms += Math.round(performance.now() - t0); return K; }
/* the kinds are made inside the vision's white flash, with the city (whose making is not taken from the visit) */
{ const old = tcBuild112; tcBuild112 = function (v) { const r = old.apply(this, arguments);
    if (v && v.era === 'now') try { for (const k in CC_KINDS112) ccBuild112(k); } catch (e) { CC112.err = 'build: ' + (e && e.message || e); } return r; }; }
/* where a moving car is this frame, from the distance it has come: its heading, its wheels' turn and the road's ride */
function ccMoving112(e) { const c = e.c, dir = Math.sign(c.v) || 1, K = CC112.K[c.kind] || CC112.K.hatch; if (!K) return null;
  const st = c.cc112 || (c.cc112 = { col: c.col }), dist = e.d, ph = (c.s || 0) * .37;
  st.K = K; st.x = e.x; st.z = e.z; st.yaw = c.alongX ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI); st.spin = -dist / K.wr; st.steer = 0; st.brake = 0;
  st.sus = { h: .0016 * Math.sin(dist * 1.9 + ph) + .0007 * Math.sin(dist * 5.1 + ph * 2), p: .0011 * Math.sin(dist * 1.35 + ph * .7), r: .0009 * Math.sin(dist * 1.75 + ph * 1.3) };
  return st; }
/* drawing them, after the city and the SUV */
function ccDraw112(v) { if (!CC112.K.hatch) return; let sk; { const F = typeof FOG119 !== 'undefined' ? FOG119 : null, on = F && F.on; if (F) F.on = false; try { sk = skyState(); } finally { if (F) F.on = on; } }
  const nightK = 1 - clamp(skyDay(), 0, 1), far = 300, fn = far * (.45 + .3 * nightK), ff = far * (1 + .5 * nightK), fc = sk.hor, amb = .09 + S.bright * .34;
  const cx = camEx, cz = camEz, Y = BC112.qaCam ? BC112.qaCam.yaw : P.yaw, fx = -Math.sin(Y), fz = -Math.cos(Y), seen = (x, z, r) => { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); return d < r && (d < 9 || dx * fx + dz * fz > -6); };
  const gC = (x, z) => bcGround112(x, z) - .004, sf = setFogU; setFogU = function (p) { tcFogU112(p, fn, ff, fc); };
  try { for (const e of v.ccDyn || []) { if (!seen(e.x, e.z, 160)) continue; const c = e.st ? Object.assign(e.st, { steer: 0, lamps: nightK > .5 }) : ccMoving112(e); if (c) bcDraw112(c, sk, amb, fn, ff, fc, gC); }
    const C = TC112.city; for (const p of (C && C.parked) || []) { if (p.hide || !seen(p.x, p.z, 120)) continue; const K = CC112.K[p.kind]; if (!K) continue;
      const c = p.cc || (p.cc = { K, x: p.x, z: p.z, yaw: p.yaw, spin: p.x * 3.1 % 6.28, steer: 0, brake: 0, col: p.col, lamps: false, sus: { h: 0, p: 0, r: 0 } }); c.K = K; bcDraw112(c, sk, amb, fn, ff, fc, p.g === null ? gC : () => p.g - .004); } }
  finally { setFogU = sf; } }
{ const old = tcRender112; tcRender112 = function () { const r = old.apply(this, arguments), v = TC112.vis; if (!v || v.era !== 'now' || !v.show) return r;
    try { ccDraw112(v); } catch (e) { CC112.err = 'draw: ' + (e && e.message || e); } return r; }; }
/* [CITY CARS v1.12] END */
