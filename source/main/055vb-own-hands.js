/* =====================================================================================================================
   055vb OWNHANDS16: hands that belong to somebody.
   What: everybody wears one set of sculpted hands (055uz, 055va). Here one person's are told from another's: how thick, long and
   broad the fingers are, how far sinews, veins and knuckles stand out, spots, nails, sun on the back; and a list of what has
   happened to them, left and right apart: an old burn, ink, calluses, the band of a missing ring, two fingers lost.
   Why: Jessie, 24 and 25 Dec 2026: "Everybody should be a main character in their own way", "photorealism, not just realism".
   The crew's sheets give each of the seven something in the hands: Diego's three fingers on the left, Ines's burn, ink on
   the friar's and the doctor's middle finger, Gil's axe hands.
   How it is made:
     - shape: OWNHANDS16.tape() gives back a changed copy of the sculpt, same points and triangles, no new mesh. A lost finger is
       not cut off: its skin is drawn in over the end of what is left, as it was in healing, a little narrower toward the end,
       and moves with the bone that is still there.
     - skin: the list is painted ONCE, on the graphics chip, into two small pictures: what it does to the colour (and to the
       shine), and what stands up or is cracked. It takes the frames after the person is first seen near, a step a frame, and
       goes when the person goes. The hands' own program (055va) lays them over the common skin. A draw allocates nothing.
     - far off, and on the figure beyond 22 m, the same list tints the points, so a burn and three fingers read from there.
   Anybody may have such a list: a wound, dirt, ink, an heir. WHO below, or dna.hands16 = the same kind of object (it may be
   saved), or dna.handsAs16 = 'diego' (somebody else's hands: tests, the lab). add() puts one more thing on hands that are painted.
   A place on a hand is said as one would say it: ['index', 1.5, 90] is the index finger, halfway from its middle to its end joint
   (0 the knuckle, 1 middle joint, 2 end joint, 3 the tip), on the thumb's side (0 the back, 90 toward the thumb, 180 the palm
   side, 270 toward the little finger). ['back', across, down] and ['palm', across, down]: 0 at the index finger, 1 at the
   little one; 0 the wrist, 1 the knuckles; a fourth number turns it toward the thumb, in degrees. Widths and heights are in millimetres.
   Research, with what is sourced and what is guessed: docs/research/WORKING-HANDS.md. The hands themselves: docs/HANDS.md.
   Injury is shown as what it is: healed long ago, used every day, never lit or framed for its own sake.
   ===================================================================================================================== */
const OWNHANDS16 = (() => {
  const api = { on: true, err: null, painted: 0, freed: 0, ms: 0, live: 0 };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function fail(e) { if (!api.err) { api.err = String(e && e.stack || e).slice(0, 400); try { logErr(api.err, 'ownhands16'); } catch (_) {} } }

  /* ---------- whose hands ----------
     thick, long, broad: against the common hand. flesh: how full the fingers are between the joints (below 0: bony). knob: how big the joints and knuckles. sinew, vein, lines, age: 1 is the
     common hand for the first three; age puts fine crossed lines and thin skin on the back. sun: how much darker the back of the hand is than the wrist it grows out of. red: knuckles. spots: brown spots
     of sun and years. horn: callus where the fingers begin. crack: splits in it. grime: what stays in the lines however one washes. palm: how much yellower the inside is.
     nails: short (mm taken off), dirt, split, ridge, tone (yellow). rest: the shape the hands take when they do nothing. work: dust on them at any time. lost: which fingers end where. */
  const WHO = {
    /* 52, fisherman. "missing two fingers on the left hand, rope-burned palms" (cast.json). Which two: crew sheet, a choice made for his grip */
    'diego': {
      thick: 1.09, broad: 1.05, long: .97, flesh: .09, knob: .30, sinew: 1.0, vein: 1.15, lines: 1.25, age: .75, sun: .20, red: .45, spots: .60, horn: 1, crack: .75, grime: .85, palm: .5, work: .16, rest: ['half', .52],
      nails: { short: 1.6, dirt: .75, split: .8, ridge: .8, tone: .5 },
      lost: { left: [['little', 0], ['ring', 1]] },
      marks: [['rope', 'both', [['palm', -.10, .80], ['palm', .45, .74], ['palm', 1.12, .66]], 8], ['rope', 'both', [['palm', -.02, .56], ['palm', .5, .50], ['palm', 1.05, .44]], 6],
        ['dot', 'right', ['thumb', -.10, 170], 3.2], ['horn', 'both', ['thumb', 1.9, 150], 6], ['horn', 'left', ['middle', 1.45, 180], 5.5], ['horn', 'left', ['index', 1.45, 180], 5]]
    },
    /* 31, baker. "Strong forearms, a burn scar along one hand from a bakery oven" */
    'ines': {
      thick: 1.06, broad: 1.05, long: .99, flesh: .08, knob: .10, sinew: 1.15, vein: 1.2, lines: 1.1, age: .15, sun: .10, red: .95, spots: .10, horn: .35, crack: .30, grime: .10, palm: .15, rest: ['half', .22],
      nails: { short: 1.8, dirt: .06, split: .2, ridge: .1, tone: 0, flour: .7 },
      marks: [['burn', 'right', [['back', -.42, .78, 42], ['back', -.30, .64, 34], ['back', -.12, .47, 20], ['back', .07, .26, 6], ['back', .27, .03], ['back', .43, -.20]], 14],
        ['scar', 'left', [['thumb', 2.35, 205], ['thumb', 2.62, 160]], .9], ['crack', 'both', [['index', 1.02, 196], ['index', .98, 158]], .30], ['crack', 'right', [['thumb', 2.02, 150], ['thumb', 1.98, 200]], .28],
        ['horn', 'both', ['palm', -.35, .30], 13]]
    },
    /* 45, friar: "soft hands, ink on the right middle finger" */
    'fray-tomas': {
      thick: 1.05, broad: 1.03, long: .93, flesh: .17, knob: -.55, sinew: .35, vein: .45, lines: .8, age: .35, sun: .05, red: .15, spots: .12, horn: 0, crack: 0, grime: .04, palm: -.1, rest: ['cup', .35],
      nails: { short: .9, dirt: 0, split: 0, ridge: .3, tone: .05 },
      marks: [['horn', 'right', ['middle', 2.18, 78], 3.6], ['ink', 'right', [['middle', 2.02, 84], ['middle', 2.48, 66]], 6.5, .95], ['ink', 'right', [['middle', 2.60, 50], ['middle', 2.86, 70]], 4, .75], ['ink', 'right', [['index', 2.45, 200], ['index', 2.62, 215]], 3, .35], ['ink', 'right', ['thumb', 2.5, 170], 3.6, .28],
        ['nail', 'right', 'middle', [.36, .34, .44], .55], ['spotburn', 'left', ['back', .30, .56], 3.6]]
    },
    /* 46, doctor: "ink and herb stains". The cleanest hands on the ship */
    'samuel': {
      thick: .93, broad: .95, long: 1.06, flesh: .01, knob: .10, sinew: 1.55, vein: 1.15, lines: 1.05, age: .60, sun: .12, red: .30, spots: .16, horn: 0, crack: 0, grime: 0, palm: 0, rest: ['open', .30],
      nails: { short: 2.1, dirt: 0, split: 0, ridge: .5, tone: .1 },
      marks: [['ink', 'right', [['middle', 2.05, 80], ['middle', 2.42, 70]], 5.5, .75], ['ink', 'right', [['index', 2.55, 275], ['index', 2.70, 260]], 2.6, .3], ['nail', 'right', 'middle', [.55, .52, .58], .25],
        ['herb', 'right', ['thumb', 2.52, 180], 8, .85], ['herb', 'right', ['index', 2.55, 180], 7.5, .8], ['herb', 'right', ['middle', 2.62, 180], 7, .55], ['herb', 'left', ['thumb', 2.55, 185], 6, .35],
        ['nail', 'right', 'thumb', [.78, .72, .42], .35], ['nail', 'right', 'index', [.80, .75, .46], .30],
        ['spotburn', 'left', ['back', .42, .44], 4.6], ['blister', 'both', ['palm', .37, .98], 4.2], ['blister', 'right', ['palm', .70, .96], 3.8]]
    },
    /* 35, crossbowman. Long, bony, square nails; "calluses as above": the first joint of the right forefinger, the ball of the thumb */
    'arkaitz': {
      thick: 1.0, broad: 1.02, long: 1.05, flesh: .01, knob: .35, sinew: 1.45, vein: 1.25, lines: 1.15, age: .20, sun: .20, red: .35, spots: .08, horn: .45, crack: .15, grime: .30, palm: .2, rest: ['half', .25],
      nails: { short: 1.4, dirt: .30, split: .25, ridge: .3, tone: .1, square: 1 },
      marks: [['horn', 'right', [['index', 1.95, 184], ['index', 2.12, 176]], 6.5], ['horn', 'right', ['thumb', 2.35, 172], 7], ['horn', 'right', ['thumb', .55, 185], 9], ['horn', 'right', ['middle', 2.05, 180], 5],
        ['scar', 'left', [['back', -.10, .90], ['back', .16, 1.04]], 1.1], ['scar', 'left', [['back', .26, .93], ['back', .48, 1.03]], .9]]
    },
    /* 42, pilot and trader, well kept. The ring that is gone: a pale band and a waist in the skin */
    'battista': {
      thick: 1.10, broad: 1.09, long: .99, flesh: .11, knob: .15, sinew: .75, vein: .95, lines: 1.0, age: .30, sun: .24, red: .15, spots: .42, horn: .05, crack: 0, grime: 0, palm: .05, rest: null,
      nails: { short: .9, dirt: 0, split: 0, ridge: .15, tone: 0 },
      marks: [['ring', 'left', ['ring', .56], 4.6]]
    },
    /* 36, ship's carpenter: axe hands */
    'gil': {
      thick: 1.15, broad: 1.08, long: .98, flesh: .08, knob: .45, sinew: 1.1, vein: 1.2, lines: 1.3, age: .35, sun: .14, red: .65, spots: .20, horn: 1, crack: 1, grime: .80, palm: .45, rest: ['half', .40],
      nails: { short: 1.5, dirt: .70, split: .7, ridge: .6, tone: .3 },
      marks: [['horn', 'both', [['thumb', -.05, 215], ['palm', -.42, .72]], 9], ['horn', 'right', ['palm', .95, .42], 12], ['horn', 'right', [['index', .35, 170], ['index', .60, 170]], 6],
        ['crack', 'right', [['thumb', 2.30, 118], ['thumb', 2.55, 150]], .42], ['crack', 'right', [['index', 1.96, 160], ['index', 2.04, 208]], .38], ['crack', 'left', [['thumb', 2.05, 205], ['thumb', 2.18, 160]], .40],
        ['scar', 'left', [['back', -.18, .46], ['back', .10, .72]], 1.5], ['scar', 'left', [['index', .30, 20], ['index', .72, 60]], 1.1], ['nail', 'left', 'index', [.42, .30, .36], .45]]
    }
  };
  api.who = WHO;

  /* ---------- places on the sculpt, in its own rest position (metres; a right hand: the back is +x, the fingers point down, the thumb is at -z) ---------- */
  const FN = ['thumb', 'index', 'middle', 'ring', 'little'], J = BHANDS.layout({ H: 1.75, faR: .045 }, 1), AXIS = J.map(j => unit([j[3][0] - j[0][0], j[3][1] - j[0][1], j[3][2] - j[0][2]]));
  const BACK = J.map((_, f) => f ? [1, 0, 0] : unit([.424, .344, -.838])), SIDE = J.map((_, f) => cross(AXIS[f], BACK[f]).map(v => -v)), LEN = J.map(j => [0, 1, 2, 3].map(k => Math.hypot(j[k][0] - j[0][0], j[k][1] - j[0][1], j[k][2] - j[0][2])));
  const JOINT = new Float32Array(45); J.forEach((j, f) => { for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) JOINT[(f * 3 + k) * 3 + c] = j[k][c] + BACK[f][c] * .008; });
  function place(q) {
    const f = FN.indexOf(q[0]); if (f < 0) { const pal = q[0] === 'palm', u = q[1], z = J[1][0][2] + (J[4][0][2] - J[1][0][2]) * u, a = clamp(u, 0, 1) * 3, i = Math.min(2, a | 0), y = J[1 + i][0][1] + (J[2 + i][0][1] - J[1 + i][0][1]) * (a - i); const t = (q[3] || 0) * Math.PI / 180; return { p: [0, y * q[2], z], d: [(pal ? -1 : 1) * Math.cos(t), 0, -Math.sin(t)], r: pal ? .052 : .034 }; }
    const s = q[1], k = clamp(Math.floor(s), 0, 2), t = s - k, A = J[f][k], B = J[f][k + 1], a = (q[2] || 0) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a);
    return { p: [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * t), d: [0, 1, 2].map(i => BACK[f][i] * c + SIDE[f][i] * n), r: .017, f, s: LEN[f][k] + (LEN[f][k + 1] - LEN[f][k]) * t };
  }
  api.place = place;

  /* ---------- what can be on a hand: colour (powers of two against the skin's own), how much it stands up (mm), how it shines (below 0: more) ---------- */
  const KIND = {
    burn: { c: [.36, .45, .62], rim: [-.17, -.36, -.42], h: .10, g: -.26, soft: 1.5, noise: .30, grain: 420, pucker: .16 },        /* an old burn: paler, smooth, no hairs, brown at its edge, small folds across it */
    spotburn: { c: [.24, .30, .40], rim: [-.22, -.36, -.40], h: -.10, g: -.36, soft: .8, noise: .22, grain: 600, pucker: 0 },
    scar: { c: [.24, .33, .44], rim: [0, -.05, -.04], h: .13, g: -.24, soft: .5, noise: .25, grain: 900, pucker: 0 },
    rope: { c: [.22, .27, .32], rim: [-.08, -.17, -.22], h: .16, g: -.20, soft: 1.7, noise: .30, grain: 300, pucker: -.10 },       /* a line that ran: a smooth band, drawn along its length */
    horn: { c: [.13, .11, -.03], rim: [-.02, -.06, -.12], h: .34, g: -.10, soft: 1.9, noise: .30, grain: 340, pucker: 0 },          /* callus: yellower, thick, hard at its edge */
    ink: { c: [-1.05, -1.0, -.74], rim: [-.26, -.25, -.16], h: 0, g: .06, soft: 2.6, noise: 1.5, grain: 620, pucker: 0 },
    herb: { c: [-.24, -.16, -.74], rim: [-.16, -.12, -.40], h: 0, g: .03, soft: 2.4, noise: .65, grain: 520, pucker: 0 },
    blister: { c: [.10, -.12, -.10], rim: [.16, .14, .10], h: .20, g: -.22, soft: .9, noise: .15, grain: 500, pucker: 0 },
    dot: { c: [.16, .18, .20], rim: [-.18, -.26, -.26], h: -.38, g: -.18, soft: 1.0, noise: .2, grain: 700, pucker: .3 },
    crack: { c: [0, 0, 0], rim: [0, 0, 0], h: 0, g: 0, soft: .26, noise: 0, grain: 0, pucker: 0, crack: 1 },
    ring: { c: [.20, .27, .36], rim: [.02, .02, .03], h: -.30, g: -.05, soft: .8, noise: .10, grain: 500, pucker: 0, band: 1 },
    stump: { c: [.17, .19, .24], rim: [.0, .0, .0], h: 0, g: -.16, soft: 5, noise: .25, grain: 260, pucker: 0 },
    seam: { c: [.15, .20, .26], rim: [-.10, -.22, -.24], h: -.42, g: -.20, soft: .9, noise: .2, grain: 700, pucker: .42 },
    wound: { c: [-.10, -1.15, -1.10], rim: [.06, -.38, -.34], h: -.25, g: -.30, soft: .9, noise: .5, grain: 700, pucker: 0 },
    dirt: { c: [-.55, -.70, -.95], rim: [-.2, -.25, -.35], h: 0, g: .20, soft: 4, noise: .9, grain: 420, pucker: 0 }
  };
  api.kinds = KIND;
  const ROW = 24, MAXN = 28;   /* numbers a stroke; strokes a hand */
  const side = h => h === 'left' ? 0 : h === 'right' ? 1 : -1;
  function strokes(m, s, out) {
    const K = KIND[m[0]]; if (!K) return; const h = side(m[1]); if (h >= 0 && h !== s) return; const path = Array.isArray(m[2][0]) ? m[2] : [m[2]], w = m[3] / 2000, a = m[4] == null ? 1 : m[4], P = path.map(q => q.p ? q : place(q));
    for (let i = 0; i < Math.max(1, P.length - 1) && out.length < MAXN; i++) { const A = P[i], B = P[Math.min(i + 1, P.length - 1)], d = K.band ? AXIS[A.f] : unit([A.d[0] + B.d[0], A.d[1] + B.d[1], A.d[2] + B.d[2]]), v = new Float32Array(ROW);
      v.set([...A.p, w, ...B.p, K.soft / 1000, ...K.c.map(x => x * a), K.h * (a < 1 ? a : 1) / 2.2, ...d, K.g * a, ...K.rim.map(x => x * a), K.pucker, K.noise, K.grain, K.crack ? 2 : i < P.length - 2 ? 1 : 0, K.band ? -1 : Math.max(A.r, B.r)]); out.push(v); }
  }

  /* ---------- a person's list made ready: once ---------- */
  const ready = new Map(), loose = new WeakMap(); let count = 0;
  function make(o) {
    const q = Object.assign({ thick: 1, broad: 1, long: 1, flesh: 0, knob: 0, sinew: 1, vein: 1, lines: 1, age: 0, sun: 0, red: 0, spots: 0, horn: 0, crack: 0, grime: 0, palm: 0, work: null, rest: null }, o), S = { o, q, nails: Object.assign({ short: 0, dirt: 0, split: 0, ridge: 0, tone: 0, flour: 0, square: 0 }, o.nails), lost: [[], []], strokes: [[], []], tips: [[], []], made: {}, seed: 0, id: ++count };
    for (const [h, L] of Object.entries(o.lost || {})) for (const [n, at] of L) { const f = FN.indexOf(n); if (f > 0) S.lost[side(h)].push(stumpOf(f, clamp(at, 0, 2.4))); }
    for (let s = 0; s < 2; s++) {
      for (const L of S.lost[s]) { const e = L.end, d = AXIS[L.f], sd = SIDE[L.f], bk = BACK[L.f], P = t => [0, 1, 2].map(i => L.o[i] + d[i] * t), over = (x, y) => { const c = P(L.s1 - .004); return { p: c.map((v, i) => v + sd[i] * x + bk[i] * y), d, r: .024 }; };
        strokes(['stump', 'both', [{ p: P(L.s1 + .001), d, r: .024 }, { p: P(L.s1 + .001), d, r: .024 }], 2 * L.R * 1000], s, S.strokes[s]);
        strokes(['seam', 'both', [over(-L.R * .74, .0014), over(-L.R * .12, .0026), over(L.R * .66, .0010)], .9], s, S.strokes[s]); }   /* where the two edges met: a tucked line across the end, a little to the back */
      for (const m of o.marks || []) if (m[0] === 'nail') { if (side(m[1]) < 0 || side(m[1]) === s) S.tips[s].push({ f: FN.indexOf(m[2]), c: m[3], a: m[4] }); } else strokes(m, s, S.strokes[s]);
    }
    let h = 7; for (const c of JSON.stringify(o)) h = (h * 31 + c.charCodeAt(0)) % 9973; S.seed = h / 9973 * 40; return S;
  }
  /* dna, or nobody: asked every frame, so it only looks things up */
  api.of = function (dn) {
    if (!api.on || !dn) return null; const own = dn.hands16; if (own && typeof own === 'object') { let S = loose.get(own); if (S === undefined) { try { S = make(own); } catch (e) { fail(e); S = null; } loose.set(own, S); } return S; }
    const id = dn.handsAs16 || dn.castId; if (!id) return null; let S = ready.get(id); if (S === undefined) { const n = id.startsWith('crew.') ? id.slice(5) : id; S = null; if (Object.prototype.hasOwnProperty.call(WHO, n)) try { S = make(WHO[n]); } catch (e) { fail(e); } ready.set(id, S); } return S;
  };

  /* ---------- the end of a finger that is not all there ----------
     The bone ends at a joint (or within one); the skin of what is lost is folded in over it. s: metres from the knuckle along the finger. s1: where the end begins to round; cap: how long the round is. */
  function stumpOf(f, at) {
    const k = Math.min(2, Math.floor(at)), sj = LEN[f][k] + (LEN[f][k + 1] - LEN[f][k]) * (at - k), base = at < .25, R = [0, .0090, .0092, .0088, .0080][f] * (base ? 1.12 : 1), cap = base ? .0225 : .0105, end = sj + (base ? .0088 : .0072), s1 = end - cap;
    return { f, at, k, base, sj, R, cap, end, s1, stay: base ? .0015 : s1, turn: base ? Math.asin((.0015 - s1) / cap) : 0, o: J[f][0], tip: LEN[f][3] + .0022 };
  }
  const weld = new WeakMap();   /* points of the sculpt that lie on one another (the edges of its picture): one normal for them */
  function welds(T) { let w = weld.get(T); if (w) return w; const m = new Map(), id = new Uint16Array(T.n); for (let i = 0; i < T.n; i++) { const k = Math.round(T.P[i * 3] * 1e5) + '/' + Math.round(T.P[i * 3 + 1] * 1e5) + '/' + Math.round(T.P[i * 3 + 2] * 1e5); let j = m.get(k); if (j === undefined) m.set(k, j = i); id[i] = j; } weld.set(T, id); return id; }
  function some(F, id, f) { const L = []; for (let t = 0; t < F.length; t += 3) if (f(id[F[t]]) || f(id[F[t + 1]]) || f(id[F[t + 2]])) L.push(F[t], F[t + 1], F[t + 2]); return L; }
  function normals(T, P, id, F = T.F) { const N = new Float32Array(T.n * 3); for (let t = 0; t < F.length; t += 3) { const a = id[F[t]] * 3, b = id[F[t + 1]] * 3, c = id[F[t + 2]] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const j of [a, b, c]) { N[j] += x; N[j + 1] += y; N[j + 2] += z; } }
    for (let i = 0; i < T.n; i++) { const j = id[i] * 3; if (id[i] === i) { const l = Math.hypot(N[j], N[j + 1], N[j + 2]) || 1; N[j] /= l; N[j + 1] /= l; N[j + 2] /= l; } } return N; }

  /* one hand of theirs, from the common sculpt (T: 055v's tape). Points, normals and bones are new; the rest is shared. X: where each point lies for the painter, on the common hand, with the stumps closed.
     base: how many of the points are skin (the plates of the nails come after them) */
  /* made ready while the person's files are still coming in, one a picture, so nothing stops when they are first drawn */
  api.prepare = async function (name, sex, frame) { const S = api.of({ castId: 'crew.' + name }); if (!S) return; try { for (let l = 0; l < 2; l++) for (let s = 0; s < 2; s++) { const T = BHANDS.tape(sex, l); if (!T) return; S.made[sex + l + s] = shape(S, T, sex, l, s); await frame(); } } catch (e) { fail(e); } };
  api.tape = function (S, T, sex, lod, s) { const k = sex + lod + s, r = S.made[k]; if (r) { delete S.made[k]; return r; } return shape(S, T, sex, lod, s); };
  function shape(S, T, sex, lod, s) {
    const q = S.q, n = T.n, D = typeof HAND_MESH_DATA !== 'undefined' && HAND_MESH_DATA[sex][lod], skin = D && D.base ? D.base[0] : n, X = Float32Array.from(T.P), P = new Float32Array(n * 3), b = Uint8Array.from(T.b), b2 = Uint8Array.from(T.b2), w = Float32Array.from(T.w), St = new Uint8Array(n), C = Float32Array.from(T.C), id = welds(T);
    /* 1. the stumps, in the common hand's place */
    for (const L of S.lost[s]) {
      const lo = 2 + L.f * 3, RS = new Float32Array(24), a = AXIS[L.f], Bk = BACK[L.f], Sd = SIDE[L.f], ref = L.base ? -.002 : L.s1, wide = L.base ? .004 : .0032, Rl = L.base ? new Float32Array(n) : null, Fo = new Float32Array(n);
      for (let i = 0; i < skin; i++) { const x = T.P[i * 3] - L.o[0], y = T.P[i * 3 + 1] - L.o[1], z = T.P[i * 3 + 2] - L.o[2], g = x * a[0] + y * a[1] + z * a[2]; if (Math.abs(g - ref) > wide || (T.b[i] < lo || T.b[i] > lo + 2) && (T.b2[i] < lo || T.b2[i] > lo + 2)) continue; const u = x * Bk[0] + y * Bk[1] + z * Bk[2], v = x * Sd[0] + y * Sd[1] + z * Sd[2], r = Math.hypot(u, v), k = Math.floor((Math.atan2(v, u) / (Math.PI * 2) + 1) % 1 * 24); RS[k] = Math.max(RS[k], r); }
      const RR = RS.slice(); for (let k = 0; k < 24; k++) { let m = 0, c = 0; for (let j = -2; j < 3; j++) { const v = RR[(k + j + 24) % 24]; if (v) { m += v * (3 - Math.abs(j)); c += 3 - Math.abs(j); } } RS[k] = c ? m / c : L.R; }
      const round = (u, v) => { const A = (Math.atan2(v, u) / (Math.PI * 2) + 1) % 1 * 24 - .5 + 24, i = Math.floor(A), t = A - i; return (RS[i % 24] * (1 - t) + RS[(i + 1) % 24] * t) * (L.base ? 1 : .985); };
      for (let i = 0; i < n; i++) {
        const mine = T.b[i] >= lo && T.b[i] <= lo + 2 || T.b2[i] >= lo && T.b2[i] <= lo + 2 && T.w[i] > .02, x = T.P[i * 3] - L.o[0], y = T.P[i * 3 + 1] - L.o[1], z = T.P[i * 3 + 2] - L.o[2], g = x * a[0] + y * a[1] + z * a[2], u = x * Bk[0] + y * Bk[1] + z * Bk[2], v = x * Sd[0] + y * Sd[1] + z * Sd[2];
        /* whose skin it is: its own finger's; and at the root, where two fingers share a web, by how far toward this one it lies */
        const hers = (T.b[i] >= lo && T.b[i] <= lo + 2 ? 1 - T.w[i] : 0) + (T.b2[i] >= lo && T.b2[i] <= lo + 2 ? T.w[i] : 0), part = !L.base ? mine && g > L.s1 - .017 ? 1 : 0 : g < L.s1 ? 0 : Math.max((L.f === 4 ? sm(.0135, .0225, T.P[i * 3 + 2]) : hers) * (1 - sm(.012, .018, g)), sm(.15, .7, hers) * sm(.006, .016, g));
        if (Rl && i < skin && g > -.004) Rl[i] = sm(-.003, .005, v) * sm(-.004, .003, g) * sm(-.0205, -.0165, -v) * (hers > .05 ? 1 : L.f === 4 && T.P[i * 3 + 2] > .0095 ? 1 - sm(.034, .048, g) : 0); if (part <= 0) continue;
        const cone = L.base ? 0 : .10 * sm(L.s1 - .016, L.s1, g), over = (g - L.s1) / (L.tip - L.s1); let u1 = u * (1 - cone), v1 = v * (1 - cone), g1 = g;
        if (over > 0) { const th = !L.base ? Math.pow(clamp(over, 0, 1), .92) * Math.PI / 2 : g < L.stay ? Math.asin((g - L.s1) / L.cap) : L.turn + (Math.PI / 2 - L.turn) * Math.pow(clamp((g - L.stay) / (L.tip - L.stay), 0, 1), .8), sn = Math.sin(th), pr = Math.pow(1 - Math.pow(sn, 2.25), 1 / 2.25), r = Math.hypot(u, v) || 1e-6, R1 = round(u, v) * (1 - cone) * pr, k = L.base ? sm(L.s1 + .004, L.stay + .004, g) : sm(0, .10, over), rr = r * (1 - cone) * Math.min(1, pr + .02); g1 = L.s1 + L.cap * sn; const r1 = (rr + (R1 - rr) * k) * (i >= skin ? .72 : 1); u1 = u / r * r1; v1 = v / r * r1;
          g1 -= (L.base ? .0004 : .0008) * Math.exp(-Math.pow((u1 - .0022) / .0016, 2)) * sm(.55, .85, sn) * (i >= skin ? 4 : 1);   /* the tucked line */
          if (i >= skin) g1 -= .003; }
        else if (i >= skin) continue;
        for (let c = 0; c < 3; c++) { const to = L.o[c] + a[c] * g1 + Bk[c] * u1 + Sd[c] * v1; X[i * 3 + c] = T.P[i * 3 + c] + (to - T.P[i * 3 + c]) * part; }
        Fo[i] = Math.max(Fo[i], part * sm(-.10, .12, over));
        if (part > .5) { const keep = L.base ? 1 : lo + L.k - 1; St[i] = Math.round(255 * sm(-.35, .10, over)); if (L.base) { b[i] = b2[i] = 1; w[i] = 0; } else { if (b[i] > keep && b[i] <= lo + 2) b[i] = keep; if (b2[i] > keep && b2[i] <= lo + 2) b2[i] = keep; if (b[i] === b2[i]) w[i] = 0; else if (g > L.s1 - .008) { const own = b[i] === keep ? 1 - w[i] : w[i]; if (own > .5) { b[i] = b2[i] = keep; w[i] = 0; } } }
          if (over > 0) { C[i * 4 + 2] = 0; C[i * 4 + 1] = .5; C[i * 4] *= .7; } }
      }
      { const F = some(T.F, id, i => Fo[i] > 0), sum = new Float32Array(n * 3), cnt = new Uint16Array(n); for (let r = 0; r < 4; r++) { sum.fill(0); cnt.fill(0); for (let t = 0; t < F.length; t += 3) for (let k = 0; k < 3; k++) { const a = id[F[t + k]], c0 = id[F[t + (k + 1) % 3]]; for (let c = 0; c < 3; c++) { sum[a * 3 + c] += X[c0 * 3 + c]; sum[c0 * 3 + c] += X[a * 3 + c]; } cnt[a]++; cnt[c0]++; }
        for (let i = 0; i < skin; i++) { const j = id[i]; if (i === j && Fo[i] > 0 && cnt[i]) for (let c = 0; c < 3; c++) X[i * 3 + c] += (sum[i * 3 + c] / cnt[i] - X[i * 3 + c]) * Fo[i] * .5; } for (let i = 0; i < skin; i++) if (id[i] !== i && Fo[i] > 0) for (let c = 0; c < 3; c++) X[i * 3 + c] = X[id[i] * 3 + c]; } }   /* a last light settling of all that was folded */
      /* the web beside a finger that is gone runs down from its neighbour in one slope: let the skin settle between the two */
      if (Rl) { const F = some(T.F, id, i => Rl[i] > 0), sum = new Float32Array(n * 3), cnt = new Float32Array(n); for (let r = 0; r < 30; r++) { sum.fill(0); cnt.fill(0); for (let t = 0; t < F.length; t += 3) for (let k = 0; k < 3; k++) { const a = id[F[t + k]], b_ = id[F[t + (k + 1) % 3]]; if (Rl[a] > 0) { for (let c = 0; c < 3; c++) sum[a * 3 + c] += X[b_ * 3 + c]; cnt[a]++; } if (Rl[b_] > 0) { for (let c = 0; c < 3; c++) sum[b_ * 3 + c] += X[a * 3 + c]; cnt[b_]++; } }
        for (let i = 0; i < n; i++) { const j = id[i]; if (Rl[j] > 0 && cnt[j]) for (let c = 0; c < 3; c++) X[i * 3 + c] = X[j * 3 + c] + (sum[j * 3 + c] / cnt[j] - X[j * 3 + c]) * Rl[j] * (i === j ? .7 : 0); } for (let i = 0; i < n; i++) if (id[i] !== i) for (let c = 0; c < 3; c++) X[i * 3 + c] = X[id[i] * 3 + c]; } }
    }
    /* nothing follows a finger that is gone: at its root, where part of the skin stays as it was, some points still hung on its bones, and the game goes on bending those with the rest of the hand */
    for (const L of S.lost[s]) if (L.base) { const lo = 2 + L.f * 3; for (let i = 0; i < n; i++) { if (b[i] >= lo && b[i] <= lo + 2) b[i] = 1; if (b2[i] >= lo && b2[i] <= lo + 2) b2[i] = 1; if (b[i] === b2[i]) w[i] = 0; } }
    /* and it bends in one slope: between the hand and the neighbour's first bone the share changes little by little, or the skin there breaks into points when that finger closes */
    for (const L of S.lost[s]) if (L.base && L.f > 1) { const rb = 2 + (L.f - 1) * 3, only = i => (b[i] === 1 || b[i] === rb) && (b2[i] === 1 || b2[i] === rb || w[i] < .004), r = new Float32Array(n), on = new Uint8Array(n); for (let i = 0; i < skin; i++) { if (!only(i)) continue; r[i] = (b[i] === rb ? 1 - w[i] : 0) + (b2[i] === rb ? w[i] : 0); if (id[i] !== i) continue; const x = X[i * 3] - L.o[0], y = X[i * 3 + 1] - L.o[1], z = X[i * 3 + 2] - L.o[2]; if (Math.hypot(x, y, z) < .034 && T.P[i * 3 + 2] > J[L.f - 1][0][2] + .001) on[i] = 1; }
      const F = some(T.F, id, i => on[i]), sum = new Float32Array(n), cnt = new Uint16Array(n); for (let q = 0; q < 14; q++) { sum.fill(0); cnt.fill(0); for (let t = 0; t < F.length; t += 3) for (let k = 0; k < 3; k++) { const a = id[F[t + k]], c0 = id[F[t + (k + 1) % 3]]; if (only(a) && only(c0)) { sum[a] += r[c0]; sum[c0] += r[a]; cnt[a]++; cnt[c0]++; } } for (let i = 0; i < skin; i++) if (on[i] && cnt[i]) r[i] += (sum[i] / cnt[i] - r[i]) * .8; }
      for (let i = 0; i < skin; i++) if (on[id[i]] && only(i)) { b[i] = 1; b2[i] = rb; w[i] = r[id[i]]; } }
    /* a crease where folded skin lies on itself, out in the open: smoothed until no triangle looks another way than the skin round it */
    if (S.lost[s].length) { const F = some(T.F, id, i => i < skin && S.lost[s].some(L => Math.hypot(X[i * 3] - L.o[0], X[i * 3 + 1] - L.o[1], X[i * 3 + 2] - L.o[2]) < .050)), sum = new Float32Array(n * 3), cnt = new Uint16Array(n), hot = new Float32Array(n), here = B => B < 2 || S.lost[s].some(L => (B - 2) / 3 >> 0 === L.f); for (let r = 0; r < 12; r++) { const Nn = normals(T, X, id, F); let more = 0; hot.fill(0);
        for (let t = 0; t < F.length; t += 3) { const p = id[F[t]], q = id[F[t + 1]], k = id[F[t + 2]]; if (p >= skin || !here(T.b[p]) || !here(T.b2[p]) || !here(T.b[q]) || !here(T.b2[q])) continue; let mid = 0; for (const L of S.lost[s]) { const x = X[p * 3] - L.o[0], y = X[p * 3 + 1] - L.o[1], z = X[p * 3 + 2] - L.o[2], a = AXIS[L.f], g = x * a[0] + y * a[1] + z * a[2]; if (g > .006 && Math.hypot(x - a[0] * g, y - a[1] * g, z - a[2] * g) < .013) mid = 1; } if (!mid) continue;
          const ux = X[q * 3] - X[p * 3], uy = X[q * 3 + 1] - X[p * 3 + 1], uz = X[q * 3 + 2] - X[p * 3 + 2], vx = X[k * 3] - X[p * 3], vy = X[k * 3 + 1] - X[p * 3 + 1], vz = X[k * 3 + 2] - X[p * 3 + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; let d = 1; for (const j of [p, q, k]) d = Math.min(d, (x * Nn[j * 3] + y * Nn[j * 3 + 1] + z * Nn[j * 3 + 2]) / l); if (d < .55) { hot[p] = hot[q] = hot[k] = 1; more++; } }
        if (!more) break; sum.fill(0); cnt.fill(0); for (let t = 0; t < F.length; t += 3) for (let k = 0; k < 3; k++) { const a = id[F[t + k]], c0 = id[F[t + (k + 1) % 3]]; for (let c = 0; c < 3; c++) { sum[a * 3 + c] += X[c0 * 3 + c]; sum[c0 * 3 + c] += X[a * 3 + c]; } cnt[a]++; cnt[c0]++; }
        for (let i = 0; i < skin; i++) if (id[i] === i && hot[i] && cnt[i]) for (let c = 0; c < 3; c++) X[i * 3 + c] += (sum[i * 3 + c] / cnt[i] - X[i * 3 + c]) * .7; for (let i = 0; i < skin; i++) if (id[i] !== i && hot[id[i]]) for (let c = 0; c < 3; c++) X[i * 3 + c] = X[id[i] * 3 + c]; } }
    /* 2. their own build: fullness, joints, sinews, knuckles, hollows; and nails cut short */
    for (let i = 0; i < n; i++) {
      const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2]; let px = x, py = y, pz = z; const B = b[i] > 1 ? b[i] : b2[i] > 1 ? b2[i] : 0;
      for (let e = 0; e < 2; e++) { const Q = e ? b2[i] : b[i], share = e ? w[i] : 1 - w[i]; if (Q < 2 || share < .004) continue;   /* a point between two fingers belongs to both: it goes half with each */
        const f = (Q - 2) / 3 | 0, o = J[f][0], a = AXIS[f], g = (x - o[0]) * a[0] + (y - o[1]) * a[1] + (z - o[2]) * a[2], kn = Math.exp(-Math.pow((g - LEN[f][1]) / .0062, 2)), en = Math.exp(-Math.pow((g - LEN[f][2]) / .0052, 2)), shaft = (1 - Math.max(kn, en)) * sm(.004, .016, g) * (1 - .7 * sm(LEN[f][2], LEN[f][3], g));
        const k = ((q.thick - 1) * (f ? sm(-.004, .016, g) : sm(-.004, .030, g)) + q.flesh * shaft + q.knob * (.055 * kn + .045 * en)) * share, cx = o[0] + a[0] * g, cy = o[1] + a[1] * g, cz = o[2] + a[2] * g; const sd = SIDE[f], v = (x - cx) * sd[0] + (y - cy) * sd[1] + (z - cz) * sd[2], web = f && (v > 0 ? f > 1 : f < 4) ? k * (1 - sm(.012, .030, g)) : 0; px += (x - cx) * k - sd[0] * v * web; py += (y - cy) * k - sd[1] * v * web; pz += (z - cz) * k - sd[2] * v * web;   // in the web two fingers share a wall: no thicker toward the neighbour there
        if (q.long !== 1) { const L = (g - LEN[f][(Q - 2) % 3]) * share * (q.long - 1); px += a[0] * L; py += a[1] * L; pz += a[2] * L; } }   // from its own joint: the joints themselves move in the layout (finger16)
      const back = sm(.25, .75, T.N[i * 3]); if (back > 0 && y < -.006) { let r = 0, h = 0, kn = 0; for (let f = 1; f < 5; f++) { const o = J[f][0], t = clamp(y / o[1], 0, 1.05), zc = o[2] * (.38 + .62 * t), e = (z - zc) / .0027; r += Math.exp(-e * e); if (f < 4) { const o1 = J[f + 1][0], zm = (o[2] + o1[2]) / 2 * (.38 + .62 * t); h += Math.exp(-Math.pow((z - zm) / .0034, 2)); } const dy = y - o[1], dz = z - o[2]; kn += Math.exp(-(dy * dy + dz * dz) / (.0074 * .0074)); }
        const run = sm(-.010, -.030, y) * sm(-.098, -.074, y); px += back * (((q.sinew - 1) * .00062 * r - (Math.max(0, q.sinew - .9) * .00055 + Math.max(0, -q.flesh) * .004) * h + Math.max(0, q.flesh) * .004 * h) * run + q.knob * .0011 * kn); }
      if (i >= skin && T.UV) { const v = T.UV[i * 2 + 1] / 65535, e = sm(.045, .094, v) * S.nails.short / 1000, f = B ? (B - 2) / 3 | 0 : 1, a = AXIS[f]; px -= a[0] * e; py -= a[1] * e; pz -= a[2] * e; if (S.nails.square) { const u = (T.UV[i * 2] / 65535 - .886) / .045, c = sm(.7, 1, Math.abs(u)) * sm(.070, .094, v) * .0011; px += a[0] * c; py += a[1] * c; pz += a[2] * c; } }
      P[i * 3] = px; P[i * 3 + 1] = py; P[i * 3 + 2] = pz;
    }
    /* 3. the light on it: the sculpt's own normals, turned by as much as the shape has turned */
    const A = normals(T, T.P, id), Z = normals(T, P, id), N = Float32Array.from(T.N);
    for (let i = 0; i < n; i++) { const j = id[i] * 3, t = i < skin && S.lost[s].length ? Math.max(St[i] / 255, clamp(Math.hypot(X[i * 3] - T.P[i * 3], X[i * 3 + 1] - T.P[i * 3 + 1], X[i * 3 + 2] - T.P[i * 3 + 2]) / .003, 0, 1)) : 0; let x = N[i * 3] + Z[j] - A[j], y = N[i * 3 + 1] + Z[j + 1] - A[j + 1], z = N[i * 3 + 2] + Z[j + 2] - A[j + 2]; if (t > 0) { const k = sm(0, .5, t); x += (Z[j] - x) * k; y += (Z[j + 1] - y) * k; z += (Z[j + 2] - z) * k; } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
    return { n, t: T.t, P, UV: T.UV, F: T.F, N, C, b, b2, w, X, St, skin };
  }

  /* the same list, on one point of a hand without a picture (from 5 m on, and the figure beyond 22 m) */
  const V3 = [0, 0, 0], SUN = [-.62, -.76, -.97];
  function reach(v, x, y, z, nx, ny, nz) {
    const A = v, dx = v[12], dy = v[13], dz = v[14]; let qx = x - A[0], qy = y - A[1], qz = z - A[2], bx = v[4] - A[0], by = v[5] - A[1], bz = v[6] - A[2]; const far = v[23];
    if (far < 0) { const d = qx * dx + qy * dy + qz * dz; return Math.hypot(qx - dx * d, qy - dy * d, qz - dz * d) > .0145 ? 9 : Math.abs(d); }
    const dep = qx * dx + qy * dy + qz * dz, bd = bx * dx + by * dy + bz * dz; if (dep < -.003 || dep > far || nx * dx + ny * dy + nz * dz < .12) return 9; qx -= dx * dep; qy -= dy * dep; qz -= dz * dep; bx -= dx * bd; by -= dy * bd; bz -= dz * bd;
    const l = bx * bx + by * by + bz * bz, t = l > 1e-10 ? clamp((qx * bx + qy * by + qz * bz) / l, 0, 1) : 0; return Math.hypot(qx - bx * t, qy - by * t, qz - bz * t);
  }
  api.tint = function (S, T, i, s, c) {
    const x = T.X[i * 3], y = T.X[i * 3 + 1], z = T.X[i * 3 + 2], pal = clamp(T.C[i * 4] * 1.1, 0, 1), f0 = sm(.004, -.028, y); V3[0] = V3[1] = V3[2] = 0; for (let k = 0; k < 3; k++) V3[k] += S.q.sun * SUN[k] * (1 - pal * 1.54) * f0;
    for (let j = 0; j < 15; j += 1) { const d = (x - JOINT[j * 3]) ** 2 + (y - JOINT[j * 3 + 1]) ** 2 + (z - JOINT[j * 3 + 2]) ** 2, r = Math.exp(-d / 5e-5) * S.q.red * (1 - pal); V3[0] += .05 * r; V3[1] -= .16 * r; V3[2] -= .11 * r; }
    let near = 9; for (const v of S.strokes[s]) { if (v[22] > 1.5) continue; near = Math.min(near, reach(v, x, y, z, T.N[i * 3], T.N[i * 3 + 1], T.N[i * 3 + 2])); if (v[22] > .5) continue; const wide = Math.max(v[7], .002), a = 1 - sm(v[3] - wide, v[3] + wide, near); near = 9; if (a > 0) for (let k = 0; k < 3; k++) V3[k] += v[8 + k] * a; }
    for (let k = 0; k < 3; k++) c[k] *= Math.pow(2, V3[k]); return c;
  };
  /* a nail that is unlike the others: its own colour, laid over the common one ([colour against the nail's, how much]) */
  api.nail = function (S, T, i, s, c) { if (i < T.skin || !S.tips[s].length) return 0; const B = T.b[i] > 1 ? T.b[i] : T.b2[i], f = (B - 2) / 3 | 0; for (const q of S.tips[s]) if (q.f === f) { for (let k = 0; k < 3; k++) c[k] = q.c[k]; return q.a; } return 0; };

  /* ---------- the painter ---------- */
  const NOISE = `float oH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float oN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(oH(i),oH(i+vec3(1.,0.,0.)),f.x),mix(oH(i+vec3(0.,1.,0.)),oH(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(oH(i+vec3(0.,0.,1.)),oH(i+vec3(1.,0.,1.)),f.x),mix(oH(i+vec3(0.,1.,1.)),oH(i+1.),f.x),f.y),f.z);}
 float oF(vec3 p){return oN(p)*.56+oN(p*2.13+7.)*.29+oN(p*4.4+3.)*.15;}
 float oR(vec3 p){return 1.-abs(oN(p)*2.-1.);}
 // brown spots: one in some of the cells, each with a ragged edge
 float oS(vec3 p,float cell,float many){vec3 q=p/cell,i=floor(q);float s=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 c=i+vec3(float(x),float(y),float(z));float h=oH(c+3.7);if(h<many){vec3 o=c+.25+.5*vec3(oH(c+11.),oH(c+23.),oH(c+41.));float r=.10+.26*oH(c+57.);s=max(s,(1.-smoothstep(r*.55,r,length(q-o)+.10*(oN(p*1100.)-.5)))*(.45+.55*oH(c+71.)));}}return s;}`;
  const PV = `precision highp float;attribute vec3 kP,kN;attribute vec2 kU;varying vec3 vX,vNn;varying vec2 vUv;void main(){vX=kP;vNn=kN;vUv=kU;gl_Position=vec4(kU*2.-1.,0.,1.);}`;
  const PF = n => `precision highp float;uniform sampler2D uBase;uniform vec4 uK[${n * 6}];uniform vec4 uA,uB,uC,uE,uNl;uniform vec3 uJ[15];uniform float uWhat,uPlate;varying vec3 vX,vNn;varying vec2 vUv;
 ${NOISE}
 float st(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}   // either way round
 vec3 lc=vec3(0.);float shn=0.,H=0.,ck=0.,flat_=0.;
 float tie(float y){return st(.004,-.028,y);}
 void main(){vec3 p=vX,n=normalize(vNn);vec4 m=texture2D(uBase,vUv,-1.),mb=texture2D(uBase,vUv,2.);float g=m.g,pal=st(.56,.86,mb.r),bk=1.-pal,f0=tie(p.y),big=oF(p*110.+uC.w),mid=oF(p*420.+uC.w*2.);
 if(uPlate>.5){ // the plate of a nail: v runs from its root to its free edge
  vec2 q=vec2((vUv.x-.841)/.090,(vUv.y-.004)/.090);float e=st(.70,.84,q.y+.05*(oN(vec3(q.x*9.,1.,uC.w))-.5)),sd_=st(.36,.49,abs(q.x-.5)),rd=oN(vec3(q.x*34.,q.y*1.6,uC.w));
  lc+=uNl.x*(e*vec3(-1.15,-1.25,-1.35)*(.55+.6*oN(vec3(q*22.,3.)))+sd_*vec3(-.75,-.9,-1.)*(.4+.8*oN(vec3(q*13.,5.)))+vec3(-.10,-.14,-.22));
  lc+=uNl.w*(e*.5+sd_)*vec3(.22,.24,.26)*step(.0,uNl.w);lc+=uNl.z*vec3(.0,-.05,-.26);lc-=uB.w*.10*rd;
  float sp=0.;for(int i=0;i<3;i++){float a=.18+.30*float(i)+.12*oH(vec3(float(i),uC.w,2.));float l=.20+.22*oH(vec3(float(i),uC.w,9.));float x=abs(q.x-a-.02*(oN(vec3(q.y*14.,float(i),1.))-.5));sp=max(sp,(1.-st(.010,.024,x))*st(1.-l,1.-l+.10,q.y)*step(oH(vec3(float(i),uC.w,5.)),uNl.y));}
  ck=sp;H=g+uB.w*.05*(rd-.5)-.10*sp;shn=.04*uNl.x;}
 else{
 // the sun on the back, blood over the joints, spots, a yellower inside
 float bare=f0*bk;lc+=uA.x*vec3(-.62,-.76,-.97)*bare*(.86+.28*big)+uA.x*pal*f0*vec3(.34,.42,.52);float rd=0.,near=0.;for(int i=0;i<15;i++){vec3 d=p-uJ[i];float k=exp(-dot(d,d)/.00005);rd+=k;}rd=min(rd,1.)*bk;lc+=uA.y*rd*vec3(.05,-.17,-.12)*(.7+.6*mid);
 float sp=max(oS(p+uC.w,.0095,uA.z*.42),.8*oS(p*1.03+uC.w+.5,.0052,uA.z*.36))*bk*st(-.012,-.03,p.y);lc+=sp*vec3(-.24,-.42,-.62);lc+=uA.w*pal*f0*vec3(.02,-.03,-.20);
 float vein=st(.585,.70,g)*bk;lc+=(uB.x-.75)*vein*f0*vec3(-.09,-.03,-.015);
 float cr=st(.505,.40,g)*f0;
 // callus over the heads of the palm's bones and at the roots of the fingers, thinner on the heel; splits in it
 float hn=0.;for(int i=1;i<5;i++){vec3 k=i==1?uJ[3]:i==2?uJ[6]:i==3?uJ[9]:uJ[12];vec2 a=(p.yz-k.yz-vec2(-.003,0.))/vec2(.0072,.0078),b=(p.yz-k.yz-vec2(-.0225,0.))/vec2(.0066,.0072);hn=max(hn,max(1.-st(.55,1.12,length(a)+.35*(big-.5)),.92*(1.-st(.55,1.10,length(b)+.35*(big-.5)))));}
 hn*=uC.x*pal*step(p.x,0.);float hl=uC.x*.45*pal*(1.-st(.5,1.2,length((p.yz-vec2(-.030,.024))/vec2(.018,.013))));float hh=max(hn,hl);
 lc+=hh*vec3(.12,.10,-.04)*(.7+.6*mid);H+=.13*hn+.05*hl;shn-=.10*hh;flat_=max(flat_,.45*hh);
 // splits: thin, jagged, along the folds and in the horn, on the sides of thumb and forefinger where a tool rubs
 {vec3 w=p+.0007*(vec3(oN(p*520.),oN(p*520.+9.),oN(p*520.+21.))-.5);float l1=st(.76,.86,oN(vec3(w.x*70.+uC.w,w.y*760.,w.z*85.))),wh=st(.50,.66,oF(p*70.+uC.w*3.)),ed=st(-.085,-.10,p.y)*pal;
  ck=max(ck,uC.y*max(st(.70,1.,cr)*wh*.32*pal,l1*max(hh*.55,ed*.32*wh)));}
 // creases: deeper by age and work, and what has settled in them
 H+=g+(uB.z-1.)*min(g-.55,0.)*1.1+(uB.x-1.)*max(g-.555,0.)*1.05*bk;lc+=uC.z*cr*vec3(-.22,-.30,-.40)*(.35+1.*mid)*(.35+.65*pal);
 // sinews to the four knuckles, and the fine crossed lines of thin old skin
 {float r=0.,yy=clamp(p.y/-.085,0.,1.05);for(int i=1;i<5;i++){vec3 k=i==1?uJ[3]:i==2?uJ[6]:i==3?uJ[9]:uJ[12];float e=(p.z-k.z*(.38+.62*yy))/.0021;r+=exp(-e*e);}float run=st(-.012,-.030,p.y)*st(-.092,-.070,p.y)*st(.2,.7,n.x);H+=(uB.y-.75)*.17*r*run;
  vec3 w=p*vec3(1.,1.,1.)+.0022*(oN(p*300.)-.5);float a=oR(vec3(w.x*200.,w.y*520.,w.z*190.)),b=oR(vec3(w.x*200.,w.y*300.+w.z*330.,w.z*260.-w.y*220.));H-=uB.w*.055*bk*f0*(pow(a,5.)+.8*pow(b,5.));}
 // what is on the list. A path of several pieces is one thing: the nearest piece counts, and it is laid on once, at its last
 float Dm=1.,Om=0.,Am=0.,run=0.;for(int i=0;i<${n};i++){vec4 a=uK[i*6],b=uK[i*6+1],c=uK[i*6+2],d=uK[i*6+3],e=uK[i*6+4],f=uK[i*6+5];if(a.w<=0.)continue;vec3 q=p-a.xyz,t=b.xyz-a.xyz;float dep=dot(q,d.xyz),D,ok=1.,al=0.;
  if(f.w<0.){D=abs(dep);ok=step(length(q-d.xyz*dep),.0145);}
  else{ok=st(-.004,-.001,dep)*(1.-st(f.w,f.w+.003,dep))*st(.02,.34,dot(n,d.xyz));q-=d.xyz*dep;t-=d.xyz*dot(t,d.xyz);float l=dot(t,t),k=l>1e-10?clamp(dot(q,t)/l,0.,1.):0.;D=length(q-t*k);al=dot(q,normalize(t+vec3(1e-7)));}
  if(f.z<1.5){float ln=length(t);if(ok>0.){if(D<Dm){Dm=D;Am=run+al;}Om=max(Om,ok);}run+=ln;if(f.z>.5)continue;D=Dm;ok=Om;al=Am;Dm=1.;Om=0.;Am=0.;run=0.;}
  if(ok<=0.||D>a.w+b.w*3.+.003)continue;float ns=f.y>0.?oF(p*f.y+uC.w+float(i)*3.1)-.5:0.;
  if(f.z>1.5){float j=D+.0009*(oN(p*700.+float(i))-.5);ck=max(ck,ok*(1.-st(a.w*.5,a.w+b.w,abs(j))));continue;}
  float dn=D+ns*b.w*1.5*(.4+f.x),k=ok*(1.-st(a.w-b.w,a.w+b.w,dn)),kk=k;if(kk<=0.&&dn>a.w+b.w*3.)continue;
  float ed=ok*exp(-pow((dn-a.w)/(b.w*.95),2.));lc+=c.rgb*k*(1.+f.x*ns*2.2)+e.rgb*ed*(1.-kk*.35)*step(.0,k+.001);shn+=d.w*k;H+=c.w*k*(1.+.5*ns);flat_=max(flat_,kk*(c.w>=0.&&d.w<-.15?.85:.35*step(d.w,-.15)));
  if(e.w>0.){float s1=al*640.+1.6*ns;H-=e.w*.16*kk*pow(.5+.5*sin(s1),6.);lc-=e.w*.55*kk*pow(.5+.5*sin(s1),6.)*vec3(.3,.7,.8);}
  else if(e.w<0.){float s1=oN(vec3(D*2600.,al*90.,float(i)));H-=-e.w*.35*kk*(s1-.5);}}
 H=mix(H,.55+(H-g)+(mb.g-.55)*.5,flat_*.75);H-=.16*ck;}
 if(uWhat<.5){lc=clamp((lc+2.)/3.2,.004,1.);gl_FragColor=vec4(lc,clamp(.5+shn,.02,1.));}
 else{float h=clamp(H+(oH(vec3(gl_FragCoord.xy,1.))-.5)*.004,.01,1.),k=clamp(ck,0.,1.);gl_FragColor=vec4(h,h,k,k);}}`;
  /* over the edge of every piece of the picture, or the colour outside it comes in from there */
  const GV = 'attribute vec2 kU;varying vec2 vUv;void main(){vUv=kU*.5+.5;gl_Position=vec4(kU,0.,1.);}', GF = 'precision highp float;uniform sampler2D uBase;uniform vec2 uPx;uniform vec4 uNone;varying vec2 vUv;void main(){vec4 c=texture2D(uBase,vUv);if(c.r<=0.&&c.g<=0.){for(int r=1;r<5;r++){vec4 s=vec4(0.);float n=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec4 q=texture2D(uBase,vUv+vec2(cos(a),sin(a))*float(r)*uPx);if(q.r>0.||q.g>0.){s+=q;n+=1.;}}if(n>0.){c=s/n;break;}}if(c.r<=0.&&c.g<=0.)c=uNone;}gl_FragColor=c;}';
  const progs = new Map(); let grow = null, quad = null; const FILL = new Float32Array(MAXN * ROW);
  const paintProg = n => { let p = progs.get(n); if (!p) progs.set(n, p = mkProg(PV, PF(n))); return p; };
  function sheet(w, h, last) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = last ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  const small = () => (S.quality ?? 1) === 0 || HU.res < .7;
  /* everything the painter touches is put back as it was: it works between two of the game's own draws */
  function apart(fn) {
    const keep = [gl.getParameter(gl.FRAMEBUFFER_BINDING), gl.getParameter(gl.VIEWPORT), gl.getParameter(gl.ACTIVE_TEXTURE), gl.getParameter(gl.CURRENT_PROGRAM), gl.getParameter(gl.ARRAY_BUFFER_BINDING), gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING)], on = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST].map(k => [k, gl.isEnabled(k)]), mask = gl.getParameter(gl.COLOR_WRITEMASK), clear = gl.getParameter(gl.COLOR_CLEAR_VALUE);
    gl.activeTexture(gl.TEXTURE0); const tex = gl.getParameter(gl.TEXTURE_BINDING_2D); for (const [k] of on) gl.disable(k); let fb = null;
    try { fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); return fn(); }
    finally { gl.bindFramebuffer(gl.FRAMEBUFFER, keep[0]); if (fb) gl.deleteFramebuffer(fb); gl.viewport(keep[1][0], keep[1][1], keep[1][2], keep[1][3]); gl.colorMask(mask[0], mask[1], mask[2], mask[3]); gl.clearColor(clear[0], clear[1], clear[2], clear[3]); for (const [k, v] of on) if (v) gl.enable(k); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.activeTexture(keep[2]); gl.useProgram(keep[3]); gl.bindBuffer(gl.ARRAY_BUFFER, keep[4]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, keep[5]); }
  }
  /* what a hand needs before it can be painted: its points on the picture. T: the two tapes of the near mesh */
  function points(T) { const n = T[0].n, a = new Float32Array(n * 2 * 8); for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const o = (s * n + i) * 8, t = T[s]; for (let k = 0; k < 3; k++) { a[o + k] = t.X[i * 3 + k]; a[o + 3 + k] = t.N[i * 3 + k]; } a[o + 6] = t.UV[i * 2] / 65535; a[o + 7] = t.UV[i * 2 + 1] / 65535; } return a; }
  api.begin = function (h, S, T) {
    const n = T[0].n, m = T[0].F.length;
    h.own = { S, sex: h.sex, a: points(T), F: T[0].F, n, plate: 0, step: 0, pic: null, tmp: null, small: false, size: 0 }; const F = T[0].F; let k = 0; while (k < m && F[k] < T[0].skin) k += 3; h.own.plate = k;
    for (let i = k; i < m; i++) if (F[i] < T[0].skin) { h.own.plate = m; break; }   /* skin first, then the plates: else they are drawn as skin */
  };
  const STEPS = 6;
  function step(o, base) {
    apart(() => {
      const S0 = o.S, q = S0.q, near = !o.small, W = [near ? 512 : 256, near ? 1024 : 512], wide = o.step < 3, w = wide ? W[0] * 2 : W[1], h = wide ? W[0] : W[1], k = o.step % 3;
      if (k === 0) { if (!o.pic) o.pic = [null, null]; o.tmp = sheet(w, h, false); }
      if (k < 2) {
        const V = gl.createBuffer(), E = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, V); gl.bufferData(gl.ARRAY_BUFFER, o.a.subarray(k * o.n * 8, (k + 1) * o.n * 8), gl.STREAM_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, E); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, o.F, gl.STREAM_DRAW);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.tmp, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('no picture to paint on');
        const L = S0.strokes[k], N = L.length > 16 ? MAXN : L.length > 8 ? 16 : 8, pr = paintProg(N), u = pr.u, a = pr.a; FILL.fill(0); L.forEach((v, i) => FILL.set(v, i * ROW));
        gl.useProgram(pr.p); gl.viewport(wide ? k * W[0] : 0, 0, wide ? W[0] : w, h); if (!wide) gl.colorMask(k === 0, k === 1, k === 0, k === 1); if (k === 0) { gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!wide) gl.colorMask(true, false, true, false); }
        gl.bindTexture(gl.TEXTURE_2D, base); gl.uniform1i(u.uBase, 0); gl.uniform4fv(u.uK || u['uK[0]'], FILL.subarray(0, N * ROW)); gl.uniform3fv(u.uJ || u['uJ[0]'], JOINT); gl.uniform1f(u.uWhat, wide ? 0 : 1);
        gl.uniform4f(u.uA, q.sun, q.red, q.spots, q.palm); gl.uniform4f(u.uB, q.vein, q.sinew, q.lines, q.age); gl.uniform4f(u.uC, q.horn, q.crack, q.grime, S0.seed); gl.uniform4f(u.uNl, S0.nails.dirt, S0.nails.split, S0.nails.tone, S0.nails.flour);
        enableAttrs(a.kP, a.kN, a.kU); gl.vertexAttribPointer(a.kP, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(a.kN, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(a.kU, 2, gl.FLOAT, false, 32, 24);
        gl.uniform1f(u.uPlate, 0); gl.drawElements(gl.TRIANGLES, o.plate, gl.UNSIGNED_SHORT, 0);
        if (o.plate < o.F.length) { gl.uniform4f(u.uB, q.vein, q.sinew, q.lines, S0.nails.ridge); gl.uniform1f(u.uPlate, 1); gl.drawElements(gl.TRIANGLES, Math.min(o.F.length - o.plate, (o.F.length - o.plate) / 5 * 1), gl.UNSIGNED_SHORT, o.plate * 2); }   /* the five plates share one corner of the picture: once is enough */
        gl.deleteBuffer(V); gl.deleteBuffer(E);
      } else {
        const t = sheet(w, h, true); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (!grow) grow = mkProg(GV, GF); if (!quad) { quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); } else gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.useProgram(grow.p); gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, o.tmp); gl.uniform1i(grow.u.uBase, 0); gl.uniform2f(grow.u.uPx, 1 / w, 1 / h); if (wide) gl.uniform4f(grow.u.uNone, .625, .625, .625, .5); else gl.uniform4f(grow.u.uNone, .55, .55, 0, 0); enableAttrs(grow.a.kU); gl.vertexAttribPointer(grow.a.kU, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && near) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        gl.deleteTexture(o.tmp); o.tmp = null; const i = wide ? 0 : 1; if (o.next) o.next[i] = t; else o.pic[i] = t; o.size += w * h * 4 * 4 / 3;
      }
    });
  }
  /* called when the hands are about to be drawn near: one step a picture, until they are done. True once they can be laid on */
  api.ready = function (h) {
    const o = h.own; if (!o) return false; if (o.step >= STEPS) return true; if (o.dead) return false; const base = BHANDS.map(o.sex); if (!base) return !!o.done; const t0 = performance.now();
    try { if (o.step === 0) { o.small = small(); o.size = 0; if (o.done) o.next = [null, null]; } step(o, base); o.step++; if (o.step >= STEPS) { if (o.next) { for (const t of o.pic) gl.deleteTexture(t); o.pic = o.next; o.next = null; } if (!o.done) api.live++; o.done = true; api.painted++; if (o.small) o.a = null; } } catch (e) { o.dead = true; fail(e); }
    o.ms = (o.ms || 0) + performance.now() - t0; if (o.step >= STEPS) api.ms = o.ms; return !!o.done;
  };
  api.free = function (h) { const o = h && h.own; if (!o) return; try { for (const t of [o.tmp, ...(o.pic || []), ...(o.next || [])]) if (t) gl.deleteTexture(t); } catch (e) { fail(e); } if (o.done) { api.live--; api.freed++; } h.own = null; };
  /* one more thing on hands that are already there: a wound, dirt, ink. mark: as in a list above. Painted again over the next six pictures; until then the old ones stay */
  api.add = function (h, mark) { const o = h && h.own; if (!o) return false; const S1 = make(Object.assign({}, o.S.o, { marks: [...(o.S.o.marks || []), mark] })); S1.seed = o.S.seed; if (!o.a) { const T = BHANDS.tape(o.sex, 0); o.a = points([0, 1].map(s => api.tape(S1, T, o.sex, 0, s))); } o.S = S1; o.step = 0; o.ms = 0; o.dead = false; return true; };

  /* ---------- the build is in the bones as well: joints lie where the shorter or longer finger bends (055v reads finger16 in its layout) ---------- */
  { const old = bodyDims; bodyDims = function (dn) { const D = old.apply(this, arguments); if (!D) return D; const S = api.of(dn); if (!S) { if (D.own16) { D.own16 = 0; D.handW = D.finger16 = undefined; } return D; } if (D.own16 !== S.id) { D.own16 = S.id; const K = D.H / 1.75; D.handW = clamp((D.faR || .045 * K) / (.045 * K), .82, 1.22) * S.q.broad; D.finger16 = S.q.long; } return D; }; }
  /* hands that do nothing: each has its own way of it */
  api.habit = function (dn, goal, kind, s) { const S = api.of(dn), r = S && S.q.rest; if (!S) return;
    if (kind === 'point') { if (S.lost[s].length > 1) for (let j = 0; j < 4; j++) goal[8 + j] = goal[4 + j] + (j < 3 ? .13 : 0); return; }   /* short of two fingers he points with the two he has */
    if (!r) return; const p = BHANDS.poses[r[0]], k = r[1]; for (let f = 0; f < 5; f++) for (let j = 0; j < 4; j++) goal[f * 4 + j] += (p[f][j] - goal[f * 4 + j]) * k; };
  if (typeof window !== 'undefined') window.OWNHANDS16 = api; return api;
})();
