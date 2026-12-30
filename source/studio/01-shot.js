/* ===================== [PHOTO MODE 16] BEGIN · owner claudeA · HH.photo16 =====================
   A photographer's studio inside the island, for the people who make the game. This file is the shot itself; the lamps are 03, what is dragged and pressed is 05 (HH.photoDesk16). All of source/studio is fetched only when the studio is opened (HH.studio16).

   Jessie, 30 Dec 2026: "Make a photo mode specifically for devs that will make it easier for you to do this type of work and for future work" · "you should be able to like drag the lighting. Kind of like
   how you would in a photo shoot, and place it wherever in the photo in the shot" · "make it so that in the photo mode you can easily adjust their pose from any part of the body, like from the rig and the
   skeleton" · "make it so that you can change it to any time or any environment or weather in the gaming environment" · "I want you to be able to add characters, like any character, just from like a setting".

   A shot is one plain object (JSON): a place, an hour, a weather, a lens, people, things and lamps. docs/PHOTO-MODE.md has every field. open(shot) shows it, take() makes the picture, close() gives the world
   back as it was: nothing here is ever saved into a game.
     place    a spot on the island. Everything in the shot is measured from it in metres: x to the right, y up from its ground, z toward the lens. Moving the place moves the whole shoot
     people   anybody c117Dna knows, twice if wanted. Each stands in a pose (any C117_POSE, or the whole body from the channels of SUPPERMAT16); then every bone can be turned by hand (turn), a hand or a foot
              can be put on a place or on somebody else's body (reach), fingers take a shape, a face an expression
     lamps    lights with no fixture, anywhere. The key is the one that throws shadows (the sun, moved): it can stand anywhere too
     sky      what the hour gives, or colours of its own
     take     the same moment drawn many times, each from another point of the lens and with the key a little moved, and laid over each other in linear light: that is what gives an edge without steps, a real
              depth of field and shadows that soften with distance. Then exposure, colour, glow and grain, as in a darkroom
   How: it stands on the acted scenes (C117, 031): one shot of its own, returned by c117Shot while the mode is open. Bones: a last pass over the rig's own matrices (A.reach16, 023), after every pose.
   Nothing here runs while the mode is closed: every wrapper begins with one test. Test: tests/photo-mode.cjs. Tool: tools/photo/shoot.cjs. */
HH.photo16 = (() => {
  'use strict';
  const { sin, cos, min, max, hypot, atan2, acos, sqrt, abs, PI } = Math, RAD = PI / 180, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const M = { on: false, err: null, shot: null, cast: [], extra: {}, free: false, sel: null, hold: null, frames: 0, o: { x: 0, y: 0, z: 0, c: 1, s: 0, yaw: 0 }, eye: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, jit: { ax: 0, ay: 0, lx: 0, ly: 0, kx: 0, ky: 0 } };
  if (typeof CHARLAB_ON !== 'undefined' && CHARLAB_ON) return M;
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'photo16'); } catch (_) {} } };

  /* ---------- the shot ---------- */
  const BLANK = () => ({ v: 1, name: 'shot', size: [1672, 941], place: { x: P.x, z: P.z, yaw: P.yaw }, tod: null, hour: null, weather: {}, cam: { p: [0, 1.6, 3], yaw: 0, pitch: 0, roll: 0, fov: 40, focus: 3, blur: 0 }, people: [], things: [], lamps: [], key: null, sky: null, grade: {} });
  const fill = s => { const b = BLANK(), o = Object.assign(b, JSON.parse(JSON.stringify(s || {}))); o.cam = Object.assign(BLANK().cam, o.cam); for (const k of ['people', 'things', 'lamps', 'nature']) if (!Array.isArray(o[k])) o[k] = []; o.weather = o.weather || {}; o.grade = o.grade || {}; return o; };
  /* from the shot to the world */
  const wx = (x, z) => M.o.x + M.o.c * x + M.o.s * z, wz = (x, z) => M.o.z - M.o.s * x + M.o.c * z;
  const toWorld = (o, p) => { o[0] = wx(p[0], p[2]); o[1] = M.o.y + p[1]; o[2] = wz(p[0], p[2]); return o; };
  const toShot = (o, w) => { const X = w[0] - M.o.x, Z = w[2] - M.o.z; o[1] = w[1] - M.o.y; o[0] = M.o.c * X - M.o.s * Z; o[2] = M.o.s * X + M.o.c * Z; return o; };
  const dirWorld = (o, d) => { const x = d[0], z = d[2]; o[0] = M.o.c * x + M.o.s * z; o[1] = d[1]; o[2] = -M.o.s * x + M.o.c * z; return o; };
  function lay() { const q = M.shot.place, sea = q.sea; M.o.x = q.x; M.o.z = q.z; M.o.yaw = q.yaw || 0; M.o.c = cos(M.o.yaw); M.o.s = sin(M.o.yaw); M.o.y = q.y != null ? q.y : sea ? W117() : c117Gy(q.x, q.z); }
  const ground = (x, z) => c117Gy(wx(x, z), wz(x, z)) - M.o.y;   /* how high the ground is there, in the shot's own metres */

  /* ---------- small matrices (3 by 3, by columns) ---------- */
  const m3 = () => new Float64Array(9), v3 = () => new Float64Array(3);
  function vec(o, r) { const x = (r[0] || 0) * RAD, y = (r[1] || 0) * RAD, z = (r[2] || 0) * RAD, a = hypot(x, y, z); if (a < 1e-7) { o.fill(0); o[0] = o[4] = o[8] = 1; return o; } const X = x / a, Y = y / a, Z = z / a, c = cos(a), s = sin(a), t = 1 - c;
    o[0] = t * X * X + c; o[1] = t * X * Y + s * Z; o[2] = t * X * Z - s * Y; o[3] = t * X * Y - s * Z; o[4] = t * Y * Y + c; o[5] = t * Y * Z + s * X; o[6] = t * X * Z + s * Y; o[7] = t * Y * Z - s * X; o[8] = t * Z * Z + c; return o; }
  /* and back: the turn as an axis times degrees */
  function unvec(m) { const t = cl((m[0] + m[4] + m[8] - 1) / 2, -1, 1), a = acos(t); if (a < 1e-6) return [0, 0, 0]; if (a > PI - 1e-3) { const x = sqrt(max(0, (m[0] + 1) / 2)), y = sqrt(max(0, (m[4] + 1) / 2)) * (m[1] < 0 ? -1 : 1), z = sqrt(max(0, (m[8] + 1) / 2)) * (m[2] < 0 ? -1 : 1), l = hypot(x, y, z) || 1; return [x / l * 180, y / l * 180, z / l * 180]; }
    const k = a / (2 * sin(a)) / RAD; return [(m[5] - m[7]) * k, (m[6] - m[2]) * k, (m[1] - m[3]) * k]; }
  const mul3 = (o, a, b) => { for (let c = 0; c < 3; c++) { const x = b[c * 3], y = b[c * 3 + 1], z = b[c * 3 + 2]; for (let r = 0; r < 3; r++) TM[c * 3 + r] = a[r] * x + a[3 + r] * y + a[6 + r] * z; } o.set(TM); return o; }, TM = m3();
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = hypot(a[0], a[1], a[2]) || 1e-9; a[0] /= l; a[1] /= l; a[2] /= l; return l; }, cross = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };

  /* ---------- the bones ---------- */
  const NAME = { pelvis: 0, waist: 11, spine: 12, chest: 1, neck: 13, nape: 14, head: 2, jaw: 15, lCollar: 16, rCollar: 17, lArm: 3, lFore: 4, lTwist: 18, lHand: 19, rArm: 5, rFore: 6, rTwist: 20, rHand: 21, lThigh: 7, lShin: 8, lFoot: 22, lToes: 23, rThigh: 9, rShin: 10, rFoot: 24, rToes: 25 };
  ['l', 'r'].forEach((s, i) => ['Thumb', 'Index', 'Middle', 'Ring', 'Little'].forEach((f, j) => { for (let k = 0; k < 3; k++) NAME[s + f + (k + 1)] = 26 + i * 15 + j * 3 + k; }));
  M.bones = NAME; const N = 56, PAR = RIG97.par, ORD = RIG97.order;
  const UP = [3, 5, 7, 9], LO = [4, 6, 8, 10], END = [19, 21, 22, 24], TW = [18, 20, 0, 0], LIMB = ['lHand', 'rHand', 'lFoot', 'rFoot'];
  const mulAll = (L, W, base) => { for (let n = 0; n < ORD.length; n++) { const i = ORD[n], p = PAR[i]; hMul(W[i], p < 0 ? base : W[p], L[i]); } };
  const rot = (L, i, R) => { const m = L[i]; for (let c = 0; c < 3; c++) { const x = m[c * 4], y = m[c * 4 + 1], z = m[c * 4 + 2]; for (let r = 0; r < 3; r++) m[c * 4 + r] = R[r] * x + R[3 + r] * y + R[6 + r] * z; } };
  /* set a bone's turn so that it stands in the world as the unit axes X, Y, Z */
  const stand = (L, W, i, X, Y, Z) => { const P0 = W[PAR[i]], m = L[i], s2 = P0[0] * P0[0] + P0[1] * P0[1] + P0[2] * P0[2], s = 1 / sqrt(s2); for (let r = 0; r < 3; r++) { const a = P0[r * 4] * s, b = P0[r * 4 + 1] * s, c = P0[r * 4 + 2] * s; m[r] = a * X[0] + b * X[1] + c * X[2]; m[4 + r] = a * Y[0] + b * Y[1] + c * Y[2]; m[8 + r] = a * Z[0] + b * Z[1] + c * Z[2]; } };
  const S0 = v3(), E0 = v3(), H0 = v3(), T0 = v3(), G0 = v3(), U = v3(), PO = v3(), Y1 = v3(), Y2 = v3(), X = v3(), Z = v3(), HX = v3(), HY = v3(), HZ = v3(), PT = v3(), W0 = v3();
  const at = (o, m) => { o[0] = m[12]; o[1] = m[13]; o[2] = m[14]; };
  /* a place said in the shot, on the body itself or on a bone of somebody (as last drawn) */
  function spot(o, q, base) {
    const p = q.p || [0, 0, 0]; if (q.on) { const b = M.cast[who(q.on.who)], i = NAME[q.on.bone] ?? 1, w = b && b.W; if (w && w[15]) { const m = i * 16; for (let k = 0; k < 3; k++) o[k] = w[m + k] * p[0] + w[m + 4 + k] * p[1] + w[m + 8 + k] * p[2] + w[m + 12 + k]; return true; } return false; }
    if (q.body) { for (let k = 0; k < 3; k++) o[k] = base[k] * p[0] + base[4 + k] * p[1] + base[8 + k] * p[2] + base[12 + k]; return true; } toWorld(o, p); return true; }
  const way = (o, d, q, base) => { if (q.body) { for (let k = 0; k < 3; k++) o[k] = base[k] * d[0] + base[4 + k] * d[1] + base[8 + k] * d[2]; } else if (q.on) { const b = M.cast[who(q.on.who)], m = (NAME[q.on.bone] ?? 1) * 16, w = b && b.W; if (w && w[15]) for (let k = 0; k < 3; k++) o[k] = w[m + k] * d[0] + w[m + 4 + k] * d[1] + w[m + 8 + k] * d[2]; else dirWorld(o, d); } else dirWorld(o, d); unit(o); return o; };
  const who = id => typeof id === 'number' ? id : M.cast.findIndex(a => a.id === id);
  /* one arm (0, 1) or leg (2, 3): the end of it on its place, the elbow or knee toward pole; then the hand or foot stands as asked: fwd where fingers or toes point, face where the palm or the sole looks */
  function limb(a, j, q, L, W, base) {
    const up = UP[j], lo = LO[j], en = END[j], leg = j > 1, sd = j & 1 ? 1 : -1, sc = hypot(base[0], base[1], base[2]) || 1; if (!spot(G0, q, base)) return;
    const set = q.fwd && q.face; if (set) { way(HY, q.fwd, q, base); way(PO, q.face, q, base); if (!leg) { for (let k = 0; k < 3; k++) { HY[k] = -HY[k]; HX[k] = -sd * PO[k]; } let d = dot(HX, HY); for (let k = 0; k < 3; k++) HX[k] -= HY[k] * d; unit(HX); cross(HZ, HX, HY); } else { for (let k = 0; k < 3; k++) { HZ[k] = -HY[k]; HY[k] = -PO[k]; } let d = dot(HY, HZ); for (let k = 0; k < 3; k++) HY[k] -= HZ[k] * d; unit(HY); cross(HX, HY, HZ); } }
    /* which point of the hand or foot is put there */
    const of = q.of || (leg ? 'ball' : 'palm'), K = a.K; PT.fill(0); if (leg) { if (of === 'ball') { const t = L[en + 1]; PT[0] = t[12]; PT[1] = t[13] - .012 * K; PT[2] = t[14]; } else if (of === 'heel') { PT[1] = L[en + 1][13] - .012 * K; PT[2] = .045 * K; } } else if (of === 'palm') { PT[1] = -.082 * K; PT[0] = -sd * .020 * K; } else if (of === 'tip') { PT[1] = -.176 * K; PT[0] = -sd * .012 * K; } else if (of === 'index') { PT[1] = -.166 * K; PT[0] = -sd * .012 * K; PT[2] = -.0285 * K; } else if (Array.isArray(of)) { PT[0] = of[0] * K; PT[1] = of[1] * K; PT[2] = of[2] * K; } else if (of === 'pads') { PT[1] = -.135 * K; PT[0] = -sd * .016 * K; }
    const pole = q.pole || (leg ? [0, .1, -1] : [sd * .35, -.5, .8]); way(PO, pole, q.pole ? q : { body: 1 }, base); for (let k = 0; k < 3; k++) W0[k] = PO[k];
    at(S0, W[up]); at(E0, W[lo]); at(H0, W[en]); const l1 = hypot(E0[0] - S0[0], E0[1] - S0[1], E0[2] - S0[2]), l2 = hypot(H0[0] - E0[0], H0[1] - E0[1], H0[2] - E0[2]); for (let k = 0; k < 3; k++) T0[k] = G0[k] - (set ? (HX[k] * PT[0] + HY[k] * PT[1] + HZ[k] * PT[2]) * sc : 0);
    a.miss[j] = 9; for (let turn = 0; turn < 7; turn++) {
      for (let k = 0; k < 3; k++) U[k] = T0[k] - S0[k]; const D0 = unit(U), D = cl(D0, abs(l1 - l2) + .01, (l1 + l2) * .9995); let d = dot(W0, U); for (let k = 0; k < 3; k++) PO[k] = W0[k] - U[k] * d; if (unit(PO) < 1e-3) { PO[0] = base[8]; PO[1] = base[9]; PO[2] = base[10]; d = dot(PO, U); for (let k = 0; k < 3; k++) PO[k] -= U[k] * d; unit(PO); }
      const h1 = (l1 * l1 - l2 * l2 + D * D) / (2 * D), r = sqrt(max(0, l1 * l1 - h1 * h1)); for (let k = 0; k < 3; k++) { Y1[k] = (U[k] * h1 + PO[k] * r) / l1; Y2[k] = (U[k] * D - Y1[k] * l1) / l2; } const c = cl(dot(Y1, Y2), -1, 1), f = acos(c);
      d = dot(PO, Y1); for (let k = 0; k < 3; k++) { Z[k] = (PO[k] - Y1[k] * d) * (leg ? -1 : 1); Y1[k] = -Y1[k]; } unit(Z); cross(X, Y1, Z); stand(L, W, up, X, Y1, Z); const m = L[lo]; hTRS(m, m[12], m[13], m[14], leg ? -f : f, 0, 0);
      hMul(W[up], W[PAR[up]], L[up]); hMul(W[lo], W[up], L[lo]);
      if (!leg) { const t = TW[j]; if (set) { /* the forearm turns over, the wrist does the rest */ const F = W[lo], g = L[t], hw = L[en]; const q0 = i => (F[i] * HZ[0] + F[i + 1] * HZ[1] + F[i + 2] * HZ[2]) / sc, q1 = i => (F[i] * HX[0] + F[i + 1] * HX[1] + F[i + 2] * HX[2]) / sc, q2 = i => (F[i] * HY[0] + F[i + 1] * HY[1] + F[i + 2] * HY[2]) / sc;
          const tr = q1(0) + q2(4) + q0(8); let tw = atan2(q0(0) - q1(8), 1 + q2(4) === 0 ? 1e-6 : q1(0) + q0(8)); if (tr < -1 + 1e-6) tw = 0; tw = cl(tw, -2.0, 2.0); a.twist[j] = tw; hTRS(g, g[12], g[13], g[14], 0, tw, 0); hMul(W[t], F, g); stand(L, W, en, HX, HY, HZ); }
        hMul(W[t], W[lo], L[t]); hMul(W[en], W[t], L[en]); } else { if (set) stand(L, W, en, HX, HY, HZ); hMul(W[en], W[lo], L[en]); }
      const e = W[en]; let far = 0; for (let k = 0; k < 3; k++) { const got = e[k] * PT[0] + e[4 + k] * PT[1] + e[8 + k] * PT[2] + e[12 + k], w = G0[k] - got; far += w * w; T0[k] += w; } a.miss[j] = sqrt(far); if (far < 1e-7) break;
    }
  }
  /* the last word on a body of the shot: its own turns first, from the hips outward, then hands and feet on their places */
  function bones(a, L, W, base, D) {
    a.K = D.H / 1.75; const p = a.p; if (!p.pose || p.plain) { /* a body with nothing of the everyday sway in it: the same shot is the same picture every time */ for (let i = 3; i < 7; i++) { const m = L[i]; hTRS(m, m[12], m[13], m[14], i === 4 || i === 6 ? .16 : .02, 0, i === 3 ? -.11 : i === 5 ? .11 : 0); } for (const i of REST) { const m = L[i]; hTRS(m, m[12], m[13], m[14], i === 19 || i === 21 ? .10 : 0, i === 18 ? .12 : i === 20 ? -.12 : 0, 0); } }
    if (p.root) { L[0][12] += p.root[0]; L[0][13] += p.root[1]; L[0][14] += p.root[2]; } for (const t of a.turn) rot(L, t.i, t.R); mulAll(L, W, base); for (let j = 0; j < 4; j++) { const q = p.reach && p.reach[LIMB[j]]; if (q) { limb(a, j, q, L, W, base); mulAll(L, W, base); } }
  }
  const REST = [16, 17, 18, 19, 20, 21];
  let cur = null, CHS = null;
  C117_POSE.photo16 = (A, D, k, t) => {
    const a = M.cast[k]; if (!a) return; cur = a; const p = a.p; if (p.pose && C117_POSE[p.pose]) C117_POSE[p.pose](A, D, p.k || 0, p.t != null ? p.t : 0);
    else { A.P0[0] = D.legLen; A.P0[1] = A.P0[2] = A.P0[3] = 0; A.legs = [.03, -.06, .03, -.06]; A.la = A.ra = 0; A.lf = A.rf = .15; A.lz = -.1; A.rz = .1; for (let i = 0; i < 3; i++) A.T1[i] = A.H1[i] = 0; A.feet = [0, 0, 0, 0, .12, -.12, 0, 0]; }
    if (a.ways) { SUPPERMAT16.ways.photo16 = a.ways; SUPPERMAT16.pose(A, D, 0, 'photo16'); }
    if (p.torso) for (let i = 0; i < 3; i++) A.T1[i] = (p.torso[i] || 0) * RAD; if (p.nod) for (let i = 0; i < 3; i++) A.H1[i] = (p.nod[i] || 0) * RAD;
  };
  HH.on('poseBones:pose', (A, D, dn, o) => { const a = cur; if (!a || !o || o.pose117 !== 'photo16') return; const was = A.reach16; A.reach16 = (L, W, base, d) => { try { if (was) { was(L, W, base, d); mulAll(L, W, base); } bones(a, L, W, base, d); } catch (e) { bad('bones', e); } };
    if (a.fs) { o.paleCaptureHands = a.fs; o.paleCaptureWeight = 1; } }, { id: 'poseBones:pose@photo16', owner: 'claudeA', order: 99990 });
  { const was = poseBones; poseBones = function (base, D, dn, an, mv, t, o) { if (!M.on || !o || o.pose117 !== 'photo16') return was.apply(this, arguments); const c = M.cast[o.k117]; if (c && base) { const s = c.p.size || 1, sx = hypot(base[0], base[1], base[2]) * s, sy = hypot(base[4], base[5], base[6]) * s, C = cos(c.yaw), N = sin(c.yaw); base[0] = C * sx; base[1] = 0; base[2] = -N * sx; base[4] = 0; base[5] = sy; base[6] = 0; base[8] = N * sx; base[9] = 0; base[10] = C * sx; base[12] = c.x; base[13] = c.y; base[14] = c.z; } /* the living turn round slowly and sway from foot to foot; a body in a picture stands where the shot says, at once */
    cur = null; const r = was.apply(this, arguments), a = cur; cur = null; if (a) { for (let i = 0; i < N; i++) { const m = HM.w[i]; if (m) a.W.set(m, i * 16); } a.D = D; } return r; }; }

  /* ---------- hands and faces ---------- */
  function fingers(s) { if (!s) return null; const F = BHANDS.poses; if (Array.isArray(s) && s.length === 20) return s.slice(); const [n, m, u] = Array.isArray(s) ? s : [s, s, 0], a = F[n] || F.rest, b = F[m] || a, o = new Array(20); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[i][j] + (b[i][j] - a[i][j]) * (u || 0); return o; }
  /* lid: shut; jaw: open; smile, brow (up), browIn (the inner ends up: sorrow), wide (eyes), pucker; gx, gy: where they look, -1 to 1 */
  M.faces = { calm: {}, listening: { brow: .18, wide: .22, gx: .3 }, afraid: { lid: 0, jaw: .22, brow: .55, browIn: .55, wide: .8 }, horror: { jaw: .55, brow: .7, browIn: .7, wide: 1 }, grief: { lid: .38, jaw: .14, browIn: .9, smile: -.45, gy: -.5 }, crying: { lid: .72, jaw: .3, browIn: 1, smile: -.5 }, smile: { smile: .55, lid: .12 }, laugh: { smile: 1, jaw: .5, lid: .35 }, tender: { smile: .2, lid: .3, browIn: .3, gy: -.3 }, anger: { brow: -.6, browIn: -.2, lid: .14, jaw: .08 }, shout: { jaw: .9, brow: -.4, wide: .3 }, tired: { lid: .5, browIn: .2, gy: -.4 }, asleep: { lid: 1, jaw: .1 }, dead: { lid: .4, jaw: .28 }, wary: { brow: -.2, lid: .18, gx: .7 } };
  { const L = typeof LEADSKIN16 !== 'undefined' && LEADSKIN16; if (L && L.read) { const was = L.read; L.read = function (f, d) { const r = was.apply(this, arguments); if (M.on) for (const a of M.cast) if (a.dna === d) { const q = a.look; for (const k of FACE) f[k] = q[k] || 0; break; } return r; }; } }
  const FACE = ['lid', 'jaw', 'smile', 'brow', 'browIn', 'wide', 'pucker', 'gx', 'gy'];

  /* people the island has no villager for just now, by the name the story gives them. [who they are made as, age, sex, what makes them so] */
  const PALE = { fat: .01, fit: .06, hair: { style: 'bob', col: 0 }, skinRGB: [.72, .668, .604], storyWear16: 'Aulinai', islandBorn115: true, hhOriginalAge: 19 };
  const ROLE = M.roles = { 'Aulinai': [19, 'f', PALE, 91601], 'Aulinai before': [19, 'f', Object.assign({}, PALE, { before16: true, skinRGB: undefined }), 91602], 'Ralena young': [32, 'f', { castId: 'orig.mira-vale', hhOriginalAge: 32 }, 91603], 'Halen Reed': [46, 'm', { storyWear16: 'Halen Reed', islandBorn115: true }, 91604] };
  const ALIAS = M.alias = { 'Mateo': 'player', 'Ralena': 'Mira Vale' }, DN = {};
  function one(name) { name = ALIAS[name] || name; const r = ROLE[name]; if (!r) return c117Dna(name); let d = DN[name]; if (!d) { d = randomDNA(r[1], { skin: .12 }); for (const k in r[2]) if (r[2][k] !== undefined) d[k] = r[2][k]; d.uid = r[3]; DN[name] = d; } return { dna: d, age: r[0] }; }
  /* what was written in the shot, made ready once; call after every change */
  function dress() {
    lay(); const s = M.shot, old = M.cast; M.cast = s.people.map((p, i) => { const a = old[i] && old[i].p === p ? old[i] : { p, W: new Float32Array(N * 16), miss: [0, 0, 0, 0], twist: [0, 0, 0, 0], K: 1 }; a.id = p.id || p.who + (i ? i : ''); a.i = i; const d = one(p.who); a.dna = d.dna; a.age = d.age; a.e = d.e || null;
      a.turn = Object.keys(p.turn || {}).filter(n => NAME[n] != null).map(n => ({ i: NAME[n], R: vec(m3(), p.turn[n]) })).sort((x, y) => ORD.indexOf(x.i) - ORD.indexOf(y.i));
      a.ways = p.ch ? { time: 3, t: Object.keys(SUPPERMAT16.ci).map(c => Float32Array.of(0, p.ch[c] || 0, 0, 1, p.ch[c] || 0, 0)) } : null; const h = p.hands || {}, l = fingers(h.l), r = fingers(h.r); a.fs = l || r ? [l || fingers('rest'), r || fingers('rest')] : null;
      a.look = Object.assign({}, typeof p.face === 'string' ? M.faces[p.face] : p.face); a.opt = { k: i, airborne: true, seed: 0 }; if (p.held) a.opt.held = p.held; for (const k of ['pale', 'eff', 'ok', 'hat', 'scarf', 'scarfC', 'fight', 'corpse16', 'hide']) if (p[k] != null) a.opt[k] = p[k]; a.opt.face = Object.assign({ lid: a.look.lid || 0, jaw: a.look.jaw || 0 }, p.old); return a; });
    M.dirty++;
  }
  M.dirty = 0; M.closing = [() => HH.photoLight16 && HH.photoLight16.close()];

  /* ---------- the stage: what is drawn, asked once a picture ---------- */
  const STAGE = {}, SHOT = { dur: 1, act117: () => { try { return stage(); } catch (e) { bad('stage', e); return STAGE; } } }, OUT = { kind: null, s: 0, day: 0, dir: 0, base: 0, on: false }, V = v3(), V2 = v3();
  const todOf = h => { const p = (((h - 6) / 24) % 1 + 1) % 1; return p < .5 ? p * 1.2 : .6 + (p - .5) * .8; };   /* the clock of the island: a longer day than night (DEV16) */
  function stage() {
    const s = M.shot, w = s.weather, c = s.cam; M.frames++; for (const k in STAGE) delete STAGE[k]; const asp = cv.width / max(1, cv.height);
    STAGE.tod = s.hour != null ? todOf(s.hour) : s.tod != null ? s.tod : undefined; if (STAGE.tod === undefined) delete STAGE.tod; STAGE.rain = w.rain || 0; STAGE.fog = w.fog || 0; STAGE.grade = 'none'; STAGE.lens16 = c.fov * RAD / camFovY(asp); STAGE.centre = toWorld([0, 0, 0], s.key && s.key.look || [0, 0, 0]); if (s.lampsOnly) STAGE.only = true;
    if (s.amb != null) STAGE.amb = s.amb; if (s.sunF != null) STAGE.sunF = s.sunF; if (s.bl != null) STAGE.bl = s.bl; if (w.mist) STAGE.marine16 = { near: w.mist.near, far: w.mist.far, color: w.mist.color || [.4, .44, .5] };
    for (const a of M.cast) { const p = a.p; if (p.off) continue; const q = p.p || [0, null, 0], x = wx(q[0], q[2]), z = wz(q[0], q[2]), y = q[1] == null ? c117Gy(x, z) : M.o.y + q[1], o = a.opt; a.x = x; a.y = y; a.z = z; a.yaw = M.o.yaw + (p.yaw || 0) * RAD; o.who = p.who; o.dna = a.dna; o.age = a.age; o.x = x; o.y = y; o.z = z; o.yaw = a.yaw; o.pose = 'photo16'; C117.cast.push(o); if (a.e) C117.hid.push(a.e); }
    for (const t of s.things) { if (t.off || !t.m && !t.gen) continue; if (t.mat || t.gen || t.on) { if (HH.matter16) HH.matter16.put(t); continue; } toWorld(V, t.p || [0, 0, 0]); if (t.ground) V[1] = c117Gy(V[0], V[2]) + (t.p[1] || 0); const r = t.r || [0, 0, 0]; if (C117.M[t.m] || C117_BUILD[t.m]) c117Put(t.m, c117TRS(V[0], V[1], V[2], M.o.yaw + (r[1] || 0) * RAD, (r[0] || 0) * RAD, (r[2] || 0) * RAD, t.s || 1), { tint: t.tint, em: t.em, a: t.a, add: t.add, bl: t.bl, amb: t.amb, sunF: t.sunF, cast: t.cast }); }
    for (const l of s.lamps) { if (l.off) continue; toWorld(V, l.p); const c = HH.photoLight16 ? HH.photoLight16.colour(l) : l.c || WARM; if (l.i !== 0 && !HH.photoLight16) c117Light(V[0], V[1], V[2], l.r || 6, c, l.i == null ? 1 : l.i, false); if (l.glow) c117Put('glow', c117TRS(V[0], V[1], V[2], 0, 0, 0, l.glow), { add: true, tint: c, a: l.glowA ?? .5 }); if (l.beam) { toWorld(V2, HH.photoLight16 ? HH.photoLight16.aim(l) : l.to); c117Beam([V[0], V[1], V[2]], [V2[0], V2[1], V2[2]], l.r0 ?? .1, l.r1 ?? .8, c, l.beam ?? .12); } }
    for (const e of s.extra || []) { const f = M.extra[e.do]; if (f && !e.off) f(e, M); }
    if (s.empty) for (const e of ents) if (e && !e.hidden && (s.empty === true || hypot(e.x - M.o.x, e.z - M.o.z) < s.empty)) C117.hid.push(e);
    if (C117.depth === 1) weather(w); return STAGE;
  }
  const WARM = [1, .55, .24];
  /* the weather of the shot, only while a picture is drawn (031 puts rain, fog and kind back; the rest is put back here) */
  function weather(w) { if (OUT.on) return; OUT.on = true; OUT.s = WX.s; OUT.kind = WX.kind; OUT.day = dayCount; OUT.dir = AIR117.dir; OUT.base = AIR117.base; WX.s = w.snow || 0; WX.kind = w.kind || (w.snow ? 'snow' : w.rain > .7 ? 'storm' : w.rain > .02 ? 'rain' : 'clear'); if (w.day != null) dayCount = w.day; else if (w.season != null) dayCount = w.season * 8 + 4; if (w.windTo != null) AIR117.dir = w.windTo * RAD - M.o.yaw; if (w.wind != null) AIR117.base = w.wind; }
  HH.on('render:after', () => { if (!OUT.on || C117.depth) return; OUT.on = false; WX.s = OUT.s; dayCount = OUT.day; AIR117.dir = OUT.dir; AIR117.base = OUT.base; }, { id: 'render@photo16', owner: 'claudeA', order: 100002 });
  { const was = c117Shot; c117Shot = function () { return M.on ? SHOT : was.apply(this, arguments); }; }
  /* rocks, plants and trees of the island's own, put where the shot wants them */
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (M.on && M.shot.nature.length) try { for (const q of M.shot.nature) { if (q.off) continue; toWorld(V, q.p); if (q.ground) V[1] = c117Gy(V[0], V[2]) + (q.p[1] || 0); const k = q.s || 1, S3 = typeof k === 'number' ? [k, k, k] : k, y = M.o.yaw + (q.yaw || 0) * RAD, c = q.tint || [1, 1, 1];
    if (q.tree) for (const t of treeModel(q.tree, q.h || 6, q.seed || .5, q.season || 0)) { const X = cos(y) * t[1] + sin(y) * t[3], Z = -sin(y) * t[1] + cos(y) * t[3]; ibAdd(t[0], V[0] + X * S3[0], V[1] + t[2] * S3[1], V[2] + Z * S3[2], y, t[4] * S3[0], t[5] * S3[1], t[6] * S3[2], ...(t[7] && t[7].length ? t[7] : [1, 1, 1]), 1, 0, 1, 0); } else ibAdd(q.m, V[0], V[1], V[2], y, S3[0], S3[1], S3[2], c[0], c[1], c[2], 1, 0, 1, 0); } } catch (e) { bad('nature', e); } return r; }; }

  /* ---------- light ---------- */
  /* key: { p: where it stands } or { az, el } in degrees (az from straight ahead of the lens' place, to the right), c colour, i strength, soft: how many degrees wide it looks. sky: any of top, hor, sc (colour of the
     day), lvl, glow, fill (from above), ground (from below), side [r, g, b, k], sun [az, el] where the bright part of the sky is, moon (0 none), cloud 0 to 1 */
  const KD = v3(); function keyDir() { const k = M.shot.key; if (!k) return null; if (k.p) { const l = k.look || [0, 0, 0]; KD[0] = k.p[0] - l[0]; KD[1] = k.p[1] - l[1]; KD[2] = k.p[2] - l[2]; } else { const a = (k.az || 0) * RAD, e = (k.el ?? 40) * RAD; KD[0] = sin(a) * cos(e); KD[1] = sin(e); KD[2] = -cos(a) * cos(e); } unit(KD); dirWorld(V, KD); unit(V); return V; }
  const put = (o, w) => { if (w) for (let i = 0; i < 3; i++) o[i] = w[i]; };
  { const was = skyState; skyState = function () { const s = was.apply(this, arguments); if (M.on && C117.depth && M.shot.sky) { const k = M.shot.sky; put(s.top, k.top); put(s.hor, k.hor); put(s.sc, k.sc); if (k.lvl != null) s.lvl = k.lvl; } return s; }; }
  let NSIDE = 0; { const was = l116State; l116State = function () { const s = was.apply(this, arguments); if (!M.on) return s; const k = M.shot.sky || NONE, y = M.shot.key;
    if (y) { const d = keyDir(), j = M.jit; let x = d[0], yy = d[1], z = d[2]; if (j.kx || j.ky) { const w = (y.soft ?? 1) * RAD, l = hypot(x, z) || 1, rx = z / l, rz = -x / l; x += w * (rx * j.kx - x * yy / l * j.ky); yy += w * l * j.ky; z += w * (rz * j.kx - z * yy / l * j.ky); const n = hypot(x, yy, z); x /= n; yy /= n; z /= n; } s.D = [x, yy, z]; const c = y.c || [1, .94, .84], i = y.off ? 0 : y.i ?? 1; s.C = [c[0] * i, c[1] * i, c[2] * i]; }
    if (k.fill) s.F = k.fill.slice(); if (k.ground) s.G = k.ground.slice(); if (k.glow) s.glowC = k.glow.slice(); if (k.haze) s.fogS = k.haze.slice(); if (k.moon != null) s.moonI = k.moon; if (k.sun) { const a = k.sun[0] * RAD, e = k.sun[1] * RAD; dirWorld(V2, [sin(a) * cos(e), sin(e), -cos(a) * cos(e)]); s.sunT = [V2[0], V2[1], V2[2]]; } if (k.moonAt) { const a = k.moonAt[0] * RAD, e = k.moonAt[1] * RAD; dirWorld(V2, [sin(a) * cos(e), sin(e), -cos(a) * cos(e)]); s.moonV = [V2[0], V2[1], V2[2]]; }
    if (k.cloud != null) L116.cloud = k.cloud; const S4 = L116.side || (L116.side = new Float32Array(4)); if (k.side) { NSIDE = 1; for (let i = 0; i < 4; i++) S4[i] = k.side[i]; } else if (NSIDE) { S4.fill(0); NSIDE = 0; } return s; }; }
  const NONE = {};
  { const was = vx84Light; vx84Light = function () { const r = was.apply(this, arguments); if (M.on && M.shot.sky) { const k = M.shot.sky; if (r.best) { if (k.glare != null) r.best.glare *= k.glare; if (k.shaft != null) r.best.I *= k.shaft; } if (k.air != null) r.fog.amt *= k.air; } return r; }; }

  /* ---------- the lens ---------- */
  /* cam.p in the shot; yaw and pitch in degrees (0: straight into the picture, along -z); at: a point it looks at instead. blur: the opening of the lens, in millimetres across; focus: metres */
  function lens() { const c = M.shot.cam, e = M.eye, j = M.jit; toWorld(V, c.p); e.x = V[0]; e.y = V[1]; e.z = V[2]; if (c.at) { toWorld(V2, c.at); const X = V2[0] - V[0], Y = V2[1] - V[1], Z = V2[2] - V[2]; e.yaw = atan2(-X, -Z); e.pitch = atan2(Y, hypot(X, Z)); } else { e.yaw = M.o.yaw + (c.yaw || 0) * RAD; e.pitch = (c.pitch || 0) * RAD; }
    if (j.lx || j.ly) { const r = (c.blur || 0) * .0005, cy = cos(e.yaw), sy = sin(e.yaw), sp = sin(e.pitch), cp = cos(e.pitch), x = j.lx * r, y = j.ly * r; e.x += cy * x + sy * sp * y; e.y += cp * y; e.z += -sy * x + cy * sp * y; } return e; }
  M.focus = () => M.shot.cam.focusOn ? focusOn() : M.shot.cam.focus || 3;
  function focusOn() { const q = M.shot.cam.focusOn, a = M.cast[who(q.who)], c = M.shot.cam; toWorld(V, c.p); if (!a || !a.W[15]) return c.focus || 3; const m = (NAME[q.bone] ?? 2) * 16, e = M.eye, f0 = -sin(e.yaw) * cos(e.pitch), f1 = sin(e.pitch), f2 = -cos(e.yaw) * cos(e.pitch); return max(.05, (a.W[m + 12] - V[0]) * f0 + (a.W[m + 13] - V[1]) * f1 + (a.W[m + 14] - V[2]) * f2); }
  { const was = cinematicFrame69; cinematicFrame69 = function () { return M.on ? lens() : was.apply(this, arguments); }; }
  { const was = cinematicShift69; cinematicShift69 = function () { if (!M.on) return was.apply(this, arguments); const c = M.shot.cam, j = M.jit, f = M.focus(), r = (c.blur || 0) * .0005; mProj[9] += -mProj[5] * j.ly * r / f - 2 * j.ay / max(1, cv.height) + (c.shift ? c.shift[1] : 0); return -mProj[0] * j.lx * r / f - 2 * j.ax / max(1, cv.width) + (c.shift ? c.shift[0] : 0); }; }
  { const was = viewM; viewM = function (o) { const v = was.apply(this, arguments), a = M.on && C117.depth ? M.shot.cam.roll : 0; if (a) { const c = cos(a * RAD), s = sin(a * RAD); for (let i = 0; i < 3; i++) { const r = v.r[i], u = v.u[i]; v.r[i] = r * c + u * s; v.u[i] = u * c - r * s; } for (let i = 0; i < 4; i++) { const r = o[i * 4], u = o[i * 4 + 1]; o[i * 4] = r * c + u * s; o[i * 4 + 1] = u * c - r * s; } } return v; }; }
  /* bald: her hair is left out of this picture (it would hang in front of the lens) */
  if (typeof STRAND16 !== 'undefined' && STRAND16.draw) { const was = STRAND16.draw; STRAND16.draw = function (e, R, B) { if (M.on) for (const c of M.cast) if (c.p.bald && abs(B[44] - c.W[44]) + abs(B[45] - c.W[45]) + abs(B[46] - c.W[46]) < .05) return true; return was.apply(this, arguments); }; }
  { const was = dofState831; dofState831 = function () { return M.on ? null : was.apply(this, arguments); }; }
  { const was = menuSkip; menuSkip = function () { return M.on ? !!M.idle || !!M.busy : was.apply(this, arguments); }; }   /* idle: nothing is drawn between pictures (the tool) */
  { const was = menuSceneDrive104; menuSceneDrive104 = function () { if (!M.on) return was.apply(this, arguments); }; }   /* opened over the title (the tool does): she leaves her rock for as long as the studio is open */

  /* ---------- opening and closing ---------- */
  let kept = null;
  function open(shot) {
    if (!running || IN.on || CAS.on) return false; if (!M.on) { kept = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, pitch: P.pitch, vx: P.vx, vy: P.vy, vz: P.vz, fly: P.flying, menu: inMenu, paused, title: !!(HH.titleShore16 && HH.titleShore16.live), R: L116.R, frozen: timeFrozen }; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {} }
    if (kept.title) HH.titleShore16.rest(); M.err = null; M.shot = fill(shot); M.on = true; inMenu = paused = true; P.flying = true; P.vx = P.vy = P.vz = 0; try { setHud(false); } catch (_) {} document.body.classList.add('photo16'); dress(); go(); return true;
  }
  /* the ground is made round the player: he stands, unseen, where the lens is */
  function go() { const c = M.shot.cam; lay(); P.x = cl(wx(c.p[0], c.p[2]), 2, SX - 2); P.z = cl(wz(c.p[0], c.p[2]), 2, SZ - 2); P.y = M.o.y + max(c.p[1], 0) + .5; P.yaw = M.o.yaw; if (M.shot.key && M.shot.key.wide) L116.R = M.shot.key.wide; else if (kept) L116.R = kept.R; }
  function close() { if (!M.on) return; M.on = false; for (const f of M.closing) try { f(); } catch (e) { bad('close', e); } M.cast = []; thaw(); const k = kept; kept = null; if (k) { Object.assign(P, { x: k.x, y: k.y, z: k.z, yaw: k.yaw, pitch: k.pitch, vx: k.vx, vy: k.vy, vz: k.vz, flying: k.fly }); L116.R = k.R; } if (L116.side) L116.side.fill(0); L116.cloud = 0; document.body.classList.remove('photo16'); inMenu = !!(k && k.title); paused = false; try { setHud(!inMenu); } catch (_) {} }
  HH.on('startGame:before', () => { if (M.on) close(); }, { id: 'startGame@photo16', owner: 'claudeA', order: -20020 });
  /* time stands still: waves, wind, hair and flames stay as they are in this picture */
  let real = null; function freeze(ms) { if (real) return; const t = ms != null ? ms : performance.now(); real = performance.now; M.hold = t; performance.now = () => M.hold; } function thaw() { if (!real) return; delete performance.now; real = null; M.hold = null; }

  /* ---------- the picture ---------- */
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  function jitter(i, n) { const j = M.jit; if (n < 2) { j.ax = j.ay = j.lx = j.ly = j.kx = j.ky = 0; return; } j.ax = halton(i + 1, 2) - .5; j.ay = halton(i + 1, 3) - .5; const a = i * 2.39996323, r = sqrt((i + .5) / n); j.lx = cos(a) * r; j.ly = sin(a) * r; const b = halton(i + 1, 5) * 2 * PI, q = sqrt(halton(i + 1, 7)); j.kx = cos(b) * q; j.ky = sin(b) * q; }
  const LIN = new Float32Array(256); for (let i = 0; i < 256; i++) LIN[i] = Math.pow(i / 255, 2.2);
  let acc = null, px = null, size = null; { const was = resize; resize = function () { if (!size) return was.apply(this, arguments); if (cv.width !== size[0] || cv.height !== size[1]) { cv.width = size[0]; cv.height = size[1]; } rScale = size[0] / innerWidth; }; removeEventListener('resize', was); addEventListener('resize', () => resize()); }
  function begin(w, h) { size = [w, h]; resize(); if (!acc || acc.w !== w || acc.h !== h) { acc = { w, h, n: 0, d: new Float32Array(w * h * 3) }; px = new Uint8Array(w * h * 4); } acc.n = 0; acc.d.fill(0); return acc; }
  function sample(i, n) { jitter(i, n); render(); const { w, h, d } = acc; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let y = 0, o = 0; y < h; y++) { let q = (h - 1 - y) * w * 4; for (let x = 0; x < w; x++, o += 3, q += 4) { d[o] += LIN[px[q]]; d[o + 1] += LIN[px[q + 1]]; d[o + 2] += LIN[px[q + 2]]; } } acc.n++; }
  function end() { size = null; jitter(0, 1); resize(); }
  /* everything that is made a little at a time (people, ground, cloth) made to the end before the first exposure */
  async function settle(most) { const t0 = Date.now(); let quiet = 0; while (quiet < 4 && Date.now() - t0 < (most || 60000)) { const a = dirtyChunks.size, b = HU.builds; HU.builds = 0; await new Promise(r => setTimeout(r, 0)); render(); quiet = dirtyChunks.size === a && !HU.builds && !dirtyChunks.size ? quiet + 1 : 0; try { buildBudget(); } catch (_) {} } return Date.now() - t0; }
  /* o: { w, h, n exposures, clock ms, settle }. Gives back a canvas */
  async function take(o) { o = Object.assign({ w: M.shot.size[0], h: M.shot.size[1], n: 24 }, o); const mine = !real; M.busy = true; const T = M.ms = {}; let t0 = Date.now(); const lap = n => { const t = Date.now(); T[n] = t - t0; t0 = t; }; try { if (o.settle !== false) { size = [320, Math.round(320 * o.h / o.w)]; resize(); M.fast = true; try { M.settled = await settle(o.settle); } finally { M.fast = false; } lap('settle'); } begin(o.w, o.h); if (mine) freeze(o.clock); render(); lap('first'); render(); for (let i = 0; i < o.n; i++) { sample(i, o.n); if (o.tell) o.tell((i + 1) / o.n); await new Promise(r => setTimeout(r, 0)); } lap('exposures'); const c = develop(o.grade); lap('develop'); return c; } finally { end(); if (mine) thaw(); M.busy = false; } }

  /* ---------- the darkroom ---------- */
  /* ev exposure in stops; gain [r, g, b]; con contrast round pivot; sat; vib: only where there is little colour; lift, dark, light: what is added to the shadows, to dark and to light parts; bloom, bloomR (share of the
     width), bloomC; vig; grain; toe and shoulder; burn: [{ x, y, rx, ry (shares of the picture), ev, c, soft }], a hand held over the paper */
  function develop(g) { g = g || M.shot.grade || {}; const { w, h, d, n } = acc, k = Math.pow(2, g.ev || 0) / max(1, n), gn = g.gain || [1, 1, 1], out = document.createElement('canvas'); out.width = w; out.height = h; const x = out.getContext('2d'), im = x.createImageData(w, h), D = im.data, B = g.bloom ? glow(k, gn, g) : null, con = g.con ?? 1, pv = g.pivot ?? .42, sat = g.sat ?? 1, vib = g.vib || 0, lift = g.lift || [0, 0, 0], dk = g.dark || [0, 0, 0], lt = g.light || [0, 0, 0], vig = g.vig || 0, gr = g.grain ?? .012, sh = g.shoulder ?? .8, toe = g.toe || 0, burn = g.burn || []; let sd = 1234567;
    for (let y = 0, o = 0, q = 0; y < h; y++) for (let X = 0; X < w; X++, o += 3, q += 4) {
      let r = d[o] * k * gn[0], G = d[o + 1] * k * gn[1], b = d[o + 2] * k * gn[2]; const U = X / w, Vv = y / h;
      for (let i = 0; i < burn.length; i++) { const e = burn[i], a = hypot((U - e.x) / e.rx, (Vv - e.y) / e.ry), s = e.soft ?? .6; if (a >= 1) continue; const m = a <= 1 - s ? 1 : 1 - (a - 1 + s) / s, f = Math.pow(2, (e.ev || 0) * m * m * (3 - 2 * m)); r *= f; G *= f; b *= f; if (e.c) { const c = e.c, t = m * m * (3 - 2 * m); r *= 1 + (c[0] - 1) * t; G *= 1 + (c[1] - 1) * t; b *= 1 + (c[2] - 1) * t; } }
      if (B) { r += B.at(U, Vv, 0); G += B.at(U, Vv, 1); b += B.at(U, Vv, 2); }
      if (vig) { const a = (U - .5) * 1.25, c = Vv - .5, f = 1 - vig * cl((sqrt(a * a + c * c) - .28) / .52, 0, 1) ** 1.6; r *= f; G *= f; b *= f; }
      r = Math.pow(r > 0 ? r : 0, .4545); G = Math.pow(G > 0 ? G : 0, .4545); b = Math.pow(b > 0 ? b : 0, .4545);
      if (sh < 1) { if (r > sh) r = sh + (1 - sh) * (1 - Math.exp(-(r - sh) / (1 - sh))); if (G > sh) G = sh + (1 - sh) * (1 - Math.exp(-(G - sh) / (1 - sh))); if (b > sh) b = sh + (1 - sh) * (1 - Math.exp(-(b - sh) / (1 - sh))); }
      if (con !== 1) { r = pv + (r - pv) * con; G = pv + (G - pv) * con; b = pv + (b - pv) * con; } if (toe) { r = r > toe ? r : r <= 0 ? toe * Math.exp(r / toe - 1) : r / 2 + toe / 2 * (r / toe) ** 1.5; G = G > toe ? G : G <= 0 ? toe * Math.exp(G / toe - 1) : G / 2 + toe / 2 * (G / toe) ** 1.5; b = b > toe ? b : b <= 0 ? toe * Math.exp(b / toe - 1) : b / 2 + toe / 2 * (b / toe) ** 1.5; }
      let l = r * .3 + G * .59 + b * .11; const lo = (1 - l) * (1 - l), hi = l * l; r += lift[0] + dk[0] * lo + lt[0] * hi; G += lift[1] + dk[1] * lo + lt[1] * hi; b += lift[2] + dk[2] * lo + lt[2] * hi; l = r * .3 + G * .59 + b * .11; const s = sat + (vib ? vib * (1 - min(1, (max(r, G, b) - min(r, G, b)) * 2.2)) : 0); r = l + (r - l) * s; G = l + (G - l) * s; b = l + (b - l) * s;
      if (gr) { sd = sd * 1664525 + 1013904223 | 0; const a = (sd >>> 0) / 4294967296; sd = sd * 1664525 + 1013904223 | 0; const c = ((sd >>> 0) / 4294967296 + a - 1) * gr * (1.4 - l); r += c; G += c; b += c; }
      D[q] = r * 255; D[q + 1] = G * 255; D[q + 2] = b * 255; D[q + 3] = 255; }
    x.putImageData(im, 0, 0); return out; }
  /* light that spills in the glass: the bright parts, small, blurred twice */
  function glow(k, gn, g) { const { w, h, d } = acc, f = 8, W = Math.ceil(w / f), H = Math.ceil(h / f), a = new Float32Array(W * H * 3), t = new Float32Array(W * H * 3), th = g.bloomAt ?? .55, c = g.bloomC || [1, 1, 1], R = max(1, Math.round((g.bloomR ?? .02) * W)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, G = 0, b = 0, n = 0; for (let j = y * f; j < min(h, y * f + f); j += 2) for (let i = x * f; i < min(w, x * f + f); i += 2) { const o = (j * w + i) * 3; r += d[o]; G += d[o + 1]; b += d[o + 2]; n++; } r *= k * gn[0] / n; G *= k * gn[1] / n; b *= k * gn[2] / n; const l = max(r, G, b), m = l > th ? (l - th) / l * g.bloom : 0, o = (y * W + x) * 3; a[o] = r * m * c[0]; a[o + 1] = G * m * c[1]; a[o + 2] = b * m * c[2]; }
    const line = (s, o, n, m, st, sp) => { for (let i = 0; i < m; i++) for (let q = 0; q < 3; q++) { let sum = 0; for (let j = -R; j <= R; j++) sum += s[i * sp + cl(j, 0, n - 1) * st + q]; for (let j = 0; j < n; j++) { o[i * sp + j * st + q] = sum / (2 * R + 1); sum += s[i * sp + min(n - 1, j + R + 1) * st + q] - s[i * sp + max(0, j - R) * st + q]; } } }; for (let i = 0; i < 3; i++) { line(a, t, W, H, 3, W * 3); line(t, a, H, W, W * 3, 3); }
    return { at: (u, v, q) => { const X = cl(u * W - .5, 0, W - 1.001), Y = cl(v * H - .5, 0, H - 1.001), i = X | 0, j = Y | 0, fx = X - i, fy = Y - j, o = (j * W + i) * 3 + q; return (a[o] * (1 - fx) + a[o + 3] * fx) * (1 - fy) + (a[o + W * 3] * (1 - fx) + a[o + W * 3 + 3] * fx) * fy; } }; }

  /* everybody who can be asked to stand for a picture */
  M.everybody = () => { const o = ['Lisuna', 'Mateo', 'Ralena', ...Object.keys(ROLE)], add = n => { if (n && !o.includes(n)) o.push(n); }; for (const n of ['Gil', 'Inés', 'Willa', 'Battista', 'Samuel', 'Diego', 'Arkaitz', 'Fray Tomás', 'Oren Clay', 'Woman', 'Child']) add(n); try { for (const e of villagers()) if (e && e.v && e.v.name !== 'Mira Vale') add(e.v.name); } catch (_) {} return o; };
  M.things = () => [...new Set([...Object.keys(C117_BUILD), ...Object.keys(C117.M)])].sort(); M.nature = () => Object.keys(IB82.M).sort();
  /* somebody new, in front of the lens */
  M.add = (name, p) => { const e = M.shot.cam, a = (e.yaw || 0) * RAD, d = 2.6, q = { id: name + '-' + (M.shot.people.length + 1), who: name, p: p || [e.p[0] - sin(a) * d, null, e.p[2] - cos(a) * d], yaw: (e.yaw || 0) + 180, turn: {}, reach: {}, hands: {}, face: 'calm' }; M.shot.people.push(q); dress(); return q; };
  return Object.assign(M, { open, close, dress, go, lay, take, develop, begin, sample, end, settle, freeze, thaw, jitter, toWorld, toShot, dirWorld, ground, wx, wz, vec, unvec, mul3, spot, who, fingers, blank: BLANK, fill, todOf, keyDir, limbs: LIMB, get acc() { return acc; }, get size() { return size; } });
})();
/* ===================== [PHOTO MODE 16] END ===================== */
