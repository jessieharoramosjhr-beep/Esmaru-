/* ===== Blows (HH.blows16) =====
   What: the punches of a fight, the guard, and the feet under both. Jessie, Dec 2026: "I do want you to level up the punching
   animations"; "Make the movements extremly natural"; "Research physics, gravity, anatomy".
   Why: every joint used to run on one clock and stop just before the blow, so the fist was slowest as it landed (2 m/s), pointed
   at the belly, and both feet slid while the hips turned.
   How: a blow is written in real seconds around its contact (0 = the frame the game deals the damage).
   - Order: hips, then chest, then arm, then fist, 30 to 50 ms apart; the hips already come round while the chest still winds back.
   - The strike itself always takes about a tenth of a second. A longer wind-up only makes the coil longer, which is what you read.
   - Fists go to points in the world in front of the body; shoulder and elbow are solved from there, the elbow bent by its own plane.
   - The feet stand on the ground. A foot that is left behind takes a step; the front foot lands just before the fist; the back heel
     rises and turns in as the hips drive.
   Research: docs/research/movement/blows-unfinished.md (Whiting 1988: fastest 8 to 21 ms before contact, 5.9 to 8.2 m/s at it;
   Cheraghi 2014: elbow 137 degrees at contact; Cabral 2010; Lenetsky 2020: the lead foot loads before the impact). Untrained
   people hit with more shoulder and trunk (Dinu 2020), which is the street brawl in Jessie's clips (docs/ANIM-STUDY-v119.md). */
{
  const { min, max, abs, sin, cos, sqrt, acos, atan2, exp, hypot } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const M = HH.blows16 = { on: true, err: null, stats: { posed: 0, steps: 0 } };
  /* channels. Lengths are metres on a body of 1.75 m: x right, y up from the ground, z forward is minus. h = striking hand of the right side, g = left hand;
     e? and f? = where that elbow points. fs = how far the front foot steps in, hl/hr = heel lift, yl/yr = the foot turning on its ball */
  const CH = ['y', 'py', 'ty', 'tp', 'tr', 'sx', 'sz', 'hx', 'hy', 'hz', 'ex', 'ey', 'ez', 'gx', 'gy', 'gz', 'fx', 'fy', 'fz', 'fs', 'hl', 'hr', 'yl', 'yr', 'hp', 'pp'], NC = CH.length, I = {}; CH.forEach((c, i) => I[c] = i);
  const GUARD = { y: -.075, py: -.42, ty: -.12, tp: -.16, tr: 0, sx: 0, sz: 0, hx: .11, hy: 1.20, hz: -.29, ex: .45, ey: -1, ez: .25, gx: -.14, gy: 1.22, gz: -.46, fx: -.5, fy: -1, fz: .2, fs: 0, hl: 0, hr: .16, yl: 0, yr: 0, hp: .05, pp: -.04 };
  const G0 = Float64Array.from(CH, c => GUARD[c]);
  /* a smooth curve through the keys that never overshoots and does not stop at each one (Fritsch and Carlson 1980) */
  function curve(K) { const n = K.length, t = K.map(k => k[0]), v = K.map(k => k[1]), d = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (t[i + 1] - t[i]));
    for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] > 0) { const a = t[i] - t[i - 1], b = t[i + 1] - t[i], w1 = 2 * b + a, w2 = b + 2 * a; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } } return { t, v, m, n }; }
  function at(c, x) { const { t, v, m, n } = c; if (x <= t[0]) return v[0]; if (x >= t[n - 1]) return v[n - 1]; let i = 0; while (x > t[i + 1]) i++; const h = t[i + 1] - t[i], u = (x - t[i]) / h, a = u * u, b = a * u; return (2 * b - 3 * a + 1) * v[i] + (b - 2 * a + u) * h * m[i] + (3 * a - 2 * b) * v[i + 1] + (b - a) * h * m[i + 1]; }
  /* a blow: S = seconds from the end of the coil to the contact, E = when it is back on guard. xyz channels may be written together */
  const B = {}, LOW = .11;   /* the points below are written for a body standing up; a fighter stands low and leans in */
  function blow(name, S, E, K) { const c = new Array(NC).fill(null); for (const k in K) { const names = k === 'h' ? ['hx', 'hy', 'hz'] : k === 'e' ? ['ex', 'ey', 'ez'] : k === 'g' ? ['gx', 'gy', 'gz'] : k === 'f' ? ['fx', 'fy', 'fz'] : [k];
      names.forEach((n, j) => { const keys = K[k].map(q => [q[0], q[1 + j] - (n === 'hy' || n === 'gy' ? LOW * ss(1.08, 1.3, q[1 + j]) : 0)]); if (keys[keys.length - 1][0] < E) keys.push([E, GUARD[n]]); c[I[n]] = curve(keys); }); }
    B[name] = { S, E, c }; }
  /* STRAIGHT, back hand (Jessie's clip A 7.5, 8.0; B 22.3): the long lunging one */
  blow('cross', .115, .36, { py: [[-.115, -.66], [-.06, -.30], [-.01, .28], [.05, .40], [.12, .30]], ty: [[-.115, -.22], [-.085, -.30], [-.03, .16], [.005, .42], [.06, .50], [.13, .30]], tp: [[-.115, -.10], [0, -.30], [.06, -.34], [.16, -.26]], sz: [[-.115, .05], [-.05, -.02], [0, -.17], [.05, -.21], [.18, -.12]], y: [[-.115, -.10], [0, -.12], [.06, -.135], [.2, -.1]],
    h: [[-.115, .17, 1.34, -.14], [-.078, .17, 1.37, -.17], [-.03, .10, 1.45, -.50], [0, .03, 1.47, -.79], [.026, .0, 1.46, -.93], [.065, .02, 1.43, -.84], [.15, .10, 1.36, -.46]], e: [[-.115, .5, -1, .3], [-.03, .8, -.7, .1], [0, .9, -.55, 0], [.08, .6, -.9, .1]],
    g: [[-.115, -.14, 1.34, -.46], [0, -.12, 1.37, -.30], [.08, -.12, 1.37, -.28], [.2, -.14, 1.34, -.38]], fs: [[-.115, 0], [-.10, .04], [-.02, .24], [.10, .24], [.26, 0]], hr: [[-.115, .16], [-.02, .62], [.06, .72], [.2, .3]], yr: [[-.115, 0], [-.01, .5], [.08, .55], [.24, 0]] });
  /* JAB, front hand: snaps out and back, a short step */
  blow('jab', .095, .27, { py: [[-.095, -.38], [-.01, -.56], [.05, -.58]], ty: [[-.095, -.06], [-.06, -.04], [0, -.36], [.03, -.38], [.1, -.22]], tp: [[-.095, -.15], [0, -.23], [.1, -.19]], sz: [[-.095, .015], [0, -.10], [.05, -.11]],
    g: [[-.095, -.15, 1.34, -.40], [-.068, -.15, 1.35, -.41], [-.025, -.09, 1.43, -.64], [0, -.03, 1.47, -.84], [.02, -.02, 1.47, -.945], [.05, -.04, 1.44, -.84], [.12, -.12, 1.36, -.54]], f: [[-.095, -.45, -1, .2], [0, -.9, -.6, 0], [.08, -.6, -1, .1]],
    h: [[-.095, .11, 1.33, -.25], [0, .10, 1.38, -.25], [.1, .10, 1.36, -.25]], fs: [[-.095, 0], [-.085, .02], [-.015, .14], [.08, .14], [.22, 0]], hr: [[-.095, .2], [0, .5], [.08, .42]] });
  /* HOOK, back hand (A 1.4): round and flat with the elbow up behind the fist, carried on across by its own weight */
  const HK = { h: [[-.13, .42, 1.34, -.04], [-.095, .46, 1.38, -.08], [-.045, .46, 1.45, -.36], [0, .11, 1.46, -.62], [.028, -.12, 1.44, -.63], [.075, -.29, 1.36, -.48], [.17, -.12, 1.28, -.33]], e: [[-.13, .8, -.7, .7], [-.05, 1, -.05, .5], [0, 1, .12, .25], [.05, .8, .05, .1], [.17, .6, -.8, .2]] };
  blow('hook', .13, .40, { ...HK, py: [[-.13, -.72], [-.07, -.36], [-.01, .30], [.07, .50], [.16, .36]], ty: [[-.13, -.30], [-.095, -.38], [-.035, .10], [.01, .44], [.08, .62], [.18, .38]], tp: [[-.13, -.10], [0, -.22], [.09, -.33], [.2, -.24]], tr: [[-.13, -.06], [.02, .10], [.12, .08]], sz: [[-.13, .05], [0, -.12], [.08, -.17], [.2, -.08]], sx: [[-.13, .03], [.03, -.05], [.15, -.04]], y: [[-.13, -.12], [0, -.10], [.08, -.13]],
    g: [[-.13, -.14, 1.36, -.42], [0, -.13, 1.40, -.27], [.12, -.13, 1.38, -.28]], fs: [[-.13, 0], [-.11, .04], [-.025, .19], [.12, .19], [.3, 0]], hr: [[-.13, .15], [-.01, .62], [.09, .72], [.24, .3]], yr: [[-.13, 0], [0, .6], [.1, .7], [.28, 0]] });
  /* HOOK, front hand: the weight sits on the front leg, then that hip snaps back and the foot turns with it */
  const left = K => { const o = {}; if (K.h) o.g = K.h.map(q => [q[0], -q[1], q[2], q[3]]); if (K.e) o.f = K.e.map(q => [q[0], -q[1], q[2], q[3]]); if (K.g) o.h = K.g.map(q => [q[0], -q[1], q[2], q[3]]); return o; };
  blow('hookL', .125, .36, { ...left({ h: HK.h.map(q => [q[0], q[1] * .9, q[2], q[3] - .03]), e: HK.e }), py: [[-.125, -.14], [-.06, -.40], [0, -.86], [.07, -1.0], [.15, -.8]], ty: [[-.125, .26], [-.09, .32], [-.03, -.02], [.01, -.38], [.08, -.52], [.17, -.32]], tp: [[-.125, -.18], [0, -.2], [.09, -.27]], tr: [[-.125, .08], [.02, -.08], [.12, -.05]], sx: [[-.125, -.06], [.05, .03], [.16, .02]], sz: [[-.125, -.05], [0, -.09], [.1, -.10]],
    h: [[-.125, .12, 1.36, -.28], [0, .12, 1.40, -.25], [.12, .12, 1.36, -.25]], hl: [[-.125, 0], [-.01, .5], [.08, .55], [.22, 0]], yl: [[-.125, 0], [0, -.65], [.08, -.75], [.26, 0]] });
  /* HAYMAKER (A 0.6): the arm comes from far behind, nearly straight, and the whole body goes with it; the miss would pull them round */
  const HM16 = { h: [[-.18, .44, 1.50, .22], [-.13, .52, 1.55, .20], [-.06, .56, 1.54, -.26], [0, .12, 1.47, -.72], [.035, -.18, 1.38, -.72], [.10, -.36, 1.12, -.50], [.22, -.18, 1.12, -.32]], e: [[-.18, 1, -.3, .5], [-.06, 1, .15, .6], [0, 1, .3, .2], [.06, .9, .2, 0], [.22, .6, -.8, .2]] };
  blow('haymaker', .18, .55, { ...HM16, py: [[-.18, -.90], [-.10, -.52], [-.02, .32], [.08, .66], [.2, .5]], ty: [[-.18, -.42], [-.13, -.55], [-.045, .06], [.01, .52], [.09, .82], [.22, .5]], tp: [[-.18, .06], [-.06, -.06], [.02, -.34], [.11, -.52], [.26, -.34]], tr: [[-.18, -.12], [.02, .16], [.14, .12]], sz: [[-.18, .10], [-.08, .02], [0, -.17], [.09, -.27], [.24, -.16]], sx: [[-.18, .04], [.05, -.08], [.2, -.05]], y: [[-.18, -.07], [0, -.13], [.1, -.18], [.26, -.13]],
    g: [[-.18, -.24, 1.42, -.50], [0, -.20, 1.34, -.26], [.12, -.24, 1.28, -.22], [.3, -.16, 1.3, -.38]], fs: [[-.18, 0], [-.15, .06], [-.03, .30], [.2, .30], [.42, 0]], hr: [[-.18, .06], [-.02, .7], [.1, .86], [.34, .3]], yr: [[-.18, -.1], [0, .7], [.12, .9], [.4, 0]] });
  blow('haymakerL', .17, .52, { ...left(HM16), py: [[-.17, .02], [-.09, -.26], [0, -.92], [.09, -1.2], [.2, -.9]], ty: [[-.17, .38], [-.12, .48], [-.04, .0], [.01, -.46], [.1, -.72], [.22, -.42]], tp: [[-.17, .04], [-.05, -.08], [.02, -.32], [.11, -.48], [.26, -.32]], tr: [[-.17, .12], [.02, -.14], [.14, -.1]], sz: [[-.17, .04], [0, -.15], [.1, -.22], [.24, -.12]], sx: [[-.17, -.06], [.06, .05], [.2, .03]], y: [[-.17, -.09], [.1, -.16], [.26, -.12]],
    h: [[-.17, .2, 1.40, -.36], [0, .18, 1.36, -.24], [.3, .13, 1.32, -.27]], fs: [[-.17, 0], [-.14, .04], [-.03, .20], [.18, .20], [.4, 0]], hl: [[-.17, .1], [0, .4], [.12, .5], [.34, 0]], yl: [[-.17, .1], [0, -.6], [.12, -.8], [.38, 0]] });
  /* UPPERCUT: sinks on the knees, and the legs send it up */
  const UP16 = { h: [[-.13, .22, 1.06, -.10], [-.085, .22, 1.02, -.15], [-.035, .15, 1.13, -.42], [0, .06, 1.43, -.56], [.03, .03, 1.62, -.54], [.09, .06, 1.60, -.42], [.18, .10, 1.40, -.30]], e: [[-.13, .4, -.6, 1], [0, .4, -1, .1], [.05, .5, -.9, -.3], [.18, .45, -1, .2]] };
  const UT = { tp: [[-.13, -.32], [-.07, -.30], [0, -.10], [.06, .02], [.18, -.10]], y: [[-.13, -.20], [-.08, -.21], [0, -.055], [.05, -.02], [.18, -.06]], pp: [[-.13, -.10], [.03, .02], [.18, -.02]] };
  blow('uppercut', .13, .38, { ...UP16, ...UT, py: [[-.13, -.74], [-.07, -.46], [0, .22], [.07, .34]], ty: [[-.13, -.26], [-.09, -.30], [0, .34], [.07, .42]], sz: [[-.13, .02], [0, -.12], [.06, -.14]], g: [[-.13, -.14, 1.30, -.42], [0, -.13, 1.36, -.30]], hr: [[-.13, .2], [0, .7], [.08, .78], [.24, .3]], yr: [[-.13, 0], [0, .5], [.1, .55]] });
  blow('uppercutL', .13, .36, { ...left(UP16), ...UT, py: [[-.13, -.16], [-.06, -.42], [0, -.80], [.07, -.88]], ty: [[-.13, .20], [-.09, .24], [0, -.28], [.07, -.36]], sz: [[-.13, -.04], [0, -.09], [.06, -.10]], sx: [[-.13, -.06], [.05, .02]], h: [[-.13, .12, 1.34, -.27], [0, .12, 1.38, -.25]], hl: [[-.13, 0], [0, .4], [.1, .4], [.24, 0]], yl: [[-.13, 0], [0, -.5], [.1, -.55], [.28, 0]] });
  /* TO THE BODY (A 9.9): goes down with the knees, the head off the line, the fist under the elbow */
  const BD = { y: [[-.125, -.20], [0, -.25], [.07, -.25], [.2, -.15]], tp: [[-.125, -.30], [0, -.42], [.08, -.45], [.2, -.28]] };
  const BH = { h: [[-.125, .24, 1.05, -.12], [-.085, .24, 1.05, -.16], [-.03, .16, 1.07, -.52], [0, .06, 1.08, -.80], [.028, .03, 1.08, -.90], [.07, .05, 1.08, -.80], [.17, .12, 1.18, -.42]], e: [[-.125, .6, -.6, .8], [0, .9, -.4, 0], [.1, .6, -.9, .1]] };
  blow('body', .125, .40, { ...BH, ...BD, py: [[-.125, -.68], [-.06, -.32], [0, .30], [.06, .40]], ty: [[-.125, -.24], [-.09, -.30], [0, .40], [.06, .48]], tr: [[-.125, 0], [0, .20], [.1, .18]], sx: [[-.125, 0], [0, -.09], [.12, -.07]], sz: [[-.125, .04], [0, -.15], [.06, -.18]], g: [[-.125, -.14, 1.30, -.42], [0, -.13, 1.28, -.28]], fs: [[-.125, 0], [-.11, .04], [-.02, .22], [.12, .22], [.3, 0]], hr: [[-.125, .2], [0, .8], [.1, .85]], yr: [[-.125, 0], [0, .5], [.1, .5]] });
  blow('bodyL', .12, .36, { ...left(BH), ...BD, py: [[-.12, -.24], [0, -.76], [.06, -.82]], ty: [[-.12, .14], [-.08, .16], [0, -.36], [.06, -.42]], tr: [[-.12, 0], [0, -.2], [.1, -.17]], sx: [[-.12, -.03], [0, .07], [.12, .05]], sz: [[-.12, 0], [0, -.13], [.06, -.15]], h: [[-.12, .12, 1.3, -.27], [0, .12, 1.3, -.25]], fs: [[-.12, 0], [-.10, .03], [-.02, .18], [.1, .18], [.28, 0]], hr: [[-.12, .2], [0, .55], [.1, .5]] });
  M.blows = B;

  /* ---------- one body in a fight ---------- */
  const ST = new Map(), ANON = make();
  function make() { return { X: Float64Array.from(G0), from: Float64Array.from(G0), name: '', last: 1e9, t: 0, dt: 0, kind: 0, w: 1, arms: 1, seen: 0, foot: [foot(), foot()], set: false, k: 1 }; }
  function foot() { return { x: 0, z: 0, a: 0, x0: 0, z0: 0, a0: 0, u: 1, d: .2 }; }
  function of(dn) { if (!dn || dn.uid == null) return ANON; let q = ST.get(dn.uid); if (!q) { if (ST.size > 40) for (const [k, v] of ST) if (performance.now() - v.seen > 4000) ST.delete(k); ST.set(dn.uid, q = make()); } return q; }
  function begin(q) { const n = performance.now(), gap = n - q.seen; q.seen = n; if (gap > 0) { q.dt = min(.05, gap / 1000); q.t += q.dt; } else q.dt = 0; if (gap > 450) { q.X.set(G0); q.set = false; q.name = ''; q.last = 1e9; } }
  /* seconds from the contact (minus = before), and how long this fighter winds up */
  const TM = { t: 0, wind: .4 }, WINDS = { jab: .35, strike: .55, heavy: .85 };
  function timing(o, k, b) { const s = o && o.player63 && !o.armsOnly63 && typeof CB !== 'undefined' && CB.swing; if (s) { TM.wind = s.wind; const r = max(.1, s.dur - s.wind); TM.t = s.t < s.wind ? s.t - s.wind : (s.t - s.wind) * max(1, b.E / r); return; }
    const F = o && o.fight; TM.wind = F && F.att && WINDS[F.att] || .5; TM.t = k < 1 ? (k - 1) * TM.wind : (k - 1) / .6 * max(.36, b.E); }
  function step(q, name, tau, wind) { const b = B[name], X = q.X, S = min(b.S, wind * .88), room = wind - S; if (q.name !== name || tau < q.last - .02) { q.from.set(X); q.name = name; q.last = tau; } q.last = max(q.last, tau);
    const far = clamp(room / .13, .22, 1), u = ss(0, min(room, .24), tau + wind), more = room > .24 ? ss(0, 1, (tau + wind - .24) / (room - .24)) : 1, T = tau < 0 ? tau * b.S / S : tau, out = 1 - ss(-b.S, -b.S * .25, T);
    for (let i = 0; i < NC; i++) { const c = b.c[i], g = G0[i]; if (!c) { X[i] = q.from[i] + (g - q.from[i]) * ss(-wind, min(0, -wind + .2), tau); continue; } const coil = c.v[0], start = g + (coil - g) * far; if (T <= -b.S) X[i] = q.from[i] + (start - q.from[i]) * u * (.86 + .14 * more); else X[i] = at(c, T) + (start - coil) * out; } }
  function rest(q) { q.name = ''; q.last = 1e9; const k = 1 - exp(-q.dt * 13); for (let i = 0; i < NC; i++) q.X[i] += (G0[i] - q.X[i]) * k; }
  function trunk(A, q, D, w) { const X = q.X, K = D && D.H ? D.H / 1.75 : 1, m = (a, b) => a + (b - a) * w; A.P0[0] += X[0] * K * w; A.P0[1] = m(A.P0[1], X[I.pp]); A.P0[2] = m(A.P0[2], X[1]); A.P0[3] = m(A.P0[3], 0); A.T1[0] = m(A.T1[0], X[3]); A.T1[1] = m(A.T1[1], X[2]); A.T1[2] = m(A.T1[2], X[4]);
    /* the eyes stay on the other one: the neck takes back what hips and chest turned, as far as a neck goes */
    A.H1[0] = m(A.H1[0], clamp(-(X[3] + X[I.pp]) * .72 + X[I.hp] - .06, -.6, .7)); A.H1[1] = m(A.H1[1], clamp(-(X[1] + X[2]) * .94, -1.15, 1.15)); A.H1[2] = m(A.H1[2], clamp(-X[4] * .7, -.4, .4)); }
  const LEFT = { hook: 'hookL', haymaker: 'haymakerL', uppercut: 'uppercutL', body: 'bodyL' };
  { const old = an119Apply; an119Apply = function (A, o, name, k, w, dn, D, mirror, parts) {
      if (!M.on || !A || (name !== 'guard' && !B[name])) return old.apply(this, arguments);
      try { const q = of(dn); if (!A.blow16) begin(q); A._an119w = 1; q.w = w; q.legs = parts !== 'upper' || name === 'guard'; q.arms = 1;
        if (name === 'guard') rest(q); else { const n = mirror && LEFT[name] || name; timing(o, k, B[n]); step(q, n, TM.t, TM.wind); }
        trunk(A, q, D, w); A.blow16 = q; if (o) { o._ly = 0; o._ry = 0; } M.stats.posed++; } catch (e) { M.err = e.message; return old.apply(this, arguments); } }; }
  /* a blow just taken throws the arms where the reaction wants them; the fists find their way back after it */
  { const old = an119React; an119React = function (A) { const r = old.apply(this, arguments); if (r && A.blow16) A.blow16.arms = 0; return r; }; }

  /* ---------- hands and feet, solved on the finished body ---------- */
  const V = new Float64Array(3), Q = new Float64Array(3);
  /* bone up with parent matrix P, joint offset up.t, next joints a (from L[i2]) and b: brings the end to world point V, the middle joint toward world direction Q */
  function limb(L, w, par, i1, i2, bx, by, bz, sign, longest) {
    const P = w[par], l1 = L[i1], l2 = L[i2], sc = hypot(P[0], P[1], P[2]) || 1, ax = l2[12], ay = l2[13], az = l2[14], jx = P[0] * l1[12] + P[4] * l1[13] + P[8] * l1[14] + P[12], jy = P[1] * l1[12] + P[5] * l1[13] + P[9] * l1[14] + P[13], jz = P[2] * l1[12] + P[6] * l1[13] + P[10] * l1[14] + P[14];
    const wx = (V[0] - jx) / sc / sc, wy = (V[1] - jy) / sc / sc, wz = (V[2] - jz) / sc / sc; let dx = P[0] * wx + P[1] * wy + P[2] * wz, dy = P[4] * wx + P[5] * wy + P[6] * wz, dz = P[8] * wx + P[9] * wy + P[10] * wz;
    const la = hypot(ax, ay, az), lb = hypot(bx, by, bz), far = (la + lb) * longest, near = abs(la - lb) + .03; let d = hypot(dx, dy, dz) || 1e-4; const over = d - far; if (d > far || d < near) { const k = clamp(d, near, far) / d; dx *= k; dy *= k; dz *= k; d *= k; }
    const p = ay * by + az * bz, q = az * by - ay * bz, C = (d * d - la * la - lb * lb) / 2 - ax * bx, s = atan2(q, p) + sign * acos(clamp(C / (hypot(p, q) || 1e-6), -1, 1)), c = cos(s), n = sin(s);
    const vx = ax + bx, vy = ay + by * c - bz * n, vz = az + by * n + bz * c, vl = hypot(vx, vy, vz) || 1;
    /* e: the limb as it is bent; f: the limb as it should lie */
    const e1x = vx / vl, e1y = vy / vl, e1z = vz / vl; let e2x = -e1z * e1x, e2y = -e1z * e1y, e2z = 1 - e1z * e1z; let g = 1 / (hypot(e2x, e2y, e2z) || 1); e2x *= g; e2y *= g; e2z *= g;
    const f1x = dx / d, f1y = dy / d, f1z = dz / d; let qx = P[0] * Q[0] + P[1] * Q[1] + P[2] * Q[2], qy = P[4] * Q[0] + P[5] * Q[1] + P[6] * Q[2], qz = P[8] * Q[0] + P[9] * Q[1] + P[10] * Q[2]; const o = qx * f1x + qy * f1y + qz * f1z; qx -= o * f1x; qy -= o * f1y; qz -= o * f1z; g = (sign > 0 ? 1 : -1) / (hypot(qx, qy, qz) || 1); qx *= g; qy *= g; qz *= g;
    const e3x = e1y * e2z - e1z * e2y, e3y = e1z * e2x - e1x * e2z, e3z = e1x * e2y - e1y * e2x, f3x = f1y * qz - f1z * qy, f3y = f1z * qx - f1x * qz, f3z = f1x * qy - f1y * qx;
    l1[0] = f1x * e1x + qx * e2x + f3x * e3x; l1[1] = f1y * e1x + qy * e2x + f3y * e3x; l1[2] = f1z * e1x + qz * e2x + f3z * e3x; l1[4] = f1x * e1y + qx * e2y + f3x * e3y; l1[5] = f1y * e1y + qy * e2y + f3y * e3y; l1[6] = f1z * e1y + qz * e2y + f3z * e3y; l1[8] = f1x * e1z + qx * e2z + f3x * e3z; l1[9] = f1y * e1z + qy * e2z + f3y * e3z; l1[10] = f1z * e1z + qz * e2z + f3z * e3z;
    l2[0] = 1; l2[1] = 0; l2[2] = 0; l2[4] = 0; l2[5] = c; l2[6] = n; l2[8] = 0; l2[9] = -n; l2[10] = c; return over; }
  let CUR = null;
  const world = (b, x, y, z) => { V[0] = b[0] * x + b[4] * y + b[8] * z + b[12]; V[1] = b[1] * x + b[5] * y + b[9] * z + b[13]; V[2] = b[2] * x + b[6] * y + b[10] * z + b[14]; };
  const aim = (b, x, y, z) => { Q[0] = b[0] * x + b[4] * y + b[8] * z; Q[1] = b[1] * x + b[5] * y + b[9] * z; Q[2] = b[2] * x + b[6] * y + b[10] * z; };
  function arm(L, w, base, K, X, side, amt, own) { const r = side > 0, i = r ? I.hx : I.gx, up = r ? 5 : 3, lo = r ? 6 : 4, tw = r ? 20 : 18, hd = r ? 21 : 19, t = L[tw], h = L[hd]; world(base, (X[i] + X[5] * .8) * K, (X[i + 1] + (own ? 0 : X[0] - GUARD.y)) * K, (X[i + 2] + (own ? 0 : X[6] + (X[3] - GUARD.tp) * .5)) * K);
    if (amt < 1) { const g = w[hd]; V[0] = g[12] + (V[0] - g[12]) * amt; V[1] = g[13] + (V[1] - g[13]) * amt; V[2] = g[14] + (V[2] - g[14]) * amt; }
    aim(base, X[i + 3], X[i + 4], X[i + 5]); limb(L, w, r ? 17 : 16, up, lo, t[12] + t[0] * h[12] + t[4] * h[13] + t[8] * h[14], t[13] + t[1] * h[12] + t[5] * h[13] + t[9] * h[14], t[14] + t[2] * h[12] + t[6] * h[13] + t[10] * h[14], 1, .992); }
  /* where the feet want to be, seen from the body: the left one leads */
  const SPOT = [[-.13, -.29, .10], [.16, .31, -.72]];
  function footwork(q, base, K, X) { const sc = hypot(base[0], base[1], base[2]) || 1, yaw = atan2(base[8], base[10]);
    for (let i = 0; i < 2; i++) { const f = q.foot[i], s = SPOT[i], lx = s[0] * K, lz = (s[1] - (i ? 0 : X[I.fs])) * K, tx = base[0] * lx + base[8] * lz + base[12], tz = base[2] * lx + base[10] * lz + base[14], ta = yaw + s[2];
      if (!q.set) { f.x = tx; f.z = tz; f.a = ta; f.u = 1; continue; }
      let da = ta - f.a; da -= Math.round(da / 6.283185) * 6.283185; const off = hypot(tx - f.x, tz - f.z);
      if (f.u < 1) { f.u = min(1, f.u + q.dt / f.d); const e = f.u * f.u * (3 - 2 * f.u); f.x = f.x0 + (tx - f.x0) * e; f.z = f.z0 + (tz - f.z0) * e; let a = ta - f.a0; a -= Math.round(a / 6.283185) * 6.283185; f.a = f.a0 + a * e; }
      else if (off > 1.6 || q.dt === 0 && off > .8) { f.x = tx; f.z = tz; f.a = ta; }
      else { const o = q.foot[1 - i], into = !i && q.name && X[I.fs] > .02 && q.last < 0; if ((into || off > .13 * K * sc || abs(da) > .5) && (o.u >= 1 || o.u > .55)) { f.x0 = f.x; f.z0 = f.z; f.a0 = f.a; f.u = 0; f.d = into ? max(.06, -q.last - .012) : clamp(.24 - off * .16, .12, .22); M.stats.steps++; } } }
    q.set = true; }
  const FR = new Float64Array(9);
  function leg(L, w, base, D, K, X, q, i) { const f = q.foot[i], th = i ? 9 : 7, sh = th + 1, ft = i ? 24 : 22, toe = ft + 1, sc = hypot(base[0], base[1], base[2]) || 1, O = rig97Origins(D), ank = O[ft][1] * sc, bl = L[toe], by = bl[13] * sc, bz = bl[14] * sc, air = f.u < 1 ? sin(f.u * 3.14159) : 0, k = L[sh], a = L[ft];
    const gy = rig97GroundY(f.x, f.z, base[13]), yw = f.a + X[i ? I.yr : I.yl], cy = cos(yw), sy = sin(yw); let heel = X[i ? I.hr : I.hl] * (1 - air * .6);
    for (let n = 0; n < 4; n++) { const c = cos(heel), s = sin(heel); /* turned about the ball of the foot, toes down by heel */
      const y1 = -(by * c + bz * s), z1 = -(-by * s + bz * c); V[0] = f.x + sy * (z1 + bz); V[2] = f.z + cy * (z1 + bz); V[1] = gy + ank + by + y1 + air * .055 * sc;
      Q[0] = -sy; Q[1] = 0; Q[2] = -cy; const over = limb(L, w, 0, th, sh, a[12], a[13], a[14], -1, .985); if (over <= .004 || heel > 1.0) break; heel += min(.25, over * 5); }
    hMul(w[th], w[0], L[th]); hMul(w[sh], w[th], L[sh]);
    /* the sole stays with the ground: the ankle takes back whatever the shin does */
    const c = cos(heel), s = sin(heel), W = w[sh], g = 1 / (hypot(W[0], W[1], W[2]) || 1); FR[0] = cy; FR[1] = 0; FR[2] = -sy; FR[3] = -sy * s; FR[4] = c; FR[5] = -cy * s; FR[6] = sy * c; FR[7] = s; FR[8] = cy * c;
    for (let j = 0; j < 3; j++) { const x = FR[j * 3], y = FR[j * 3 + 1], z = FR[j * 3 + 2]; a[j * 4] = (W[0] * x + W[1] * y + W[2] * z) * g; a[j * 4 + 1] = (W[4] * x + W[5] * y + W[6] * z) * g; a[j * 4 + 2] = (W[8] * x + W[9] * y + W[10] * z) * g; }
    const tb = (1 - air) * heel; bl[5] = cos(tb); bl[6] = sin(tb); bl[9] = -sin(tb); bl[10] = cos(tb); }
  function solve(L, w, base, D) { const q = CUR; if (!q) return; try { const K = D.H / 1.75, X = q.X;
      { /* the weight goes on to the front foot: the hips travel, the feet do not */ const bx = X[5] * K * q.w, bz = X[6] * K * q.w, x = base[0] * bx + base[8] * bz, z = base[2] * bx + base[10] * bz; L[0][12] += bx; L[0][14] += bz; for (let i = 0; i < 56; i++) if (w[i]) { w[i][12] += x; w[i][14] += z; } }
      q.k += ((q.arms ? 1 : 0) - q.k) * (1 - exp(-q.dt * (q.arms ? 11 : 60))); const l = q.name && (q.name === 'jab' || q.name.endsWith('L')); arm(L, w, base, K, X, 1, q.k * q.w, q.name && !l); arm(L, w, base, K, X, -1, q.k * q.w, l);
      if (q.legs) { footwork(q, base, K, X); leg(L, w, base, D, K, X, q, 0); leg(L, w, base, D, K, X, q, 1); } else q.set = false; } catch (e) { M.err = e.message; } }
  const NOPLANT = [0, 0];
  { const old = rig97Write; rig97Write = function (base, L, D, dn, o, A) { const q = A && A.blow16; if (!q || !M.on || o && (o.viewmodel63 || o.armsOnly63)) return old.apply(this, arguments);
      CUR = q; A.reach16 = solve; if (q.legs) A.plant = NOPLANT; try { return old.apply(this, arguments); } finally { CUR = null; } }; }
}
