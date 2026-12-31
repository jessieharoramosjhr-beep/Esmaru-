/* ===================== [STANDING v1.0] HOW PEOPLE STAND ABOUT, claudeA, 25 Dec 2026 =====================
   Jessie: "do better for them, like, idling, because I feel like their arms are always just, like, sticking up, and that looks
   weird", then "Make the movements extremly natural" and "Research physics, gravity, anatomy".

   What was wrong. A rule meant to keep sleeves out of hips held every standing arm 25 degrees off the body, and because it measured
   the hips but opened the shoulder, it hit its limit for nearly everyone. The same rule pulled clasped hands apart and left the
   forearms held up in the air. The everyday gestures (folded arms, thumbs in the belt, hands behind the back and all the trades) were
   written before the arms' sign was turned round, so they reached behind the body.

   What stands here now.
   1. Every body is measured once when it is built (hips, skirt, belly, how thick the arm is), and the arm is given the smallest angle
      that keeps elbow, wrist, palm and fingertips clear of that body and those clothes. A thin man's arm hangs at 7 degrees, a stout
      woman's at 15.
   2. An arm hangs from the shoulder by its own weight: it stays upright when the trunk leans, swings like a damped pendulum when the
      body starts, stops, turns or shifts, and settles.
   3. The weight is on one leg most of the time and changes over now and then; hips tilt, shoulders stay level.
   4. Hands are down, or they really rest on something: on each other low in front, round the other wrist, folded, in the belt,
      behind the back. Who does what, and how often, follows the person.
   5. Old layers that fought this (the constant swaying, the arms-overhead stretch, hands to the hair every few seconds) rest.

   Everything is worked out as the rig's own numbers just before the bones are written, so illness, cold, wounds, scenes and work,
   which come later in the pose, still have the last word. Solved once per body, nothing allocated per frame.

   Research with sources and tags: docs/MOVEMENT.md section "Standing", docs/BODY-PHYSICS.md. */
HH.stand16 = (() => {
  const { sin, cos, abs, min, max, sqrt, atan2, acos, asin, PI, floor, exp, hypot } = Math, TAU = PI * 2;
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, lp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const mj = x => { x = cl(x, 0, 1); return x * x * x * (10 - 15 * x + 6 * x * x); };   /* minimum jerk: how a relaxed arm speeds up and slows down */
  const API = { on: true, err: null, stats: { bodies: 0, solved: 0, posed: 0, ms: 0 } };
  const fail = e => { API.err = String(e && e.stack || e).slice(0, 400); };
  const live = () => API.on && !(typeof window !== 'undefined' && window.__stand16 === false);

  /* ---------- small rotations, column by column: [xx xy xz | yx yy yz | zx zy zz] ---------- */
  function mulTo(o, a, b) { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; o[c] = a[0] * x + a[3] * y + a[6] * z; o[c + 1] = a[1] * x + a[4] * y + a[7] * z; o[c + 2] = a[2] * x + a[5] * y + a[8] * z; } return o; }
  function mulTa(o, a, b) { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; o[c] = a[0] * x + a[1] * y + a[2] * z; o[c + 1] = a[3] * x + a[4] * y + a[5] * z; o[c + 2] = a[6] * x + a[7] * y + a[8] * z; } return o; }   /* a turned back, then b */
  function mulTb(o, a, b) { for (let c = 0; c < 3; c++) { const x = b[c], y = b[3 + c], z = b[6 + c]; o[c * 3] = a[0] * x + a[3] * y + a[6] * z; o[c * 3 + 1] = a[1] * x + a[4] * y + a[7] * z; o[c * 3 + 2] = a[2] * x + a[5] * y + a[8] * z; } return o; }   /* a, then b turned back */
  function yxz(o, x, y, z) { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); o[0] = c * e + d * b * f; o[1] = a * f; o[2] = -d * e + c * b * f; o[3] = -c * f + d * b * e; o[4] = a * e; o[5] = d * f + c * b * e; o[6] = d * a; o[7] = -b; o[8] = c * a; return o; }   /* the rig's own order: roll, then pitch, then yaw */
  /* a frame from a main direction (along the bone) and a second one (the way the joint bends) */
  function frame(o, p, q) { let zx, zy, zz; const d = p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; zx = -(q[0] - p[0] * d); zy = -(q[1] - p[1] * d); zz = -(q[2] - p[2] * d); const l = 1 / (hypot(zx, zy, zz) || 1); zx *= l; zy *= l; zz *= l;
    const yx = -p[0], yy = -p[1], yz = -p[2]; o[0] = yy * zz - yz * zy; o[1] = yz * zx - yx * zz; o[2] = yx * zy - yy * zx; o[3] = yx; o[4] = yy; o[5] = yz; o[6] = zx; o[7] = zy; o[8] = zz; return o; }
  function toQ(o, i, m) { const t = m[0] + m[4] + m[8]; let x, y, z, w; if (t > 0) { const s = sqrt(t + 1) * 2; w = s / 4; x = (m[5] - m[7]) / s; y = (m[6] - m[2]) / s; z = (m[1] - m[3]) / s; } else if (m[0] > m[4] && m[0] > m[8]) { const s = sqrt(1 + m[0] - m[4] - m[8]) * 2; w = (m[5] - m[7]) / s; x = s / 4; y = (m[3] + m[1]) / s; z = (m[6] + m[2]) / s; } else if (m[4] > m[8]) { const s = sqrt(1 + m[4] - m[0] - m[8]) * 2; w = (m[6] - m[2]) / s; x = (m[3] + m[1]) / s; y = s / 4; z = (m[7] + m[5]) / s; } else { const s = sqrt(1 + m[8] - m[0] - m[4]) * 2; w = (m[1] - m[3]) / s; x = (m[6] + m[2]) / s; y = (m[7] + m[5]) / s; z = s / 4; } o[i] = x; o[i + 1] = y; o[i + 2] = z; o[i + 3] = w; }
  function ofQ(m, q, i) { let x = q[i], y = q[i + 1], z = q[i + 2], w = q[i + 3]; const l = 1 / (hypot(x, y, z, w) || 1); x *= l; y *= l; z *= l; w *= l; m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y + w * z); m[2] = 2 * (x * z - w * y); m[3] = 2 * (x * y - w * z); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z + w * x); m[6] = 2 * (x * z + w * y); m[7] = 2 * (y * z - w * x); m[8] = 1 - 2 * (x * x + y * y); return m; }
  const nrm = v => { const l = hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };

  /* ---------- 1. the body, measured once ----------
     From the ground up in 2 cm bands: how far the body and everything it wears reaches to the side (front, middle and back of the
     hip apart), to the front and to the back. And how thick the arm is on its inner side. */
  const BH = .02, NB = 100, OUTS = new WeakMap();
  const isHead = b => b === 2 || b >= 13 && b <= 15, isBody = b => b === 0 || b === 1 || b === 11 || b === 12 || b >= 7 && b <= 10, isArm = b => b === 3 || b === 4 || b === 5 || b === 6 || b === 18 || b === 20;
  function measure(r) {
    const D = r.D, V = r.v, O = rig97Origins(D), n = r.n, W = [new Float32Array(NB), new Float32Array(NB), new Float32Array(NB)], F = new Float32Array(NB), F2 = new Float32Array(NB), B = new Float32Array(NB), HF = new Float32Array(NB), T = new Float32Array(3), P = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    const put = (x, y, z) => { const b = floor(y / BH); if (b < 0 || b >= NB) return; const ax = abs(x), s = z < -.06 ? 0 : z < .05 ? 1 : 2; if (ax > W[s][b]) W[s][b] = ax; if (ax < .07) { if (-z > F[b]) F[b] = -z; if (z > B[b]) B[b] = z; } else if (ax < .19 && -z > F2[b]) F2[b] = -z; };
    for (let i = 0; i + 2 < n; i += 3) {
      const b0 = floor(V[i * 16 + 9] + .02), arm = isArm(b0), body = isBody(b0), head = isHead(b0); if (!arm && !body && !head) continue; let ok = 1;
      for (let k = 0; k < 3; k++) { const o = (i + k) * 16, b = floor(V[o + 9] + .02), J = O[b]; if (!J) { ok = 0; break; } P[k * 3] = V[o] + J[0]; P[k * 3 + 1] = V[o + 1] + J[1]; P[k * 3 + 2] = V[o + 2] + J[2]; }
      if (!ok) continue; if (head) { for (let k = 0; k < 9; k += 3) if (abs(P[k]) < .035) { const b = floor(P[k + 1] / BH); if (b >= 0 && b < NB && -P[k + 2] > HF[b]) HF[b] = -P[k + 2]; } continue; }
      if (arm) { const L = b0 === 3 || b0 === 4 || b0 === 18, S0 = O[L ? 3 : 5], sd = L ? 1 : -1; for (let k = 0; k < 3; k++) { const s = S0[1] - P[k * 3 + 1], t = (P[k * 3] - S0[0]) * sd, z = abs(P[k * 3 + 2] - S0[2]); if (z > .09 || t > .14) continue; const j = abs(s - D.ua) < .06 ? 0 : s > D.ua + D.fa * .35 && s < D.ua + D.fa * .75 ? 1 : s > D.ua + D.fa * .88 && s < D.ua + D.fa * 1.04 ? 2 : -1; if (j >= 0 && t > T[j]) T[j] = t; } continue; }
      const y0 = min(P[1], P[4], P[7]), y1 = max(P[1], P[4], P[7]); if (y1 - y0 > .9) continue;
      for (let k = 0; k < 3; k++) { const a = k * 3, c = (k + 1) % 3 * 3, m = min(24, 2 + floor(max(abs(P[c + 1] - P[a + 1]) / .012, abs(P[c] - P[a]) / .03, abs(P[c + 2] - P[a + 2]) / .03))); for (let q = 0; q < m; q++) { const u = q / m; put(lp(P[a], P[c], u), lp(P[a + 1], P[c + 1], u), lp(P[a + 2], P[c + 2], u)); } }
    }
    for (const A of [W[0], W[1], W[2], F, F2, B, HF]) fill(A);
    const K = D.H / 1.75; for (let j = 0; j < 3; j++) T[j] = cl(T[j] || 0, [.036, .030, .024][j] * K, [.075, .062, .05][j] * K);
    const M = { W, F, F2, B, HF, T, K, cloth: 0 }; OUTS.set(D, M); D.body16 = M; D.hang16 = null; API.stats.bodies++; return M;
  }
  /* empty bands take the line between their neighbours, and every band takes a little of the ones beside it: cloth is drawn between its rows */
  function fill(A) { let last = -1; for (let i = 0; i < NB; i++) if (A[i] > 0) { if (last >= 0 && i - last > 1 && i - last < 20) for (let k = last + 1; k < i; k++) A[k] = lp(A[last], A[i], (k - last) / (i - last)); last = i; }
    let p = A[0]; for (let i = 0; i < NB; i++) { const c = A[i], m = max(p, c, i + 1 < NB ? A[i + 1] : 0); p = c; A[i] = c > 0 ? lp(c, m, .7) : 0; } }
  const band = (A, y) => { const x = y / BH - .5, i = floor(x), t = x - i; return i < 0 || i + 1 >= NB ? 0 : lp(A[i], A[i + 1], t); };
  /* how far out the body is at this height and this far forward */
  function side(M, y, z) { const f = band(M.W[0], y), m = band(M.W[1], y), b = band(M.W[2], y); return z < -.085 ? f : z < -.03 ? lp(f, m, (z + .085) / .055) : z < .02 ? m : z < .07 ? lp(m, b, (z - .02) / .05) : b; }
  HH.on('buildHuman:filter', function (r) { try { if (r && r.D && r.v && r.stride === 16) measure(r); } catch (e) { fail(e); } return r; }, { id: 'buildHuman@stand16', owner: 'claudeA', order: 960100 });

  /* The two leads are drawn from their own files, whose points the page does not keep: outlines from tools/animation/measure-stance.cjs,
     whole millimetres, a row every 4 cm from the ground up. Anyone else who comes without a measured mesh gets a plain body of their size. */
  const OWN = {
    lisuna: { W0: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,140,155,162,166,169,168,164,208,186,171,171,147,123,95,118,120,117,104,87], W1: [0,0,174,173,179,185,189,192,192,188,178,166,166,169,176,185,227,225,217,210,205,197,186,192,195,172,142,127,132,132,137,98,92,95,88], W2: [0,0,171,172,178,185,190,194,194,189,178,163,156,158,165,171,214,211,202,195,186,177,169,187,191,161,92,114,122,126,119,102,92,94,91], F: [0,0,0,0,0,0,0,0,0,0,0,12,29,39,44,51,55,57,62,81,95,95,101,107,134,136,107,104,118,121,116,94,71,54], F2: [0,0,5,0,0,0,0,0,1,11,30,40,50,60,67,72,73,74,74,73,126,127,127,134,134,135,102,94,117,119,110,90,69,49,5], B: [0,0,0,0,0,0,0,0,0,0,57,61,61,66,69,70,133,141,134,134,128,126,119,101,124,121,105,84,89,99,108,113,115,111], HF: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,52,52,58,72,80,76,62,55,7] },
    alvaro: { W0: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,96,136,150,152,177,176,174,164,169,170,158,158,146,144,144,141,141,142,142,145,141,91,84], W1: [0,0,181,195,183,183,185,192,194,196,194,186,184,180,176,171,164,174,182,183,181,182,173,167,158,153,147,145,144,148,153,153,156,169,166,133,138,80], W2: [0,0,181,185,183,184,188,194,198,198,195,187,173,166,154,146,142,142,168,168,168,165,164,157,136,123,111,107,117,130,140,143,144,176,196,195,165,62], F: [0,0,0,0,0,0,0,0,0,0,0,0,20,38,53,67,80,88,95,97,184,124,176,186,185,177,159,133,115,113,114,116,118,113,95,85,55], F2: [0,0,0,0,0,0,0,0,0,3,12,28,41,49,62,77,87,94,108,107,190,182,173,183,182,174,144,135,121,112,98,104,112,111,88,66,64,29], B: [0,0,0,0,0,0,0,0,0,0,0,63,67,65,65,69,72,76,134,129,125,123,122,118,112,106,91,87,93,103,113,119,123,125,125,122,101,55], HF: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,54,108,117,125,111,110,104,91] }
  };
  function known(D) {
    const o = D.lisunaMesh ? OWN.lisuna : D.alvaroMesh ? OWN.alvaro : null, K = D.H / 1.75, A = () => new Float32Array(NB), M = { W: [A(), A(), A()], F: A(), F2: A(), B: A(), HF: A(), T: new Float32Array(3), K, cloth: 9 };
    if (o) { const put = (a, r) => { for (let b = 0; b < NB; b++) a[b] = (r[b >> 1] || 0) / 1000; fill(a); }; put(M.W[0], o.W0); put(M.W[1], o.W1); put(M.W[2], o.W2); put(M.F, o.F); put(M.F2, o.F2); put(M.B, o.B); put(M.HF, o.HF); }
    else for (let b = 0; b < NB; b++) { const y = (b + .5) * BH, q = (y - D.legLen) / (D.torso || .5 * K); if (y > D.H) break; if (q > 1.05) { M.HF[b] = .155 * K; continue; } const w = q < 0 ? (D.hipH || .17 * K) : q < .3 ? lp(D.hipH || .17 * K, D.waH || .15 * K, q / .3) : lp(D.waH || .15 * K, (D.shH || .2 * K) * .84, min(1, (q - .3) / .5)); if (y < D.legLen * .55) continue; M.W[0][b] = w * .8; M.W[1][b] = w; M.W[2][b] = w * .85; M.F[b] = .13 * K; M.F2[b] = .11 * K; M.B[b] = .12 * K; }
    for (let j = 0; j < 3; j++) M.T[j] = (D.alvaroMesh ? [.062, .054, .044] : [.044, .036, .028])[j] * K; API.stats.bodies++; return M;
  }

  /* the hanging cloth of the island (032, CLOTH16) is no part of the body's own mesh: its shape is asked for once it exists */
  function addCloth(M, D, dn) {
    if (typeof ISW117 === 'undefined') return; const id = Number(dn.uid), st = ISW117.st.get(id), P = ISW117.prof.get(id); if (!st || !st.pieces || !P || !P.core) return; const own = P.m16 && P.kept16 !== 'old' ? 2 : 1; if (M.cloth >= own) return;
    const over = st.pieces.some(p => p.kind === 'over'), skirt = over || st.pieces.some(p => p.kind === 'skirt'), S16 = P.m16, zc = S16 ? S16.zc : P.core.cmz, top = D.legLen + .07 * M.K, thick = (over ? .034 : .024) * M.K, hold = new Float32Array(24); M.cloth = own;
    if (own === 2) for (const A of [M.W[0], M.W[1], M.W[2], M.F, M.F2, M.B]) A.fill(0);   /* this person has a model of their own by now: its outline, not the old body's */
    for (let b = NB - 1; b >= 0; b--) { const y = (b + .5) * BH; if (y > D.legLen + D.torso || y < D.legLen * .5) continue; for (let k = 0; k < 24; k++) { const th = k / 24 * TAU; let R = 0; try { R = S16 ? slice(S16, y, th) : isw117RadDir(P.core, y, th); } catch (_) { return; } if (!(R > .03 && R < .5)) continue;
      if (skirt && y < top) { hold[k] = max(hold[k], R); R = hold[k] + thick + .04 * M.K * ((top - y) / top) * .5; } const x = R * sin(th), z = zc + R * cos(th), ax = abs(x), s = z < -.06 ? 0 : z < .05 ? 1 : 2; if (ax > M.W[s][b]) M.W[s][b] = ax; if (ax < .07) { if (-z > M.F[b]) M.F[b] = -z; if (z > M.B[b]) M.B[b] = z; } else if (ax < .19 && -z > M.F2[b]) M.F2[b] = -z; } }
    if (own === 2) for (const A of [M.W[0], M.W[1], M.W[2], M.F, M.F2, M.B]) fill(A); D.hang16 = null;
  }
  const slice = (M, y, th) => { const q = cl((y - M.y0) / M.dy, 0, M.n - 1.001), SA = M.core.length / M.n; let u = th / TAU; u = (u - floor(u)) * SA; const s = q | 0, f = q - s, k = u | 0, g = u - k, a = s * SA + k % SA, b = s * SA + (k + 1) % SA, F = M.core; return (F[a] * (1 - g) + F[b] * g) * (1 - f) + (F[a + SA] * (1 - g) + F[b + SA] * g) * f; };

  /* ---------- 2. the poses, solved once for each body ----------
     A pose of one arm is where the upper arm points, how far the elbow bends, how the forearm and the wrist turn. It is found from
     where the hand has to be, on this body: q (the upper arm against the chest) and then elbow, twist, wrist forward, wrist inward. */
  const NK = 11, KIND = ['hang', 'clasp', 'claspL', 'wrist', 'wristL', 'fold', 'foldL', 'belt', 'behind', 'sash', 'belly', 'mantle', 'ready', 'open', 'beat', 'wave', 'brow', 'mouth', 'face', 'scalp', 'nape', 'pray', 'rub', 'loin', 'shade', 'tip', 'read', 'cup', 'sip', 'cradle', 'cradler', 'fine', 'ears', 'warm'], AT = {}; KIND.forEach((k, i) => AT[k] = i);
  const NODK = KIND.map(k => /^(brow|mouth|face|scalp|nape|shade|tip|sip|ears)$/.test(k) ? 1 : 0), NOD = .42;   /* a hand that touches the head goes with it when it nods */
  const VA = [0, 0, 0], VB = [0, 0, 0], VC = [0, 0, 0], VD = [0, 0, 0], MA = new Float64Array(9), MB = new Float64Array(9), MC = new Float64Array(9), MD = new Float64Array(9), ME = new Float64Array(9), MF = new Float64Array(9), MF2 = new Float64Array(9);
  const UO = [0, 0, 0], FO = [0, 0, 0], G3 = [0, 0, 0], N3 = [0, 0, 0], H3 = [0, 0, 0], W3 = [0, 0, 0], RM = new Float64Array(9), v3 = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return o; };
  function bones(D) { const O = rig97Origins(D), out = []; for (let s = 0; s < 2; s++) { const S0 = O[3 + s * 2], E = O[4 + s * 2], H = O[19 + s * 2], C = O[16 + s], a = [E[0] - S0[0], E[1] - S0[1], E[2] - S0[2]], b = [H[0] - E[0], H[1] - E[1], H[2] - E[2]], l1 = hypot(a[0], a[1], a[2]), l2 = hypot(b[0], b[1], b[2]); out.push({ S: [S0[0], S0[1], S0[2]], C: [C[0], C[1], C[2]], a: nrm(a), b: nrm(b), l1, l2 }); } return out; }
  /* upper arm u, forearm f (unit, body space, chest upright): the turn of the upper arm bone and the bend of the hinge that put them there, whatever this body's bind pose */
  function armTo(R, J, u, f) {
    const want = acos(cl(u[0] * f[0] + u[1] * f[1] + u[2] * f[2], -1, 1)); let e = want;
    for (let n = 0; n < 4; n++) { const c = cos(e), s = sin(e), y = J.b[1] * c - J.b[2] * s, z = J.b[1] * s + J.b[2] * c, g = acos(cl(J.a[0] * J.b[0] + J.a[1] * y + J.a[2] * z, -1, 1)); e = max(.05, e + want - g); }
    const c = cos(e), s = sin(e); VC[0] = J.b[0]; VC[1] = J.b[1] * c - J.b[2] * s; VC[2] = J.b[1] * s + J.b[2] * c; frame(MA, u, f); frame(MB, J.a, VC); mulTb(R, MA, MB); return e;
  }
  /* the wrist at W, the elbow pushed towards h */
  function reach(R, J, W, h, uo, fo) {
    const S0 = J.S; let x = W[0] - S0[0], y = W[1] - S0[1], z = W[2] - S0[2]; const d0 = hypot(x, y, z) || .01, d = cl(d0, abs(J.l1 - J.l2) + .03, (J.l1 + J.l2) * .995); x /= d0; y /= d0; z /= d0;
    const k = h[0] * x + h[1] * y + h[2] * z; let nx = h[0] - x * k, ny = h[1] - y * k, nz = h[2] - z * k; const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const a = (J.l1 * J.l1 - J.l2 * J.l2 + d * d) / (2 * d), b = sqrt(max(0, J.l1 * J.l1 - a * a)); uo[0] = (x * a + nx * b) / J.l1; uo[1] = (y * a + ny * b) / J.l1; uo[2] = (z * a + nz * b) / J.l1; nrm(uo);
    fo[0] = (x * d - uo[0] * J.l1) / J.l2; fo[1] = (y * d - uo[1] * J.l1) / J.l2; fo[2] = (z * d - uo[2] * J.l1) / J.l2; nrm(fo); return armTo(R, J, uo, fo);
  }
  /* the hand: fingers along g, palm towards n. Written as the forearm's twist and the wrist's two bends, each kept to what a wrist can do */
  function handTo(P, i, R, e, sd, g, n) {
    if (API.DBG) API.DBG(sd > 0 ? 1 : 0, g, n);
    frame(MC, g, [0, 0, 1]); const k = g[0] * n[0] + g[1] * n[1] + g[2] * n[2]; let x = -sd * (n[0] - g[0] * k), y = -sd * (n[1] - g[1] * k), z = -sd * (n[2] - g[2] * k); const l = hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    MC[0] = x; MC[1] = y; MC[2] = z; MC[3] = -g[0]; MC[4] = -g[1]; MC[5] = -g[2]; MC[6] = y * MC[5] - z * MC[4]; MC[7] = z * MC[3] - x * MC[5]; MC[8] = x * MC[4] - y * MC[3];
    yxz(MD, e, 0, 0); mulTo(ME, R, MD); mulTa(MF, ME, MC);   /* the hand seen from the forearm */
    let tw = 2 * atan2(MF[6] - MF[2], 1 + MF[0] + MF[4] + MF[8]); tw = cl(tw, -1.45, 1.45); yxz(MD, 0, tw, 0); mulTa(ME, MD, MF);   /* what is left after the forearm has turned: forward and inward bend, in the order the rig writes them */
    P[i + 5] = tw; P[i + 6] = cl(atan2(-ME[7], ME[8]), -.6, .42); P[i + 7] = cl(-sd * asin(cl(-ME[3], -1, 1)), -1.0, 1.1);
  }
  /* the smallest opening of the arm that keeps it off this body and what it wears. The elbow is bent a little more before the shoulder
     is opened: that frees more room, and it is what people with full skirts do. */
  function solveHang(D, M, Js, P) {
    const K = M.K, T = M.T; let best = 1e9, BA = .16, BB = .02, BL = .06, BF = .36;
    // For the sisters the loaded skin already gives the angle down to
    // the wrist, with sleeve allowance. The old kirtle is wider than that gown.
    if (D.gownRoom16 != null) {
      BA = D.gownRoom16 + .012;
      BB = max(0, D.gownRoom16 - .025);
      best = 0;
    } else for (let a = .087; a < .46; a += .0175) for (let b = 0; b <= a + .001; b += .026) for (let l = .03; l < .16; l += .04) for (let f = .27; f < .60; f += .055) {
      const c = ((a - .125) / .05) * ((a - .125) / .05) * (a > .125 ? 1 : .6) + (b / .06) * (b / .06) * .5 + ((l - .05) / .05) * ((l - .05) / .05) * .5 + ((f - .31) / .09) * ((f - .31) / .09) * .55; if (c >= best) continue;
      let ok = 1; for (let s = 0; s < 2 && ok; s++) if (room(D, M, Js[s], s ? 1 : -1, a, b, l, f) < .004) ok = 0; if (!ok) continue; best = c; BA = a; BB = b; BL = l; BF = f;
    }
    if (best > 1e8) { BA = .40; BB = .30; BL = .12; BF = .5; }
    M.hang = { a: BA, b: BB, l: BL, f: BF, cost: best };
    /* the palm faces the thigh and a little back, thumb forward; the hand hangs by its weight, between the line of the forearm and the plumb line */
    for (let s = 0; s < 2; s++) { const sd = s ? 1 : -1, i = s * NK; hangDirs(sd, BA, BB, BL, BF, VA, VB); const e = armTo(MF2, Js[s], VA, VB); toQ(P, i, MF2); P[i + 4] = e; const q = (BL + BF) * .68; v3(G3, sd * sin(BB) * .6 - sd * .05, -cos(q), -sin(q)); handTo(P, i, MF2, e, sd, nrm(G3), nrm(v3(N3, -sd * cos(.32), 0, sin(.32)))); asRig(P, i, D, sd); }
  }
  function hangDirs(sd, a, b, l, f, u, w) { u[0] = sd * sin(a); u[1] = -cos(a) * cos(l); u[2] = -cos(a) * sin(l); w[0] = sd * sin(b); w[1] = -cos(b) * cos(l + f); w[2] = -cos(b) * sin(l + f); }
  /* the tightest place along the arm: elbow, forearm, wrist, palm, fingertips (they curl inward, so they touch first) */
  function room(D, M, J, sd, a, b, l, f) {
    hangDirs(sd, a, b, l, f, VA, VB); const K = M.K, T = M.T, S0 = J.S, sx = abs(S0[0]), uo = VA[0] * sd, fo = VB[0] * sd; let m = 9;
    const at = (x, y, z, t) => { const q = x - t - side(M, y, z); if (q < m) m = q; };
    at(sx + uo * J.l1, S0[1] + VA[1] * J.l1, S0[2] + VA[2] * J.l1, T[0]);
    at(sx + uo * J.l1 + fo * J.l2 * .5, S0[1] + VA[1] * J.l1 + VB[1] * J.l2 * .5, S0[2] + VA[2] * J.l1 + VB[2] * J.l2 * .5, T[1]);
    const wx = sx + uo * J.l1 + fo * J.l2, wy = S0[1] + VA[1] * J.l1 + VB[1] * J.l2, wz = S0[2] + VA[2] * J.l1 + VB[2] * J.l2; at(wx, wy, wz, T[2]);
    at(wx - .004 * K, wy - .075 * K, wz - .075 * K * (l + f) * .8, .021 * K); at(wx - .016 * K, wy - .135 * K, wz - .135 * K * (l + f) * .7, .014 * K); return m;
  }

  /* all poses of this body; the ones that touch are solved when first asked for */
  function poses(D, dn) {
    const M = D.body16 || (D.body16 = known(D)); if (!M) return null; if (!M.cloth && dn) addCloth(M, D, dn);
    let Q = D.hang16; if (Q) return Q; const Js = bones(D); Q = D.hang16 = { M, Js, O: rig97Origins(D), P: KIND.map(() => null), U: KIND.map(() => null), N: KIND.map(() => null) }; const P = new Float32Array(NK * 2); solveHang(D, M, Js, P); Q.P[0] = P; API.stats.solved++;
    /* what the older rules ask for when they want a clear arm (walking, talking): this body's own angle, less what the rig adds */
    M.room = D.gownRoom16 ?? cl(M.hang.a + .012 - (D.mbS && !D.lisunaMesh ? HMB.ab : 0), 0, .30); return Q;
  }
  function pose(Q, D, k) { let P = Q.P[k]; if (P) return P; P = Q.P[k] = new Float32Array(Q.P[0]); try { if (API.dbg16) API.DBG = (s, g, n) => { ((Q.dbg = Q.dbg || [])[k] = Q.dbg[k] || [])[s] = { g: g.slice(), n: n.slice() }; }; SOLVE[KIND[k]](Q, D, P); API.DBG = null; if (NODK[k]) for (const q of ['U', 'N']) { const B = Q[q][k] = new Float32Array(P); NODA = q === 'U' ? NOD : -NOD; SOLVE[KIND[k]](Q, D, B); NODA = 0; } } catch (e) { fail(e); } return P; }
  const SOLVE = {};

  { const old = armSpace16; armSpace16 = function (D, O) { try { if (live() && D && D.body16) { const Q = poses(D, null); if (Q) return Q.M.room; } } catch (e) { fail(e); } return old.apply(this, arguments); }; }

  /* ---------- 3. where a hand can rest ----------
     Each place is given on this body: at its own waist, in front of its own belly, behind its own back. */
  function put(Q, D, P, s, wx, wy, wz, hint, g, n) { const J = Q.Js[s], sd = s ? 1 : -1, i = s * NK, e = reach(RM, J, v3(W3, wx, wy, wz), hint, UO, FO); toQ(P, i, RM); P[i + 4] = e; handTo(P, i, RM, e, sd, nrm(g), nrm(n)); asRig(P, i, D, sd); }
  /* for other layers (swimming, 055zzzzzz7): the wrist at w from between the shoulders in arm lengths, elbow towards h, fingers along g, palm towards n,
     all as the chest sees them. Gives the turn of the upper arm in R, and [elbow, forearm twist, wrist, wrist sideways]. */
  const HP = new Float32Array(NK), HO = [0, 0, 0, 0];
  API.handAt = (D, dn, s, w, h, g, n, R) => { const Q = poses(D, dn); if (!Q) return null; const J = Q.Js[s], L = J.l1 + J.l2; v3(W3, w[0] * L, J.S[1] + w[1] * L, J.S[2] + w[2] * L); const e = reach(R, J, W3, h, UO, FO); handTo(HP, 0, R, e, s ? 1 : -1, nrm(g), nrm(n)); HO[0] = e; HO[1] = HP[5]; HO[2] = HP[6]; HO[3] = HP[7]; return HO; };
  /* the same turn of the shoulder as the rig's own three numbers (chest upright, collarbone as it hangs) */
  function asRig(P, i, D, sd) { ofQ(MA, P, i); const x = asin(cl(-MA[7], -1, 1)), c = -.018; P[i + 8] = x + c >= 0 ? (x + c) / .86 : (x + c) / .92; P[i + 9] = atan2(MA[1], MA[4]) - sd * spread(D); P[i + 10] = atan2(MA[6], MA[8]); }
  const spread = D => D.mbS && !D.lisunaMesh && typeof HMB !== 'undefined' ? HMB.ab : 0;
  /* a wrist in front of the body, low enough that the arm is nearly straight */
  function lowFront(J, M, x, off, near) { const d = near * (J.l1 + J.l2); let y = J.S[1] - d * .93, z = 0; for (let k = 0; k < 4; k++) { z = -(max(band(M.F, y), band(M.F, y - .05), band(M.F, y + .05)) + off); const dx = x - J.S[0], dz = z - J.S[2]; y = J.S[1] - sqrt(max(.02, d * d - dx * dx - dz * dz)); } return v3(W3, x, y, z); }
  let NODA = 0;
  const palm = (Q, D, P, s, x, y, z, hint, g, n) => { nrm(g); const h = .085 * Q.M.K;
    if (NODA) { for (let i = 0; i < 3; i++) { const o = Q.O[i ? 15 - i : 2], a = NODA * (i ? i === 1 ? .20 : .16 : .64), c = cos(a), q = sin(a), b = y - o[1], d = z - o[2]; y = o[1] + b * c - d * q; z = o[2] + b * q + d * c; } const c = cos(NODA), q = sin(NODA); for (const v of [g, n]) { const b = v[1], d = v[2]; v[1] = b * c - d * q; v[2] = b * q + d * c; } }
    put(Q, D, P, s, x - g[0] * h, y - g[1] * h, z - g[2] * h, hint, g, n); };
  const both = f => (Q, D, P) => { for (let s = 0; s < 2; s++) f(Q, D, P, s, s ? 1 : -1, Q.M, Q.M.K, Q.Js[s]); };
  const clasp = lead => both((Q, D, P, s, sd, M, K, J) => { const over = s === lead, w = lowFront(J, M, sd * .050 * K, (over ? .082 : .040) * K, .955); put(Q, D, P, s, w[0], w[1] + (over ? .012 : 0) * K, w[2], v3(H3, sd * .62, -.45, .45), v3(G3, -sd * .78, -.62, over ? .06 : -.02), v3(N3, 0, .12, 1)); });
  const wrist = lead => both((Q, D, P, s, sd, M, K, J) => { const hold = s === lead, h = Q.Js[1 - lead], w = lowFront(h, M, (lead ? -1 : 1) * .012 * K, .046 * K, .945), x0 = w[0], y0 = w[1], z0 = w[2];
    if (!hold) put(Q, D, P, s, x0, y0, z0, v3(H3, sd * .62, -.45, .45), v3(G3, -sd * .40, -.90, -.10), v3(N3, -sd * .25, .05, 1));
    else put(Q, D, P, s, x0 + sd * .082 * K, y0 + .030 * K, z0 - .030 * K, v3(H3, sd * .62, -.45, .45), v3(G3, -sd * .93, -.34, -.08), v3(N3, -sd * .05, -.10, 1)); });
  /* folded: one hand lies round the other upper arm, the other is tucked in under it, between arm and ribs */
  const fold = lead => both((Q, D, P, s, sd, M, K, J) => { const over = s === lead, y = J.S[1] - (over ? .186 : .134) * K, z = -(max(band(M.F, y), band(M.F2, y), band(M.F, y - .04)) + (over ? .056 : -.014) * K);
    put(Q, D, P, s, -sd * (over ? .070 : .100) * K, y, z, v3(H3, sd * (over ? .52 : .62), -.62, over ? -.58 : -.40), over ? v3(G3, -sd * .82, .02, .56) : v3(G3, -sd * .60, .10, .78), v3(N3, over ? sd * .25 : 0, over ? .10 : .05, 1)); });
  /* behind the back: the back of one hand on the seat, the other hand round its wrist */
  const behind = lead => both((Q, D, P, s, sd, M, K, J) => { const hold = s === lead, y = J.S[1] - .79 * (J.l1 + J.l2) + (hold ? .024 : 0) * K, z = max(band(M.B, y), band(M.B, y - .05) - .010) + (hold ? .046 : .014) * K;
    put(Q, D, P, s, sd * (hold ? .070 : .034) * K, y, z, v3(H3, sd * .92, -.22, .30), hold ? v3(G3, -sd * .86, -.50, .02) : v3(G3, -sd * .50, -.86, .06), v3(N3, 0, .05, 1)); });
  Object.assign(SOLVE, {
    clasp: clasp(1), claspL: clasp(0), wrist: wrist(1), wristL: wrist(0), fold: fold(1), foldL: fold(0), behind: behind(1),
    /* the thumb hooked over the belt in front of the same hip: elbow out and a little back, fingers hanging down over the hip bone */
    belt: both((Q, D, P, s, sd, M, K) => { const y = D.legLen + .066 * K, x = .152 * K, z = -(max(band(M.F2, y), band(M.F2, y - .06) - .01) + .016 * K); put(Q, D, P, s, sd * x, y, z, v3(H3, sd * .92, -.16, .36), v3(G3, -sd * .30, -.95, .04), v3(N3, -sd * .30, .02, 1)); }),
    /* the hand lying low on the side of the hip, where a sash is knotted */
    sash: both((Q, D, P, s, sd, M, K) => { const y = D.legLen + .036 * K, x = side(M, y, -.045) + .022 * K; put(Q, D, P, s, sd * x, y, -.050 * K, v3(H3, sd * .75, -.10, .66), v3(G3, -sd * .16, -.78, -.60), v3(N3, -sd * .95, .02, .30)); }),
    /* flat on the stomach */
    belly: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .335 * K; put(Q, D, P, s, sd * .082 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .030 * K), v3(H3, sd * .80, -.55, .22), v3(G3, -sd * .97, -.12, .04), v3(N3, 0, 0, 1)); }),
    /* holding the edge of a mantle at the breastbone */
    mantle: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .150 * K; put(Q, D, P, s, sd * .030 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .044 * K), v3(H3, sd * .62, -.78, .05), v3(G3, -sd * .72, .62, .12), v3(N3, -sd * .15, -.10, 1)); }),
    /* talking: the forearm lifted to the waist, loose */
    ready: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .368 * K; put(Q, D, P, s, sd * .135 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .115 * K), v3(H3, sd * .50, -.80, .35), v3(G3, -sd * .42, -.16, -.90), v3(N3, -sd * .82, .50, -.10)); }),
    /* the palm turned up and out: this is how it is */
    open: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .345 * K; put(Q, D, P, s, sd * .195 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .165 * K), v3(H3, sd * .50, -.82, .30), v3(G3, sd * .10, -.06, -1), v3(N3, -sd * .38, .90, -.10)); }),
    /* the edge of the hand set down on a word */
    beat: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .310 * K; put(Q, D, P, s, sd * .150 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .150 * K), v3(H3, sd * .50, -.80, .35), v3(G3, -sd * .20, -.10, -.97), v3(N3, -sd * .97, -.10, -.10)); }),
    /* the hand on the head: across the brow, over the mouth, over the eyes, in the hair behind the ear, round the back of the neck.
       (the middle of the palm is what is placed; the wrist is a palm's length behind it) */
    brow: both((Q, D, P, s, sd, M, K) => { const y = D.H - .070 * K; palm(Q, D, P, s, sd * .036 * K, y, -(band(M.HF, y) + .018 * K), v3(H3, sd * .80, -.60, .05), v3(G3, -sd * .95, .30, .02), v3(N3, 0, -.32, .95)); }),
    mouth: both((Q, D, P, s, sd, M, K) => { const y = D.H - .192 * K; palm(Q, D, P, s, sd * .010 * K, y, -(band(M.HF, y) + .038 * K), v3(H3, sd * .62, -.78, .05), v3(G3, -sd * .50, .85, .14), v3(N3, 0, .05, 1)); }),
    face: both((Q, D, P, s, sd, M, K) => { const y = D.H - .118 * K; palm(Q, D, P, s, sd * .036 * K, y, -(band(M.HF, y) + .020 * K), v3(H3, sd * .50, -.86, .02), v3(G3, -sd * .14, .97, .18), v3(N3, -sd * .16, 0, 1)); }),
    scalp: both((Q, D, P, s, sd, M, K) => { palm(Q, D, P, s, sd * .100 * K, D.H - .082 * K, .000 * K, v3(H3, sd * .86, .10, -.50), v3(G3, -sd * .26, .50, .82), v3(N3, -sd * .93, -.14, -.22)); }),
    nape: both((Q, D, P, s, sd, M, K) => { palm(Q, D, P, s, sd * .068 * K, D.H - .262 * K, .034 * K, v3(H3, sd * .80, -.20, -.56), v3(G3, -sd * .62, .10, .78), v3(N3, -sd * .76, -.05, -.64)); }),
    /* shading the eyes: palm down, the thumb's side along the brow. A greeting: the fingertips to the forelock */
    shade: both((Q, D, P, s, sd, M, K) => { const y = D.H - .078 * K; palm(Q, D, P, s, sd * .030 * K, y, -(band(M.HF, y - .01) + .040 * K), v3(H3, sd * .85, -.52, .05), v3(G3, -sd * .95, .14, -.24), v3(N3, -sd * .10, -.96, -.22)); }),
    tip: both((Q, D, P, s, sd, M, K) => { const y = D.H - .122 * K; palm(Q, D, P, s, sd * .112 * K, y, -(band(M.HF, y) + .006 * K), v3(H3, sd * .78, -.62, .06), v3(G3, -sd * .66, .74, .06), v3(N3, -sd * .50, -.20, .84)); }),
    ears: both((Q, D, P, s, sd, M, K) => { palm(Q, D, P, s, sd * .104 * K, D.H - .130 * K, -.020 * K, v3(H3, sd * .92, -.30, -.10), v3(G3, sd * .05, .92, .38), v3(N3, -sd, 0, 0)); }),
    /* something flat held open to read; a cup at the chest and at the lips; small work held close */
    read: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .255 * K; palm(Q, D, P, s, sd * .096 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .190 * K), v3(H3, sd * .55, -.80, .22), v3(G3, -sd * .30, .42, -.86), v3(N3, -sd * .52, .62, .58)); }),
    cup: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .235 * K; palm(Q, D, P, s, sd * .060 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .130 * K), v3(H3, sd * .55, -.82, .16), v3(G3, -sd * .56, .20, -.80), v3(N3, -sd * .80, .06, .58)); }),
    sip: both((Q, D, P, s, sd, M, K) => { const y = D.H - .218 * K; palm(Q, D, P, s, sd * .030 * K, y, -(band(M.HF, D.H - .192 * K) + .055 * K), v3(H3, sd * .74, -.66, .08), v3(G3, -sd * .86, .28, -.42), v3(N3, -sd * .40, -.02, .92)); }),
    fine: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .285 * K; palm(Q, D, P, s, sd * .034 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .150 * K), v3(H3, sd * .58, -.78, .22), v3(G3, -sd * .52, .06, -.85), v3(N3, -sd * .62, .34, .70)); }),
    /* both palms held out to a fire */
    warm: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .270 * K; palm(Q, D, P, s, sd * .085 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .270 * K), v3(H3, sd * .52, -.82, .22), v3(G3, -sd * .12, .46, -.88), v3(N3, -sd * .10, -.80, -.58)); }),
    /* a hurt arm held across the body, and the other hand round its wrist */
    cradle: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .250 * K; put(Q, D, P, s, -sd * .022 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .030 * K), v3(H3, sd * .66, -.74, .12), v3(G3, -sd * .96, .14, -.02), v3(N3, 0, .06, 1)); }),
    cradler: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .278 * K; put(Q, D, P, s, sd * .112 * K, y, -(max(band(M.F, y), band(M.F2, y)) + .066 * K), v3(H3, sd * .62, -.78, .10), v3(G3, -sd * .92, .30, .02), v3(N3, 0, .10, 1)); }),
    /* palms together at the breastbone; the hands rubbed together low in front; both hands on an aching back */
    pray: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .055 * K; palm(Q, D, P, s, sd * .015 * K, y, -(max(band(M.F, y), band(M.F, y - .08)) + .080 * K), v3(H3, sd * .66, -.74, .10), v3(G3, 0, .90, -.42), v3(N3, -sd, 0, 0)); }),
    rub: both((Q, D, P, s, sd, M, K, J) => { const y = J.S[1] - .300 * K; palm(Q, D, P, s, sd * .017 * K, y, -(max(band(M.F, y), band(M.F, y - .05)) + .130 * K), v3(H3, sd * .62, -.70, .30), v3(G3, -sd * .12, .14, -.98), v3(N3, -sd, 0, 0)); }),
    loin: both((Q, D, P, s, sd, M, K) => { const y = D.legLen + .120 * K; palm(Q, D, P, s, sd * .082 * K, y, band(M.B, y) + .010 * K, v3(H3, sd * .80, .02, .60), v3(G3, -sd * .42, -.90, .04), v3(N3, -sd * .10, 0, -1)); }),
    /* one hand up to be seen, no higher than the head */
    wave: both((Q, D, P, s, sd, M, K, J) => { put(Q, D, P, s, J.S[0] + sd * .110 * K, J.S[1] + .045 * K, -.225 * K, v3(H3, sd * .55, -.83, .12), v3(G3, sd * .12, .97, -.10), v3(N3, -sd * .12, .10, -1)); })
  });

  /* ---------- 4. who stands how ----------
     Weights for each way of standing. "even" is weight on both feet; "calm" stretches every change. The people of the story follow
     docs and briefs; everyone else goes by age, sex and how they feel. */
  const SETS = { hang: ['hang', 'hang'], clasp: ['clasp', 'clasp'], claspL: ['claspL', 'claspL'], wrist: ['wrist', 'wrist'], wristL: ['wristL', 'wristL'], fold: ['fold', 'fold'], foldL: ['foldL', 'foldL'], behind: ['behind', 'behind'],
    beltR: ['hang', 'belt'], beltL: ['belt', 'hang'], belts: ['belt', 'belt'], sashR: ['hang', 'sash'], sashL: ['sash', 'hang'], bellyR: ['hang', 'belly'], bellyL: ['belly', 'hang'], mantleR: ['hang', 'mantle'], mantleL: ['mantle', 'hang'],
    brow: ['hang', 'brow'], mouth: ['hang', 'mouth'], face: ['hang', 'face'], faces: ['face', 'face'], scalp: ['hang', 'scalp'], nape: ['hang', 'nape'], pray: ['pray', 'pray'], rub: ['rub', 'rub'], loins: ['loin', 'loin'], checks: ['ready', 'hang'],
    shade: ['hang', 'shade'], tip: ['hang', 'tip'], ears: ['ears', 'ears'], read: ['read', 'read'], cup: ['hang', 'cup'], sip: ['hang', 'sip'], fine: ['fine', 'fine'], cradleL: ['cradle', 'cradler'], cradleR: ['cradler', 'cradle'], warm: ['warm', 'warm'] };
  const MAN = { hang: 6, beltR: 1.3, beltL: .7, belts: .5, fold: .9, foldL: .4, behind: .9, clasp: .6, wrist: .4 }, WOMAN = { hang: 5, clasp: 1.6, claspL: .9, wrist: 1, wristL: .5, fold: .5, sashR: .9, sashL: .5 },
    OLDMAN = { hang: 4, behind: 2, clasp: 1.3, wrist: .8, belts: .4 }, OLDWOMAN = { hang: 3, clasp: 2.2, claspL: 1, wrist: 1.2, bellyR: .5 }, CHILD = { hang: 9, wrist: .8, behind: .7, clasp: .4 },
    KMAN = { hang: 7, wrist: 1, clasp: .7, sashR: .8, fold: .4 }, KWOMAN = { hang: 5, clasp: 1.3, claspL: .7, wrist: 1.1, sashR: 1.1, sashL: .5 };
  const WHO = {
    'Lisuna': { w: { hang: 4, sashR: 4, wristL: 1.2 } }, 'Mira Vale': { w: { hang: 1.5, clasp: 5, claspL: 1.5 }, calm: 1.5, amp: .6 }, 'Ralena': { w: { hang: 1.5, clasp: 5, claspL: 1.5 }, calm: 1.5, amp: .6 },
    'Oren Clay': { w: { hang: 3, wrist: 4 }, wide: 1, calm: 1.2 }, 'Dara Wren': { w: { hang: 1.5, clasp: 3, wrist: 3 }, calm: 1.8, amp: .5 }, 'Asha Wren': { w: { hang: 2.5, sashR: 3.5, sashL: 1.5 }, amp: 1.15 },
    'Ivo Reed': { w: { hang: 6, wrist: .6 }, even: 1, calm: 1.6 }, 'Willa Reed': { w: { hang: 3, clasp: 3 }, even: 1, calm: 1.6 }, 'Aulinai': { w: { hang: 4, wrist: 2, clasp: 1.5 } },
    'Gil': { w: { hang: 2.5, belts: 4, beltR: 1.5 }, wide: 1, even: .6 }, 'Samuel': { w: { hang: 1.5, behind: 5 }, calm: 1.4, even: .5 }, 'Hesa': { w: { hang: 6, fold: .6 }, amp: .7 }, 'Tavi': { w: { hang: 4, wrist: 2, clasp: 1.5 }, amp: .8 },
    'Halen Reed': { w: { hang: 8, fold: .8 }, amp: .8 },   /* ten years alone: nobody to clasp his hands for; they hang, as on Jessie's sheets */
    'Mateo': { w: { hang: 5, beltR: 2.2, belts: .5 }, amp: .9 } };
  /* the scenes' own ways of standing (031 and the days): 1 = as this layer sees fit, a name = this way */
  const HEARTH = { hang: 3, warm: 4, clasp: 1.2, rub: 1.4, fold: .8 };
  const FREE117 = { stand: 1, watch: 1, heed16: 1, wall16: 1, ferry16: 1, palm16: 1, lantern16: 1, fold: 'fold', pray: 'pray', grieve: 'faces', clutch16: 'cradleL', laughOut16: 'mouth', hideFace16: 'faces', ears16: 'ears' };
  /* at work, in church, at the tavern (066) */
  const SRV = { pray: 'pray', read: 'read', write: 'read', cup: 'cup', rest: 'clasp', listen: 'hang' };
  /* The everyday gestures of 010. Those named here keep their trunk, head and legs but leave the arms to this layer: 1 = as the body
     happens to stand, 2 = as when talking, a name = that way of standing, a pair = and how quickly the hands get there. */
  const SOFT = { look: 1, shift: 1, kick: 1, nod: 1, listen: 1, sigh: 1, speak: 2, w_sell: 2, w_teach: 2, cross: 'fold', scoff: 'fold', belt: 'belts', behind: 'behind', whistle: 'behind', w_guard: 'guard', check: 'checks', wave: 'wave',
    w_fine: ['fine', .8], scratch: ['scalp', .70], neck: ['nape', .80], sky: ['shade', .75], wipe: ['brow', .65], tip: ['tip', .55], yawn: ['mouth', .75], cough: ['mouth', .34], laugh: ['bellyL', .60], shiver: ['fold', .70], rubhands: ['rub', .75], backache: ['loins', .85], facepalm: ['face', .80], pray: ['pray', .95], standpray: ['pray', .95], mourn: ['faces', 1.0] };
  const LEGS = { kick: 1, pray: 1, mourn: 1 }, UPRIGHT = { cross: 1, belt: 1, behind: 1, scoff: 1, w_guard: 1 };

  const ST = new Map(), hash = (a, b) => { const x = sin(a * 127.1 + b * 311.7) * 43758.5453; return x - floor(x); };
  let seq = 0; API.forget = uid => ST.delete(+uid); /* somebody whose walk is run on a clock of its own (source/studio/07a-walk.js) starts afresh: with a time from before, the arms stay with somebody who stands */
  const roll = r => hash(r.seed + ++r.n * 7.13, r.n * 1.71 + (++seq % 977) * .013);
  function rec(uid, dn, o, now) {
    let r = ST.get(uid);
    if (!r) { r = { uid, seed: (abs(uid) * .618) % 97 + 3.1, n: 0, last: now, tw: 0, k: 0, who: null, whoT: 0, e: null, kind: [0, 0], was: [0, 0], t0: [0, 0], T: [1, 1], from: new Float32Array(NK * 2), cur: new Float32Array(NK * 2), has: 0, w: [1, 1], ch: new Float32Array(6), in0: new Float32Array(6), fresh: 1, legs: 0,
        next: now + 2 + hash(uid, 3) * 9, set: 'hang', side: hash(uid, 5) > .5 ? 1 : -1, r0: 0, r1: 0, rt: 0, rT: 1.2, rn: now + 1 + hash(uid, 7) * 12, roll: 0, ph: new Float32Array(8), px: 0, py: 0, pz: 0, vf: 0, vs: 0, yaw: 0, om: 0, seen: 0, talk: 0, say: 0, bt: 0, still: now, rolls: [0, 0], wr: [0, 0], fx: [0, 0], ly: 0, ry: 0, mine: null, lead: 1, bn: 0, wv: 0, act: null, auw: 0, ka: [0, 0], ask: null, askT: 0, askV: 1, sip: 0 };
      ST.set(uid, r); if (ST.size > 260) for (const [k, q] of ST) if (now - q.last > 25) ST.delete(k); }
    if (now > r.whoT) { r.whoT = now + (r.who ? 20 : 3); r.who = person(r, dn, o); }
    return r;
  }
  function person(r, dn, o) {
    let e = null, name = null, sex = null, age = 30, native = false; try { e = manner98Ent(dn); } catch (_) {} r.e = e;
    if (e && e.v) { name = e.v.name; age = e.v.age ?? 30; sex = typeof sexOf === 'function' ? sexOf(e) : e.v.sex; native = !!e.v.native63; }
    try { if (!e && typeof C117 !== 'undefined') { const c = C117.cast.find(a => a.dna && Number(a.dna.uid) === r.uid); if (c) { name = c.who; age = c.age ?? age; } } } catch (_) {}
    if (o && o.player63) name = 'Mateo'; if (!sex) sex = dn.sex || (dn.fem ? 'f' : dn.body === 'f' ? 'f' : 'm'); const cid = String(dn.castId || ''); if (/^orig\./.test(cid)) native = true; if (cid === 'orig.lisuna') name = 'Lisuna';
    const W = WHO[name] || WHO[String(name || '').split(' ')[0]], f = sex === 'f', p = Object.assign({ w: age < 13 ? CHILD : age >= 60 ? (f ? OLDWOMAN : OLDMAN) : native ? (f ? KWOMAN : KMAN) : f ? WOMAN : MAN, calm: age < 13 ? .5 : age >= 60 ? 1.7 : 1, amp: age >= 60 ? .55 : 1, even: 0, wide: 0 }, W); p.name = name; p.age = age; p.f = f; p.native = native; return p;
  }

  /* how far this body is just standing: 0 when something else has its arms */
  function freedom(A, o, r) {
    if (A.legs && !(o.act && LEGS[o.act.u]) || o.fight || o.work || o.service66 && !SRV[o.service66] || o.carry63 || o.corpse63 || o.livingCarried63 || o.baby118 || o.armsOnly63 || o.viewmodel63 || o.ride || o.bound63 || o.hold116 || o.hang110 || o.lasso118 || o.rope118 || o.ol119 || o.shoulder119 || o.aim || o.pale || o.obj106 || o.seat || o.sit || o.crawl16 || o.eyes16 || o.air124 || o.hand104 === 'grip') return 0;
    if (o.pose117 && !FREE117[o.pose117]) return 0; const F = o.face; if (F && (F.dead || F.lid >= 1)) return 0;
    if (r.e && r.e.rx && r.e.rx._on > 0) return 0;   /* just hit: the blow has the body */
    const a = o.act; let k = 1; if (a) { if (a.raw) return 0; if (a.u && a.uw > 0 && !SOFT[a.u]) k = 1 - a.uw; if (a.g && a.gw > 0 && !(a.g in { sad: 1, grief: 1, happy: 1, elder: 1, tired: 1, skip: 1 })) k = min(k, 1 - a.gw); }
    if (o.player63) { try { if (P.riding || P.flying || SW119.swim || PK119.a && !PK119.a.walk16) return 0; if (typeof SIT129 !== 'undefined' && SIT129.on) return 0; } catch (_) {} }
    return k;
  }

  /* ---------- 5. the stance: which way of standing now, and when it changes ---------- */
  function move(r, s, kind, at, T) { if (r.kind[s] === kind) return; r.was[s] = r.kind[s]; r.kind[s] = kind; for (let i = s * NK; i < s * NK + NK; i++) r.from[i] = r.cur[i]; r.t0[s] = at; r.T[s] = T; }
  /* the two hands never set off in the same instant */
  function takeSet(r, name, now, T) { r.set = name; const q = SETS[name] || SETS.hang, lag = (roll(r) - .5) * .22; for (let s = 0; s < 2; s++) move(r, s, AT[q[s]], now + max(0, s ? lag : -lag), T); }
  function pick(r, o) { const W = o.rest16 === 'hearth' ? HEARTH : r.who.w; let sum = 0; for (const k in W) if (k !== r.set) sum += W[k]; let u = roll(r) * sum; for (const k in W) { if (k === r.set) continue; u -= W[k]; if (u <= 0) return k; } return 'hang'; }
  function decide(r, A, o, now, k) {
    const who = r.who, busy = holds(o.held16), a = o.act, wv = !!(o.wave || a && a.u === 'wave' && a.uw > .04);
    if (wv !== !!r.wv) { r.wv = wv ? now : 0; if (wv) { move(r, 1, AT.wave, now, .55); r.set = 'wave'; } else takeSet(r, 'hang', now, .75); r.next = now + 4; } if (wv) return;
    /* what is asked of the hands: by the scene, by another layer (cold, a hurt arm), by the trade or prayer, by an everyday gesture */
    let want = null, T = .95; const sc = o.pose117 && FREE117[o.pose117], g = a && a.u !== 'wave' && SOFT[a.u], up = a ? a.uw >= r.auw - 1e-4 && a.uw > .04 && !(a.ut > (a.ud || 99) - .45) : false; r.auw = a ? a.uw : 0;
    if (busy) want = null; else if (typeof sc === 'string') { want = sc; T = .80; } else if (r.ask && now < r.askT) { want = r.ask; T = r.askV; } else if (o.rest16 === 'grave') want = 'clasp'; else if (o.service66 && SRV[o.service66]) { want = SRV[o.service66]; if (want === 'cup') { if (now > r.sip) r.sip = now + 7 + roll(r) * 8; if (r.sip - now < 1.5) want = 'sip'; T = .70; } }
    else if (g && g !== 1 && g !== 2 && up && k > .5) { const f = typeof g !== 'string'; want = f ? g[0] : g; if (want === 'guard') want = r.seed % 1 > .5 ? 'behind' : 'beltR'; if (f) T = g[1]; }
    if (want !== r.act) { r.act = want; if (want) takeSet(r, want, now, T); else { takeSet(r, 'hang', now, .80); r.next = max(r.next, now + 3 + roll(r) * 7); } }
    if (want) { r.say = 0; return; }
    if (k < .5) { if (r.set !== 'hang') takeSet(r, 'hang', now, .55); r.still = now; r.next = max(r.next, now + 2.5 + roll(r) * 5); r.say = 0; return; }
    const heard = a && a.uw > .3 && (a.u === 'listen' || a.u === 'laugh' || a.u === 'nod');
    if ((o.talk && !heard || a && a.uw > .3 && SOFT[a.u] === 2) && !busy) {   /* a speaker's hands come up on some phrases, fall back between them, and are never still in the air for long */
      if (!r.say) { r.say = 1; r.next = now + .1 + roll(r) * .5; r.lead = roll(r) > .35 ? 1 : 0; }
      if (now > r.next) { const q = roll(r), small = o.argue16 ? 0 : who.native ? 1 : 0, up = r.kind[r.lead] >= AT.ready && r.kind[r.lead] <= AT.beat, T = .42 + roll(r) * .26, s = r.lead;
        const g = o.argue16 ? (q < .22 ? 'hang' : q < .72 ? 'beat' : 'open') : up ? (q < .34 ? 'hang' : q < .60 ? 'open' : q < .80 ? 'beat' : 'ready') : q < (small ? .46 : .26) ? 'hang' : q < .70 ? 'ready' : 'open';
        if (g === 'hang') { takeSet(r, 'hang', now, .7 + roll(r) * .3); r.next = now + 1.2 + roll(r) * (small ? 4.2 : 2.6); if (roll(r) > .7) r.lead = 1 - s; }
        else { move(r, s, AT[g], now, T); const two = roll(r) < (small ? .10 : .28); if (two) move(r, 1 - s, AT[g], now + .06, T); else if (r.kind[1 - s] !== 0) move(r, 1 - s, 0, now, .8); r.set = 'say'; r.next = now + T + .35 + roll(r) * 1.1; } }
      return;
    }
    if (r.say) { r.say = 0; takeSet(r, 'hang', now, .85); r.next = now + 3 + roll(r) * 9; }
    if (busy) { if (r.set !== 'hang') takeSet(r, 'hang', now, .7); return; }
    if (now > r.next) { const to = pick(r, o); takeSet(r, to, now, .85 + roll(r) * .45); r.next = now + (to === 'hang' ? 14 + roll(r) * 26 : 10 + roll(r) * 22) * who.calm; }
  }

  const holds = h => !h ? false : Array.isArray(h) ? h.some(x => x && !x.belt) : !h.belt;

  /* weight on one leg, changing over now and then; the hip on that side rises, the shoulders stay level */
  function weigh(r, A, now, k) {
    const who = r.who, calm = who.calm; if (now > r.rn) { r.r0 = r.roll; r.side = -r.side; const rest = roll(r) < (who.even ? .55 + .4 * who.even : .16); r.r1 = rest ? 0 : r.side * (.046 + .022 * roll(r)) * who.amp * (1 - .55 * who.even); r.rt = now; r.rT = 1.0 + roll(r) * .7; r.rn = now + r.rT + (12 + roll(r) * 30) * calm; }
    const s = mj((now - r.rt) / r.rT); r.roll = lp(r.r0, r.r1, s); return r.roll * k * (typeof S !== 'undefined' && S.reduce ? .6 : 1);
  }

  /* ---------- 6. in the pose: the arms' numbers, before anything that comes later in the frame ---------- */
  let CUR = null;
  HH.on('poseBones:pose', function (A, D, dn, o) {
    CUR = null; if (!live() || !o || !dn) return; const uid = Number(dn.uid); if (!(uid === uid)) return;
    try {
      if (o.service66) { A.la = -A.la; A.lf = -A.lf; A.ra = -A.ra; A.rf = -A.rf; if (!SRV[o.service66]) { apart(A, o, D); return; } }   /* written for the old sign, like the gestures below */
      const now = performance.now() / 1000, Q = poses(D, dn); if (!Q) return; const r = rec(uid, dn, o, now), again = now - r.last < .002 && r.has, anew = now - r.last > .4, dt = min(.1, now - r.last); r.last = now;
      /* legs stop faster than arms: the swing is let run out before the arms are taken into rest (a third of a second at the least) */
      const q = 1 - ss(.04, .55, A.m || 0); r.q = anew || !(r.q >= 0) ? q : q > r.q ? min(q, r.q + dt * 2.6) : max(q, r.q - dt * 3.2);   /* setting off, the arms come into their swing about a third of a second after the legs */
      const fr = freedom(A, o, r), k = fr * ss(0, 1, r.q); r.k = k; if (!again) decide(r, A, o, now, k);
      const tb = o._t16 | 0, kf = tb && fr < 1 ? ss(0, 1, r.q) : k, ka = r.ka; ka[0] = tb & 1 ? k : kf; ka[1] = tb & 2 ? k : kf; if (k <= .001 && ka[0] <= .001 && ka[1] <= .001) { r.has = 0; return; }
      if (!r.has || anew) { r.has = 0; r.t0[0] = r.t0[1] = -1e3; }   /* first seen: already standing that way */
      /* the slow swaying of the older layers rests; this body has a weight of its own */
      const old = A.wsh || 0, ro = weigh(r, A, now, k); A.P0[3] += ro - old * k; A.T1[2] += old * .75 * k - ro * .93; A.H1[2] -= ro * .07; A.wsh = lp(old, ro, k);
      if (!r.has) { for (let s = 0; s < 2; s++) { const P = pose(Q, D, r.kind[s]), i = s * NK; for (let j = 0; j < NK; j++) r.cur[i + j] = P[i + j]; } r.has = r.fresh = 1; } r.legs = A.legs ? 1 : 0;
      const C = r.cur, c = r.ch, n0 = r.in0, room = Q.M.room; n0[0] = C[8]; n0[1] = C[4]; n0[2] = C[9]; n0[3] = C[NK + 8]; n0[4] = C[NK + 4]; n0[5] = C[NK + 9]; c[0] = lp(max(-.52, A.la), C[8], ka[0]); c[1] = lp(max(.09, A.lf), C[4], ka[0]); c[2] = lp(min(A.lz, -room), C[9], ka[0]); c[3] = lp(max(-.52, A.ra), C[NK + 8], ka[1]); c[4] = lp(max(.09, A.rf), C[NK + 4], ka[1]); c[5] = lp(max(A.rz, room), C[NK + 9], ka[1]);
      A.la = c[0]; A.lf = c[1]; A.lz = c[2]; A.ra = c[3]; A.rf = c[4]; A.rz = c[5]; r.ly = lp(o._ly || 0, C[10], ka[0]) || 1e-6; r.ry = lp(o._ry || 0, C[NK + 10], ka[1]) || 1e-6; r.oy0 = o._ly || 0; r.oy1 = o._ry || 0; o._ly = r.ly; o._ry = r.ry;
      if (NODK[r.kind[0]] || NODK[r.kind[1]]) { const s = NODK[r.kind[1]] ? 1 : 0, q = 1 - .65 * ss(.3, .9, (now - r.t0[s]) / r.T[s]) * k; A.H1[1] *= q; A.H1[2] *= q; } r.mine = A; r.D = D; r.Q = Q; r.fr = fr; r.again = again; CUR = r; API.stats.posed++;
      hands(r, o, now, k);
    } catch (e) { fail(e); }
  }, { id: 'stand16@pose', owner: 'claudeA', order: 46 });

  /* the elders' stoop (028) bends the trunk and lifts the arms with it: the trunk is theirs, the arms stay where they rest */
  HH.on('poseBones:pose', function (A) { const r = CUR; if (!r || r.mine !== A || r.ka[0] < 1 || r.ka[1] < 1) return; const c = r.ch; A.la = c[0]; A.lf = c[1]; A.lz = c[2]; A.ra = c[3]; A.rf = c[4]; A.rz = c[5]; }, { id: 'stand16@elders', owner: 'claudeA', order: 113 });

  /* the fingers of a hand that rests on something */
  const SHAPE = { clasp: ['cup', 'clasp'], claspL: ['clasp', 'cup'], wrist: ['rest', 'clasp'], wristL: ['clasp', 'rest'], fold: ['rest', 'clasp'], foldL: ['clasp', 'rest'], belt: ['rest', 'rest'], behind: ['rest', 'clasp'], sash: ['cup', 'cup'], belly: ['flat', 'flat'], mantle: ['grip', 'grip'],
    wave: ['open', 'open'], brow: ['flat', 'flat'], mouth: ['half', 'half'], face: ['cup', 'cup'], scalp: ['claw', 'claw'], nape: ['cup', 'cup'], pray: ['flat', 'flat'], rub: ['flat', 'flat'], loin: ['cup', 'cup'],
    shade: ['flat', 'flat'], tip: ['half', 'half'], ears: ['flat', 'flat'], read: ['half', 'half'], cup: ['grip', 'grip'], sip: ['grip', 'grip'], fine: ['pinch', 'pinch'], cradle: ['limp', 'limp'], cradler: ['clasp', 'clasp'], warm: ['open', 'open'] };
  function hands(r, o, now, k) { if (k < .5) return; for (let s = 0; s < 2; s++) { const q = SHAPE[KIND[r.kind[s]]], key = s ? 'handR16' : 'handL16'; if (q && !o[key] && now > r.t0[s] + r.T[s] * .45) o[key] = q[s]; } if (r.kind[0] === 0 && r.kind[1] === 0 && !o.talk) return; }

  /* ---------- 7. the last word: gravity ----------
     Just before the bones are written, with the trunk as it really stands. A hanging arm keeps to the vertical whatever the chest
     does, lags when the body starts, swings on when it stops, and settles. An arm that rests on the body goes with the body. */
  const BUMP = { hang: [0, 0, 0], clasp: [.10, .05, .10], claspL: [.10, .05, .10], wrist: [.10, .05, .10], wristL: [.10, .05, .10], fold: [.14, .12, .06], foldL: [.14, .12, .06], belt: [.02, .24, .22], behind: [-.22, .42, .20], sash: [-.04, .18, .20], belly: [.12, .08, .10], mantle: [.12, .10, .10], ready: [0, .02, 0], open: [0, .02, 0], beat: [0, 0, 0], wave: [.1, .2, .1], brow: [.12, .16, .12], mouth: [.12, .12, .10], face: [.12, .12, .10], scalp: [.10, .26, .10], nape: [.10, .26, .10], pray: [.12, .12, .10], rub: [.10, .08, .10], loin: [-.14, .36, .16], shade: [.12, .16, .12], tip: [.12, .16, .12], ears: [.12, .18, .10], read: [.04, .04, .04], cup: [.04, .04, .04], sip: [.02, .06, .02], fine: [.04, .04, .06], cradle: [.12, .06, .06], cradler: [.12, .08, .06], warm: [.02, .06, .04] };
  const RC = new Float64Array(9), RT = new Float64Array(9), RK = new Float64Array(9), RQ = new Float64Array(9), QT = new Float32Array(8);
  function swing(r, base, now) {
    const dt = min(.1, now - r.tw), x = base[12], y = base[13], z = base[14], yaw = atan2(base[8], base[10]), p = r.ph; if (!(dt > .0005)) return 0; const dx = x - r.px, dz = z - r.pz, far = !r.tw || now - r.tw > .3 || dx * dx + dz * dz > 1.2; r.tw = now; r.px = x; r.pz = z;
    let da = yaw - r.yaw; r.yaw = yaw; da -= floor((da + PI) / TAU) * TAU; if (far) { p.fill(0); r.vf = r.vs = r.om = 0; r.fresh = 1; return 0; }
    const e = 1 - exp(-dt * 16), sy = sin(yaw), cy = cos(yaw), sc = 1 / max(.3, hypot(base[8], base[10])); r.vf += (-(dx * sy + dz * cy) / dt * sc - r.vf) * e; r.vs += ((dx * cy - dz * sy) / dt * sc - r.vs) * e; r.om += (cl(da / dt, -7, 7) - r.om) * e; return dt;
  }
  function finish(base, D, o, A) {
    const r = CUR; CUR = null; if (!r || r.mine !== A || r.D !== D) return; r.mine = null; const now = performance.now() / 1000, k = r.k, Q = r.Q, red = typeof S !== 'undefined' && S.reduce ? .45 : 1, t = A.t || 0, c = r.ch, n0 = r.in0;
    if (A.legs && !r.legs && !(o.pose117 && FREE117[o.pose117])) { if (o._ly === r.ly) o._ly = 0; if (o._ry === r.ry) o._ry = 0; r.has = 0; return; }   /* something later sat them down */
    const dt = swing(r, base, now), p = r.ph, G = .34, w = 4.8, z2 = 2 * .33 * w, len = .52 * Q.M.K, wide = abs(Q.Js[0].S[0]);
    /* the chest as it is this frame */
    yxz(MA, A.P0[1], A.P0[2], A.P0[3]); yxz(MB, A.T1[0] * .28, A.T1[1] * .22, A.T1[2] * .28); mulTo(MC, MA, MB); yxz(MB, A.T1[0] * .32, A.T1[1] * .30, A.T1[2] * .32); mulTo(MA, MC, MB); yxz(MB, A.T1[0] * .40, A.T1[1] * .48, A.T1[2] * .40); mulTo(RC, MA, MB);
    const cyaw = atan2(RC[6], RC[8]), lift = sin(t * 1.7) * .03 * red + (o.face && o.face.wide || 0) * .03 - .045;
    for (let s = 0; s < 2; s++) {
      const sd = s ? 1 : -1, i = s * NK, j = s * 4, kind = r.kind[s], P = pose(Q, D, kind), hang = kind === 0;
      if (dt) { const v = cl(r.vf + sd * r.om * wide, -6, 6) * G / len, vs = cl(r.vs, -3, 3) * G * .6 / len; for (let n = dt > .03 ? 3 : dt > .012 ? 2 : 1, h = dt / n; n > 0; n--) { let f = p[j + 1] - v; p[j + 1] += (-w * w * p[j] - z2 * f) * h; f = p[j + 1] - v; p[j] = cl(p[j] + f * h, -.7, .7); f = p[j + 3] - vs; p[j + 3] += (-w * w * p[j + 2] - z2 * f) * h; f = p[j + 3] - vs; p[j + 2] = cl(p[j + 2] + f * h, -.35, .35); } }
      /* tiny slow drift: nobody's arm is ever quite still, and no two drift together */
      const d1 = (sin(now * .43 + r.seed + s * 2.1) + sin(now * .27 + r.seed * 1.7 + s)) * .006 * red, d2 = sin(now * .31 + r.seed * 2.3 + s * 1.3) * .012 * red;
      let e = P[i + 4], tw = P[i + 5], wr = P[i + 6], fx = P[i + 7];
      if (hang) { const f = p[j] + d1, out = sd * max(0, sd * p[j + 2]) + sd * .55 * max(0, sd * A.P0[3]); yxz(MA, 0, cyaw, 0); yxz(MB, f, 0, out); mulTo(MC, MA, MB); ofQ(MB, P, i); mulTo(MD, MC, MB); mulTa(RT, RC, MD); e = max(.10, e + .42 * f + d2); toQ(QT, 0, RT); wr += -.10 * f; }
      else { QT[0] = P[i]; QT[1] = P[i + 1]; QT[2] = P[i + 2]; QT[3] = P[i + 3];
        if (NODK[kind]) { const q = cl(A.H1[0] / NOD, -1.3, 1.3), m = abs(q), B = q > 0 ? Q.U[kind] : Q.N[kind]; if (B && m > .01) { let dq = 0; for (let n = 0; n < 4; n++) dq += QT[n] * B[i + n]; const sg = dq < 0 ? -1 : 1; for (let n = 0; n < 4; n++) QT[n] = lp(QT[n], B[i + n] * sg, m); e = lp(e, B[i + 4], m); tw = lp(tw, B[i + 5], m); wr = lp(wr, B[i + 6], m); fx = lp(fx, B[i + 7], m); } }
        e += d2 * .5; if (r.say && kind >= AT.ready && kind <= AT.beat) { const q = beatOf(r, now, s); e -= .13 * q; wr -= .10 * q; } else if (kind === AT.scalp) { e += .055 * sin(now * 21) * ss(.5, .8, now - r.t0[s]) * (sin(now * 2.3 + r.seed) > -.3 ? 1 : 0); } else if (kind === AT.nape) { e += .045 * sin(now * 4.4); } else if (kind === AT.rub) { e += .060 * sin(now * 8.6 + s * PI); } else if (kind === AT.fine) { const q = s ? sin(now * 6.1 + r.seed) * (sin(now * .9 + r.seed) > -.5 ? 1 : .2) : sin(now * 1.3) * .3; e += .035 * q; fx += .10 * q; wr += .06 * sin(now * 4.7 + s); } else if (kind === AT.wave) { const q = sin((now - r.wv) * 11.5) * ss(.35, .6, now - r.wv) * (1 - .5 * ss(1.0, 1.8, now - r.wv)); ofQ(MA, QT, 0); yxz(MB, 0, q * .26, 0); mulTo(MC, MA, MB); toQ(QT, 0, MC); fx += q * .10; } }
      const u = (now - r.t0[s]) / r.T[s]; if (u < 1) { const m = mj(u), F = r.from; let dq = 0; for (let n = 0; n < 4; n++) dq += QT[n] * F[i + n]; const sg = dq < 0 ? -1 : 1; for (let n = 0; n < 4; n++) QT[n] = lp(F[i + n] * sg, QT[n], m); e = lp(F[i + 4], e, m); tw = lp(F[i + 5], tw, m); wr = lp(F[i + 6], wr, m); fx = lp(F[i + 7], fx, m);
        const b = sin(PI * m), a0 = BUMP[KIND[r.was[s]]] || BUMP.hang, a1 = BUMP[KIND[kind]] || BUMP.hang; if (b > .001) { const q = n => abs(a0[n]) > abs(a1[n]) ? a0[n] : a1[n]; ofQ(MA, QT, 0); yxz(MB, q(0) * b, 0, sd * q(1) * b); mulTo(MC, MB, MA); toQ(QT, 0, MC); e += q(2) * b; } }
      const C = r.cur; C[i] = QT[0]; C[i + 1] = QT[1]; C[i + 2] = QT[2]; C[i + 3] = QT[3]; C[i + 4] = e; C[i + 5] = tw; C[i + 6] = wr; C[i + 7] = fx;
      /* back to the rig's own numbers; the collarbone moves with the arm, so its share is taken out (twice is enough) */
      ofQ(RQ, QT, 0); let la = C[i + 8] || 0, lz = 0, ly = 0; for (let n = 0; n < 2; n++) { yxz(RK, cl(la * .14 + max(0, -la) * .06 + lift * .4, -.12, .38), 0, -sd * (.04 * lift + max(0, la) * .04)); mulTa(MA, RK, RQ); const x = asin(cl(-MA[7], -1, 1)); lz = atan2(MA[1], MA[4]); ly = atan2(MA[6], MA[8]); la = x + cl(la * .14 + max(0, -la) * .06 + lift * .4, -.12, .38); }
      lz -= sd * spread(D); C[i + 8] = la; C[i + 9] = lz; C[i + 10] = ly;
      /* what later layers changed since (cold, sickness, a wound, a scene) keeps its say: the more they changed, the less of this is left */
      const nLa = s ? 'ra' : 'la', nLf = s ? 'rf' : 'lf', nLz = s ? 'rz' : 'lz', b = s * 3, dLa = A[nLa] - c[b], dLf = A[nLf] - c[b + 1], dLz = A[nLz] - c[b + 2], yk = s ? '_ry' : '_ly', theirs = o[yk] !== (s ? r.ry : r.ly) || s && o.point;
      const goal = theirs ? 0 : 1 - ss(.06, .40, abs(dLa) + .6 * abs(dLf) + 1.2 * abs(dLz)); r.w[s] = r.fresh ? goal : r.w[s] + cl(goal - r.w[s], -4 * dt, 4 * dt); const W = r.ka[s] * r.w[s];
      A[nLa] += (la - n0[b]) * W; A[nLf] += (e - n0[b + 1]) * W; A[nLz] += (lz - n0[b + 2]) * W; if (!theirs) o[yk] = lp(s ? r.oy1 : r.oy0, ly, W) || 1e-6;
      r.rolls[s] = (tw - (A[nLz] * .45 - sd * .12)) * W; r.wr[s] = lp(.12 + max(0, A[nLf]) * .08 + (1 - (A.m || 0)) * .06, wr, W); r.fx[s] = lp(.13, fx, W);
    }
    r.fresh = 0; r.wr.ka = r.ka;   /* the walk (055zzzzzz1) reads this: these wrists hold nothing, and how far each arm has come to rest */
    if (!o.roll16) o.roll16 = r.rolls; if (!o.paleCaptureWrists) o.paleCaptureWrists = r.wr; if (!o.wrist16) o.wrist16 = r.fx;
    try { const st = nat95State(r.uid); if ((st.stopM || 0) > 0 && (A.m || 0) < .85) { const q = .20 * st.stopM * red; A.lf += q * r.w[0] * r.ka[0]; A.rf += q * r.w[1] * r.ka[1]; } } catch (_) {}
  }
  /* the small drop of the hand on a stressed word: about one in every second or so, never on a clock */
  function beatOf(r, now, s) { if (now > r.bt + .34) { if (now > r.bn || !r.bn) { r.bt = now; r.bn = now + .7 + roll(r) * 1.3; } } const u = (now - r.bt) / .34; return u < 0 || u > 1 ? 0 : sin(PI * mj(u)) * (s === r.lead ? 1 : .6); }
  { const old = rig97Write; rig97Write = function (base, L, D, dn, o, A) { if (CUR) try { finish(base, D, o, A); } catch (e) { fail(e); } return old.apply(this, arguments); }; }

  /* ---------- 8. the older layers that fought this ---------- */
  /* the gestures and trades of 010 were written for arms with the opposite sign: turned over on the way in and out. The ones that only
     put the arms somewhere to rest leave them alone now. */
  function flip(A, o) { A.la = -A.la; A.lf = -A.lf; A.ra = -A.ra; A.rf = -A.rf; if (o._ly) o._ly = -o._ly; if (o._ry) o._ry = -o._ry; }
  /* arms that work in front of the body: turned in only as far as the wrists meet. They were written as if they pointed behind it, where nobody saw them cross */
  function apart(A, o, D) {
    const Q = poses(D, null); if (!Q) return; for (let s = 0; s < 2; s++) { const sd = s ? 1 : -1, J = Q.Js[s], la = s ? A.ra : A.la, lf = s ? A.rf : A.lf, lz = s ? A.rz : A.lz, y = sd * ((s ? o._ry : o._ly) || 0); if (la < -.2 || lf < .25) continue;
      const L = J.l1 + J.l2 * cos(lf), X = sd * sin(lz) * L, b = -cos(lz) * L, d = -J.l2 * sin(lf), z = sin(la) * b + cos(la) * d, R = hypot(X, z), T = abs(J.S[0]) - .036 * Q.M.K; if (T >= R || z > 0) continue; const top = atan2(z, X) + acos(-T / R); if (y > top) { if (s) o._ry = top || 1e-6; else o._ly = -top || 1e-6; } }
  }
  const CROSS = { flinch: 1, sit: 1 };
  { const old = actPose; actPose = function (o, A, D, dn) {
      const a = o && o.act; if (!live() || !a || a.raw) return old.apply(this, arguments); if (a.u === 'i_quern') return old.apply(this, arguments);
      const soft = a.u && SOFT[a.u], la = A.la, lf = A.lf, lz = A.lz, ra = A.ra, rf = A.rf, rz = A.rz, ly = o._ly, ry = o._ry, legs = A.legs, tilt = A.T1[0], gait = a.g && a.gw > 0;
      if (a.u === 'shift' && !gait) return; flip(A, o); try { old.apply(this, arguments); } finally { flip(A, o); }
      if (a.u === 'w_jacks') { A.lz = lp(A.lz, -A.lz, a.uw); A.rz = lp(A.rz, -A.rz, a.uw); }
      if (!soft && !gait && a.u && a.uw > 0) { o._t16 = (A.la !== la || A.lf !== lf || A.lz !== lz ? 1 : 0) | (A.ra !== ra || A.rf !== rf || A.rz !== rz ? 2 : 0); if (!CROSS[a.u]) apart(A, o, D); }
      if (soft && !gait) { A.la = la; A.lf = lf; A.lz = lz; A.ra = ra; A.rf = rf; A.rz = rz; o._ly = ly; o._ry = ry; if (!LEGS[a.u]) A.legs = legs; if (UPRIGHT[a.u]) A.T1[0] = tilt; }
    }; }
  /* what someone does with an idle minute: mostly nothing. No arms flung overhead, a hand to the head now and then */
  { const old = lifeIdlePool; lifeIdlePool = function (e, c) { const p = old.apply(this, arguments); if (!live()) return p; p.cross = p.belt = p.behind = p.shift = 0; p.stretch = 0; if (p.yawn) p.yawn = .5; p.scratch = .30; p.neck = .25; p.look = 2.4; p.check = .4; if (p.kick) p.kick = .35; p.sky = .35; p.still = 9; return p; }; }
  const ARMS98 = { hairTuck: 1, rubHands: 1, chinStroke: 1, armsCrossed: 1, handsOnHips: 1, thumbsBelt: 1, fiddleTool: 1, cuffCheck: 1, hearthWarm: 1, collarFix: 1, pouchCheck: 1, templeScratch: 1 };
  { const old = manner98PickQuirk; manner98PickQuirk = function () { const q = old.apply(this, arguments); return live() && ARMS98[q] ? null : q; }; }
  /* the resting sway of 013 and the 3-second idle poses of 009 */
  { const old = bodyLife834; bodyLife834 = function (A, dn) { if (live() && dn) { const s = LIFE834.st.get((+dn.uid || 7) % 100003); if (s) { s.shift = s.shiftFrom = s.shiftTo = 0; s.shiftT = 1e9; } } return old.apply(this, arguments); }; }
  /* the 3-second poses of idle people (009), and a quarrel: both arms swung like a machine, and went on into every later talk because the
     quarrel's mark was never taken off. They argue with the hands of someone who is angry now, and only while the quarrel lasts */
  const QUARREL = new WeakMap();
  HH.on('cbPoseOf:filter', function (r, e) {
    if (!live() || !r) return r; if (r.st === 'idle' && !(e && e.v && e.hold63)) return null; if (r.st !== 'argue' || !e || !e.v) return r;
    const q = QUARREL.get(e); if (q === undefined) QUARREL.set(e, e.v.chatT); else if (q !== e.v.chatT) { QUARREL.delete(e); e.v.chatIcon = null; } return null;
  }, { id: 'claudeA/stand16:idle', owner: 'claudeA', order: 99440, stage: 'cbPoseOf#11', direct: 1 });
  /* at the hearth and at a grave they stand like themselves instead of with arms folded without end */
  { const old = humanDraw; humanDraw = function (e) { const n = HU.q.length, r = old.apply(this, arguments); if (HU.q.length > n && live()) { const q = HU.q[HU.q.length - 1], o = q.o; if (q.e === e && o && e.v) {
      if (o.fight && o.fight.st === 'idle' && !e.hold63 && (e.v.cur === 'commons63' || e.v.cur === 'memorial63')) { o.fight = null; o.rest16 = e.v.cur === 'commons63' ? 'hearth' : 'grave'; } else if (QUARREL.has(e) && o.talk) o.argue16 = 1; } } return r; }; }
  /* neighbours waved at each other every forty seconds: a wave now and then, a nod otherwise */
  const WAVED = new WeakMap();
  { const old = folkTick; folkTick = function (dt) { const now = cbNow(), V = live() && FOLK.scan - dt <= 0 ? villagers() : null; old.apply(this, arguments); if (!V) return; for (const v of V) if (v._waveU > now && WAVED.get(v) !== v._waveU) { const w = v._wv16 || -1e9; if (now - w < 260) { v._waveU = 0; const L = v._life; if (L) L.greet = { k: 'nod', t: performance.now() / 1000, d: 1.2 }; } else { v._wv16 = now; WAVED.set(v, v._waveU); } } }; }
  { const old = C117_POSE.watch; C117_POSE.watch = function (A) { if (!live()) return old.apply(this, arguments); A.H1[0] = .05 + A.H1[0] * .4; }; }
  for (const n in FREE117) if (typeof FREE117[n] === 'string' && C117_POSE[n]) { const old = C117_POSE[n]; C117_POSE[n] = function (A) { if (!live()) return old.apply(this, arguments); const la = A.la, lf = A.lf, lz = A.lz, ra = A.ra, rf = A.rf, rz = A.rz; old.apply(this, arguments); A.la = la; A.lf = lf; A.lz = lz; A.ra = ra; A.rf = rf; A.rz = rz; }; }
  /* For other layers (cold, sickness, a hurt arm, scorn): ask for a way of holding the arms, every frame it is wanted. Standing, this layer
     takes the hands there; walking, the numbers are written at the strength asked for. False when the arms belong to something else. */
  function hold(A, D, dn, o, name, w, T) {
    const q = SETS[name]; if (!live() || !q || !dn || !o || o.fight || o.carry63 || o.corpse63) return false; const r = ST.get(Number(dn.uid)); if (r && r.mine === A) { if (w > .3) { r.ask = name; r.askT = performance.now() / 1000 + .25; r.askV = T || .9; } return true; }
    if (o.work || o.service66) return false; const Q = poses(D, dn); if (!Q) return false; for (let s = 0; s < 2; s++) { const k = AT[q[s]]; if (!k) continue; const P = pose(Q, D, k), i = s * NK; if (s) { A.ra = lp(A.ra, P[i + 8], w); A.rf = lp(A.rf, P[i + 4], w); A.rz = lp(A.rz, P[i + 9], w); o._ry = lp(o._ry || 0, P[i + 10], w) || 1e-6; } else { A.la = lp(A.la, P[8], w); A.lf = lp(A.lf, P[4], w); A.lz = lp(A.lz, P[9], w); o._ly = lp(o._ly || 0, P[10], w) || 1e-6; } } return true;
  }

    const standing = dn => { const r = dn && ST.get(Number(dn.uid)); return !!(live() && r && r.k > .5 && r.mine); };   /* the arms are this layer's this frame */
  Object.assign(API, { measure, poses, pose, hold, standing, apart, KIND, SETS, WHO, ST, room, side, band, bones, set: (uid, name, T) => { const r = ST.get(Number(uid)); if (name.includes(':')) SETS[name] = name.split(':'); if (r) { takeSet(r, name, performance.now() / 1000, T || .9); r.next = 1e9; } return !!r; } });
  try { if (QA102) window.STAND16 = API; } catch (_) {}
  return API;
})();
/* ===================== [STANDING v1.0] END ===================== */
