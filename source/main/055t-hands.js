/* ===================== [HANDS v1.12.14] BEGIN ===================== */
/* owner claudeA. Jessie: "Level up the hand animations please", with photos and two videos of a real hand (reaching, a stove,
   a relaxed curl, a hammer grip on a kitchen knife, a fist clenching, a punch, a wave, drawing a knife from a block), then the
   Esmaru art standard for hands: real anatomy, the scene's own light with crisp shadows, visible contact, weight in the timing,
   anticipation and follow-through, nothing popping between poses.
   The first-person hand was a mitten of five boxes and spheres (vmHand105). It is now a real hand, built fresh every frame:
   - a palm with thickness, the thenar and hypothenar pads, the transverse arch that cups round a grip, the metacarpal heads as
     knuckles; four fingers of three phalanges each and a thumb that sits low on the palm and turns in. Every joint is a rounded
     bend, so a knuckle swells on the outside and the skin folds on the inside. Short working nails with a pale free edge;
   - proportions from real hands (index 40/25/19 mm phalanges, middle 45/29/21, ring 42/27/20, little 33/20/18; thumb 44/32/27),
     sized by the character's frame, height, build and age;
   - lighting from the scene: the sun (or the moon) and sky the world uses, sun visibility traced through the voxels and the
     tree shadow map (a hand under a roof or in a cave gets no sun, only what the openings give), a warm lit side, a cool sky
     side, a red band at the terminator where light passes through skin, darker creases and finger gaps (per-vertex occlusion
     from the other fingers, the palm and the handle), and crisp cast shadows per pixel from the fingers, thumb, palm and the
     gripped handle (capsules traced in the fragment shader);
   - contact: a grip is solved, not posed. Each finger closes joint by joint until its pad meets the handle; the palm's flesh
     is pressed onto the handle surface by 0.3 mm. HAND1214.contact() measures the gaps for QA;
   - handles are round now (the gripped part of the axe, sword, dagger, mace, pick, club and staff), so fingers have something
     round to wrap;
   - motion: fingers run on springs (index first, little last), lag the wrist and settle; the forearm leads, the hand trails;
     pose changes blend (heavy tools slower); a tool is drawn up into the hand with an overshoot and a re-grip; a strike rings
     and settles; the hand sways against fast camera turns; fists clench as they come up; a straight punch corkscrews;
   - the sleeve is a cloth tube with a rolled cuff, built round the forearm's own cross-section so the arm never comes through
     it (the clearance is measured every frame, HAND1214.contact().sleeveMM); its slack swings with the arm and settles;
   - every skin tone the game offers: the nail beds follow the skin, the palm is lighter on deep skin, a sheen from the sky
     keeps deep skin's shape in shade, and the game's ink hatching (which keyed on dark pixels) no longer strokes the hand;
   - fists are solved closed (fingertips into the palm, the thumb across the first two fingers); the boxing guard sits up and
     in with the backs of the hands out, the elbow found from the shoulder and the wrist kept straight along the forearm;
   - reaching for something on the ground opens and spreads late, touches with the fingertips, pinches thumb to the first two
     fingers, and lifts the wrist first on the way back; a tool swing cocks the wrist and snaps through as the arm stops.
   v1.12.15: fair skin read tan (the deep-skin colour boost saturated it and the highlight cut darkened it). The boost now
   eases off on pale skin, the cut touches only true highlights, and fair skin keeps its own hue under the warm sun.
   Fallback: any error draws the old mitten for the rest of the session and is logged. */
const HAND1214 = { on: true, failed: false, err: null, inDVM: 0, f: 0, pend: [], arms: [], skip: null, st: {}, solved: new Map(), qa: null, args: null, prog: null, vbo: null, ibos: new Map(), vis: 1, visT: 0, drew: 0, sway: [0, 0], swv: [0, 0], cam: null, ms: 0 };
function fpBare1214() { return HAND1214.bare ? HAND1214.bare.apply(null, arguments) : undefined; }
(function () {
  'use strict';
  const H = HAND1214, TAU = Math.PI * 2;
  if (!H.orig) H.orig = { hand: vmHand105, arm: vmArm, box: vmBox, dvm: drawViewModel, pose: vmPose, cnd: collectNearbyDrop }; /* the originals, kept for the test reloads */
  const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x, cl = (x, a, b) => x < a ? a : x > b ? b : x;
  const sm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s], ma = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lrp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const orth = (v, n) => nrm(ma(v, n, -dot(v, n)));
  const easeIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const backOut = t => { const c = 1.45; t = clamp01(t) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
  /* frames: X across the bone, Y to the back of the hand (or the nail), Z along the bone. flex bends toward the palm side. */
  const flex = (F, a) => { const c = Math.cos(a), s = Math.sin(a); return { X: F.X, Y: ma(scl(F.Y, c), F.Z, s), Z: ma(scl(F.Z, c), F.Y, -s) }; };
  const abd = (F, a) => { const c = Math.cos(a), s = Math.sin(a); return { X: ma(scl(F.X, c), F.Z, -s), Y: F.Y, Z: ma(scl(F.Z, c), F.X, s) }; };
  const fbl = (A, B, t) => { const Z = nrm(lrp(A.Z, B.Z, t)), Y = orth(lrp(A.Y, B.Y, t), Z); return { X: orth(orth(lrp(A.X, B.X, t), Z), Y), Y, Z }; };
  const segLine = (A, B, C, u) => { const d = sub(B, A), w0 = sub(A, C), a = dot(d, d), b = dot(d, u), dd = dot(d, w0), e = dot(u, w0), den = a - b * b;
    const s = den > 1e-12 ? clamp01((b * e - dd) / den) : 0, P = ma(A, d, s), t = dot(sub(P, C), u); return len(sub(P, ma(C, u, t))); };
  const segSeg = (p1, q1, p2, q2) => { const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r); let s, t;
    if (a < 1e-12) { s = 0; t = clamp01(f / e); } else { const c = dot(d1, r); if (e < 1e-12) { t = 0; s = clamp01(-c / a); } else { const b = dot(d1, d2), den = a * e - b * b;
      s = den > 1e-12 ? clamp01((b * f - c * e) / den) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = clamp01(-c / a); } else if (t > 1) { t = 1; s = clamp01((b - c) / a); } } }
    return len(sub(ma(p1, d1, s), ma(p2, d2, t))); };
  const closestOnSeg = (p, a, b) => { const d = sub(b, a), e = dot(d, d); const t = e > 1e-12 ? clamp01(dot(sub(p, a), d) / e) : 0; return ma(a, d, t); };

  /* ---------- anatomy (metres, an adult of average size; scaled per character) ---------- */
  /* u across the palm (+ toward the thumb), v along it from the wrist, w to the back of the hand. L: phalanx lengths, r: half
     widths at the base, PIP, DIP and tip. so/sc: splay with the finger open / closed (closed fingers point at the thumb's root). */
  const FING = [
    { u: .0265, v: .0900, w: .0008, L: [.0400, .0245, .0190], r: [.0098, .0090, .0079, .0069], so: .11, sc: -.05 },
    { u: .0082, v: .0942, w: .0018, L: [.0445, .0285, .0205], r: [.0102, .0093, .0082, .0071], so: .02, sc: .02 },
    { u: -.0105, v: .0890, w: .0002, L: [.0415, .0270, .0200], r: [.0095, .0087, .0077, .0067], so: -.08, sc: .11 },
    { u: -.0272, v: .0790, w: -.0028, L: [.0325, .0195, .0175], r: [.0084, .0076, .0068, .0060], so: -.19, sc: .22 }];
  const THUMB = { u: .0205, v: .0175, w: -.0092, L: [.0440, .0320, .0265], r: [.0150, .0116, .0104, .0090] };
  const RY = .86, PADK = [1.05, 1.05, 1.13];
  /* poses: [MCP, PIP, DIP] per finger in radians, splay amount, thumb direction (in L, F, D), its roll, MCP and IP */
  const POSE = {
    rest: { f: [[.38, .5, .22], [.46, .58, .26], [.54, .64, .3], [.62, .72, .34]], sp: .45, cup: .25, th: { d: [.62, .6, -.5], roll: .25, m: .22, i: .18 } },
    open: { f: [[.06, .08, .05], [.05, .07, .04], [.07, .08, .05], [.1, .1, .07]], sp: .95, cup: 0, th: { d: [.8, .48, -.36], roll: .1, m: .06, i: .06 } },
    fist: { f: [[1.4, 1.72, .9], [1.46, 1.78, .92], [1.5, 1.8, .94], [1.55, 1.84, .96]], sp: 0, cup: .7, th: { d: [.3, .62, -.72], roll: .95, m: .62, i: .42 } },
    claw: { f: [[.7, 1.1, .7], [.75, 1.15, .72], [.8, 1.18, .74], [.86, 1.22, .76]], sp: .55, cup: .45, th: { d: [.5, .6, -.62], roll: .6, m: .38, i: .45 } },
    cup: { f: [[.16, .22, .12], [.16, .22, .12], [.18, .24, .13], [.2, .26, .14]], sp: .04, cup: .35, th: { d: [.42, .84, -.34], roll: .25, m: .1, i: .08 } },
    pinch: { f: [[.9, 1.05, .45], [.95, 1.1, .48], [1.05, 1.3, .72], [1.12, 1.36, .76]], sp: .1, cup: .5, th: { d: [.36, .66, -.66], roll: .85, m: .55, i: .2 } }, /* thumb pad on the first two fingertips: 0.6 mm apart on the drawn surface */
    hook: { f: [[.18, 1.22, .92], [.2, 1.28, .94], [.24, 1.3, .94], [1.0, 1.55, .9]], sp: .2, cup: .3, th: { d: [.46, .7, -.54], roll: .6, m: .52, i: .45 } }
  };
  const GRIP_TH = { d: [.52, .5, -.69], roll: .78 };
  /* round handles, along the grip's local y. r: [y, radius] points; bind: a cord binding [y0, y1, radius, colour];
     skip: the box or tube the tool drew for the same part [sx, sy, sz, oy, oz], left out once the round one is drawn. */
  const WOOD = [.4, .27, .14], LEATHER = [.2, .15, .11];
  const GRIPS = {
    axe: { yc: 0, r: [[-.13, .0212], [-.112, .0192], [-.09, .0172], [.1, .0166], [.45, .0158], [.57, .0156]], y0: -.13, y1: .57, mat: 4, col: WOOD, skip: [[.042, .04, .7, 0, .22]] },
    sword: { yc: -.008, r: [[-.1, .0146], [.06, .0146]], y0: -.1, y1: .06, mat: 5, col: LEATHER, skip: [[.035, .16, .035, -.02, 0]] },
    dagger: { yc: -.034, r: [[-.085, .0128], [.025, .0128]], y0: -.085, y1: .025, mat: 5, col: LEATHER, skip: [[.03, .11, .03, -.03, 0]] },
    mace: { yc: 0, r: [[-.1, .0164], [.46, .0156]], y0: -.1, y1: .46, mat: 4, col: WOOD, skip: [[.036, .56, .036, .18, 0]] },
    pick: { yc: 0, r: [[-.1, .0164], [.5, .0156]], y0: -.1, y1: .5, mat: 4, col: WOOD, skip: [[.036, .6, .036, .2, 0]] },
    club: { yc: 0, r: [[-.08, .0172], [.28, .0214]], y0: -.08, y1: .28, mat: 4, col: [.42, .29, .15], bind: [-.045, .005, .0194, [.78, .68, .48]], skip: [[.038, .36, .038, .1, 0], [.045, .05, .045, -.02, 0]] },
    staff: { yc: 0, r: [[-.5, .0146], [1, .0142]], y0: -.5, y1: 1, mat: 4, col: [.42, .29, .15], bind: [-.075, -.025, .017, [.78, .68, .48]], skip: [[.03, 1.5, .03, .25, 0], [.038, .05, .038, -.05, 0]] },
    pole: { yc: 0, r: [[-.5, .0187], [-.3, .0165], [.95, .0151]], y0: -.36, y1: .95, mat: 4, col: [.46, .33, .18], skip: [[.032, .65, .032, .3, 0], [.041, .045, .041, -.02, 0]] },
    torch: { yc: 0, r: [[-.15, .0180], [.2, .0180]], y0: -.15, y1: .2, mat: 4, col: [.35, .2, .11], skip: [] }, /* splits of pine heart tied together (055zzzzzzzzg) */
    bow: { yc: 0, r: [[-.055, .0166], [.055, .0166]], y0: -.055, y1: .055, mat: 5, col: [.3, .2, .12], skip: [] } /* a leather wrap round the riser */
  };
  const rAt = (g, y) => { if (g.bind && y >= g.bind[0] && y <= g.bind[1]) return g.bind[2]; const R = g.r; if (y <= R[0][0]) return R[0][1]; for (let i = 1; i < R.length; i++) if (y <= R[i][0]) { const k = (y - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * k; } return R[R.length - 1][1]; };
  const vAtLat = u => { const F = FING; if (u >= F[0].u) return F[0].v - (u - F[0].u) * .35; for (let i = 1; i < 4; i++) if (u >= F[i].u) { const k = (u - F[i].u) / (F[i - 1].u - F[i].u); return F[i].v + (F[i - 1].v - F[i].v) * k; } return F[3].v + (u - F[3].u) * .55; };
  /* the palm's surface: t from the wrist (0) to the knuckles (1), phi round the section (cos to the thumb side, sin to the back) */
  function palmPt(t, ph, cup, fl) {
    const c = Math.cos(ph), s = Math.sin(ph), e = 2 / 2.7, cc = Math.sign(c) * Math.pow(Math.abs(c), e), ss = Math.sign(s) * Math.pow(Math.abs(s), e), tt = clamp01(t);
    const W = .0262 + .0124 * sm(0, .55, tt) + (c < 0 ? .0016 * sm(.2, .8, tt) : 0);
    const Td = .0150 - .0032 * tt;
    let Tp = .0160 - .0032 * sm(.5, 1, tt);
    Tp += .0084 * Math.exp(-Math.pow((tt - .3) / .22, 2)) * Math.pow(Math.max(0, c), 1.6);
    Tp += .0046 * Math.exp(-Math.pow((tt - .45) / .28, 2)) * Math.pow(Math.max(0, -c), 1.6);
    Tp -= .0024 * Math.exp(-Math.pow((tt - .58) / .2, 2)) * Math.max(0, 1 - Math.abs(c) * 1.6);
    const lat = W * cc; let ver = (s > 0 ? Td : Tp) * ss;
    ver -= cup * .010 * (lat / W) * (lat / W) * sm(.1, .9, tt);
    if (s > 0 && t > .7) { let kb = 0; for (let i = 0; i < 4; i++) { const d = (lat - FING[i].u) / .0068; kb += Math.exp(-d * d) * (.35 + .65 * fl[i]); } ver += .0034 * kb * s * s * sm(.72, 1, t); }
    if (s > 0) { let tb = 0; for (let i = 0; i < 4; i++) { const d = (lat - FING[i].u * (.45 + .55 * tt)) / .0034; tb += Math.exp(-d * d) * (.5 + .5 * fl[i]); } ver += .0007 * tb * s * s * sm(.25, .6, tt) * (1 - sm(.8, .95, tt)); }
    const vEnd = vAtLat(lat) + (s < 0 ? .0085 * Math.pow(-s, 1.5) : 0);
    return [lat, ver, tt * vEnd];
  }
  const archW = (i, cup) => FING[i].w - cup * [.0016, 0, .0032, .0078][i];

  /* ---------- the vertex buffer: position, normal, colour, (occlusion, material, u, v), s ---------- */
  const ST = 14, MAXV = 7600, VB = new Float32Array(MAXV * ST), CEN = new Float32Array(MAXV * 3), PART = new Uint8Array(MAXV);
  let nv = 0; const grids = [];
  function vput(p, c, col, ao, mat, u, v, s, part) {
    if (nv >= MAXV) return; const o = nv * ST; VB[o] = p[0]; VB[o + 1] = p[1]; VB[o + 2] = p[2]; VB[o + 6] = col[0]; VB[o + 7] = col[1]; VB[o + 8] = col[2];
    VB[o + 9] = ao; VB[o + 10] = mat + 10 * part; VB[o + 11] = u; VB[o + 12] = v; VB[o + 13] = s; CEN[nv * 3] = c[0]; CEN[nv * 3 + 1] = c[1]; CEN[nv * 3 + 2] = c[2]; PART[nv] = part; nv++; }
  const grid = (o, R, M, closed) => grids.push({ o, R, M, closed });
  function normals() {
    for (let q = 0; q < grids.length; q++) { const g = grids[q], o = g.o, R = g.R, M = g.M, closed = g.closed, row = M * ST;
      for (let i = 0; i < R; i++) for (let j = 0; j < M; j++) { const id = o + i * M + j, at = id * ST, ce = id * 3, line = (o + i * M) * ST;
        const jm = line + (closed ? (j + M - 1) % M : Math.max(0, j - 1)) * ST, jp = line + (closed ? (j + 1) % M : Math.min(M - 1, j + 1)) * ST, im = i > 0 ? at - row : at, ip = i < R - 1 ? at + row : at;
        const tx = VB[jp] - VB[jm], ty = VB[jp + 1] - VB[jm + 1], tz = VB[jp + 2] - VB[jm + 2], lx = VB[ip] - VB[im], ly = VB[ip + 1] - VB[im + 1], lz = VB[ip + 2] - VB[im + 2];
        let nx = ly * tz - lz * ty, ny = lz * tx - lx * tz, nz = lx * ty - ly * tx;
        const ox = VB[at] - CEN[ce], oy = VB[at + 1] - CEN[ce + 1], oz = VB[at + 2] - CEN[ce + 2];
        let l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l < 1e-12) { nx = ox; ny = oy; nz = oz; l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; }
        if (nx * ox + ny * oy + nz * oz < 0) l = -l; VB[at + 3] = nx / l; VB[at + 4] = ny / l; VB[at + 5] = nz / l; } } }
  function indexBuf() {
    const key = grids.map(g => g.R + ',' + g.M + (g.closed ? 'c' : 'o')).join(';') + (sculpt ? sculpt.sex + sculpt.at : ''); let ib = H.ibos.get(key); if (ib) return ib;
    const I = []; for (const g of grids) { const { o, R, M, closed } = g; const J = closed ? M : M - 1;
      for (let i = 0; i < R - 1; i++) for (let j = 0; j < J; j++) { const a = o + i * M + j, b = o + i * M + (j + 1) % M, c = o + (i + 1) * M + (j + 1) % M, d = o + (i + 1) * M + j; I.push(a, b, c, a, c, d); } }
    if (sculpt) for (const f of sculpt.F) I.push(f + sculpt.at);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
    ib = { b, n: I.length }; if (H.ibos.size > 24) { for (const v of H.ibos.values()) gl.deleteBuffer(v.b); H.ibos.clear(); } H.ibos.set(key, ib); return ib; }

  /* ---------- the sculpted hand (23 Dec 2026) ----------
     Jessie: "improve those hand animation too please", "Not just motion but the way it looks", "make a more masculine version of my hand
     for playing as Mateo or male heir". The joints, grips, springs and light below are unchanged; what they move is now the hand
     baked from Jessie's own (055uz, tools/hands/bake-hand.py): the masculine sculpt for Mateo and a male heir, Jessie's for a
     female heir. Each vertex follows one or two of the same seventeen bones the solver already places. The tubes stay as the
     fallback if the sculpt is missing. */
  let sculpt = null; const SCULPT = {}, BM = new Float64Array(17 * 12), QV = [0, 0, 0];
  const BPH = [[.046, .032, .027], [.040, .025, .019], [.045, .029, .021], [.042, .027, .020], [.033, .020, .018]], BTH = nrm([-.34, -.80, -.50]);
  /* the thumb's own rest axes in the sculpt: along it, and square to its nail */
  const BTA = (() => { const g = orth(nrm([-.5, -.4, 1]), BTH), p = orth([-1, 0, 0], BTH), Y = scl(nrm(add(scl(g, .62), scl(p, .38))), -1); return { X: crs(Y, BTH), Y, Z: BTH }; })();
  function sculptOf() {
    if (typeof BHANDS === 'undefined' || !BHANDS.on || !BHANDS.tape || H.tubes) return null; const sex = H.sexOv || BHANDS.sexOf(playerDNA()); if (SCULPT[sex]) return SCULPT[sex]; const M = BHANDS.tape(sex, 0); if (!M) return null;
    /* bone origins; the wrist drawn to this arm; which part each vertex belongs to */
    const O = [[0, 0, 0], [0, 0, 0]]; for (const f of BHANDS.layout({ H: 1.75, faR: .045 }, 1)) for (let k = 0; k < 3; k++) O.push(f[k]);
    const F = Array.from(M.F), extra = [], seen = new Map(), P = new Float32Array(M.n * 3), P2 = new Float32Array(M.n * 3), part = new Uint8Array(M.n), up = new Float32Array(M.n), w = new Float32Array(M.n);
    for (let i = 0; i < M.n; i++) { let x = M.P[i * 3], y = M.P[i * 3 + 1], z = M.P[i * 3 + 2]; const arm = M.b[i] < 2 && M.b2[i] < 2, q = sm(-.042, -.002, y), tuck = 1 - .10 * sm(.004, .018, y);
      if (arm) { x *= (1 + ((x > 0 ? .0160 : .0172) / .0185 - 1) * q) * tuck; z *= (1 + (.0268 / .026 - 1) * q) * tuck; }
      const a = O[M.b[i]], b = O[M.b2[i]]; P[i * 3] = x - a[0]; P[i * 3 + 1] = y - a[1]; P[i * 3 + 2] = z - a[2]; P2[i * 3] = x - b[0]; P2[i * 3 + 1] = y - b[1]; P2[i * 3 + 2] = z - b[2];
      const d = M.w[i] > .5 ? M.b2[i] : M.b[i]; part[i] = d < 2 ? 0 : 1 + ((d - 2) / 3 | 0); up[i] = sm(-.026, .008, y); w[i] = arm ? BHANDS.foreShare(y) : M.w[i]; if (arm) w[i] = M.b[i] === 1 ? w[i] : 1 - w[i]; }
    /* one part per triangle: the vertices along each border are doubled, so the shader never blends two part numbers */
    for (let t = 0; t < F.length; t += 3) { const q = Math.max(part[F[t]], part[F[t + 1]], part[F[t + 2]]); for (let k = 0; k < 3; k++) { const i = F[t + k]; if (part[i] === q) continue; const id = i * 8 + q; if (!seen.has(id)) { seen.set(id, M.n + extra.length / 2); extra.push(i, q); } F[t + k] = seen.get(id); } }
    return SCULPT[sex] = { sex, M, F, extra, P, P2, part, up, w, col: new Float32Array(M.n * 3), skin: '', at: 0, wide: sex === 'm' ? 1.12 : 1 };
  }
  const bset = (b, x, y, z, t) => { const o = b * 12; for (let i = 0; i < 3; i++) { BM[o + i] = x[i]; BM[o + 3 + i] = y[i]; BM[o + 6 + i] = z[i]; BM[o + 9 + i] = t[i]; } };
  function sculptArm(J, af) { const { O, L, F, D, S, thick: th } = J; bset(0, scl(af.Y, S * th), scl(af.Z, -S), scl(af.X, -S * th), O); bset(1, scl(D, S * th), scl(F, -S * 1.047), scl(L, -S * sculpt.wide), O); }
  function sculptPut(J, chains, tch, af) {
    const { O, L, F, D, S, T, thick: th } = J, C = sculpt, M = C.M, sk = J.T.dors, key = sk[0] + ',' + sk[1] + ',' + sk[2];
    for (let f = 0; f < 5; f++) { const ch = f ? chains[f - 1] : tch, len = f ? FING[f - 1].L : THUMB.L;
      for (let k = 0; k < 3; k++) { const R = ch.R[k + 1], y = len[k] / BPH[f][k] * S, t = S * th; if (f) bset(2 + f * 3 + k, scl(R.Y, t), scl(R.Z, -y), scl(R.X, -t), ch.p[k]);
        else { const col = j => [0, 1, 2].map(i => (R.X[i] * BTA.X[j] + R.Y[i] * BTA.Y[j]) * t + R.Z[i] * BTA.Z[j] * y); bset(2 + k, col(0), col(1), col(2), ch.p[k]); } } }
    if (C.skin !== key) {   /* all that doesn't change from picture to picture: colour, part, place in the picture. Laid down in one go below, and only place and normal are worked out anew (28 Dec 2026) */
      C.skin = key; const tn = BHANDS.tones(sk), n = M.n, E = C.extra, all = n + E.length / 2, W = C.still || (C.still = new Float32Array(all * ST)), Q = C.parts || (C.parts = new Uint8Array(all));
      for (let i = 0; i < n; i++) { BHANDS.skinAt(M, i, tn, QV); const c = lrp(T.palm, T.dors, sm(-.4, .4, M.N[i * 3])), u = C.up[i], o = i * ST; for (let k = 0; k < 3; k++) W[o + 6 + k] = QV[k] + (c[k] - QV[k]) * u;
        W[o + 9] = 1; W[o + 10] = 200 + C.part[i]; W[o + 11] = M.UV[i * 2] / 65535; W[o + 12] = M.UV[i * 2 + 1] / 65535; W[o + 13] = C.up[i]; Q[i] = C.part[i]; }
      for (let k = 0; k < E.length; k += 2) { const to = n + k / 2, o = to * ST, f = E[k] * ST; W.copyWithin(o, f, f + ST); W[o + 10] = 200 + E[k + 1]; Q[to] = E[k + 1]; } }
    C.at = nv; const { P, P2, w } = C, E = C.extra, N = M.N, b1 = M.b, b2 = M.b2, n = M.n; VB.set(C.still, nv * ST); PART.set(C.parts, nv);
    for (let i = 0, o = nv * ST, q = 0; i < n; i++, o += ST, q += 3) { const a = b1[i] * 12, u = w[i], x = P[q], y = P[q + 1], z = P[q + 2], nx = N[q], ny = N[q + 1], nz = N[q + 2], a0 = BM[a], a1 = BM[a + 1], a2 = BM[a + 2], a3 = BM[a + 3], a4 = BM[a + 4], a5 = BM[a + 5], a6 = BM[a + 6], a7 = BM[a + 7], a8 = BM[a + 8];
      let X = a0 * x + a3 * y + a6 * z + BM[a + 9], Y = a1 * x + a4 * y + a7 * z + BM[a + 10], Z = a2 * x + a5 * y + a8 * z + BM[a + 11], mx = a0 * nx + a3 * ny + a6 * nz, my = a1 * nx + a4 * ny + a7 * nz, mz = a2 * nx + a5 * ny + a8 * nz;
      if (u !== 0) { const v = 1 - u, b = b2[i] * 12, x2 = P2[q], y2 = P2[q + 1], z2 = P2[q + 2], c0 = BM[b], c1 = BM[b + 1], c2 = BM[b + 2], c3 = BM[b + 3], c4 = BM[b + 4], c5 = BM[b + 5], c6 = BM[b + 6], c7 = BM[b + 7], c8 = BM[b + 8];
        X = v * X + u * (c0 * x2 + c3 * y2 + c6 * z2 + BM[b + 9]); Y = v * Y + u * (c1 * x2 + c4 * y2 + c7 * z2 + BM[b + 10]); Z = v * Z + u * (c2 * x2 + c5 * y2 + c8 * z2 + BM[b + 11]);
        mx = v * mx + u * (c0 * nx + c3 * ny + c6 * nz); my = v * my + u * (c1 * nx + c4 * ny + c7 * nz); mz = v * mz + u * (c2 * nx + c5 * ny + c8 * nz); }
      const l = 1 / (Math.sqrt(mx * mx + my * my + mz * mz) || 1); VB[o] = X; VB[o + 1] = Y; VB[o + 2] = Z; VB[o + 3] = mx * l; VB[o + 4] = my * l; VB[o + 5] = mz * l; }
    for (let k = 0, o = (nv + n) * ST; k < E.length; k += 2, o += ST) { const f = (nv + E[k]) * ST; for (let c = 0; c < 6; c++) VB[o + c] = VB[f + c]; }
    nv += M.n + E.length / 2;
  }

  /* ---------- skin tones from the character's skin ---------- */
  function tones(sk) {
    const Lm = .3 * sk[0] + .59 * sk[1] + .11 * sk[2], dark = clamp01(1 - Lm / .62);
    const palm = lrp(sk, [.86, .64, .56], .16 + .42 * dark), dors = [sk[0] * .975, sk[1] * .945, sk[2] * .925];
    const knuck = lrp(dors, [dors[0] * .7, dors[1] * .6, dors[2] * .58], .35 + .55 * dark), pad = lrp(palm, [.9, .55, .5], .13);
    const nail = lrp(sk, [.87, .64, .6], .44 + .1 * (1 - dark)); /* the nail bed follows the skin: pink over fair skin, a pinkish brown over deep skin */
    return { sk, palm, dors, knuck, pad, nail, dark };
  }

  /* ---------- a finger or thumb as a tube with rounded bends ---------- */
  function fillet(out, Jp, Fa, Fb, r, u, ang, del) {
    const pa = ma(Jp, Fa.Z, -del), pb = ma(Jp, Fb.Z, del), fold = Math.sin(Math.min(1.7, Math.abs(ang)) / 2);
    for (const t of [0, .5, 1]) out.push({ c: add(add(scl(pa, (1 - t) * (1 - t)), scl(Jp, 2 * t * (1 - t))), scl(pb, t * t)), fr: fbl(Fa, Fb, t), r, u: u + (t - .5) * .1, fold: fold * (t === .5 ? 1 : .5), pad: 0 }); }
  function digit(ch, rr, Ls, base, u0, part, T, isThumb) {
    const smp = [], [p0, p1, p2, p3] = ch.p, [Rb, R0, R1, R2] = ch.R, M = 10;
    smp.push({ c: ma(p0, Rb.Z, isThumb ? -.005 : -.013), fr: Rb, r: rr[0] * (isThumb ? .55 : .9), u: -.3, fold: 0, pad: 0 }); /* buried in the palm (the thumb's root stays under the thenar) */
    fillet(smp, p0, Rb, R0, rr[0] * 1.03, 0, ch.A[0], .55 * rr[0]);
    for (const q of [.33, .66]) smp.push({ c: ma(p0, R0.Z, Ls[0] * q), fr: R0, r: (rr[0] + (rr[1] - rr[0]) * q) * .95, u: q, fold: 0, pad: 1 });
    fillet(smp, p1, R0, R1, rr[1] * 1.05, 1, ch.A[1], .55 * rr[1]);
    smp.push({ c: ma(p1, R1.Z, Ls[1] * .5), fr: R1, r: (rr[1] + rr[2]) * .5 * .95, u: 1.5, fold: 0, pad: 1 });
    fillet(smp, p2, R1, R2, rr[2] * 1.04, 2, ch.A[2], .55 * rr[2]);
    const r3 = rr[3], cz = Ls[2] - r3; smp.push({ c: ma(p2, R2.Z, cz * .55), fr: R2, r: rr[2] + (r3 - rr[2]) * .55, u: 2.3, fold: 0, pad: 2 });
    const cc = ma(p2, R2.Z, cz), caps = [0, .55, .95, 1.25, 1.47, 1.565];
    caps.forEach((b, k) => smp.push({ c: ma(cc, R2.Z, r3 * Math.sin(b)), fr: R2, r: r3 * Math.max(.05, Math.cos(b)), u: 2.55 + .45 * k / 5, fold: 0, pad: 2, tip: 1, cb: Math.max(.002, Math.cos(b)) }));
    const o = nv;
    for (const q of smp) { const { X, Y } = q.fr; const ry = q.r * RY;
      for (let j = 0; j < M; j++) { const ph = j / M * TAU, c = Math.cos(ph), s = Math.sin(ph); let lat = q.r * c, ver = ry * s;
        if (s < 0) { ver *= q.pad ? PADK[q.pad] : 1; ver *= 1 - .13 * q.fold; } else ver *= 1 + .07 * q.fold;
        if (q.tip) { const kc = Math.max(.05, q.cb); lat *= Math.pow(q.cb, .55) / kc; ver *= s < 0 ? 1.08 : Math.pow(q.cb, .3) / kc * .92; } /* the pulp rounds, the back stays flat under the nail */
        const p = add(q.c, add(scl(X, lat), scl(Y, ver)));
        const df = sm(-.3, .35, s); let col = lrp(q.pad === 2 && s < 0 ? T.pad : T.palm, T.dors, df);
        const jn = Math.max(Math.exp(-Math.pow((q.u - 1) / .12, 2)), Math.exp(-Math.pow((q.u - 2) / .1, 2)) * .8, Math.exp(-Math.pow(q.u / .14, 2)) * .7);
        if (s > 0) col = lrp(col, T.knuck, jn * sm(.2, .8, s) * .75);
        const ao = 1 - (s < 0 ? .38 * q.fold * (-s) : 0);
        vput(p, q.c, col, ao, 0, q.u + (isThumb ? 10 : 0), c, s, part); } }
    grid(o, smp.length, M, true);
    /* the nail: a plate over the end of the distal phalanx, sunk into the folds at its sides, running a little past the tip */
    const no = nv, RA = [0, .12, .3, .5, .7, .86, 1, 1.06, 1.11], NA = 5, z0 = Ls[2] * .42, z1 = cz + r3 * .86;
    const topAt = z => { const rx = rr[2] + (r3 - rr[2]) * clamp01(z / Ls[2]); if (z <= cz) return rx * RY; const cb = Math.cos(Math.asin(Math.min(1, (z - cz) / r3))); return r3 * RY * Math.pow(Math.max(.002, cb), .3) * .92; };
    const latAt = z => { if (z <= cz) return rr[2] + (r3 - rr[2]) * clamp01(z / Ls[2]); const cb = Math.cos(Math.asin(Math.min(1, (z - cz) / r3))); return r3 * Math.pow(Math.max(.002, cb), .55); };
    for (const a of RA) { const z = a <= 1 ? z0 + (z1 - z0) * a : z1 + (a - 1) * r3 * 1.3, zs = Math.min(z, z1), top = topAt(zs) - (a > 1 ? (a - 1) * .006 * r3 / .007 : 0), rx = latAt(zs) * (a > 1 ? 1 - (a - 1) * 2.2 : 1);
      const wph = .92 * Math.sqrt(clamp01(a / .14 + .08)) * (1 - .4 * sm(.8, 1.11, a)), c0 = ma(p2, R2.Z, z);
      for (let k = 0; k < NA; k++) { const across = k / (NA - 1) * 2 - 1, ph = Math.PI / 2 + across * wph, lift = .00055 * (1 - across * across) + .00005;
        const p = add(c0, add(scl(R2.X, (rx * .98 + lift) * Math.cos(ph)), scl(R2.Y, (top + lift) * Math.sin(ph))));
        vput(p, c0, T.nail, 1, 3, a, across, 1, part); } }
    grid(no, RA.length, NA, false);
  }
  function fingerChain(i, A, sp, cup, O, L, F, D, S) {
    const f = FING[i], k = clamp01(A[0] / 1.4), spl = f.so * sp * (1 - k) + f.sc * k;
    const Rb = abd({ X: L, Y: D, Z: F }, spl), p0 = ma(ma(ma(O, L, f.u * S * (sculpt ? sculpt.wide : 1)), F, f.v * S), D, archW(i, cup) * S);
    const R0 = flex(Rb, A[0]), p1 = ma(p0, R0.Z, f.L[0] * S), R1 = flex(R0, A[1]), p2 = ma(p1, R1.Z, f.L[1] * S), R2 = flex(R1, A[2]), p3 = ma(p2, R2.Z, f.L[2] * S);
    return { p: [p0, p1, p2, p3], R: [Rb, R0, R1, R2], A };
  }
  function thumbChain(m, i, d, roll, O, L, F, D, S) {
    const b = THUMB, p0 = ma(ma(ma(O, L, b.u * S), F, b.v * S), D, b.w * S);
    const Z = nrm(add(add(scl(L, d[0]), scl(F, d[1])), scl(D, d[2]))), Y0 = orth(add(scl(L, .42), scl(D, .9)), Z), X0 = orth(orth(add(scl(F, -.7), scl(D, -.5)), Z), Y0);
    const cr = Math.cos(roll), sr = Math.sin(roll), Y = nrm(add(scl(Y0, cr), scl(X0, sr))), X = orth(orth(add(scl(X0, cr), scl(Y0, -sr)), Z), Y);
    const Rb = { X, Y, Z }, p1 = ma(p0, Z, b.L[0] * S), R1 = flex(Rb, m), p2 = ma(p1, R1.Z, b.L[1] * S), R2 = flex(R1, i), p3 = ma(p2, R2.Z, b.L[2] * S);
    return { p: [p0, p1, p2, p3], R: [Rb, Rb, R1, R2], A: [0, m, i] };
  }

  /* ---------- the grip, solved: each joint closes until something touches ---------- */
  const GA = .2, GVC = .068;
  function solveGrip(g, S, th) {
    const key = (sculpt ? sculpt.sex : '') + (g ? g.id : 'none') + ':' + S.toFixed(3) + ':' + th.toFixed(3); let R = H.solved.get(key); if (R) return R;
    const L = [1, 0, 0], F = [0, 1, 0], D = [0, 0, 1], O = [0, 0, 0], ca = Math.cos(GA), sa = Math.sin(GA), Hd = [ca, sa, 0], cup = .55;
    /* the sculpt's flesh is fuller than the tubes': its own measure, so the fingers stop on the handle and not in it */ const rk = sculpt ? (sculpt.sex === 'm' ? 1.26 : 1.12) : 1, tpc = palmPt(GVC / .09, -Math.PI / 2, cup, [1, 1, 1, 1])[1] * -S + (sculpt ? .0022 * S : 0), yc = g.yc, r0 = rAt(g, yc), C = [0, GVC * S, -(tpc + r0) + .0008];
    const rAtF = p => rAt(g, yc + dot(sub(p, C), Hd)), squash = .0004;
    const out = { f: [], th: null, yc, r0, tpc };
    for (let i = 0; i < 4; i++) { const A = [.12, .12, .06], MAX = [1.6, 1.9, 1.25], rr = FING[i].r.map(x => x * S * th * rk);
      const pen = (j) => { const ch = fingerChain(i, A, 0, cup, O, L, F, D, S); for (let q = j; q < 3; q++) { const mid = lrp(ch.p[q], ch.p[q + 1], .5), rad = (rr[q] + rr[q + 1]) * .5 * RY * PADK[q];
          if (segLine(ch.p[q], ch.p[q + 1], C, Hd) < rAtF(mid) + rad - squash) return true; } return false; };
      for (let j = 0; j < 3; j++) { if (pen(j)) continue; let hit = -1; const lo = A[j];
        for (let a = lo + .05; a <= MAX[j] + 1e-9; a += .05) { A[j] = a; if (pen(j)) { hit = a; break; } }
        if (hit < 0) { A[j] = MAX[j]; continue; } let a0 = hit - .05, a1 = hit; for (let it = 0; it < 12; it++) { const m = (a0 + a1) / 2; A[j] = m; if (pen(j)) a1 = m; else a0 = m; } A[j] = a0; }
      out.f.push(A.slice()); }
    /* the thumb wraps the other way round the handle and comes to rest on the index and middle fingers */
    const ich = fingerChain(0, out.f[0], 0, cup, O, L, F, D, S), mch = fingerChain(1, out.f[1], 0, cup, O, L, F, D, S), irr = FING[0].r.map(x => x * S * th * rk), trr = THUMB.r.map(x => x * S * th * rk);
    const tA = [0, .05, .05], tpen = j => { const ch = thumbChain(tA[1], tA[2], GRIP_TH.d, GRIP_TH.roll, O, L, F, D, S);
      for (let q = Math.max(1, j); q < 3; q++) { const rad = (trr[q] + trr[q + 1]) * .5 * RY, mid = lrp(ch.p[q], ch.p[q + 1], .5);
        if (segLine(ch.p[q], ch.p[q + 1], C, Hd) < rAtF(mid) + rad - squash) return true;
        for (const fc of [ich, mch]) for (let k = 1; k < 3; k++) if (segSeg(ch.p[q], ch.p[q + 1], fc.p[k], fc.p[k + 1]) < rad + (irr[k] + irr[k + 1]) * .5 * RY - squash) return true; } return false; };
    for (let j = 1; j < 3; j++) { if (tpen(j)) continue; let hit = -1; for (let a = tA[j] + .05; a <= 1.3; a += .05) { tA[j] = a; if (tpen(j)) { hit = a; break; } }
      if (hit < 0) { tA[j] = 1.3; continue; } let a0 = hit - .05, a1 = hit; for (let it = 0; it < 12; it++) { const m = (a0 + a1) / 2; tA[j] = m; if (tpen(j)) a1 = m; else a0 = m; } tA[j] = a0; }
    out.th = { d: GRIP_TH.d, roll: GRIP_TH.roll, m: tA[1], i: tA[2] };
    if (H.solved.size > 40) H.solved.clear(); H.solved.set(key, out); return out;
  }

  /* ---------- the fist, solved: the fingers fold until their pads meet the palm, the thumb closes over the index and middle ---------- */
  function solveFist(S, th) {
    const key = (sculpt ? sculpt.sex : '') + 'fist:' + S.toFixed(3) + ':' + th.toFixed(3); let R = H.solved.get(key); if (R) return R;
    const L = [1, 0, 0], F = [0, 1, 0], D = [0, 0, 1], O = [0, 0, 0], cup = POSE.fist.cup, fl = [1, 1, 1, 1], squash = .0004, TH = H.FIST_TH || POSE.fist.th;
    const palmW = (u, v) => { const t = clamp01(v / vAtLat(u)); let best = 0, bd = 9; for (let k = 1; k < 24; k++) { const q = palmPt(t, -Math.PI + k / 24 * Math.PI, cup, fl), dd = Math.abs(q[0] * th - u); if (dd < bd) { bd = dd; best = q[1] * th; } } return best; };
    const out = { f: [], th: null };
    for (let i = 0; i < 4; i++) { const A = [1.5 + .035 * i, 1.78, .3], rr = FING[i].r.map(x => x * S * th);
      const pen = (from) => { const ch = fingerChain(i, A, 0, cup, O, L, F, D, S); for (let q = from; q < 3; q++) for (const k of [.35, .7, 1]) { const p = lrp(ch.p[q], ch.p[q + 1], k), rad = (rr[q] + (rr[q + 1] - rr[q]) * k) * RY * PADK[q];
            const v = p[1] / S, u = p[0] / S; if (v < .005 || v > vAtLat(u) + .002) continue; if (p[2] + rad > palmW(u, v) * S - squash) return true; } return false; };
      while (pen(1) && A[1] > 1.2) A[1] -= .04; /* the middle phalanx folds no further than the palm lets it */
      { let hit = -1; for (let a = A[2] + .04; a <= 1.45 + 1e-9; a += .04) { A[2] = a; if (pen(2)) { hit = a; break; } } /* then the tip curls until its pad meets the palm */
        if (hit < 0) A[2] = 1.45; else { let a0 = hit - .04, a1 = hit; for (let it = 0; it < 10; it++) { const m = (a0 + a1) / 2; A[2] = m; if (pen(2)) a1 = m; else a0 = m; } A[2] = a0; } }
      out.f.push(A.slice()); }
    const ich = fingerChain(0, out.f[0], 0, cup, O, L, F, D, S), mch = fingerChain(1, out.f[1], 0, cup, O, L, F, D, S), irr = FING[0].r.map(x => x * S * th), trr = THUMB.r.map(x => x * S * th);
    const tA = [0, .05, .05], tpen = j => { const ch = thumbChain(tA[1], tA[2], TH.d, TH.roll, O, L, F, D, S);
      for (let q = Math.max(1, j); q < 3; q++) { const rad = (trr[q] + trr[q + 1]) * .5 * RY; for (const fc of [ich, mch]) for (let k = 0; k < 3; k++) if (segSeg(ch.p[q], ch.p[q + 1], fc.p[k], fc.p[k + 1]) < rad + (irr[k] + irr[k + 1]) * .5 * RY - squash) return true; } return false; };
    for (let j = 1; j < 3; j++) { if (tpen(j)) continue; let hit = -1; for (let a = tA[j] + .05; a <= 1.25; a += .05) { tA[j] = a; if (tpen(j)) { hit = a; break; } }
      if (hit < 0) { tA[j] = 1.25; continue; } let a0 = hit - .05, a1 = hit; for (let it = 0; it < 10; it++) { const m = (a0 + a1) / 2; tA[j] = m; if (tpen(j)) a1 = m; else a0 = m; } tA[j] = a0; }
    out.th = { d: TH.d, roll: TH.roll, m: tA[1], i: tA[2] };
    if (H.solved.size > 40) H.solved.clear(); H.solved.set(key, out); return out;
  }

  /* ---------- the shader: the scene's sun, sky and torchlight, crisp capsule shadows, creases and nails ---------- */
  function prog() {
    if (H.prog) return H.prog;
    const der = typeof BHANDS !== 'undefined' && BHANDS.glsl && gl.getExtension('OES_standard_derivatives');
    H.prog = mkProg(`attribute vec3 aPos,aNor,aCol;attribute vec4 aX;attribute float aS;uniform mat4 uVP,uM;uniform vec3 uCam;varying vec3 vP,vN,vC;varying vec4 vX;varying float vS,vD;
void main(){vec4 w=uM*vec4(aPos,1.);vP=aPos;vN=aNor;vC=aCol;vX=aX;vS=aS;vD=length(w.xyz-uCam);gl_Position=uVP*w;}`,
`${der ? '#extension GL_OES_standard_derivatives : enable\n' : ''}#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uSunV,uSunC,uSky,uGnd,uBLc,uUpV,uBlV;uniform vec4 uCaps[28];uniform float uNC,uDbg;uniform vec2 uSkG;varying vec3 vP,vN,vC;varying vec4 vX;varying float vS,vD;${FOGF}
uniform sampler2D uHMap;uniform float uHOn;uniform vec3 uHSkin;${typeof BHANDS !== 'undefined' && BHANDS.glsl ? BHANDS.glsl + (der ? BHANDS.glslBump : '') : 'vec3 handTone(vec3 s,vec3 m){return s;}'}
float ln(float x,float c,float w){float d=(x-c)/w;return exp(-d*d);}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
// real skin close to the eye (26 Dec 2026, docs/research/BODY-ANATOMY.md): patches of brown and, apart from them, of blood, from a centimetre down to a pinhead; and the crossed fine lines, a millimetre apart, faded before they could shimmer
float n2(vec2 p){return vn(p)*2.-1.;}
float l16(vec2 w){float a=dot(w,vec2(.86,.51))+.55*n2(w*.55)+.2*n2(w*1.7),b=dot(w,vec2(-.42,.91))+.55*n2(w*.55+9.)+.2*n2(w*1.7+5.);return max(1.-abs(fract(a)-.5)*7.,0.)*(.7+.3*n2(w*.3+3.))+max(1.-abs(fract(b)-.5)*7.,0.)*(.7+.3*n2(w*.3+6.));}
vec3 tone16(vec2 w,float pm){float b=.5*n2(w*.112)+.4*n2(w*.284+3.)+.4*n2(w*.76+7.),r=.5*n2(w*.084+11.)+.4*n2(w*.22+5.)+.35*n2(w*.6+9.);return 1.+(b*(1.-.6*pm))*vec3(-.055,-.085,-.12)+(r*(1.+.5*pm)+.25)*vec3(.004,-.052,-.036);}
${der ? `vec3 line16(vec2 w,vec3 N,float k,out float c){float f=(1.-smoothstep(.12,.42,length(abs(dFdx(w))+abs(dFdy(w)))))*k,h=f>0.?-l16(w)*f*.000028:0.;c=1.+h*4200.;vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,N),r2=cross(N,px);float d=dot(px,r1);return normalize(abs(d)*N-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));}` : ''}
float shad(vec3 p,vec3 L,float pt){float s=1.;for(int i=0;i<14;i++){if(float(i)>=uNC)break;vec4 A=uCaps[i*2];vec4 B4=uCaps[i*2+1];vec3 B=B4.xyz;vec3 d2=B-A.xyz,r0=p-A.xyz;float e=max(dot(d2,d2),1e-8),b=dot(L,d2),c=dot(L,r0),f=dot(d2,r0);float ds=length(r0-d2*clamp(f/e,0.,1.))/A.w;if(abs(B4.w-pt)<.5&&ds<1.5)continue;float jn=min(B4.w,pt)<.5&&max(B4.w,pt)<5.5?smoothstep(1.15,1.9,ds):1.;float dn=e-b*b;float t=dn>1e-9?max((b*f-c*e)/dn,0.):0.;float u=clamp((b*t+f)/e,0.,1.);vec3 q=A.xyz+d2*u;t=max(dot(q-p,L),0.);s=min(s,mix(1.,smoothstep(A.w*.80,A.w*1.10,length(p+L*t-q)),jn));}return s;}   // jn: a finger throws no hard edge on the hand it grows out of
void main(){vec3 N=normalize(vN);float pt=floor(vX.y*.1+.01),m=vX.y-pt*10.,ao=vX.x,u=vX.z,v=vX.w,s=vS;vec3 al=vC;float hd=step(150.,vX.y);if(hd>.5){m=2.;pt=floor(vX.y-199.5);}float skin=1.-step(2.5,m);float spP=18.,spI=.06;
 if(hd>.5){if(uHOn>.5){vec3 q=texture2D(uHMap,vec2(u,v)).rgb;float nl=smoothstep(.55,.72,q.b);float pm=smoothstep(.55,.85,q.r)*(1.-s);al=mix(handTone(uHSkin,q),vC,s);vec2 w16=vec2(u,v)*250.;al*=mix(tone16(w16,pm),vec3(1.),nl);${der ? 'N=handBump(uHMap,vec2(u,v),N,vP,1.-s);{float c16;N=line16(w16,N,(1.-pm)*(1.-smoothstep(.1,.5,q.b)),c16);al*=c16;}' : ''}spP=mix(18.,60.,nl);spI=mix(.06,.30,nl);}}
 else if(m<.5){float th=step(9.5,u);float uu=u-10.*th;float pal=smoothstep(-.12,-.55,s),dor=smoothstep(.25,.8,s);
  float cr=(1.-th)*(ln(uu,.40,.016)+.75*ln(uu,.45,.012))+ln(uu,.975,.014)+.85*ln(uu,1.03,.012)+.85*ln(uu,1.975,.014);
  float cu=uu+.035*v*v;float wr=.5+.5*cos(cu*6.2832*26.);float kw=wr*(ln(uu,1.,.065)+.8*ln(uu,2.,.05)+(1.-th)*.5*ln(uu,0.,.07));
  al*=1.-.34*cr*pal-.16*kw*dor;al*=.97+.05*vn(vec2(uu*38.,atan(s,v)*5.));}
 else if(m<1.5){float pal=smoothstep(-.2,-.6,s),dor=smoothstep(.2,.7,s);
  float hrt=ln(v,.80+.12*smoothstep(-1.,.6,u)-.03*u*u,.014)*smoothstep(-1.1,-.6,u)*smoothstep(.75,.45,u);
  float hd=ln(v,.62+.2*smoothstep(-.7,1.,u),.013)*smoothstep(-.85,-.5,u)*smoothstep(1.05,.8,u);
  float lf=ln(length(vec2((u-.85)*.85,(v-.22)*1.25)),.6,.016)*step(.05,u)*smoothstep(.06,.18,v)*smoothstep(.95,.75,v);
  float wc=.55*ln(v,.035,.009)+.4*ln(v,.075,.008);float cal=smoothstep(.86,.97,v)*(.6+.4*vn(vec2(u*9.,v*30.)));
  al*=1.-pal*(.3*hrt+.3*hd+.32*lf+.22*wc);al=mix(al,al*vec3(1.05,1.02,.9),pal*cal*.5);
  float td=0.;td+=ln(u,.72,.05)+ln(u,.24,.05)+ln(u,-.26,.05)+ln(u,-.72,.05);al*=1.+dor*.045*td*smoothstep(.25,.85,v);
  al*=.97+.05*vn(vec2(u*14.,v*40.));}
 else if(m<2.5){vec2 w16=vec2(v*21.,u*109.);al*=tone16(w16,0.);${der ? 'float c16;N=line16(w16,N,1.,c16);al*=c16;' : ''}}
 else if(m<3.5){float bed=1.-smoothstep(.97,1.02,u);float lun=(1.-smoothstep(.14,.2,u+.06*v*v))*bed;float cut=1.-smoothstep(.02,.06,u);
  al=mix(vec3(.93,.89,.81),al,bed);al=mix(al,al*1.07+.03,lun*.6);al*=1.-.25*cut;al*=.96+.04*sin(v*24.);spP=60.;spI=.38;}
 else if(m<4.5){float g=fract(v*23.+.35*vn(vec2(u*5.,v*7.))+.15*sin(u*9.));al*=.86+.16*smoothstep(.0,.25,g)*smoothstep(1.,.6,g)+.05*vn(vec2(u*40.,v*90.));spP=14.;spI=.05;}
 else if(m<5.5){float w=fract(u*62.+v*1.);al*=.7+.3*smoothstep(0.,.14,w)*smoothstep(1.,.84,w);spP=26.;spI=.08;}
 else if(m<6.5){float w=fract(u*170.+v*2.);al*=.72+.28*smoothstep(0.,.3,w)*smoothstep(1.,.7,w);spP=10.;spI=.03;}
 else{float wv=sin(u*1400.)*sin(v*95.);al*=.94+.05*wv+.07*(vn(vec2(u*300.,v*9.))-.5);spP=6.;spI=.02;}
 vec3 V=normalize(-vP);float ndl=dot(N,uSunV);float wrp=skin>.5?.32:.06;float dif=clamp((ndl+wrp)/(1.+wrp),0.,1.);
 float sh=dif>0.?shad(vP+N*.0012,uSunV,pt):0.;
 vec3 sss=skin*vec3(.95,.3,.2)*max(0.,1.-abs(ndl+.05)*3.)*.26;
 float hemi=dot(N,uUpV)*.5+.5;vec3 amb=mix(uGnd,uSky,hemi*hemi*(3.-2.*hemi))*ao*ao;
 vec3 Hh=normalize(uSunV+V);float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);
 float spec=pow(max(dot(N,Hh),0.),spP)*spI*(.6+fr)*sh*step(0.,ndl);
 float bdf=clamp((dot(N,uBlV)+.5)/1.5,0.,1.);vec3 col=al*(amb+uSunC*(dif+sss)*sh+uBLc*ao*(.3+.7*bdf))+uSunC*spec+uSky*ao*(fr*(.09*skin+.1*step(6.5,m))+.03*skin*pow(max(dot(N,normalize(uUpV+V)),0.),4.));
 float gk=1.-step(3.5,m),lu=dot(col,vec3(.3,.59,.11)),pk=smoothstep(.3,.75,dot(al,vec3(.3,.59,.11))),mx=max(col.r,max(col.g,col.b)),cs=(mx-min(col.r,min(col.g,col.b)))/max(mx,1e-4);col=mix(vec3(lu),col,1.+uSkG.x*gk*(1.-smoothstep(.25,.6,cs))*(1.-.85*pk))*(1.-uSkG.y*gk*pk*smoothstep(.72,1.1,lu));{float la=dot(al,vec3(.3,.59,.11)),pp=gk*smoothstep(.6,.85,la),l2=dot(col,vec3(.3,.59,.11));col=mix(col,l2*al/max(la,1e-3),.6*pp)*(1.+.15*pp);}gl_FragColor=vec4(post(col,vD),1.);if(uDbg>.5){gl_FragColor=uDbg<1.5?vec4(al,1.):uDbg<2.5?vec4((amb+uSunC*(dif+sss)*sh)*.5,1.):uDbg<3.5?vec4(vC,1.):uDbg<4.5?vec4(N*.5+.5,1.):uDbg<5.5?vec4(vec3(vD*.5),1.):vec4(post(al,0.),1.);}}`);
    return H.prog;
  }
  /* sun visibility at the hand: traced through the blocks toward the sun, and the tree and building shadow map */
  function sunVis(wx, wy, wz, sd) {
    let x = wx, y = wy, z = wz; const st = .3;
    for (let i = 0; i < 140; i++) { x += sd[0] * st; y += sd[1] * st; z += sd[2] * st; if (y >= SY || y < 0) return 1; const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
      if (ix < 0 || iz < 0 || ix >= SX || iz >= SZ) return 1; if (iy > topAny[ix + iz * SX]) continue; const b = world[IDX(ix, iy, iz)]; if (b && B[b] && B[b].opq) return 0; }
    return 1; }
  const grey = (c, z) => { const g = c[0] * .3 + c[1] * .59 + c[2] * .11; c[0] += (g * .95 - c[0]) * z; c[1] += (g * .99 - c[1]) * z; c[2] += (g * 1.08 - c[2]) * z; };
  function frameLight(vb) {
    const A = H.args || [], sk = A[1] || { sc: [.6, .7, .9], lvl: 1 }, amb = A[2] ?? .3;
    const sun = H.sunOv ? H.sunOv : (typeof LOOK831 !== 'undefined' && LOOK831.sun) ? LOOK831.sun : (() => { const d = sunDir(); return [d[0], d[1], d[2], 1]; })();
    const sd = nrm([sun[0], sun[1], sun[2]]), str = Math.max(0, sun[3] || 0), now = performance.now() / 1000;
    const R = vb.r, U = vb.u, Fw = vb.f, org = vb.origin || [camEx, camEy, camEz];
    const hw = [org[0] + Fw[0] * .5 - U[0] * .2 + R[0] * .14, org[1] + Fw[1] * .5 - U[1] * .2 + R[1] * .14, org[2] + Fw[2] * .5 - U[2] * .2 + R[2] * .14];
    let vis = 1; try { vis = sunVis(hw[0], hw[1], hw[2], sd); if (typeof shadeAt === 'function' && sd[1] > .1) vis *= clamp01((shadeAt(hw[0], hw[2]) - .15) / .85); } catch (_) {}
    const dt = Math.min(.2, Math.max(0, now - (H.visT || now))); H.visT = now; H.vis += (vis - H.vis) * (1 - Math.exp(-dt / .09));
    const q16 = HH.oneLight16 && HH.oneLight16.on ? HH.oneLight16.own() : null;   /* how much of the day reaches her: under the eaves and in a doorway it was nothing, and the hands went black (055zzzzzzzj) */
    let sunF = 1, bl = 0, bd = [0, 1, 0]; try { sunF = q16 ? HH.oneLight16.sun(q16.f, H.vis) : sunFrac(Math.floor(P.x), Math.floor(P.y + 1.6), Math.floor(P.z)); const bx = Math.floor(P.x), by = Math.floor(P.y + 1), bz = Math.floor(P.z), bA = (x, y, z) => blight[IDX(clamp(x, 0, SX - 1), clamp(y, 0, SY - 1), clamp(z, 0, SZ - 1))];
      bl = q16 ? q16.bl : bA(bx, by, bz) / 10; const g = [bA(bx + 1, by, bz) - bA(bx - 1, by, bz), bA(bx, by + 1, bz) - bA(bx, by - 1, bz) + .3, bA(bx, by, bz + 1) - bA(bx, by, bz - 1)]; bd = nrm(g); } catch (_) {}
    /* firelight as the world has it (falling off with the square of the light level), from the side the fire is on; in full daylight it is lost under the sun */
    const day = clamp01(sk.lvl * sunF), blE = bl * bl * 1.25 * (1 - .82 * day * day), tor = typeof TORCH16 !== 'undefined' && TORCH16.isLit() && !vb.origin ? (.62 + .05 * Math.sin(now * 11) * Math.sin(now * 4.3 + 1)) * (1 - .7 * day) : 0;   /* and the torch in her own hand, a forearm away from it */
    const E = [sk.sc[0] * sk.lvl * sunF, sk.sc[1] * sk.lvl * sunF, sk.sc[2] * sk.lvl * sunF], w16 = q16 ? q16.warm : 0, T16 = q16 && typeof TLIGHT16 !== 'undefined' && TLIGHT16.M.on ? TLIGHT16.M : null;
    const night = T16 ? T16.dim : 0; if (night > 0) grey(E, night);   /* by night an eye makes out little colour, and nothing round her is painted blue any more (031, 055zzzzzy): hand and pole were */
    if (w16 > 0) { E[0] += w16; E[1] += w16 * .60; E[2] += w16 * .33; }   /* in a room, what the clay sends back of its fire */
    if (!q16) { E[0] = Math.max(E[0], .8 * amb); E[1] = Math.max(E[1], .88 * amb); E[2] = Math.max(E[2], amb); }
    const sc = sd[1] > .02 ? sunCol(sd[1]) : [.6, .72, 1]; if (night > 0 && sd[1] <= .02) grey(sc, night); const k = str * H.vis * .66, kS = .36 + .14 * (1 - H.vis * Math.min(1, str)); /* a hard sun and a weaker sky, as outdoors; open shade gets the whole sky */
    /* where hardly any day comes in there is still what the eye makes out, the same as on the faces round her (055zzz7a). And the lens that opens in a dark place opens for her own hands too: it did for everything
       else in the picture. They were set by it as it stands outdoors, 1.25 */
    const fl = q16 ? amb * q16.k * (.72 + .28 * H.vis) * (.75 + .25 * sm(.40, .85, sk.lvl)) : 0, ex = T16 ? Math.max(1, T16.ex / 1.25) : 1, bE = blE * ex;
    return { sunV: [dot(sd, R), dot(sd, U), dot(sd, Fw)], up: [R[1], U[1], Fw[1]], sunC: [E[0] * k * sc[0] * ex, E[1] * k * sc[1] * ex, E[2] * k * sc[2] * ex],
      sky: [Math.max(E[0] * kS * .9, .82 * fl) * ex, Math.max(E[1] * kS * .98, .90 * fl) * ex, Math.max(E[2] * kS * 1.1, 1.06 * fl) * ex], gnd: [Math.max(E[0] * .15 * 1.04, .43 * fl) * ex, Math.max(E[1] * .15 * 1.0, .42 * fl) * ex, Math.max(E[2] * .15 * .8, .38 * fl) * ex],
      bl: [bE + tor, bE * .74 + tor * .66, bE * .44 + tor * .36], blV: tor > bE ? [.05, .97, .22] : [dot(bd, R), dot(bd, U), dot(bd, Fw)], org };
  }

  /* ---------- one hand: frames, joints, mesh, contact, occlusion, draw ---------- */
  const caps = [], ROLLED = .166; /* where the rolled sleeve begins, up the forearm from the wrist */
  const ARMT = [.206, .186, .166, .148, .128, .104, .08, .056, .036, .02, .008], ARMS = [.206, .186, .166, .148, .128, .104, .08, .056, .040, .028, .018, .010, .002];
  /* round the arm in 24, round a handle in 16: the same angles in every picture */
  const CJ = new Float64Array(24), SJ = new Float64Array(24), FJ = new Float64Array(24), CH16 = new Float64Array(16), SH16 = new Float64Array(16); const SKIN16 = [{ key: '' }, { key: '' }];
  for (let j = 0; j < 24; j++) { const ph = j / 24 * TAU; CJ[j] = Math.cos(ph); SJ[j] = Math.sin(ph); FJ[j] = sm(-.4, .4, SJ[j]); } for (let j = 0; j < 16; j++) { const ph = j / 16 * TAU; CH16[j] = Math.cos(ph); SH16[j] = Math.sin(ph); }
  function build(J) {
    nv = 0; grids.length = 0; caps.length = 0; const own = J.own || null, SLV0 = own ? own.at : ROLLED; /* own: the sewn sleeve he wears (OWNSLEEVE16, 055zzz7t); the skin ends a little way inside it */
    const { O, L, F, D, S, T, ang, cup } = J, th = J.thick, fl = [0, 1, 2, 3].map(i => clamp01(ang[i * 3] / 1.4));
    const Pl = (u, v, w) => [O[0] + (L[0] * u + F[0] * v + D[0] * w) * S, O[1] + (L[1] * u + F[1] * v + D[1] * w) * S, O[2] + (L[2] * u + F[2] * v + D[2] * w) * S];
    /* forearm and palm: one tube, 16 round. The forearm runs from inside the sleeve down to the wrist: rounder and wider toward
       the elbow, the brachioradialis swelling on the thumb side, flatter and narrower at the wrist */
    const M = 24, ad = J.ad, Za = scl(ad, -1), Xa = orth(L, Za), Ya = orth(orth(D, Za), Xa), pf = { X: L, Y: D, Z: F }, af = { X: Xa, Y: Ya, Z: Za };
    const armR = (d, c0, s0) => { const e = 2 / (2 + .7 * (1 - sm(0, .07, d))), c = Math.sign(c0) * Math.pow(Math.abs(c0), e), s = Math.sign(s0) * Math.pow(Math.abs(s0), e), k = clamp01(d / .2), W = (.0262 + .0075 * Math.pow(k, 1.2)) * th * (1 + .1 * sm(.08, .2, d) * Math.max(0, c) * (.6 + .4 * s)), Td = (.0152 + .0085 * Math.pow(k, 1.3)) * th, Tp = (.0162 + .009 * Math.pow(k, 1.3)) * th; return [W * c, (s > 0 ? Td : Tp) * s]; };
    H.armR = armR; const o = nv; let R = 0; const skR = []; if (sculpt) sculptArm(J, af);
    if (sculpt) {   /* the same rings as below, without a new object for every point: the cross-sections are the same in every picture, so they are kept (armR's numbers for this build of person), and only turned into place */
      const key = th + ':' + SLV0 + ':' + !!own; const w16 = J.side < 0 ? 0 : 1; let A = SKIN16[w16]; if (A.key !== key) { A = SKIN16[w16] = { key, d: [], q: [], ao: [], u: [], r: [] };
        for (const d of ARMS) { if (own && d > SLV0 + .05) continue; const inn = d < .004 ? .90 : 1, q = new Float64Array(M * 2), rr = new Float64Array(M); for (let j = 0; j < M; j++) { const a2 = armR(d, CJ[j], SJ[j]); q[j * 2] = a2[0] * inn; q[j * 2 + 1] = a2[1] * inn; rr[j] = Math.hypot(q[j * 2], q[j * 2 + 1]); } A.d.push(d); A.q.push(q); A.r.push(rr); A.ao.push(own ? 1 : 1 - .5 * sm(SLV0 - .014, SLV0 + .004, d)); A.u.push(BHANDS.foreShare(d)); } }
      const X = af.X, Y = af.Y, pa = T.palm, dr = T.dors;
      for (let k = 0; k < A.d.length; k++) { const d = A.d[k], q = A.q[k], ao = A.ao[k], u = A.u[k], v = 1 - u, cx = O[0] + ad[0] * (d * S), cy = O[1] + ad[1] * (d * S), cz = O[2] + ad[2] * (d * S), bend = d < .06;
        for (let j = 0; j < M; j++) { const lat = q[j * 2], ver = q[j * 2 + 1], o2 = nv * ST, c3 = nv * 3, f = FJ[j];
          if (bend) { const x = ver / th, z = -lat / th; for (let c = 0; c < 3; c++) VB[o2 + c] = u * (BM[c] * x + BM[3 + c] * d + BM[6 + c] * z + BM[9 + c]) + v * (BM[12 + c] * x + BM[15 + c] * d + BM[18 + c] * z + BM[21 + c]); }
          else { const x = lat * S, y = ver * S; VB[o2] = cx + (X[0] * x + Y[0] * y); VB[o2 + 1] = cy + (X[1] * x + Y[1] * y); VB[o2 + 2] = cz + (X[2] * x + Y[2] * y); }
          VB[o2 + 6] = pa[0] + (dr[0] - pa[0]) * f; VB[o2 + 7] = pa[1] + (dr[1] - pa[1]) * f; VB[o2 + 8] = pa[2] + (dr[2] - pa[2]) * f; VB[o2 + 9] = ao; VB[o2 + 10] = 2; VB[o2 + 11] = d * 8; VB[o2 + 12] = j / M * TAU; VB[o2 + 13] = SJ[j]; CEN[c3] = cx; CEN[c3 + 1] = cy; CEN[c3 + 2] = cz; PART[nv] = 0; nv++; }
        R++; if (!own) skR.unshift({ d, r: A.r[k] }); } }
    else for (const d of ARMT) { const inn = 1; if (own && d > SLV0 + .05) continue; const fr = d < .06 ? fbl(af, pf, Math.pow(1 - d / .06, 2) * .92) : af, Cc = ma(O, ad, d * S), rr = new Float64Array(M);
      for (let j = 0; j < M; j++) { const ph = j / M * TAU, c = Math.cos(ph), s = Math.sin(ph), a2 = armR(d, c, s), lat = a2[0] * inn, ver = a2[1] * inn; rr[j] = Math.hypot(lat, ver);
        vput(add(Cc, add(scl(fr.X, lat * S), scl(fr.Y, ver * S))), Cc, lrp(T.palm, T.dors, sm(-.4, .4, s)), own ? 1 : 1 - .5 * sm(SLV0 - .014, SLV0 + .004, d), 2, d * 8, ph, s, 0); } R++; skR.unshift({ d, r: rr }); }
    if (!sculpt) { const TS = [0, .1, .22, .35, .48, .6, .71, .8, .88, .94, .98, 1, 1.02, 1.035, 1.045];
    for (const t of TS) { const cap = t > 1 ? [1, .85, .58, .22][Math.round((t - 1) / .015)] || .22 : 1, Cc = Pl(0, vAtLat(0) * Math.min(1, t), 0);
      for (let j = 0; j < M; j++) { const ph = j / M * TAU, s = Math.sin(ph); const q = palmPt(Math.min(1, t), ph, cup, fl); let lat = q[0] * th, ver = q[1] * th, vv = q[2];
        if (t > 1) { lat *= cap; ver = ver * cap + (1 - cap) * .0012; vv = vAtLat(q[0]) + (1 - cap) * .0062 + (s < 0 ? .0085 * Math.pow(-s, 1.5) * cap : 0); }
        const df = sm(-.3, .3, s); let col = lrp(T.palm, T.dors, df);
        if (s > 0 && t > .82) { let kb = 0; for (let i = 0; i < 4; i++) kb += Math.exp(-Math.pow((q[0] - FING[i].u) / .0062, 2)); col = lrp(col, T.knuck, Math.min(1, kb) * sm(.82, 1, t) * .55 * s); }
        vput(Pl(lat, vv, ver), Cc, col, 1, 1, q[0] / .0386, Math.min(1.05, t), s, 0); } R++; } }
    grid(o, R, M, true);
    /* fingers */
    const chains = [];
    for (let i = 0; i < 4; i++) { const ch = fingerChain(i, [ang[i * 3], ang[i * 3 + 1], ang[i * 3 + 2]], J.sp, cup, O, L, F, D, S); chains.push(ch);
      if (!sculpt) digit(ch, FING[i].r.map(x => x * S * th), FING[i].L.map(x => x * S), null, 0, 2 + i, T, false); }
    const tch = thumbChain(ang[12], ang[13], J.thd, J.thr, O, L, F, D, S);
    if (sculpt) sculptPut(J, chains, tch, af); else if (!H.dbgNoThumb) digit({ p: tch.p, R: tch.R, A: [0, ang[12], ang[13]] }, THUMB.r.map(x => x * S * th), THUMB.L.map(x => x * S), null, 10, 1, T, true);
    const handEnd = nv;
    /* the handle */
    let hg = null;
    if (J.grip) { const g = J.grip, G = J.G, b = G.R[1], a = G.R[0], c = G.R[2], ho = nv, HM = 16;
      let W = g.rings16; if (!W) {   /* where the rings lie and how thick each is: the same for a tool in every picture */
        const ys = [], endK = new Map([[g.y0, .06], [g.y0 + .0007, .72], [g.y0 + .003, .97], [g.y1, .06], [g.y1 - .0007, .72], [g.y1 - .003, .97]]);
        for (const y of endK.keys()) ys.push(y); for (let y = g.y0 + .008; y < g.y1 - .006; y += (Math.abs(y - g.yc) < .075 ? .0055 : .045)) ys.push(y);
        if (g.bind) for (const yb of [g.bind[0] - .0003, g.bind[0] + .0003, g.bind[1] - .0003, g.bind[1] + .0003]) ys.push(yb); ys.sort((p, q) => p - q);
        W = g.rings16 = ys.map(y => ({ y, r: rAt(g, y) * (endK.get(y) || 1), b: !!(g.bind && y > g.bind[0] && y < g.bind[1]) })); }
      const px = G.p[0], py = G.p[1], pz = G.p[2];
      for (let k = 0; !J.tool16 && k < W.length && nv + HM <= MAXV; k++) { const y = W[k].y, r = W[k].r, inB = W[k].b, col = inB ? g.bind[3] : g.col, mat = (inB ? 6 : g.mat) + 60, cx = px + b[0] * y, cy = py + b[1] * y, cz = pz + b[2] * y;
        for (let j = 0; j < HM; j++) { const x = CH16[j], z = SH16[j], o2 = nv * ST, c3 = nv * 3; VB[o2] = cx + (a[0] * x + c[0] * z) * r; VB[o2 + 1] = cy + (a[1] * x + c[1] * z) * r; VB[o2 + 2] = cz + (a[2] * x + c[2] * z) * r;
          VB[o2 + 6] = col[0]; VB[o2 + 7] = col[1]; VB[o2 + 8] = col[2]; VB[o2 + 9] = 1; VB[o2 + 10] = mat; VB[o2 + 11] = y; VB[o2 + 12] = j / HM; VB[o2 + 13] = 0; CEN[c3] = cx; CEN[c3 + 1] = cy; CEN[c3 + 2] = cz; PART[nv] = 6; nv++; } }
      if (!J.tool16) grid(ho, W.length, HM, true); hg = { g, G, b }; }   /* tool16: the thing itself is drawn by 055zzzzzzzzg */
    /* the sleeve, rolled to mid-forearm: cloth round the arm and never through it. Each ring is the forearm's own cross-section
       pushed outward along its radius: a rolled cuff with a lip that turns in toward the skin, then the sleeve with slack that
       hangs to the ground side and swings a little after the arm moves, and folds that bunch toward the elbow. All offsets are
       outward, so the cloth clears the skin by construction; HAND1214.contact() reports the measured clearance */
    const slR = [];
    if (!own) { const so = nv, dE = J.Ed / S, d1 = Math.max(.3, dE + .12), up = J.up, dn = [-up[0], -up[1], -up[2]], lag = J.clv || [0, 0, 0];
      const prof = [[-.004, .0013, 2], [-.0028, .0043, 1], [-.001, .0068, 1], [.003, .0078, 1], [.014, .0083, 1], [.026, .0077, 1], [.031, .0063, 1]];
      const rings = prof.map(q => ({ d: SLV0 + q[0], off: q[1], kind: q[2] })); for (let d = SLV0 + .037; d < d1; d += .014) rings.push({ d, off: .004, kind: 0 }); rings.push({ d: d1, off: .004, kind: 0 });
      for (const q of rings) { const d = q.d, dd = Math.min(d, .206), Cc = ma(O, ad, d * S), rr = new Float64Array(M), bunch = Math.exp(-Math.pow((d - dE) / .05, 2));
        for (let j = 0; j < M; j++) { const ph = j / M * TAU, c = Math.cos(ph), s = Math.sin(ph), [lat, ver] = armR(dd, c, s), rl = Math.hypot(lat, ver) || 1e-6, rx = lat / rl, ry = ver / rl;
          const rd = add(scl(af.X, rx), scl(af.Y, ry)), hang = Math.max(0, dot(rd, dn) * .0045 + dot(rd, lag) / S), fold = Math.pow(.5 + .5 * Math.sin(d * 150 + 1.8 * Math.sin(ph * 2 + .5) + ph), 1.6);
          const off = q.kind ? q.off + hang * .25 : q.off + hang + fold * (.0013 + .0032 * bunch); rr[j] = rl + off;
          const col = q.kind === 2 ? scl(J.cuf, .55) : q.kind ? J.cuf : J.slv, ao = q.kind === 2 ? .45 : q.kind ? .92 : .7 + .3 * fold;
          vput(add(Cc, add(scl(af.X, (lat + rx * off) * S), scl(af.Y, (ver + ry * off) * S))), Cc, col, ao, 7, d, ph, s, 7); }
        slR.push({ d, r: rr }); }
      grid(so, rings.length, M, true); }
    /* the flesh presses onto the handle: no gap, no overlap */
    const qa = { fingers: [9, 9, 9, 9], thumb: 9, palm: 9, press: .0003, sleeve: 9 };
    { const radAt = (rs, d, j) => { if (d <= rs[0].d) return rs[0].r[j]; for (let i = 1; i < rs.length; i++) if (d <= rs[i].d) { const a = rs[i - 1], b = rs[i], k = (d - a.d) / (b.d - a.d); return a.r[j] + (b.r[j] - a.r[j]) * k; } return rs[rs.length - 1].r[j]; };
      if (slR.length) { const s0 = slR[0].d, k1 = skR[skR.length - 1].d;
      for (const q of skR) if (q.d >= s0) for (let j = 0; j < M; j++) qa.sleeve = Math.min(qa.sleeve, (radAt(slR, q.d, j) - q.r[j]) * S);
      for (const q of slR) if (q.d <= k1) for (let j = 0; j < M; j++) qa.sleeve = Math.min(qa.sleeve, (q.r[j] - radAt(skR, q.d, j)) * S); } }
    if (hg) { const { g, G, b } = hg;
      const gx = G.p[0], gy = G.p[1], gz = G.p[2], b0 = b[0], b1 = b[1], b2 = b[2], lo = g.y0 - .004, hi = g.y1 + .004;
      for (let k = 0, o2 = 0; k < handEnd; k++, o2 += ST) { const q0 = VB[o2] - gx, q1 = VB[o2 + 1] - gy, q2 = VB[o2 + 2] - gz, y = q0 * b0 + q1 * b1 + q2 * b2;
        if (y < lo || y > hi) continue; const r0 = q0 - b0 * y, r1 = q1 - b1 * y, r2 = q2 - b2 * y, dd = r0 * r0 + r1 * r1 + r2 * r2; if (dd > .0025) continue; const d = Math.sqrt(dd), r = rAt(g, y), gap = d - r, part = PART[k];
        if (VB[o2 + 10] >= 200 || VB[o2 + 10] % 10 !== 3) { if (part >= 2 && part <= 5) { if (gap < qa.fingers[part - 2]) qa.fingers[part - 2] = gap; } else if (part === 1) { if (gap < qa.thumb) qa.thumb = gap; } else if (gap < qa.palm) qa.palm = gap; }
        if (gap < -qa.press && d > 1e-6) { const nd = (r - qa.press) / d; VB[o2] = gx + b0 * y + r0 * nd; VB[o2 + 1] = gy + b1 * y + r1 * nd; VB[o2 + 2] = gz + b2 * y + r2 * nd; } } }
    J.qa = qa;
    normals();
    /* casters: the palm, the thumb, each finger's proximal and middle phalanx, the handle */
    const cap = (a, b, r, part) => caps.push({ a, b, r, part });
    cap(Pl(FING[0].u, FING[0].v * .9, archW(0, cup)), Pl(FING[3].u, FING[3].v * .9, archW(3, cup)), .0118 * S * th, 0);
    cap(Pl(.016, .03, -.001), Pl(-.02, .036, -.001), .0148 * S * th, 0);
    cap(tch.p[0], tch.p[1], .0128 * S * th, 1); cap(tch.p[1], tch.p[3], .0098 * S * th, 1);
    for (let i = 0; i < 4; i++) { const ch = chains[i], r = FING[i].r; cap(ch.p[0], ch.p[1], r[0] * S * th, 2 + i); cap(ch.p[1], ch.p[2], r[1] * S * th, 2 + i); }
    cap(ma(O, ad, (own ? SLV0 + .037 : .206) * S), ma(O, ad, Math.min(J.Ed, .3 * S)), .031 * S * th, 7);
    if (hg) { const r = rAt(hg.g, hg.g.yc); cap(ma(hg.G.p, hg.b, Math.max(hg.g.y0, hg.g.yc - .14)), ma(hg.G.p, hg.b, Math.min(hg.g.y1, hg.g.yc + .2)), r, 6); }
    /* occlusion at each vertex from the other parts (dark between the fingers, inside the fist, where the hand meets the handle) */
    const nc = caps.length; for (let i = 0; i < nc; i++) { const C = caps[i], o = i * 9; let e = 0; for (let k = 0; k < 3; k++) { OCC[o + k] = C.a[k]; const d = C.b[k] - C.a[k]; OCC[o + 3 + k] = d; e += d * d; } OCC[o + 6] = e > 1e-12 ? 1 / e : 0; OCC[o + 7] = C.r; OCC[o + 8] = C.part; }
    /* the dark between the fingers: a quarter of the points each frame, the rest keep theirs, since a hand changes little in three
       frames. All of them at once when the hand comes up, or takes another shape or thing. */
    const sh = SHADE[J.side < 0 ? 0 : 1], all = sh.n !== nv || sh.key !== J.key, ph = sh.f = (sh.f + 1) & 3; sh.n = nv; sh.key = J.key;
    for (let k = 0; k < nv; k++) { if (!all && (k & 3) !== ph) { VB[k * ST + 9] *= sh.v[k]; continue; }
      const o2 = k * ST, px = VB[o2], py = VB[o2 + 1], pz = VB[o2 + 2], nx = VB[o2 + 3], ny = VB[o2 + 4], nz = VB[o2 + 5], part = PART[k]; let oc = 1;
      for (let i = 0; i < nc; i++) { const o = i * 9; if (OCC[o + 8] === part) continue; const ax = px - OCC[o], ay = py - OCC[o + 1], az = pz - OCC[o + 2], dx = OCC[o + 3], dy = OCC[o + 4], dz = OCC[o + 5]; let t = (ax * dx + ay * dy + az * dz) * OCC[o + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const vx = dx * t - ax, vy = dy * t - ay, vz = dz * t - az, d2 = vx * vx + vy * vy + vz * vz, r = OCC[o + 7]; if (d2 > r * r * 25 || d2 < 1e-12) continue; const d = Math.sqrt(d2), cs = (nx * vx + ny * vy + nz * vz) / d; if (cs <= 0) continue;
        const x = r / Math.max(d, r * 1.03); oc *= 1 - Math.min(.8, cs * x * x * .9); }
      sh.v[k] = oc; VB[o2 + 9] *= oc; }
    return { nv };
  }
  const CAPU = new Float32Array(28 * 4), OCC = new Float64Array(24 * 9), SHADE = [0, 1].map(() => ({ v: new Float32Array(MAXV), n: 0, f: 0, key: '' }));
  /* Mateo's own arm in first person is the arm he has in the world: its tone, and the hairs of its forearm and the back of its hand (055zzz7r) */
  const SOON = { name: 'mateo', J: { hands: { sk: [.54, .354, .237] } } };   /* until his files are here: the same tone, so it does not jump */
  const his16 = () => { if (typeof MATEO16 === 'undefined' || !MATEO16.on || MATEO16.err || S.people16 === false || H.sexOv || H.skinOv) return null; const d = playerDNA(); return MATEO16.is(d) && BHANDS.sexOf(d) === 'm' ? MATEO16.entry && MATEO16.entry.J ? MATEO16.entry : SOON : null; };
  function draw(J, Lt) {
    const pr = prog(); gl.useProgram(pr.p); const at = [pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aX, pr.a.aS].filter(x => x !== undefined && x >= 0); enableAttrs(...at);
    if (!H.vbo) { H.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, H.vbo); gl.bufferData(gl.ARRAY_BUFFER, VB.byteLength, gl.DYNAMIC_DRAW); }
    gl.bindBuffer(gl.ARRAY_BUFFER, H.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, VB.subarray(0, nv * ST));
    const BS = ST * 4; gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, BS, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, BS, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, BS, 24);
    gl.vertexAttribPointer(pr.a.aX, 4, gl.FLOAT, false, BS, 36); gl.vertexAttribPointer(pr.a.aS, 1, gl.FLOAT, false, BS, 52);
    const ib = indexBuf(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib.b);
    const vb = J.vb, R = vb.r, U = vb.u, Fw = vb.f, o = Lt.org, Mm = H.Mm || (H.Mm = new Float32Array(16));
    Mm.set([R[0], R[1], R[2], 0, U[0], U[1], U[2], 0, Fw[0], Fw[1], Fw[2], 0, o[0], o[1], o[2], 1]);
    const u = pr.u; gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniformMatrix4fv(u.uM, false, Mm); gl.uniform3f(u.uCam, camEx, camEy, camEz);
    gl.uniform3fv(u.uSunV, Lt.sunV); gl.uniform3fv(u.uSunC, Lt.sunC); gl.uniform3fv(u.uSky, Lt.sky); gl.uniform3fv(u.uGnd, Lt.gnd); gl.uniform3fv(u.uBLc, Lt.bl); if (u.uBlV) gl.uniform3fv(u.uBlV, Lt.blV); gl.uniform3fv(u.uUpV, Lt.up);
    const nc = Math.min(14, caps.length); for (let i = 0; i < nc; i++) { const C = caps[i], sr = C.r * .86; CAPU.set([C.a[0], C.a[1], C.a[2], sr, C.b[0], C.b[1], C.b[2], C.part], i * 8); /* a part never shadows itself */ }
    H.CAPU = CAPU; H.nc = nc; if (u['uCaps[0]']) gl.uniform4fv(u['uCaps[0]'], CAPU); gl.uniform1f(u.uNC, H.ncOv ?? nc); if (u.uDbg) gl.uniform1f(u.uDbg, H.dbgMode || 0); if (u.uSkG) gl.uniform2f(u.uSkG, ...(H.skG || [.4, .12]));
    const A = H.args || []; setFogU(pr, 200, 400, A[5] || [.7, .8, .9]); if (u.uShd) gl.uniform1f(u.uShd, 0);
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE), map = sculpt ? BHANDS.map(sculpt.sex) : null; gl.activeTexture(gl.TEXTURE0); const oldT = gl.getParameter(gl.TEXTURE_BINDING_2D); if (map) gl.bindTexture(gl.TEXTURE_2D, map); gl.uniform1i(u.uHMap, 0); gl.uniform1f(u.uHOn, map ? 1 : 0); gl.uniform3fv(u.uHSkin, J.T.dors);
    const cull = gl.isEnabled(gl.CULL_FACE); if (cull) gl.disable(gl.CULL_FACE);
    gl.drawElements(gl.TRIANGLES, ib.n, gl.UNSIGNED_SHORT, 0);
    if (cull) gl.enable(gl.CULL_FACE); gl.bindTexture(gl.TEXTURE_2D, oldT); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    if (sculpt && J.his && typeof BODYHAIR16 !== 'undefined') BODYHAIR16.arm(J.his, sculpt.M, H.armR, J.thick, BM, Mm, Lt, A[5], J.own ? J.own.at : 1);
    restoreProgE();
  }

  /* ---------- character size ---------- */
  function sizeOf() { const d = playerDNA(), age = (typeof FAM !== 'undefined' && typeof FAM.age === 'number') ? FAM.age : 25;
    const grow = age >= 17 ? 1 : Math.max(.66, .66 + (age - 6) / 11 * .34);
    return { S: grow * (.94 + .1 * (d.frame ?? .5)) * (.965 + .07 * (d.height ?? .5)), th: 1 + .12 * ((d.fat ?? .35) - .35) + .07 * ((d.fit ?? .4) - .4) + .05 * ((d.frame ?? .5) - .5) }; }

  /* ---------- which hand shape the moment asks for ---------- */
  function poseOf(job) {
    if (job.pose === 'bow') return { k: 'grip', key: 'grip:bow', ty: 'bow', g: GRIPS.bow };
    if (job.pose === 'draw') return { k: 'hook', key: 'draw', hook: 1 };
    if (job.pose) return typeof job.pose === 'string' ? { k: job.pose, key: job.pose } : job.pose;
    const w = typeof cbWeapon === 'function' ? cbWeapon() : null, ty = w && w.tool && w.tool.type;
    if (typeof SW119 !== 'undefined' && SW119.swim && !(CB.lock || CB.swing || CB.grap)) return { k: 'cup', key: 'swim', swim: 1 };
    if (ty && job.side === 1) return { k: 'grip', key: 'grip:' + ty, ty, g: GRIPS[ty] || null };
    if (!ty) { const s = CB.swing && !CB.swing.kick ? CB.swing : null, blk = CB.block && CB.breakT <= 0;
      if (CB.choke) return { k: 'claw', key: 'choke' }; if (CB.grap && CB.grap.type === 'hold') return { k: 'claw', key: 'hold' }; if (CB.grap && CB.grap.type === 'held') return { k: 'claw', key: 'held' };
      return { k: 'fist', key: blk ? 'block' : s ? 'punch' : 'guard', tight: blk || (s && s.side === job.side) ? 1 : .8 }; }
    return { k: 'rest', key: 'rest' }; }

  /* ---------- per side: springs on every joint, transform blends, velocity ---------- */
  function stateOf(side) { return H.st[side] || (H.st[side] = { a: new Float64Array(14), v: new Float64Array(14), seen: -9, seenF: -9, key: '', disp: null, blend: null, pp: null, vel: [0, 0, 0], acc: [0, 0, 0], thd: null, thr: 0, sp: .45, cup: .2, pose: '' }); }
  const OMEGA = [24, 24, 24, 22, 22, 22, 20, 20, 20, 18, 18, 18, 20, 20];
  function springs(st, tgt, dt, cap) { let t = Math.min(dt, .1); while (t > 1e-6) { const h = Math.min(t, 1 / 120); t -= h;
      for (let i = 0; i < 14; i++) { const w = OMEGA[i], a = w * w * (tgt[i] - st.a[i]) - 2 * .8 * w * st.v[i]; st.v[i] += a * h; st.a[i] += st.v[i] * h;
        if (cap && st.a[i] > cap[i]) { st.a[i] = cap[i]; if (st.v[i] > 0) st.v[i] = 0; } } } }
  function targets(pz, solved) { const T = new Float64Array(14); let th;
    if ((pz.k === 'grip' || pz.k === 'fist') && solved) { const k = pz.k === 'fist' ? .9 + .1 * (pz.tight ?? 1) : 1; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) T[i * 3 + j] = solved.f[i][j] * k; th = solved.th; }
    else { const P0 = POSE[pz.k] || POSE.rest; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) T[i * 3 + j] = P0.f[i][j] * (pz.k === 'fist' ? .9 + .1 * (pz.tight ?? 1) : 1); th = P0.th; }
    T[12] = th.m; T[13] = th.i; return { T, th }; }
  /* R as columns; blend two frames by nlerp of the columns */
  const Rblend = (A, B, t) => { const c1 = nrm(lrp(A[1], B[1], t)), c2 = orth(lrp(A[2], B[2], t), c1), c0 = orth(orth(lrp(A[0], B[0], t), c1), c2); return [c0, c1, c2]; };
  const Rmul = (R, Q) => [0, 1, 2].map(k => [R[0][0] * Q[k][0] + R[1][0] * Q[k][1] + R[2][0] * Q[k][2], R[0][1] * Q[k][0] + R[1][1] * Q[k][1] + R[2][1] * Q[k][2], R[0][2] * Q[k][0] + R[1][2] * Q[k][1] + R[2][2] * Q[k][2]]);
  function drawJob0(job) {
    const now = performance.now() / 1000, st = stateOf(job.side), pz = poseOf(job), side = job.side, sz = H.sz || (H.sz = sizeOf()), S = sz.S, th = sz.th; sculpt = sculptOf();
    const dt = cl(now - (st.t || now), 0, .1); st.t = now; const fresh = st.seenF < H.f - 2 && now - st.seen > .25; st.seen = now; st.seenF = H.f; /* hidden for a frame or more and a quarter second */
    let G = { p: job.G.p.slice(), R: job.G.R.map(c => c.slice()) };
    const bl = H.blow && !job.pose && pz.k === 'fist' && pz.key !== 'block' ? H.blow(side) : null;   /* 055zzzzzz9: a blow brings its own path for the fist, the shoulder and the elbow */
    if (!bl && !job.pose && pz.k !== 'grip') { const nk = H.near ?? .8; G.p = [G.p[0] * nk, G.p[1] * nk + .01, G.p[2] * nk]; } /* nearer the eye, as for tools (vmPose) */
    /* the guard up and in, fists about a third of a metre out at mid height as Jessie's boxing clip holds them; the remap fades out
       with reach, so a jab or cross still lands where it did and the hooks still swing across */
    if (bl) { G.p = bl.p.slice(); G.R = vmEuler(bl.r[0], bl.r[1], bl.r[2]); }
    else if (pz.k === 'fist' && (pz.key === 'guard' || pz.key === 'punch')) { const o = side < 0 ? [-.12, -.11, .48] : [.136, -.142, .424], gN = H.guardP || [.105, -.055, .40, .115, -.07, .37],
      n = side < 0 ? [-gN[0], gN[1], gN[2]] : [gN[3], gN[4], gN[5]], w = clamp01(1 - Math.max(0, G.p[2] - o[2]) / .35); G.p = add(G.p, scl(sub(n, o), w)); }
    /* fists, claws and the swimming hand blend between moments and rise into view; tools blend in vmPose so the tool follows */
    if (pz.k !== 'grip') {
      if (fresh) st.blend = { p: add(G.p, [side * .03, -.24, -.06]), R: G.R, t0: now, T: .26, rise: 1 };
      else if (bl) st.blend = st.blend && st.blend.rise ? st.blend : null;
      else if (pz.key !== st.key && st.disp) st.blend = { p: st.disp.p, R: st.disp.R, t0: now, T: pz.key === 'punch' || st.key === 'punch' ? .1 : .2 };
      if (st.blend) { const k = (now - st.blend.t0) / st.blend.T; if (k >= 1) st.blend = null; else { const e = st.blend.rise ? backOut(k) : easeIO(k); G = { p: lrp(st.blend.p, G.p, e), R: Rblend(st.blend.R, G.R, clamp01(e)) }; } }
      const sw = H.sway; G.p = add(G.p, [sw[0] * .3, sw[1] * .25, 0]);
      /* a straight punch turns over as it lands; a hook turns in, an uppercut turns up */
      const s = CB.swing && !CB.swing.kick ? CB.swing : null;
      /* a fist in guard is turned over part way, the back of the hand up and out (as Jessie holds one); a straight punch and a hook
         finish palm down, an uppercut palm in */
      if (pz.k === 'fist') { let rot = H.guardRot ?? 1.3; if (bl) rot = bl.rot; else if (s && s.side === side) { const pre = s.t < s.wind, k = pre ? 0 : Math.min(1, (s.t - s.wind) / Math.max(.05, s.dur - s.wind)), ex = Math.sin(Math.min(1, k * 1.8) * Math.PI / 2), back = k > .55 ? easeIO((k - .55) / .45) : 0;
          rot += ((s.straight ? 1.55 : s.dir === 0 ? -.2 : 1.45) - rot) * ex * (1 - back); }
        st.rot = st.rot == null || fresh ? rot : st.rot + (rot - st.rot) * (1 - Math.exp(-dt / .045)); const tw = side * st.rot, c = Math.cos(tw), sn = Math.sin(tw); G.R = Rmul(G.R, [[c, sn, 0], [-sn, c, 0], [0, 0, 1]]); }
      /* a fist's elbow from the shoulder (upper arm and forearm, the elbow hanging down and out), and the wrist kept nearly
         straight along the forearm, as a fist is held to punch; a bent wrist read as a claw */
      if (pz.k === 'fist' && !job.el) { const Sh = bl ? bl.sh : H.shoulder ? [side * H.shoulder[0], H.shoulder[1], H.shoulder[2]] : [side * .15, -.21, -.02], a = .24, b = .21, v = sub(G.p, Sh),
          d = cl(len(v), .08, a + b - .002), u = nrm(v), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), pole = orth(nrm(bl ? bl.pole : [side * .55, -1, -.2]), u);
        st.elb = add(add(Sh, scl(u, x)), scl(pole, h));
        const Fc = nrm(add(scl(G.R[1], Math.sin(GA)), scl(G.R[2], Math.cos(GA)))), Tg = nrm(sub(G.p, st.elb)), ax = crs(Fc, Tg), sA = len(ax);
        if (sA > 1e-5) { const k = scl(ax, 1 / sA), th2 = Math.atan2(sA, dot(Fc, Tg)) * (H.wristK ?? .85), cs = Math.cos(th2), sn2 = Math.sin(th2);
          G.R = G.R.map(v => add(add(scl(v, cs), scl(crs(k, v), sn2)), scl(k, dot(k, v) * (1 - cs)))); } }
      else st.elb = null;
    }
    if (H.inspect && pz.k !== 'grip' && (!H.inspect.side || H.inspect.side === side)) { G = { p: [H.inspect.p[0] * side, H.inspect.p[1], H.inspect.p[2]], R: vmEuler(H.inspect.r[0], H.inspect.r[1] * side, H.inspect.r[2] * side) }; }
    st.key = pz.key; st.disp = { p: G.p, R: G.R };
    /* velocity and acceleration of the hand, for the forearm's lead and the fingers' lag */
    if (st.pp && dt > 0) { const v = scl(sub(G.p, st.pp), 1 / dt), a = scl(sub(v, st.vel), 1 / dt), k = 1 - Math.exp(-dt / .05); st.acc = lrp(st.acc, a.map(x => cl(x, -80, 80)), k); st.vel = lrp(st.vel, v, 1 - Math.exp(-dt / .03)); }
    st.pp = G.p.slice();
    /* frames */
    const g = pz.k === 'grip' ? pz.g : null; let solved = null, fr;
    if (pz.k === 'grip') solved = solveGrip(g || { id: 'bare', yc: 0, r: [[-1, .018], [1, .018]] }, S, th); else if (pz.k === 'fist') solved = solveFist(S, th);
    if (g && !g.id) for (const k in GRIPS) GRIPS[k].id = k;
    const own16 = pz.swim && HH.strokes16?.own?.[side > 0 ? 1 : 0];
    if (own16?.on) { const Fh = nrm(own16.F), Dh = orth(nrm(own16.D), Fh); fr = { O: ma(G.p, Fh, -.02 * S), L: scl(crs(Fh, Dh), side), F: Fh, D: Dh }; }   /* the stroke says how the hand lies (055zzzzzz7) */
    else if (pz.swim && job.el) { const el = job.el, Fh = nrm(scl(el, -1)), pull = typeof SW119 !== 'undefined' && SW119.mode !== 'tread' ? clamp01(Math.sin((SW119.ph || 0) * Math.PI * 2) * .5 + .5) : .3;
      const Dh = orth(nrm([-side * .45 * pull, 1, .12]), Fh); let Lh = nrm(crs(Fh, Dh)); if (Lh[0] * side > 0) Lh = scl(Lh, -1); fr = { O: ma(G.p, Fh, -.055 * S), L: Lh, F: Fh, D: Dh }; }
    else { const ca = Math.cos(GA), sa = Math.sin(GA), R = G.R, toC = v => { const x = v[0] * side; return [R[0][0] * x + R[1][0] * v[1] + R[2][0] * v[2], R[0][1] * x + R[1][1] * v[1] + R[2][1] * v[2], R[0][2] * x + R[1][2] * v[1] + R[2][2] * v[2]]; };
      const gs = pz.k === 'grip' ? solved : null, tpc = gs ? gs.tpc : .0128 * S, r0 = gs ? gs.r0 : .011, yc = gs ? gs.yc : 0, vc = GVC * S;
      fr = { O: add(G.p, toC([tpc + r0 - .0008, yc - vc * sa, -vc * ca])), L: toC([0, ca, -sa]), F: toC([0, sa, ca]), D: toC([1, 0, 0]) }; }
    if (pz.hook) { let m = [0, 0, 0]; for (let i = 0; i < 3; i++) { const ch = fingerChain(i, [st.a[i * 3], st.a[i * 3 + 1], st.a[i * 3 + 2]], st.sp, st.cup, fr.O, fr.L, fr.F, fr.D, S); m = add(m, ma(ch.p[2], ch.R[2].Y, -FING[i].r[2] * S * th * RY * 1.15)); }
      fr.O = add(fr.O, sub(G.p, scl(m, 1 / 3))); }
    /* joint targets, finger lag from the hand's acceleration, springs (a grip never closes past the handle) */
    const { T, th: tht } = targets(pz, solved), lagW = pz.k === 'grip' ? 0 : pz.k === 'fist' ? .2 : 1, lag = cl(-dot(st.acc, fr.D) * .0022, -.3, .3) * lagW;
    for (let i = 0; i < 4; i++) { T[i * 3] += lag * (1 + i * .15); T[i * 3 + 1] += lag * .7; }
    if (fresh) { const r0 = POSE.rest; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { st.a[i * 3 + j] = r0.f[i][j] * (pz.k === 'grip' ? .5 : 1); st.v[i * 3 + j] = 0; } st.a[12] = r0.th.m; st.a[13] = r0.th.i; st.thd = r0.th.d.slice(); st.thr = r0.th.roll; }
    let capA = null; if (solved) { capA = new Float64Array(14); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) capA[i * 3 + j] = solved.f[i][j]; capA[12] = solved.th.m; capA[13] = solved.th.i; }
    springs(st, T, dt, capA);
    const kk = 1 - Math.exp(-dt * 14), P0 = POSE[pz.k] || POSE.rest; st.thd = lrp(st.thd || tht.d, tht.d, kk); st.thr += (tht.roll - st.thr) * kk; st.sp += ((pz.k === 'grip' ? 0 : P0.sp) - st.sp) * kk; st.cup += ((pz.k === 'grip' ? .55 : P0.cup) - st.cup) * kk;
    /* the forearm: from the wrist toward the elbow, leading the hand, inside what a wrist can do */
    if (pz.k !== 'fist') st.elb = null; /* a fist's elbow is not kept for the tool or the open hand that comes after it: the forearm pointed at the eye (26 Dec 2026) */
    const el = job.el || (st.elb ? sub(st.elb, G.p) : [side * .08, -.2, -.2]), E0 = add(add(G.p, el), scl(st.vel, .05)); let ad = nrm(sub(E0, fr.O));
    { const x = dot(ad, fr.L), y = Math.max(1e-3, -dot(ad, fr.F)), z = dot(ad, fr.D), fx = cl(Math.atan2(z, y), -.95, 1.05), wr = side > 0 ? H.wrist || 0 : 0, dv = cl(Math.atan2(x, y), -.45 - wr, .38 + wr);   /* wrist: a knife laid across the palm for a thrust (055zzzzzz9) */
      ad = nrm(add(add(scl(fr.F, -1), scl(fr.D, Math.tan(fx))), scl(fr.L, Math.tan(dv)))); }
    const Edist = Math.max(.22, len(sub(E0, fr.O)));
    /* the sleeve's slack swings against the arm's acceleration and settles */
    { if (!st.cl || fresh) { st.cl = [0, 0, 0]; st.clv = [0, 0, 0]; } let tg = scl(st.acc, -.0011); const tl = len(tg); if (tl > .005) tg = scl(tg, .005 / tl);
      let t = dt; while (t > 1e-6) { const h = Math.min(t, 1 / 120); t -= h; for (let c = 0; c < 3; c++) { const a = 81 * (tg[c] - st.cl[c]) - 2 * .32 * 9 * st.clv[c]; st.clv[c] += a * h; st.cl[c] += st.clv[c] * h; } } }
    const his = his16(), J = { his, side, key: pz.key + (fresh ? "+" : ""), O: fr.O, L: fr.L, F: fr.F, D: fr.D, S, thick: th, T: tones(H.skinOv || (his && his.J.hands && his.J.hands.sk) || job.skin), ang: st.a, cup: st.cup, sp: st.sp, thd: st.thd, thr: st.thr, ad, vb: job.vb, G, grip: g && pz.k === 'grip' ? g : null,
      Ed: Edist, up: [job.vb.r[1], job.vb.u[1], job.vb.f[1]], clv: st.cl, slv: job.sleeve || [.42, .32, .22], cuf: job.cuff || [.3, .22, .15] };
    J.own = typeof OWNSLEEVE16 !== 'undefined' ? OWNSLEEVE16.on(J) : null; const w16 = g && pz.k === 'grip' && pz.ty !== 'bow' && HH.tools16 && HH.tools16.has ? pz.ty === 'torch' ? held() : cbWeapon() : null; J.tool16 = !!w16 && HH.tools16.has(w16); build(J); const Lt = H.light || (H.light = frameLight(job.vb)); draw(J, Lt); if (J.own) { OWNSLEEVE16.draw(J, H.Mm); restoreProgE(); } const held16 = J.tool16 && HH.tools16.view(G, w16, job.vb, Lt);
    if (H.debug) { let mn = [9, 9, 9], mx = [-9, -9, -9]; for (let k = 0; k < nv; k++) if (PART[k] !== 6) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], VB[k * ST + c]); mx[c] = Math.max(mx[c], VB[k * ST + c]); }
      H.dbg = { side, pose: pz.key, Gp: G.p, O: fr.O, L: fr.L, F: fr.F, D: fr.D, ad, nv, mn, mx, hmn: mn, hmx: mx, sunV: Lt.sunV, sunC: Lt.sunC, sky: Lt.sky, vis: H.vis }; }
    if (J.grip) { H.skip = held16 ? 1 : J.grip.skip; H.qa = { t: now, ty: pz.ty, side, ...J.qa, ang: Array.from(st.a).map(x => +x.toFixed(3)) }; }
    else if (pz.k !== 'grip') H.qaFree = { t: now, side, pose: pz.k, ...J.qa };
  }
  function fail(e) { H.err = String(e && e.stack || e).slice(0, 400); H.failed = true; try { logErr('hands1214: ' + (e && e.message), 'hands1214'); } catch (_) {} }
  H.light1 = vb => H.light || (H.light = frameLight(vb));   /* the light of this picture, for what the hand holds (055zzzzzzzzg) */
  const oldHand = vmHand105, oldArm = vmArm, oldBox = vmBox;
  function drawJob(job) { try { drawJob0(job); H.drew++; } catch (e) { fail(e); try { restoreProgE(); oldHand(job.G, job.side, job.skin, job.vb); oldArm(job.G.p, job.side, job.el || null, job.skin, job.sleeve || [.42, .32, .22], job.cuff || [.3, .22, .15], job.vb); } catch (_) {} } }
  const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-6;
  const live = () => H.on && !H.failed && H.inDVM > 0 && S.hands1214 !== false;
  vmHand105 = function (G, side, skin, vb, pose) {
    if (!live()) return oldHand.apply(this, arguments);
    const job = { G: { p: G.p.slice(), R: G.R.map(c => c.slice()) }, side, skin: skin.slice(), vb, pose: pose || null };
    const k = H.arms.findIndex(a => a.side === side && near(a.h, G.p)); if (k >= 0) { const a = H.arms.splice(k, 1)[0]; job.el = a.el; job.sleeve = a.sleeve; job.cuff = a.cuff; drawJob(job); return; }
    H.pend.push(job); };
  vmArm = function (h, side, el, skin, sleeve, cuff, vb) {
    if (!live()) return oldArm.apply(this, arguments);
    const k = H.pend.findIndex(j => j.side === side && near(j.G.p, h)); if (k >= 0) { const j = H.pend.splice(k, 1)[0]; j.el = el; j.sleeve = sleeve; j.cuff = cuff; drawJob(j); return; }
    H.arms.push({ h: h.slice(), side, el, skin, sleeve, cuff, vb }); };
  vmBox = function (G, ox, oy, oz, sx, sy, sz) { const k = H.skip; if (k === 1 && H.inDVM > 0) return; if (k && H.inDVM > 0) for (const q of k) if (Math.abs(sx - q[0]) < 1e-6 && Math.abs(sy - q[1]) < 1e-6 && Math.abs(sz - q[2]) < 1e-6 && Math.abs(oy - q[3]) < 1e-6 && Math.abs(oz - q[4]) < 1e-6) return; return oldBox.apply(this, arguments); };
  function flush() {
    const P0 = H.pend.splice(0), A0 = H.arms.splice(0); if (!P0.length && !A0.length) return; restoreProgE(); gl.depthMask(true);
    for (const j of P0) drawJob(j); for (const a of A0) try { oldArm(a.h, a.side, a.el, a.skin, a.sleeve, a.cuff, a.vb); } catch (_) {} }
  /* camera turns: the hand lags, then catches up */
  function swayTick(dt) { const cy = typeof P !== 'undefined' ? P.yaw || 0 : 0, cp = typeof P !== 'undefined' ? P.pitch || 0 : 0; const c = H.cam; H.cam = [cy, cp]; if (!c || dt <= 0) return;
    let dy = cy - c[0]; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; const k = S.reduce ? .4 : 1, tx = cl(dy / dt * -.012, -.05, .05) * k, ty = cl((cp - c[1]) / dt * -.012, -.04, .04) * k;
    let t = Math.min(dt, .1); while (t > 1e-6) { const h = Math.min(t, 1 / 120); t -= h; for (const i of [0, 1]) { const tg = i ? ty : tx, a = 110 * (tg - H.sway[i]) - 2 * .72 * 10.5 * H.swv[i]; H.swv[i] += a * h; H.sway[i] += H.swv[i] * h; } } }
  const oldDVM = drawViewModel;
  drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    const now = performance.now() / 1000, dt = cl(now - (H.tf || now), 0, .1); H.tf = now; H.f++; H.inDVM++; H.pend.length = 0; H.arms.length = 0; H.skip = null; H.light = null; H.sz = null; H.args = arguments;
    try { swayTick(dt); } catch (_) {}
    const t0 = performance.now();
    try {
      if (ACT.cur?.unloading18 && running && !bmOn && !IN.on && !P.riding && S.viewmodel !== false) return H.bare.apply(null, arguments);
      return oldDVM.apply(this, arguments);
    }
    finally { try { if (vb && vb.r) { H.light = H.light || null; flush(); } } catch (e) { fail(e); } H.inDVM--; H.skip = null; H.ms = H.ms * .95 + (performance.now() - t0) * .05; } };

  /* ---------- the tool's pose: blends between moments, the draw from the hip, a strike that rings, sway ---------- */
  const PF = { f: -1, out: null, key: '', from: null, lastT: -9, wid: null, eq: -9, osc: null, lastK: 0, lastC: 0 };
  const isHeavy = ty => ty === 'axe' || ty === 'pick' || ty === 'mace' || ty === 'club' || ty === 'staff';
  function branch() { const s = CB.swing && !CB.swing.kick ? CB.swing : null, w = cbWeapon(), ty = w && w.tool.type, axe = ty === 'axe' || ty === 'pick' || ty === 'mace';
    if (CB.td) return 'td'; if (CB.ex) return 'ex'; if (CB.block && CB.breakT <= 0) return 'block'; if (s && s.kind !== 'punch') return 'swing';
    if (axe && !CB.lock && (inp.mine || actionMineBurst > 0) && tgt && !tgt.none) return 'chop'; return (CB.lock || CB.recent > 0) ? 'guard' : 'idle'; }
  function poseFilter(raw) {
    if (PF.f === H.f && PF.out) return { p: PF.out.p.slice(), r: PF.out.r.slice() };
    const now = performance.now() / 1000, w = cbWeapon(), ty = w && w.tool.type, id = w ? (w.id || ty) : '', heavy = isHeavy(ty), light = ty === 'dagger', key = ty + ':' + branch();
    let p = raw.p.slice(), r = raw.r.slice(); const gap = PF.f >= H.f - 2 ? 0 : now - PF.lastT; /* shown last frame: no gap, however slow the frame */
    /* held nearer the eye, as a real hand is (about 42 cm, not 53): the same place on screen, a quarter larger, nothing rescaled */
    const nk = H.near ?? .8; p = [p[0] * nk, p[1] * nk + .012, p[2] * nk];
    if (PF.out && key !== PF.key && gap < .3) PF.from = { p: PF.out.p.slice(), r: PF.out.r.slice(), t0: now, T: heavy ? .3 : light ? .16 : .22 };
    PF.key = key;
    if (PF.from) { const k = (now - PF.from.t0) / PF.from.T; if (k >= 1) PF.from = null; else { const e = easeIO(k); p = lrp(PF.from.p, p, e); r = lrp(PF.from.r, r, e); } }
    if (id !== PF.wid || gap > .5) { PF.eq = now; PF.wid = id; }
    const eT = heavy ? .58 : light ? .36 : .46, ek = (now - PF.eq) / eT;
    if (ek < 1) { const o = 1 - backOut(ek); p = ma(p, [.05, -.34, -.1], o); r = ma(r, [.95, .12, .42], o); }
    /* the wrist: the tool lags the arm, cocking back at the top of a swing and snapping through as the arm stops, as in Jessie's
       brush clip (a spring on the pitch, held within what a wrist does) */
    { const dt = Math.min(.05, Math.max(0, now - PF.lastT)); if (PF.lp == null || gap > .3) { PF.lp = r[0]; PF.lv = 0; PF.wg = 0; }
      let t = dt; while (t > 1e-6) { const h = Math.min(t, 1 / 120); t -= h; const a = 900 * (r[0] - PF.lp) - 2 * .42 * 30 * PF.lv; PF.lv += a * h; PF.lp += PF.lv * h; }
      const wgT = /:(swing|chop)$/.test(key) ? (S.reduce ? .2 : H.wristG ?? .5) : 0; PF.wg += (wgT - PF.wg) * (1 - Math.exp(-dt / .15)); PF.raw0 = r[0];
      r[0] += cl(PF.lp - r[0], -.45, .45) * PF.wg; }
    /* the strike lands and the tool rings, then settles */
    const s = CB.swing && !CB.swing.kick ? CB.swing : null;
    if (s && s.kind !== 'punch') { const fast = (s.heavy || heavy) ? .1 : .12, k = (s.t - s.wind) / fast; if (PF.lastK < 1 && k >= 1) PF.osc = { t0: now, A: heavy || s.heavy ? .055 : .032 }; PF.lastK = k; } else PF.lastK = 0;
    if (key.endsWith(':chop')) { const c = (cbNow() * 1.9) % 1; if (PF.lastC < .72 && c >= .72) PF.osc = { t0: now, A: .05 }; PF.lastC = c; }
    if (PF.osc) { const t = now - PF.osc.t0; if (t > .5) PF.osc = null; else { const o = PF.osc.A * Math.exp(-t / .1) * Math.sin(TAU * 7.5 * t) * (S.reduce ? .3 : 1); r[0] += o; p[1] += o * .05; } }
    /* breathing, and the lag against camera turns */
    if (key.endsWith(':idle') || key.endsWith(':guard')) { const t = now; p[1] += .0022 * Math.sin(t * 1.35); r[0] += .011 * Math.sin(t * 1.05 + 1); r[2] += .009 * Math.sin(t * .8); }
    const sw = H.sway; p[0] += sw[0] * .3; p[1] += sw[1] * .25; r[1] += sw[0] * .9; r[0] -= sw[1] * .9;
    if (H.inspect) { p = H.inspect.p.slice(); r = H.inspect.r.slice(); } /* QA: hold the hand up close to look at it */
    PF.out = { p, r }; PF.f = H.f; PF.lastT = now; return { p: p.slice(), r: r.slice() };
  }
  const oldPose = vmPose;
  vmPose = function () { const raw = oldPose.apply(this, arguments); if (!H.on || H.failed || S.hands1214 === false) return raw; try { return poseFilter(raw); } catch (e) { fail(e); return raw; } };

  /* ---------- nothing in the hand: reach and take, pull up a plant, pound a stone ---------- */
  H.act = null;
  const SOFT = new Set(); try { for (const k of ['leaves', 'bush', 'farm1', 'farm2', 'farm3', 'log']) if (BID[k] != null) SOFT.add(BID[k]); } catch (_) {}
  const lerpK = (a, b, k) => lrp(a, b, easeIO(clamp01(k)));
  H.bare = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (!H.on || H.failed || S.hands1214 === false) return; const now = performance.now() / 1000;
    if (H.act && now - H.act.t0 > H.act.dur) H.act = null;
    const mining = (inp.mine || actionMineBurst > 0) && tgt && !tgt.none && !tgt.prop && !CB.lock && !cbWeapon() && !cbBow();
    const cargo = ACT.cur?.unloading18, torch = !cargo && HH.tools16 && HH.tools16.on && !HH.tools16.err && typeof TORCH16 !== 'undefined' && TORCH16.inHand();
    if (!cargo && !H.act && !mining && !torch) return;
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(progE.u.uVP, false, mVP); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, sk.sc); gl.uniform1f(progE.u.uSkyLevel, sk.lvl); const q16 = HH.oneLight16 && HH.oneLight16.on ? HH.oneLight16.own() : null; gl.uniform1f(progE.u.uAmb, q16 ? amb * q16.k : amb);
    try { gl.uniform1f(progE.u.uSunF, q16 ? q16.f : sunFrac(Math.floor(P.x), Math.floor(P.y + 1.6), Math.floor(P.z))); gl.uniform1f(progE.u.uBL, blight[IDX(clamp(Math.floor(P.x), 0, SX - 1), clamp(Math.floor(P.y + 1), 0, SY - 1), clamp(Math.floor(P.z), 0, SZ - 1))] / 10); } catch (_) {}
    setFogU(progE, 200, 400, fogCol);
    const skin = skinCol(playerDNA()), sleeve = [.42, .32, .22], cuff = [.3, .22, .15], bob = Math.sin(P.bob || 0) * .01; let p, r, k, el = [.1, -.22, -.22], key;
    /* the torch, in her left hand, out to the side so that she is not blinded by it; LT lifts it over her head (055zzz2) */
    if (torch) { const t = now, up = H.tUp = (H.tUp || 0) + ((TORCH16.ST.raised ? 1 : 0) - (H.tUp || 0)) * (1 - Math.exp(-6 * Math.min(.1, Math.max(0, now - (H.tT || now))))), run = Math.min(1, Math.hypot(P.vx || 0, P.vz || 0) / 4), b = Math.sin((P.bob || 0) + .9), sw = H.sway || [0, 0]; H.tT = now;
      const q = [-.215 + .02 * up + sw[0] * .3 + .004 * Math.sin((P.bob || 0) * .5) * run, -.225 + .185 * up + .012 * b * run + .0024 * Math.sin(t * 1.3) + sw[1] * .25, .475 + .03 * up], e = [-.24 + .10 * up + .012 * Math.sin(t * 1.05) + .03 * b * run - sw[1] * .8, .15 + sw[0] * .8, .16 + .01 * Math.sin(t * .8)], g = { p: q, R: vmEuler(e[0], e[1], e[2]) };
      vmHand105(g, -1, skin, vb, { k: 'grip', key: 'grip:torch', ty: 'torch', g: GRIPS.torch }); vmArm(g.p, -1, [-.10, -.22, -.24], skin, sleeve, cuff, vb); if (!H.act && !mining) { if (TORCH16.isLit()) { flush(); FL16.hand(mVP); } return; } }
    if (cargo || (H.act && H.act.k === 'reach')) {
      const q = cargo ? (ACT.cur.t % 2) * .5 : (now - H.act.t0) / H.act.dur;
      key = cargo ? 'handoff' : 'reach';
      /* as in Jessie's clip of picking up a sock: up from below with the hand relaxed, opening and spreading late as it nears the
         thing; the fingertips touch first and the thumb pinches against the first two fingers; drawing back, the wrist lifts
         first and the fingers trail, then the arm drops out of sight */
      const A = [.2, -.47, .36], T0 = [.07, -.19, .6], T1 = [.07, -.207, .606], L = [.085, -.165, .56], B = [.22, -.52, .34];
      if (q < .42) { p = lerpK(A, T0, q / .42); r = [-.05 - .25 * sm(.15, .42, q), -.12, 1.3]; k = q < .2 ? 'rest' : 'open'; }
      else if (q < .56) { const t = (q - .42) / .14; p = lrp(T0, T1, Math.sin(Math.min(1, t * 1.6) * Math.PI / 2)); r = [-.3, -.12, 1.3]; k = t < .3 ? 'open' : 'pinch'; }
      else if (q < .68) { const t = (q - .56) / .12; p = lerpK(T1, L, t); r = [-.3 - .4 * easeIO(t), -.12, 1.3]; k = 'pinch'; }
      else { const t = (q - .68) / .32; p = lerpK(L, B, t); r = [-.7 + .3 * easeIO(t), -.12, 1.3]; k = 'pinch'; } }
    else if (SOFT.has(tgt.b)) { const c = (cbNow() * .87) % 1; key = 'pull';
      /* reach, take hold, lean back on it with a twist, let go */
      const out = [.07, -.25, .6], back = [.19, -.17, .43], tr = c > .42 && c < .8 ? Math.sin(cbNow() * 31) * .004 : 0;
      p = c < .3 ? lerpK(back, out, c / .3) : c < .42 ? out : c < .8 ? lerpK(out, back, (c - .42) / .38) : back; p = [p[0] + tr, p[1] + tr + bob, p[2]];
      r = [-.3 + (c > .42 && c < .8 ? .25 * easeIO((c - .42) / .38) : 0), -.12, 1.25 - (c > .42 && c < .8 ? .45 * easeIO((c - .42) / .38) : 0)]; k = c < .33 ? 'open' : c < .82 ? 'claw' : 'rest'; }
    else { const c = (cbNow() * 1.15) % 1; key = 'pound';
      /* the side of the fist: a slow lift (anticipation), a fast drop, the jolt of the stone */
      const up = [.2, -.03, .46], dn = [.1, -.33, .66];
      p = c < .58 ? lerpK(dn, up, c / .58) : c < .7 ? lrp(up, dn, Math.pow((c - .58) / .12, 1.6)) : dn; if (c >= .7) { const t = (c - .7) / .3; p = [p[0], p[1] + Math.exp(-t * 6) * Math.sin(t * 30) * .008, p[2]]; }
      r = c < .58 ? lerpK([-.9, -.1, .1], [.35, -.1, .15], c / .58) : c < .7 ? lrp([.35, -.1, .15], [-.9, -.1, .1], (c - .58) / .12) : [-.9, -.1, .1]; k = 'fist'; el = [.08, -.24, -.18]; }
    if (cargo) {
      const pass = sm(.52, .85, (ACT.cur.t % 2) * .5);
      p[0] -= .26 * pass;
      p[1] += .085 * Math.sin(Math.PI * pass);
      if (k === 'pinch') k = pass > .85 ? 'open' : 'claw';
    }
    const G = { p, R: vmEuler(r[0], r[1], r[2]) };
    vmHand105(G, 1, skin, vb, { k, key, tight: 1 }); vmArm(G.p, 1, el, skin, sleeve, cuff, vb);
  };
  { const old = collectNearbyDrop; collectNearbyDrop = function () { const r = old.apply(this, arguments); try { if (r && !cbWeapon() && !cbBow() && !CB.lock) H.act = { k: 'reach', t0: performance.now() / 1000, dur: .9 }; } catch (_) {} return r; }; }

  /* ---------- QA: contact of the hand on the handle, measured on the drawn surface ---------- */
  H.contact = () => H.qa ? { ty: H.qa.ty, fingers: H.qa.fingers.map(x => +(x * 1000).toFixed(2)), thumb: +(H.qa.thumb * 1000).toFixed(2), palm: +(H.qa.palm * 1000).toFixed(2), pressMM: H.qa.press * 1000, sleeveMM: +(H.qa.sleeve * 1000).toFixed(2), sleeveFreeMM: H.qaFree ? +(H.qaFree.sleeve * 1000).toFixed(2) : null, unit: 'mm, surface gap before the 0.3 mm press (negative = pressing in)', age: +(performance.now() / 1000 - H.qa.t).toFixed(2) } : null;
  H.solve = ty => ty === 'fist' ? solveFist(1, 1) : solveGrip(GRIPS[ty], 1, 1); H.GRIP_TH = GRIP_TH;
  H.mesh = () => ({ VB: Array.from(VB.subarray(0, nv * ST)), nv, grids: grids.map(g => [g.o, g.R, g.M]) });
  H.GRIPS = GRIPS; H.POSE = POSE; H.FING = FING; H.PF = PF;
  for (const k in GRIPS) GRIPS[k].id = k;
})();
/* ===================== [HANDS v1.12.14] END ===================== */
