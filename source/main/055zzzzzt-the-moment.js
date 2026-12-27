/* ===================== [THE MOMENT 16] BEGIN · owner claudeA · HH.moment16 =====================
   Jessie, 24 Dec 2026: when Lisuna fails a mission, "a close up of her face and the reaction. Of like her getting caught basically, and it should be like
   dynamic. It should be different each time. Depending on how she gets caught, if she's getting killed, like how she fails the mission", then "It should be a
   cinematic, dramatic, slow motion reaction".

   What it does. Every "Mission failed" page of her act (055zzz6, zzzc, zzzt, zzzw, zzzzq, zzzzz) opens on her face. The world drops to a third of its speed, the island goes quiet, her
   heart comes up, and what has happened crosses her face before the words arrive. Five kinds of moment, told apart by the page's own words:
     spotted   the light finds her: her eyes get there before her head does
     caught    a hand has her, by the shoulder or the hair: she is pulled, she fights it, and then she looks at him
     struck    the breath goes out of her; then she is on the ground, and it gets further away
     fallen    out of the sea, or off the rock: she coughs, and opens her eyes on a man's boots
     late      it happened to somebody else, and she sees it
   She is where the mission left her: on her feet, on her knees, or on her elbows in the sand. Each kind is put together from separate openings, middles and ends, filmed from a different
   side, height and distance, so the same failure rarely looks the same twice, and never twice running. The words and the choices rise after it (sooner when you keep failing the same
   thing); A, Enter or a tap brings them at once, and the next press chooses.
   Reduce motion: no slow motion and no moving camera, a held close-up with the words beside it.

   Research, docs/THE-MOMENT.md. [S] fear raises the brows and the upper lids and opens the mouth, and it is read from the mouth as much as from the brows; for something seen the eyes lead
   the head, for something heard the head can start first; a fright does not make anyone see faster, they remember it as longer (Stetson, Fiesta and Eagleman 2007), which is why this is her
   memory of it, slowed; slow pictures alone calm a viewer, and sound puts the tension back (Wöllner and others 2018), so her heart and her breath carry it. [G] which moment gets which face,
   and every timing here. The small movements under it come from Jessie's own filmed faces (055w).

   Cost: one actor, who was mostly on the stage already, up to three lights, and one draw of 72 points for the sand or the sea in the air. The tracks are typed arrays filled when the moment
   starts; nothing of this module's is allocated in a frame. The soft edges are the browser's own blur, on computers only. */
const MOMENT16 = { on: true, err: null, live: null, played: 0, last: null, log: [], freeze: null, force: null, mask: null, again: 0 };
HH.moment16 = (() => {
  const M = MOMENT16, W = 'Lisuna', cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /* ---------- which moment this is: the page's own words ---------- */
  const TELLS = [
    [/lunged a second time|don’t see the knife|bolt catches you|hear the string/, 'struck'],
    [/breathe in, and it’s the sea|My fingers open/, 'fallen'],
    [/Ivo drops flat|Oren goes down|put her down\. They were|went back down\. They were|stood there too long/, 'late'],
    [/hand closes|caught my wrist|A hand in my hair|men drag you/, 'caught'],
    [/light stops on me|lantern swings|lantern turned|look straight at me|calls out/, 'spotted']
  ];
  const kindOf = t => { for (const [re, k] of TELLS) if (re.test(t)) return k; return 'spotted'; };
  /* ---------- faces: brow, brows together, eyes wide, jaw, mouth corners, lids, lips rounded (+) or stretched (-) ---------- */
  const F = { calm: [.1, .15, .05, 0, -.05, .1, 0], see: [.75, .35, 1, .18, -.12, 0, 0], terror: [.95, .95, 1, .34, -.4, 0, -.6], hold: [.5, .7, .75, 0, -.25, 0, -.2], shut: [-.3, 1, 0, .04, -.3, 1, -.3], squint: [-.5, .9, 0, .12, -.25, .5, -.3],
    grit: [-.8, 1, .05, .16, -.32, .3, -.6], mad: [-.9, 1, .38, .07, -.34, .06, -.2], cry: [.4, 1, .55, .52, -.32, .08, -.4], howl: [.3, 1, .1, .5, -.35, .5, -.4], shock: [.9, .3, 1, .42, -.05, 0, .15], loss: [.5, 1, .08, .16, -.45, .26, -.1],
    dread: [.7, 1, .6, .12, -.36, .04, -.3], fade: [.15, .35, 0, .16, -.12, .5, 0], gone: [.02, .05, 0, .12, 0, .72, 0], cough: [-.4, 1, 0, .5, -.18, .92, .2], daze: [.25, .4, 0, .2, -.1, .56, 0] };
  /* a beat: [seconds of her time, face, what changes]. g: where her eyes go (1 the danger, 0 ahead, below 0 away); h: how far the head has turned to it; t: chin up or down; r: head to the shoulder;
     p: chest forward (-) or back (+); w: chest turned; s: arms drawn in; m: hands to the mouth; b: how hard she breathes; d: how far her legs have gone; e: tears; cut: a cut to her on the ground */
  const PARTS = {
    spotted: {
      open: [[[.22, 'calm', { g: -.6, h: -.5, t: -.12, b: .5 }], [.2, 'see', { g: 1, b: 0 }], [.6, 'see', { h: .85, t: .02 }]],
        [[.16, 'calm', { g: .4, h: .2, t: -.16, b: .6 }], [.22, 'terror', { g: 1, h: -.3, p: .14, s: .7, t: .08, b: 0 }], [.6, 'hold', { h: .3, s: .5 }]],
        [[.12, 'calm', { g: .2, h: .3, t: -.1, b: .5 }], [.2, 'shut', { h: .1, r: .12, s: .5, b: 0 }], [.36, 'squint', { g: 1, h: .5, r: .05 }], [.5, 'see', { h: .9, r: 0 }]]],
      mid: [[[.42, 'hold', { g: -1.1, h: .1 }], [.46, 'dread', { g: 1.05, h: .7, b: .5 }]], [[.5, 'terror', { b: .2 }], [.4, 'hold', { t: -.06, b: .8 }]], [[.3, 'shut', { t: -.16, b: .7 }], [.45, 'dread', { t: -.02, g: 1, h: .95, b: .8 }]]],
      end: [[[.9, 'hold', { g: 1, h: 1, t: 0, b: 1 }]], [[.35, 'shut', { t: -.1 }], [.9, 'mad', { g: 1, h: 1, t: -.1, r: 0, b: .9, s: .2 }]], [[.9, 'loss', { g: .2, h: .6, t: -.2, b: .8, e: .7 }]]] },
    caught: {
      open: [[[.1, 'see', { g: .2, h: .1 }], [.2, 'cry', { h: -.6, r: .24, w: .4, p: .12, s: .8, g: -.6, t: .16, b: 1 }], [.42, 'grit', { r: .12 }]],
        [[.1, 'shock', { g: 0 }], [.2, 'cry', { t: .5, h: .2, p: .2, s: .6, g: 0, b: 1 }], [.42, 'grit', { t: .38, r: -.12, w: -.2 }]],
        [[.14, 'shock', { g: .1, h: .1, t: -.3 }], [.22, 'terror', { g: .7, h: .7, t: 0, w: .2 }], [.36, 'grit', { h: -.4, w: -.35, r: -.14, s: .7, b: 1 }]]],
      mid: [[[.26, 'grit', { h: -.6, r: -.2, w: -.4 }], [.28, 'howl', { h: .5, r: .18, w: .35, g: .4 }], [.32, 'grit', { h: .1, r: 0, w: 0, t: .08 }]], [[.3, 'shut', { t: -.16, w: .2 }], [.5, 'cry', { t: .2, h: -.2, w: -.2 }]], [[.55, 'dread', { g: -.9, h: -.5, r: 0, t: .04, w: -.1 }]]],
      end: [[[1, 'mad', { g: 1, h: 1, t: -.04, r: 0, w: .1, b: 1, s: .3 }]], [[.9, 'loss', { g: -.8, h: -.4, t: 0, r: 0, b: 1, e: 1 }]], [[.3, 'shut', { t: -.18 }], [.8, 'dread', { g: 1, h: .9, t: -.05, r: 0, b: 1 }]]] },
    struck: {
      open: [[[.08, 'dread', { g: 1, h: .8 }], [.12, 'shock', { p: -.22, t: .2, g: .6, b: 0 }], [.7, 'shock', { p: -.12, t: .05, g: .1, h: .4, s: .5 }]],
        [[.08, 'dread', { g: 1, h: .6 }], [.1, 'shut', { p: -.3, t: -.1, r: .15, s: .6, b: 0 }], [.75, 'shock', { t: -.3, g: .1, h: .1, r: .05 }]]],
      mid: [[[.55, 'loss', { d: 1, p: -.3, t: -.2, r: .16, s: .8 }], [.05, 'fade', { cut: 1, g: .2, h: .15, t: 0, r: 0, p: 0, s: .3, d: 1, b: .7 }]], [[.5, 'fade', { d: .9, t: .16, g: 0, r: -.12, s: .4 }], [.05, 'fade', { cut: 1, g: -.2, h: 0, t: 0, r: 0, p: 0, s: .3, d: 1, b: .6 }]]],
      end: [[[.7, 'dread', { g: .5, b: .5, e: .8 }], [1, 'fade', { g: .1, b: .35 }], [1.2, 'gone', { g: 0, b: 0 }]], [[.6, 'fade', { g: -.3, b: .5, e: .8 }], [.35, 'shut', {}], [1.4, 'gone', { g: .15, b: 0 }]]] },
    fallen: {
      down: 1,
      open: [[[.3, 'shut', { b: 0, d: 1 }], [.24, 'cough', { t: -.14, s: .6, b: 1 }], [.2, 'grit', { t: .04 }], [.22, 'cough', { t: -.12 }]], [[.5, 'daze', { g: 0, b: .4, d: 1 }], [.25, 'squint', { g: .4 }]]],
      mid: [[[.5, 'daze', { g: .1, t: .02, b: .9 }], [.3, 'squint', { g: .7 }]], [[.25, 'shut', { b: .8 }], [.4, 'daze', { g: .4, h: .3 }]]],
      end: [[[.9, 'dread', { g: 1, h: .7, t: .08, b: 1 }]], [[.5, 'see', { g: 1, h: .4, b: 0 }], [.9, 'loss', { t: -.1, b: .8 }]], [[.9, 'mad', { g: 1, h: .8, t: .06, b: 1 }]]] },
    late: {
      open: [[[.16, 'calm', { g: .5, h: .3 }], [.24, 'see', { g: 1, h: .8, b: 0 }], [.55, 'shock', { h: 1, p: -.12 }]], [[.12, 'see', { g: 1, h: .4 }], [.45, 'terror', { h: 1, p: -.16, b: 0 }], [.3, 'cry', { t: .06, b: 1 }]]],
      mid: [[[.5, 'cry', { p: -.2, w: .15, b: 1 }], [.35, 'howl', { p: -.08, e: .6 }]], [[.55, 'loss', { m: 1, t: -.06, b: 1, e: .6 }], [.35, 'dread', { m: 1 }]], [[.3, 'shut', { t: -.2, m: .5 }], [.45, 'loss', { t: 0, m: .8, e: .8 }]]],
      end: [[[.4, 'loss', { h: .75, m: 0, e: 1 }], [.45, 'howl', { h: 1.1 }], [.7, 'loss', { h: .95, t: -.12, b: .9 }]], [[1, 'loss', { t: -.3, g: .2, h: .8, b: 1, e: 1 }]], [[1, 'mad', { m: 0, t: -.08, b: 1, e: 1 }]]] }
  };
  /* ---------- cameras: [side in radians from her face, height over her eyes, distance from, to, lens] ---------- */
  const LENS = { eyes: [.12, 0, .74, .66, 17], close: [.38, .02, 1.02, .8, 25], quarter: [.72, -.02, 1.05, .86, 25], low: [.3, -.24, .98, .82, 27], high: [.42, .3, 1, .86, 26], side: [1.15, 0, 1.05, .92, 24], down: [.16, .02, .86, .72, 26], over: [.45, .3, .95, .8, 28], boots: [.1, .03, 1.75, 1.6, 17], held: [.36, -.03, 1.36, 1.14, 27], under: [.24, -.24, 1.28, 1.08, 28] };
  const CUTS = { spotted: [['eyes', .34, 'close'], ['close'], ['quarter', .5, 'eyes'], ['low'], ['side', .42, 'close']], caught: [['held'], ['held', .54, 'close'], ['under', .5, 'quarter'], ['close', .3, 'held'], ['under']], struck: [['close'], ['low'], ['eyes', .3, 'quarter']], fallen: [['down'], ['over'], ['down', .5, 'boots'], ['boots', .45, 'down']], late: [['close'], ['quarter', .45, 'eyes'], ['low'], ['side', .45, 'close']] };
  /* ---------- a take: tracks filled once ---------- */
  const CH = ['brow', 'browIn', 'wide', 'jaw', 'smile', 'lid', 'g', 'h', 't', 'r', 'p', 'w', 's', 'm', 'b', 'd', 'pk', 'e'], NC = CH.length, MAXK = 14, KT = new Float32Array(MAXK), KV = new Float32Array(MAXK * NC), KD = new Uint8Array(MAXK), V = new Float32Array(NC);
  let nk = 0, isl = null, wrap = null, ui = null, last = 0, painted = 0, page = '', pageAt = 0;
  const REACH = [.24, .8, .95, 1.1, 1.2];
  const HIST = {}, FACE = { brow: 0, browIn: 0, wide: 0, jaw: 0, smile: 0, lid: 0, lx: 0, ly: 0, pucker: 0, tears: 0, encounter16: 0 }, HIS = { brow: -.4, browIn: .9, wide: 0, jaw: .1, smile: -.3, lid: .1, lx: 0, ly: -.4 }, CAM = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 25 };
  /* read off the drawn bones: her head (x y z), the way her face points (fx..), the top of it (ux..), her shoulders; and his hand */
  const HEAD = { x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: -1, ux: 0, uy: 1, uz: 0, n: 0, at: 0, s: new Float32Array(6) }, MAN = { x: 0, y: 0, z: 0, p: 0, n: 0, at: 0, gap: 9 }, EYE = { x: 0, y: 0, z: 0 };
  const rnd = n => Math.floor(Math.random() * n);
  /* one that was not just seen */
  function fresh(k, n, back) { const H = HIST[k] || (HIST[k] = []); let v = rnd(n); for (let i = 0; i < 12 && H.indexOf(v) >= 0 && n > H.length; i++) v = rnd(n); H.push(v); while (H.length > Math.max(1, Math.min(back, n - 2))) H.shift(); return v; } /* always two left to choose from: with three pieces and two barred, the same three takes went round and round */
  function fill(kind, o, m, e) {
    const K = PARTS[kind], cur = {}; for (const c of CH) cur[c] = 0; if (K.down) cur.d = 1; nk = 0; let t = 0;
    const put = (at, cut) => { KT[nk] = at; KD[nk] = cut ? 1 : 0; for (let i = 0; i < NC; i++) KV[nk * NC + i] = cur[CH[i]]; nk++; };
    for (const seg of [K.open[o], K.mid[m], K.end[e]]) for (const [dur, face, ch] of seg) { const f = F[face]; for (let i = 0; i < 6; i++) cur[CH[i]] = f[i]; cur.pk = f[6]; for (const k in ch) if (k !== 'cut') cur[k] = ch[k]; t += dur; if (!nk) put(0); if (nk < MAXK) put(t, ch.cut); }
    return t;
  }
  function sample(t) {   /* eased from one beat to the next; a cut is a jump */
    let i = 0; while (i < nk - 1 && KT[i + 1] <= t) i++; const j = Math.min(nk - 1, i + 1), u = j === i ? 1 : KD[j] ? 0 : cl((t - KT[i]) / Math.max(.01, KT[j] - KT[i]), 0, 1), k = u * u * (3 - 2 * u); for (let c = 0; c < NC; c++) V[c] = KV[i * NC + c] + (KV[j * NC + c] - KV[i * NC + c]) * k;
  }
  const cutAt = () => { for (let i = 0; i < nk; i++) if (KD[i]) return KT[i]; return 1e9; };
  /* ---------- her body: on her feet, on her knees, on her elbows, or down ---------- */
  const STAND = 0, KNEEL = 1, PRONE = 2, LIE = 3, LEG = [0, 0, 0, 0], ON = [.2, -.32, -.16, -.14], KN = [.35, -2.3, 1.55, -1.6], STOOP = [.74, -1.18, .42, -.86], FLAT = [.06, -.2, .1, -.42], LOOSE = [.3, -.6, .08, -.24], LIEP = { h: .195, lean: .07, over: -.2, roll: 1.5, bend: .2, nod: .05, tip: .26, lo: [2.35, .3, .1], hi: [.85, 1.05, .8], legs: [.62, -1.05, .3, -.7] }, SIDE = [0, 0, 0, 0];
  C117_POSE.moment16 = (A, D, k, t) => {
    const L = M.live; if (!L) { C117_POSE.kneel(A, D, k, t); return; }
    const d = V[15], s = V[12], m = V[13], w = L.t, br = V[14] * Math.sin(w * 5.2) * (S.reduce ? .4 : 1), tr = S.reduce || L.kind === 'struck' && w > L.len ? 0 : .006 * V[14] * Math.sin(w * 57) + .004 * Math.sin(w * 43 + 1);   /* she shakes, about nine times a second of her time */
    A.P0[1] = A.P0[2] = A.P0[3] = 0;
    if (L.pos === LIE) {   /* on her side, her cheek on her arm, facing the lens */
      const q = LIEP, lo = q.lo, hi = q.hi, g = L.sd > 0, limp = L.kind === 'struck' ? sm(L.fall, L.fall + 1.2, w) : 0; A.P0[0] = q.h; A.P0[1] = q.over; A.P0[3] = L.sd * q.roll; A.T1[0] = q.bend + .03 * br; A.T1[1] = 0; A.T1[2] = -L.sd * q.lean; SIDE[g ? 0 : 2] = q.legs[0]; SIDE[g ? 1 : 3] = q.legs[1]; SIDE[g ? 2 : 0] = q.legs[2]; SIDE[g ? 3 : 1] = q.legs[3]; A.legs = SIDE;
      const h0 = hi[0] + .1 * s - .12 * limp, h1 = hi[1] + .2 * s - .3 * limp; if (g) { A.la = lo[0]; A.lf = lo[1]; A.lz = lo[2]; A.ra = h0; A.rf = h1; A.rz = -hi[2]; } else { A.ra = lo[0]; A.rf = lo[1]; A.rz = -lo[2]; A.la = h0; A.lf = h1; A.lz = hi[2]; }
      A.H1[0] = q.nod + V[8] * .8 + .03 * br + tr; A.H1[1] = -L.sd * (.04 + .3 * V[7]); A.H1[2] = L.sd * (q.tip + V[9]); return; }
    if (L.pos === PRONE) {   /* her chest up on her elbows, as the crawl left her */
      A.P0[0] = .15; A.P0[1] = -1.5; A.legs = FLAT; A.T1[0] = .36 + V[10] * .5 + .03 * br; A.T1[1] = V[11] * L.sd * .5; A.T1[2] = V[9] * .25; A.la = 1.6 + .2 * s; A.lf = 1.45 - .3 * s; A.lz = .16; A.ra = 1.78 - .2 * s; A.rf = 1.32 + .2 * s; A.rz = -.14;
      A.H1[0] = 1.12 + V[8] * .7 + tr; A.H1[1] = L.turn * V[7]; A.H1[2] = V[9]; return; }
    if (L.pos === KNEEL) { C117_POSE.kneel(A, D, k, t); A.P0[0] *= 1 - .18 * d; }
    else { for (let i = 0; i < 4; i++) LEG[i] = ON[i] + (KN[i] - ON[i]) * d; A.legs = LEG; A.P0[0] = D.legLen * (.965 - .41 * d); }
    A.T1[0] = -.08 + V[10] + .025 * br - .25 * d; A.T1[1] = V[11] * L.sd; A.T1[2] = V[9] * .3;
    A.la = .18 + .5 * s; A.ra = .14 + .62 * s; A.lf = .5 + 1.2 * s; A.rf = .42 + 1.05 * s; A.lz = -.05 - .3 * s; A.rz = .05 + .26 * s;
    if (m > .01) { const l = L.sd > 0; A.la += ((l ? .74 : .5) - A.la) * m; A.ra += ((l ? .5 : .74) - A.ra) * m; A.lf += ((l ? 2.26 : 2.1) - A.lf) * m; A.rf += ((l ? 2.1 : 2.26) - A.rf) * m; A.lz += (.06 - A.lz) * m; A.rz += (-.06 - A.rz) * m; }
    A.H1[0] = .04 + V[8] + .02 * br + tr; A.H1[1] = L.turn * V[7]; A.H1[2] = V[9] + tr;
  };
  /* the man who has her: bent over her, or down on a knee when she is on the ground, one hand on her */
  C117_POSE.moment16b = (A, D, k, t) => { const L = M.live, low = !!L && L.pos >= PRONE, over = !!L && L.pos === KNEEL; A.P0[1] = A.P0[2] = A.P0[3] = 0; A.P0[0] = D.legLen * (low ? .55 : over ? .80 : .93); A.legs = low ? KN : over ? STOOP : ON; A.T1[0] = low ? -.36 : over ? -.44 : L && L.hair ? -.12 : -.24;   /* she kneels: he bends down to her */
    A.T1[1] = .16; A.T1[2] = 0; A.ra = 1.02 + MAN.p; A.rf = .34; A.rz = .04; A.la = .42; A.lf = 1.15; A.lz = -.22; A.H1[0] = low ? -.12 : -.26; A.H1[1] = -.1; A.H1[2] = 0; };
  /* one hand over her mouth, the other holding on under it: the raised arms swing in across her */
  HH.on('poseBones:pose', (A, D, dn, o) => { if (o && o.pose117 === 'moment16' && M.live && M.live.pos < PRONE && V[13] > .01) { const l = M.live.sd > 0; o._ly = -(l ? .7 : .55) * V[13]; o._ry = (l ? .55 : .7) * V[13]; } }, { id: 'claudeA-moment16-hands', owner: 'claudeA', order: 9001 });
  const HERS = { l: 'flat', r: 'flat', w: null, clip: 'watch', amp: .8, shake: .3, at: 9, b: null }, HIM = { l: 'half', r: 'claw', w: [0, .28], roll: [0, 1.15], clip: '', amp: 0, shake: 0, at: 9, b: null }, SHAPE = { spotted: ['half', 'flat', .3], caught: ['claw', 'fist', .4], struck: ['claw', 'spread', .2], fallen: ['limp', 'limp', .25], late: ['flat', 'flat', .45] };
  if (typeof HANDMOTION16 !== 'undefined' && HANDMOTION16.table) { HANDMOTION16.table.moment16 = HERS; HANDMOTION16.table.moment16b = HIM; }
  function fingers(L) { const q = SHAPE[L.kind], down = L.pos === LIE; HERS.l = down ? 'limp' : L.pos === PRONE ? 'flat' : q[0]; HERS.r = down ? 'limp' : L.pos === PRONE && L.kind !== 'caught' ? 'flat' : q[1]; HERS.shake = S.reduce ? 0 : q[2]; HIM.r = L.hair ? 'fist' : 'claw'; }
  /* ---------- the start ---------- */
  function begin(text, kind) {
    const K = PARTS[kind]; const o = fresh(kind + 'o', K.open.length, 2), m = fresh(kind + 'm', K.mid.length, 2), e = fresh(kind + 'e', K.end.length, 2), c = fresh(kind + 'c', CUTS[kind].length, 2), len = fill(kind, o, m, e), now = performance.now();
    M.again = page === text && now - pageAt < 240000 ? Math.min(4, M.again + 1) : 0; page = text; pageAt = now;
    const sd = Math.random() < .5 ? -1 : 1;
    M.live = { kind, take: o + '' + m + e + c, cuts: CUTS[kind][c], len, t: 0, real: 0, rate: 1, lag: 0, sd, side: Math.random() < .5 ? -1 : 1, away: .78 + Math.random() * .34, drift: (Math.random() < .5 ? -1 : 1) * (.08 + Math.random() * .1), set: false, shot: -1, aim: null, pos: KNEEL, card: !!S.reduce, said: 0, grace: 0, fall: cutAt(), low: .012,
      wait: Math.max(2.2, 3.7 - .45 * M.again) + (kind === 'struck' ? 1.7 : 0), hair: /hair/.test(text) || Math.random() < .3, wet: /\bsea\b|\boar\b/.test(text) ? 1 : 0, cap: { struck: 'sad', caught: 'mad', late: 'sad' }[kind] || 'scared', blink: len * (.5 + Math.random() * .3), x: 0, y: 0, z: 0, to: 0, yaw: 0, turn: 0, gaze: 0, face: 0, half: 0, still: false, set2: false, under: false, who: '', night: 1, bright: .4 };
    M.played++; M.last = kind + M.live.take; M.log.push(M.last); if (M.log.length > 24) M.log.shift(); HEAD.n = MAN.n = 0; MAN.x = MAN.y = MAN.z = MAN.p = 0; MAN.gap = 9; last = 0; dress(); try { hear(kind); } catch (err) { M.err = 'sound ' + (err && err.message); }
    try { if (!S.reduce) HH.closeCombat?.pulse?.(kind === 'struck' || kind === 'caught' ? .8 : .45, .6, 160); } catch (_) {}
  }
  function stop() { if (!M.live) return; M.live = null; quiet(); if (ui) ui.className = ''; if (wrap) wrap.classList.remove('moment16', 'said16'); document.body.classList.remove('moment16'); }
  function setUp(L, A, cast, alone) {
    let T = null, bd = 1e9; for (const a of cast) if (a !== A && a.who !== W) { const d = Math.hypot(a.x - A.x, a.z - A.z); if (d > .3 && d < bd) { bd = d; T = a; } }
    const p = A.pose || ''; L.set = true; L.x = A.x; L.y = A.y; L.z = A.z; L.to = T ? c117Yaw(T.x - A.x, T.z - A.z) : alone ? P.yaw : A.yaw; L.who = T && bd < 9 ? T.who : '';
    L.pos = PARTS[L.kind].down ? LIE : L.kind === 'struck' ? (/kneel/.test(p) ? KNEEL : STAND) : alone || /crawl|lie|swim|pin|down/.test(p) ? PRONE : /kneel|griev|crouch|kit/.test(p) ? KNEEL : STAND;
    if (L.pos === PRONE) { L.hair = true; L.away *= .6; } if (alone) L.y = c117Gy(L.x, L.z); aim(L); fingers(L);
    const was = A.face && A.face.encounter16 || 0; FACE.encounter16 = Math.max(was, L.pos === PRONE ? .22 : L.kind === 'caught' ? .16 : 0);
  }
  /* how she is turned: half away from what she will look at, or with her back to the man who has her */
  function aim(L) {
    if (L.pos === LIE) { L.yaw = L.face = downhill(L); L.turn = L.gaze = 0; rest(L); return; }
    const held = L.kind === 'caught' && L.who; L.turn = L.sd * (held ? 1 : L.away); L.gaze = held ? L.sd * 2.35 : L.turn; L.yaw = L.to - L.gaze; L.face = L.yaw + L.turn * (held ? .3 : .9); if (L.pos === PRONE) rest(L);
  }
  /* on sloping ground nobody comes to rest across the slope with their face in it: she lies along it, facing down */
  function downhill(L) { const e = .7, gx = c117Gy(L.x + e, L.z) - c117Gy(L.x - e, L.z), gz = c117Gy(L.x, L.z + e) - c117Gy(L.x, L.z - e); return Math.hypot(gx, gz) > .07 ? Math.atan2(gx, gz) : L.to; }
  function rest(L) { const s = Math.sin(L.yaw), c = Math.cos(L.yaw), hx = L.pos === LIE ? -L.sd * c : -s, hz = L.pos === LIE ? L.sd * s : -c; let y = -1e9; for (let u = .35; u < 1; u += .2) y = Math.max(y, c117Gy(L.x + hx * u, L.z + hz * u)); L.y = y; }
  /* ---------- each frame, before anything is drawn ---------- */
  function direct(cast) {
    const L = M.live, now = performance.now(), dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; L.real += dt; L.dt = dt;
    /* the speed: whole for an instant, then a third of it, then a little more once the words are up */
    const slow = S.reduce ? 1 : 1 - .7 * sm(.1, .5, L.real) + .16 * sm(L.wait + .6, L.wait + 2.4, L.real); L.rate = slow; if (M.freeze !== null) L.t = M.freeze; else L.t += dt * slow; if (S.reduce && M.freeze === null) L.t = Math.max(L.t, L.len * .8);
    L.lag += dt * (1 - slow); C117.t0 += dt * (1 - slow) * 1000; if (!L.card && L.real > L.wait) say();
    let A = null; for (let i = 0; i < cast.length; i++) if (cast[i].who === W) { A = cast[i]; break; } const alone = !A; if (alone) A = c117Cast(W, P.x, c117Gy(P.x, P.z), P.z, P.yaw, 'crawl16'); if (!L.set) setUp(L, A, cast, alone);
    sample(L.t); if (L.kind === 'struck' && L.pos !== LIE && L.t >= L.fall) { L.pos = LIE; aim(L); fingers(L); HEAD.n = 0; L.aim = null; FACE.encounter16 = Math.max(FACE.encounter16, .62); } if (L.pos === LIE && L.kind === 'fallen') FACE.encounter16 = Math.max(FACE.encounter16, .3);
    /* her face: the tracks, and under them the small movements of a face Jessie filmed */
    const f = FACE, cap = CAPF[L.cap], n = cap ? cap.f.length : 0; let mb = 0, mj = 0, mi = 0; if (n > 2) { const x = (L.t * 24) % (n - 1), q = Math.floor(x), u = x - q, a = cap.f[q], b = cap.f[q + 1], k = L.kind === 'struck' && L.t > L.len ? 0 : 1; mb = k * (a[0] + (b[0] - a[0]) * u); mi = k * (a[1] + (b[1] - a[1]) * u); mj = k * (a[3] + (b[3] - a[3]) * u); }
    const beat = V[14] * Math.sin(L.t * 5.2), dead = L.kind === 'struck' && L.t > L.len - .6; let q = (L.t - L.blink) / .27; if (!dead && q > 7) { L.blink = L.t + .9 + Math.random() * 1.6; q = -1; } const bl = q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0;
    f.brow = V[0] + mb * .16; f.browIn = V[1] + mi * .14; f.wide = V[2] * (1 - bl); f.jaw = cl(V[3] + mj * .1 + (V[3] > .05 && !dead ? .05 * beat + .012 * Math.sin(L.t * 51) : 0), 0, 1); f.smile = V[4]; f.pucker = V[16]; f.tears = V[17] * 1.6; f.lid = dead ? V[5] : Math.max(V[5], bl);
    if (L.pos === LIE) { f.lx = cl(-L.sd * (.12 + .6 * V[6]), -.9, .9); f.ly = cl(.05 + .2 * V[6], -.5, .6); }   /* on her side, up is across her eyes */
    else { f.lx = cl((V[6] * L.gaze - V[7] * L.turn) / .55, -1, 1); f.ly = cl((L.pos === PRONE ? .34 : 0) - V[8] * .5 + (L.kind === 'caught' ? .35 * Math.max(0, V[6]) : 0), -.7, .7); }
    if (M.mask) for (const k in M.mask) f[k] = M.mask[k];
    A.x = L.x; A.y = L.y; A.z = L.z; A.yaw = L.yaw; A.pose = 'moment16'; A.k = 0; A.face = f; A.look = undefined; A.tilt = undefined; A.talk = false; A.eyes16 = false; A.held = null; A.moment16 = true; A.airborne = false;
    eyes(L); for (let i = 0; i < cast.length; i++) { const a = cast[i]; if (a === A) continue; a.talk = false; if (a.who === L.who && L.kind === 'caught') hold(a, L); else if (a.who === L.who && L.kind === 'fallen') boots(a, L); else back2(a); }
    crowd(cast, A, L); film(L);
  }
  /* he stands at her back, and is moved until his hand is where it should be (the bones say where it is) */
  function hold(a, L) { const d = L.pos === PRONE ? .6 : .52, sx = Math.sin(L.to), sz = Math.cos(L.to); a.x = L.x - sx * d + MAN.x; a.z = L.z - sz * d + MAN.z; a.y = cl(c117Gy(a.x, a.z), L.y - .08, L.y + .08) + MAN.y; L.mx = a.x; L.mz = a.z; a.yaw = L.to + Math.PI; a.pose = 'moment16b'; a.k = 1; a.held = null; a.face = HIS; a.look = a.tilt = undefined; }
  /* a man's boots, soft, behind her head: never between her and the lens */
  function boots(a, L) { const s = Math.sin(L.face), c = Math.cos(L.face), e = L.sd * .34; a.x = HEAD.x + s * .85 - c * e; a.z = HEAD.z + c * .85 + s * e; a.y = c117Gy(a.x, a.z); a.yaw = L.face + L.sd * .3; a.pose = 'watch'; }
  /* anyone else within reach of her stands back a little, behind the lens: on the beach the man who finds her stands just where it has to be */
  function back2(a) { const dx = a.x - EYE.x, dz = a.z - EYE.z, d = Math.hypot(dx, dz); if (d > 2.1 || d < .01) return; a.x = EYE.x + dx / d * 2.1; a.z = EYE.z + dz / d * 2.1; a.y = c117Gy(a.x, a.z); }
  /* ---------- the lens ---------- */
  const ONE = [1, .8], WIDE = [1, .5, 1.5, .15], ROUND = [1, 1.6, 2.3, 3, .5], DOWN = ['down'], NEAR = new Float32Array(24); let nn = 0;
  function crowd(cast, A, L) { nn = 0; for (let i = 0; i < cast.length && nn < 8; i++) { const a = cast[i]; if (a === A) continue; const dx = a.x - EYE.x, dz = a.z - EYE.z; if (dx * dx + dz * dz > 6) continue; NEAR[nn * 3] = a.x; NEAR[nn * 3 + 1] = a.z; NEAR[nn * 3 + 2] = a.pose === 'moment16b' ? a.yaw : 9; nn++; } }
  /* a body between the lens and her, or the lens inside one. The man who has her (his head a little in front of his hips, and a wide hat on it) must be on the far side of her */
  function past(x, z) {
    const dx = EYE.x - x, dz = EYE.z - z, n = dx * dx + dz * dz || 1; for (let i = 0; i < nn; i++) for (let j = 0; j < 2; j++) { const w = NEAR[i * 3 + 2]; if (j && w > 8) break; const px = NEAR[i * 3] - (j ? Math.sin(w) * .25 : 0) - x, pz = NEAR[i * 3 + 1] - (j ? Math.cos(w) * .25 : 0) - z, u = (px * dx + pz * dz) / n; if (w < 8 && u < 1.03) return false; if (u > .93) continue; const q = Math.max(0, u); if (Math.hypot(px - dx * q, pz - dz * q) < (u < 0 ? .5 : .33)) return false; }
    return true;
  }
  function clear(x, y, z) { for (let u = .2; u < 1; u += .25) if (y + (EYE.y - y) * u - c117Gy(x + (EYE.x - x) * u, z + (EYE.z - z) * u) < .02) return false; return true; }   /* the ground itself, on a slope or a dune */
  function open(x, y, z, L) { return past(x, z) && clear(x, y, z) && !cameraBlocked63(x, y, z) && y - c117Gy(x, z) > (L.pos >= PRONE ? .07 : .3) && (L.under || lisunaLensRoom(x, y, z) > .04) && lawLOS(x, y, z, EYE.x, EYE.y, EYE.z); }
  /* where her face will point from one time to another: the middle of it, leaning to where it ends. L.half: how far it swings to either side of that */
  function facing(L, from, to) {
    if (L.pos === LIE) { L.half = 0; return L.face; } let lo = 9, hi = -9, e = 0; for (let i = 0; i < nk; i++) { if (KT[i] < from - .05 || KT[i] > to + .05) continue; const v = L.turn * KV[i * NC + 7] + L.sd * KV[i * NC + 11]; if (v < lo) lo = v; if (v > hi) hi = v; e = v; }
    if (lo > hi) { L.half = 0; return L.yaw + L.turn * V[7] + L.sd * V[11]; } const mid = .25 * (lo + hi) + .5 * e; L.half = Math.max(hi - mid, mid - lo); return L.yaw + mid;
  }
  /* her eyes, from the bones of the last frame drawn; before the first, about where they will be */
  function eyes(L) {
    if (!HEAD.n) { const lie = L.pos >= PRONE, r = lie ? .72 : .1; HEAD.x = L.x - Math.sin(L.yaw) * r; HEAD.z = L.z - Math.cos(L.yaw) * r; HEAD.y = L.y + (L.pos === LIE ? .16 : L.pos === PRONE ? .4 : L.pos === KNEEL ? .82 : 1.22); HEAD.ux = HEAD.uz = 0; HEAD.uy = 1; }
    EYE.x = HEAD.x + HEAD.ux * .085; EYE.y = HEAD.y + HEAD.uy * .085; EYE.z = HEAD.z + HEAD.uz * .085;
  }
  function film(L) {
    const C = L.kind === 'struck' && L.pos === LIE ? DOWN : L.cuts, k = C.length > 1 && L.t > C[1] * L.len ? 2 : 0; if (L.shot !== k || !L.aim || L.kind === 'caught' && L.who && !L.set2 && MAN.n >= 4) { if (MAN.n >= 4) L.set2 = true; L.shot = k; L.shotAt = L.real; L.face = facing(L, k ? C[1] * L.len : 0, Math.min(L.len, L.fall, !k && C.length > 1 ? C[1] * L.len : 99)); L.under = lisunaLensRoom(EYE.x, EYE.y, EYE.z) < .35; L.still = false; place(L, LENS[C[k]]); } if (L.still) return;   /* under a wide crown the leaves are over her and the lens alike: that rule says nothing there */
    /* it creeps in and a little round her, while her face stays where it is on the screen */
    const u = S.reduce ? 1 : 1 - Math.exp(-(L.real - L.shotAt) * .34), q = L.aim, a = q.a + L.drift * L.side * u, d = q[0] + (q[1] - q[0]) * u, n = L.real, sh = S.reduce ? 0 : .003 + .012 * Math.exp(-n * 3) * (L.kind === 'caught' || L.kind === 'struck' ? 1 : .3);
    CAM.x = EYE.x - Math.sin(a) * d + Math.sin(n * 1.7) * sh; CAM.z = EYE.z - Math.cos(a) * d + Math.cos(n * 1.3) * sh; CAM.y = EYE.y + q.up + Math.sin(n * 2.1 + 1) * sh; const g = c117Gy(CAM.x, CAM.z) + .075; if (CAM.y < g) CAM.y = g;
    L.low += ((L.card ? .06 : .012) - L.low) * Math.min(1, (L.dt || .016) * 2.4); const vx = EYE.x - CAM.x, vz = EYE.z - CAM.z; CAM.yaw = Math.atan2(-vx, -vz); CAM.pitch = Math.atan2(EYE.y - .012 - L.low * d - CAM.y, Math.hypot(vx, vz)); CAM.fov = q.f; L.still = S.reduce && HEAD.n > 5;   /* reduce motion: placed once, and it stays there */
  }
  /* the man who has her stands beside her in the picture, not hidden behind her head (first choice; if no such place is clear, any that is) */
  const SEE = [true, false], BARE = [false];
  function beside(x, z, L, f) { const vx = EYE.x - x, vz = EYE.z - z, wx = L.mx - x, wz = L.mz - z, a = Math.abs(Math.atan2(vx * wz - vz * wx, vx * wx + vz * wz)); return a > .2 && a < Math.atan(Math.tan(f * Math.PI / 360) * innerWidth / innerHeight) + .04; }
  function place(L, q) {
    const a = L.aim = { 0: q[2], 1: q[3], a: L.face, up: q[1], f: q[4] };
    for (const must of L.kind === 'caught' && L.mx != null ? SEE : BARE) for (const near of ONE) for (const wide of must ? ROUND : WIDE) for (let j = 1; j > -2; j -= 2) { const s = L.side * j, ang = L.face + s * Math.max(.08, Math.min(q[0] * wide, 1.3 - L.half)), d = q[2] * near, x = EYE.x - Math.sin(ang) * d, z = EYE.z - Math.cos(ang) * d, y = Math.max(EYE.y + q[1], c117Gy(x, z) + .08); if (must && !beside(x, z, L, q[4])) continue; if (open(x, y, z, L)) { a.a = ang; a[0] *= near; a[1] *= near; L.side = s; return; } }
    /* no clear place: close in on whichever side has nobody in the way */
    a.f = q[4] + 6; a[0] = .8; a[1] = .72; a.up = .06; for (let i = 0; i < 7; i++) { const ang = L.face + (i & 1 ? 1 : -1) * (i + 1 >> 1) * .3; if (past(EYE.x - Math.sin(ang) * .8, EYE.z - Math.cos(ang) * .8)) { a.a = ang; return; } }
  }
  /* ---------- light: what found her, on the side of her face away from the lens; the moon behind her ---------- */
  const KEY = { spotted: [[1, .68, .4], 4.6, true], caught: [[1, .64, .36], 4, true], struck: [[1, .78, .56], 3.4, false], fallen: [[1, .7, .45], 4, true], late: [[1, .76, .52], 3.2, false] }, RIM = [.55, .68, .95], FILL = [.86, .88, .95], SOFT = [1, .95, .86], LIT = { day: 2.3, sun: .3, open: .6, d: 1.5, key: .8, rim: .5, back: 1.2, top: .8, fill: .28, amb: .32 };
  function light(L, hour) {
    const was = tod; let day; try { if (hour != null) tod = hour; day = skyDay(); } finally { tod = was; }   /* the scene's own hour, not the island's */
    const n = L.night = 1 - day, K = KEY[L.kind], spot = L.kind === 'spotted', on = spot ? sm(.1, .36, L.t) : 1, a = L.face - L.side * (.95 + (spot ? .8 * (1 - sm(.1, .8, L.t)) : 0)), up = L.pos >= PRONE ? .42 : .5, b = L.face + L.side * .6;
    c117Light(EYE.x - Math.sin(a) * LIT.d, EYE.y + up, EYE.z - Math.cos(a) * LIT.d, 3.4, n > .5 ? K[0] : SOFT, LIT.key * (n > .5 ? K[1] * n : LIT.day * (1 - n)) * on, n > .5 && K[2]); if (n < .85) c117Light(CAM.x, CAM.y + .3, CAM.z, 3, SOFT, LIT.open * (1 - n), false); if (n < .15) return;
    c117Light(EYE.x + Math.sin(b) * LIT.back, EYE.y + LIT.top, EYE.z + Math.cos(b) * LIT.back, 2.4, RIM, LIT.rim * n, false); c117Light(CAM.x, CAM.y + .2, CAM.z, 2.6, FILL, LIT.fill * n, false);
  }
  /* ---------- sand in the air, or the sea running off her: 72 points, worked out from her clock on the GPU ---------- */
  let mp = null, mb = null; const MOTES = 72, COLS = { sand: [.62, .52, .42], sea: [.72, .84, .95] };
  function motes() {
    const L = M.live; if (!L || S.reduce || !HEAD.n || (S.quality ?? 1) === 0 || mp === false) return;
    if (!mp) { try { mp = mkProg(`attribute vec4 aR;uniform mat4 uVP;uniform vec3 uC,uCam;uniform vec4 uK;uniform float uPx;varying float vA;/* nolight116 */
void main(){float t=uK.x;vec3 r=aR.xyz*2.-1.,p;float a=1.;
if(uK.y<.5||aR.w>.62){p=uC+r*vec3(.62,.42,.62)+vec3(sin(t*.7+aR.w*40.),-.25*t+.6*fract(aR.x*7.),cos(t*.6+aR.y*31.))*vec3(.05,.12,.05);a=.5;}
else if(uK.y<1.5){float s=max(0.,t-uK.z);p=vec3(uC.x+r.x*.34,uK.w,uC.z+r.z*.34)+vec3(r.x*1.1,.9+aR.y*1.9,r.z*1.1)*s*(1.-.22*s)-vec3(0.,4.9*s*s,0.);a=step(uK.w,p.y)*step(.0001,s);}
else{float s=fract(t*.9+aR.w*3.7)*.62;p=uC+vec3(r.x*.11,-.02+.05*aR.y,r.z*.11)+vec3(r.x*.35,.12*aR.y,r.z*.35)*s-vec3(0.,4.9*s*s,0.);a=smoothstep(0.,.05,s)*step(uK.w,p.y);}
vec4 q=uVP*vec4(p,1.);float w=max(q.w,.05),near=1.-smoothstep(.16,.5,w),z=(.0011+.0024*aR.w)*uPx/w;gl_Position=q;gl_PointSize=clamp(z*(1.+near*3.5),1.,54.);vA=a*mix(.62,.10,near)*step(.1,w);}`,
      `precision mediump float;uniform vec3 uCol;varying float vA;/* nolight116 */
void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(uCol,vA*(1.-r*r));}`); const d = new Float32Array(MOTES * 4); for (let i = 0; i < d.length; i++) d[i] = hash81(i, 17, 71); mb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); } catch (e) { M.err = 'motes ' + (e && e.message); mp = false; return; } }
    const u = mp.u, sea = L.wet > 0, hit = L.kind === 'caught' ? .1 : L.kind === 'struck' ? L.fall : 99, C = sea ? COLS.sea : COLS.sand, b = gl.isEnabled(gl.BLEND);
    gl.useProgram(mp.p); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uC, EYE.x, EYE.y, EYE.z); gl.uniform4f(u.uK, L.t, sea ? 2 : hit < 90 ? 1 : 0, hit, c117Gy(L.x, L.z)); gl.uniform1f(u.uPx, (gl.drawingBufferHeight || 720) * .5 / Math.tan(CAM.fov * Math.PI / 360)); gl.uniform3f(u.uCol, C[0] * L.bright, C[1] * L.bright, C[2] * L.bright);
    enableAttrs(mp.a.aR); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.vertexAttribPointer(mp.a.aR, 4, gl.FLOAT, false, 0, 0); if (!b) gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, MOTES); gl.depthMask(true); if (!b) gl.disable(gl.BLEND); try { restoreProgE(); } catch (_) {}
  }
  /* ---------- hooks: the stage, the lens, her time ---------- */
  const GR = { spotted: 'night', caught: 'night', struck: 'night', fallen: 'rain', late: 'night' };   /* not 'grief': it takes the brown out of her skin */
  const ACT = { dur: 1, base: null, act117(u, t) { const st = ACT.base.act117(u, t, ACT.base) || {}; try { direct(C117.cast); light(M.live, st.tod); if (S.grade117 !== false && M.live.night > .4) st.grade = GR[M.live.kind]; st.amb = Math.max(LIT.amb, st.amb || 0); if (M.live.night < .5) st.sunF = Math.min(st.sunF ?? 1, LIT.sun); M.live.bright = .85 - .5 * M.live.night; } catch (e) { M.err = 'moment ' + (e && e.message); stop(); } return st; } };
  { const old = c117Shot; c117Shot = function () { const s = old.apply(this, arguments); if (!M.live || !s || !s.act117 || !HH.islandNight.active) return s; ACT.base = s; ACT.dur = s.dur; return ACT; }; }
  const mine = () => !!M.live && !!M.live.aim && HH.islandNight.active;
  { const old = cinematicFrame69; cinematicFrame69 = function () { const c = old.apply(this, arguments); return mine() ? CAM : c; }; }
  { const old = camFovY; camFovY = function (asp) { return mine() ? (asp < 1 ? CAM.fov * 1.5 : CAM.fov) * Math.PI / 180 : old.apply(this, arguments); }; }
  if (typeof dofState831 === 'function') { const old = dofState831, D3 = [1, 2.4, 1]; dofState831 = function () { const r = old.apply(this, arguments); if (!mine()) return r; D3[0] = Math.hypot(EYE.x - CAM.x, EYE.y - CAM.y, EYE.z - CAM.z); return D3; }; }   /* the finishing pass's own depth of field (computers): sharp on her, soft behind */
  { const old = c117DrawActors; c117DrawActors = function () { const r = old.apply(this, arguments); if (M.live && !(C117.depth > 1)) motes(); return r; }; }
  let her = false;   /* she is being drawn now, with this face */
  { const old = drawHumanMesh; drawHumanMesh = function (d, age, ok, eff, x, y, z, yaw, anim, mvf, t, o) {
    const L = M.live, p = L && o && o.pose117; if (p !== 'moment16' && p !== 'moment16b') return old.apply(this, arguments);
    if (d && typeof nat95State === 'function') { const q = nat95State(d.uid); q.bodyYaw = q.headYaw = yaw; q.bodyW = q.turnK = 0; }   /* 023 turns every body after its yaw on a spring, head first. This is a cut: they are there already (as the crawl does it, 055zzzzz2) */
    let r; her = p === 'moment16'; if (her && L.wet) { o.hairWet16 = L.wet; o.wet16 = L.wet; } const free = o.noGround118; if (!her) o.noGround118 = true;   /* he stands as high as the shot needs: on a slope 024 would plant his feet on the rock below her and take his hand off her. They are out of the picture */
    try { r = old.apply(this, arguments); } finally { her = false; o.noGround118 = free; }
    const B = HU.bones; if (!B || B.length < 352) return r;
    if (p === 'moment16') {
      const k = HEAD.n < 2 ? 1 : 1 - Math.exp(-(L.real - HEAD.at) * 7), s = 1 / (Math.hypot(B[40], B[41], B[42]) || 1), v = 1 / (Math.hypot(B[36], B[37], B[38]) || 1); HEAD.at = L.real; HEAD.n++;
      HEAD.x += (B[44] - HEAD.x) * k; HEAD.y += (B[45] - HEAD.y) * k; HEAD.z += (B[46] - HEAD.z) * k; HEAD.fx = -B[40] * s; HEAD.fy = -B[41] * s; HEAD.fz = -B[42] * s; HEAD.ux += (B[36] * v - HEAD.ux) * k; HEAD.uy += (B[37] * v - HEAD.uy) * k; HEAD.uz += (B[38] * v - HEAD.uz) * k; for (let i = 0; i < 3; i++) { HEAD.s[i] = B[60 + i]; HEAD.s[3 + i] = B[76 + i]; }
    } else if (HEAD.n) {   /* his hand to her hair, or to the shoulder nearer him */
      const S0 = HEAD.s, px = B[348] - B[340] * .085, py = B[349] - B[341] * .085, pz = B[350] - B[342] * .085, near = Math.hypot(S0[0] - px, S0[2] - pz) < Math.hypot(S0[3] - px, S0[5] - pz) ? 0 : 3, tx = L.hair ? B44(0) : S0[near], ty = L.hair ? B44(1) : S0[near + 1] + .05, tz = L.hair ? B44(2) : S0[near + 2], ex = tx - px, ey = ty - py, ez = tz - pz, k = MAN.n < (L.hair ? 7 : 3) ? .85 : 1 - Math.exp(-(L.real - MAN.at) * 9); MAN.at = L.real; MAN.n++;
      MAN.gap = Math.hypot(ex, ey, ez); MAN.x = cl(MAN.x + ex * k, -.7, .7); MAN.z = cl(MAN.z + ez * k, -.7, .7); MAN.p = cl(MAN.p + ey * 1.5 * k, -.95, .9); MAN.y = cl(MAN.y + (MAN.p > .85 || MAN.y > .01 || MAN.p < -.85 || MAN.y < -.01 ? ey * k : 0), -.4, .32);   /* only when his arm is as high as it goes does he come up to her, and only when it is as low as it goes does he come down: with her below him on a slope his hand hung 25 cm over her */
    }
    return r; }; try { window.drawHumanMesh = drawHumanMesh; } catch (_) {} }
  const B44 = i => i === 0 ? HEAD.x + HEAD.ux * .15 - HEAD.fx * .1 : i === 1 ? HEAD.y + HEAD.uy * .15 - HEAD.fy * .1 : HEAD.z + HEAD.uz * .15 - HEAD.fz * .1;   /* the crown of her head */
  { const old = LEADSKIN16.read; LEADSKIN16.read = function (f) { const r = old.apply(this, arguments); if (her && M.live) { const a = FACE; f.lid = a.lid; f.jaw = a.jaw; f.smile = a.smile; f.brow = a.brow; f.browIn = a.browIn; f.wide = a.wide; f.gx = a.lx; f.gy = a.ly; f.pucker = a.pucker; } return r; }; }   /* on her clock: no blink or glance of the ordinary kind */
  /* the same morphs as everyone's (LEADSKIN16.morph), allowed to go further than talk ever needs: a scream, bared teeth, brows up and together */
  { const old = LEADSKIN16.morph; LEADSKIN16.morph = function (u, f, s) { if (!her || !M.live) return old.apply(this, arguments); if (u.uOpen) gl.uniform1f(u.uOpen, cl(f.jaw * 4, 0, 1)); const R = REACH;
    gl.uniform3f(u.uM0, (cl(f.lid, 0, 1) * 1.02 - cl(f.wide, 0, 1) * R[0]) * s[0], cl(f.jaw, 0, 1) * R[1] * s[1], cl(f.smile, -1, 1) * R[2] * s[2]); gl.uniform3f(u.uM1, cl(f.brow, -1, 1) * R[3] * s[3], cl(f.browIn, -.2, 1) * R[4] * s[4], cl(f.pucker, -1, 1) * s[5]); }; }
  { const old = LEADSKIN16.drawEyes; LEADSKIN16.drawEyes = function (m, f, L, B, a) { return old.call(this, m, f, L, B, her && M.live ? Math.max(a || 0, FACE.tears) : a); }; }
  { const old = faceUniforms; faceUniforms = function (pr, dn, age, o) { const r = old.apply(this, arguments); if (o && o.wet16 && pr && pr.u && pr.u.uBathWet) gl.uniform1f(pr.u.uBathWet, o.wet16 * .8); return r; }; }
  { const old = HAIR16.step; let lag = 0, was = null; HAIR16.step = function (m, st, B, now, wx, wy, wz, g) { const L = M.live; if (L && L !== was) { lag += was ? was.lag : 0; was = L; } return old.call(this, m, st, B, now - lag - (was ? was.lag : 0), wx, wy, wz, g); }; }
  { const old = HH.islandNight.begin; HH.islandNight.begin = function (root) {
    const o = old.apply(this, arguments); isl = o; wrap = root && root.querySelector ? root.querySelector('#lisunaNight') : null; warm();
    try {
      const scene = o.scene; o.scene = function (title) { stop(); const r = scene.apply(this, arguments); if (title === 'Mission failed' && M.on) queueMicrotask(() => { try { const p = wrap && wrap.querySelector('p'); if (isl === o && wrap && wrap.querySelector('h2').textContent === 'Mission failed') begin(p.textContent, M.force || kindOf(p.textContent)); } catch (e) { M.err = 'start ' + (e && e.message); stop(); } }); return r; };
      for (const n of ['travel', 'travelTo', 'setStage', 'chase', 'close']) if (typeof o[n] === 'function') { const f = o[n]; o[n] = function () { stop(); return f.apply(this, arguments); }; }
      const paint = o.paint; if (paint) o.paint = function () { painted = performance.now(); return paint.apply(this, arguments); };
      const mix = o.mix, q = mix && Object.getOwnPropertyDescriptor(mix, 'quiet'); if (q && q.get && q.configurable) Object.defineProperty(mix, 'quiet', { get() { return hush() || q.get.call(mix); }, configurable: true });
    } catch (e) { M.err = 'begin ' + (e && e.message); }
    return o; }; }
  const hush = () => !!M.live && !M.live.card, early = () => { const L = M.live; if (!L) return false; if (!L.card) return true; if (L.grace) { L.said = performance.now() + L.grace; L.grace = 0; L.looks = 3; } if (L.looks > 0) { L.looks--; return true; } return performance.now() < L.said; };   /* early: a press now is not a choice yet: the words are not up, or only just (counted from the first look at the pad after they are drawn, and at least three looks, so one frame that hangs cannot use the time up) */
  /* The pages are painted twenty times a second; slow motion needs every frame. And a press brings the words before it chooses.
     c.frame is an accessor, not a plain wrapper: 055zzz7b holds a scene in the dark until its faces are in and then puts the page's own frame back, which would drop a wrapper without a word. */
  { const play = HH.firstNight.play; HH.firstNight.play = function () {
    const c = play.apply(this, arguments); if (!c || !c.frame) return c; const PREV = [], input = c.input; let inner = c.frame;
    const outer = function (g, b, prev, only) {
      const e = early(); if (e && b && (b[0] || b[12] || b[13])) { if (b[0] && !(prev && prev[0])) press(); for (let i = 0; i < 17; i++) PREV[i] = prev ? prev[i] : 0; PREV[0] = PREV[12] = PREV[13] = 1; prev = PREV; }
      const r = inner.call(this, g, b, prev, only); if (M.live && !only && isl && isl.paint && !document.hidden && performance.now() - painted > 9) isl.paint(); return r; };
    Object.defineProperty(c, 'frame', { configurable: true, enumerable: true, get: () => outer, set(f) { if (typeof f === 'function' && f !== outer) inner = f; } });
    c.input = function (k) { if (early()) { if (k === 0) press(); return; } return input.apply(this, arguments); };
    return c; }; }
  function press() { if (M.live && M.live.real > .7) say(220); }
  function say(ms) { const L = M.live; if (!L || L.card) return; L.card = true; L.grace = ms || 480; if (wrap) wrap.classList.add('said16'); if (ui) ui.classList.add('said'); back(1.4); }
  /* ---------- the frame round it ---------- */
  function dress() {
    if (!wrap) return; if (!ui || !ui.isConnected) { ui = document.createElement('div'); ui.id = 'moment16'; ui.innerHTML = '<style>#moment16{position:absolute;inset:0;pointer-events:none;overflow:hidden}#moment16 i{position:absolute;left:0;right:0;height:0;background:#000;transition:height .5s cubic-bezier(.2,.7,.2,1)}#moment16 .t{top:0}#moment16 .b{bottom:0}#moment16.on i{height:9.5%}#moment16.said .b{height:0}#moment16 b{position:absolute;inset:0;opacity:0;transition:opacity .7s;background:radial-gradient(ellipse 56% 74% at 50% 46%,transparent 40%,rgba(0,0,0,.4) 100%)}#moment16.on b{opacity:1}@media(pointer:fine){#moment16.on u{position:absolute;inset:0;backdrop-filter:blur(5px);-webkit-mask-image:radial-gradient(ellipse 36% 66% at 50% 48%,transparent 62%,#000 100%);mask-image:radial-gradient(ellipse 36% 66% at 50% 48%,transparent 62%,#000 100%)}}body.moment16 #obj837,body.moment16 #mark837,body.moment16 #qg837,body.moment16 #lisunaTalk{visibility:hidden!important}#lisunaNight.moment16 article{opacity:0;transform:translateY(12px);pointer-events:none}#lisunaNight.moment16.said16 article{opacity:1;transform:none;pointer-events:auto;transition:opacity .8s,transform .8s}</style><u></u><b></b><i class="t"></i><i class="b"></i>'; wrap.parentNode.insertBefore(ui, wrap); wrap.parentNode.addEventListener('pointerup', () => { if (hush()) press(); }); }
    ui.className = 'on' + (M.live.card ? ' said' : ''); wrap.classList.add('moment16'); wrap.classList.toggle('said16', M.live.card); document.body.classList.add('moment16');
  }
  /* ---------- sound: the island drops away; her heart, her breath ---------- */
  /* her takes for this (docs/VOICE-LINES-WANTED.md, section 10): add a file here when it is in. Until then the nearest she has, slowed a little */
  const TAKES = { spotted: [], caught: [], struck: [], fallen: [], late: [] }, STANDIN = { spotted: [['crawl_hold', .86], ['fearful', .84]], caught: [['combat_grabbed', .84], ['combat_struggle', .84]], struck: [['hurt_stab', .78], ['hurt_severe', .82]], fallen: [['combat_recover', .84], ['pain_persistent', .82]], late: [['scream_terror', .8], ['combat_overwhelmed', .82]] };
  const BUF = new Map(); let out = null, playing = [];
  function load(k) { if (BUF.has(k) || typeof AC === 'undefined' || !AC) return Promise.resolve(BUF.get(k)); return fetch('audio/voice/lisuna/lisuna_' + (/_\d\d$/.test(k) ? k : k + '_01') + '.mp3').then(r => { if (!r.ok) throw Error(k + ' ' + r.status); return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { BUF.set(k, b); return b; }).catch(e => { M.err = 'voice ' + e.message; return null; }); }
  let warmT = 0; function warm() { clearTimeout(warmT); warmT = setTimeout(async () => { if (!S.volume) return; for (const k in STANDIN) for (const [f] of TAKES[k].concat(STANDIN[k])) { if (!isl) return; await load(f); } }, 9000); }
  function node() { if (typeof AC === 'undefined' || !AC) return null; if (!out) { out = AC.createGain(); out.connect(AC.destination); } out.gain.cancelScheduledValues(AC.currentTime); out.gain.setValueAtTime(Math.max(0, (S.volume ?? 1) * .8), AC.currentTime); return out; }
  function keep(s) { playing.push(s); s.onended = () => { const i = playing.indexOf(s); if (i >= 0) playing.splice(i, 1); }; }
  function tone(f, f2, v, d, at) { const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, d * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); keep(o); }
  function rush(f, f2, v, d, at) { if (typeof noiseBuffer === 'undefined' || !noiseBuffer) return; const t = AC.currentTime + at, s = AC.createBufferSource(), l = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuffer; s.loop = true; l.type = 'lowpass'; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(l); l.connect(g); g.connect(out); s.start(t); s.stop(t + d + .05); keep(s); }
  function duck(v, d) { if (typeof master === 'undefined' || !master) return; const n = AC.currentTime; master.gain.cancelScheduledValues(n); master.gain.setTargetAtTime((S.volume ?? 1) * .7 * v, n, d); }
  function hear(kind) {
    const L = M.live; if (typeof SCORE16 !== 'undefined') SCORE16.silentUntil = Math.max(SCORE16.silentUntil || 0, performance.now() + (S.reduce ? 1500 : L.wait * 1000 + 600)); if (typeof NIGHT16 !== 'undefined' && NIGHT16.dip) NIGHT16.dip(.12, S.reduce ? 1.5 : L.wait);
    if (!S.volume) return; try { audioInit(); } catch (_) {} if (!node()) return; duck(.14, .06); const hard = kind === 'struck' || kind === 'caught';
    tone(hard ? 74 : 60, 27, hard ? .9 : .6, 1.5, 0); rush(hard ? 2600 : 1500, 90, hard ? .3 : .2, 1.7, 0); if (kind === 'struck') tone(3150, 3080, .022, 5.5, .25);
    const slowing = kind === 'struck'; let at = .85; for (let i = 0; i < 6; i++) { const v = slowing ? .5 * (1 - i * .15) : .5; tone(58, 40, v, .19, at); tone(50, 35, v * .7, .22, at + .2); at += slowing ? 1.05 + i * .3 : 1.08 - i * .04; }
    const set = TAKES[kind].length ? TAKES[kind] : STANDIN[kind], [f, rate] = set[fresh(kind + 'v', set.length, 1)]; L.voice = f;
    load(f).then(b => { if (!b || M.live !== L || !out) return; const s = AC.createBufferSource(), g = AC.createGain(), e = AC.createDelay(1), eg = AC.createGain(), lp = AC.createBiquadFilter(), t = AC.currentTime + .12; s.buffer = b; s.playbackRate.value = rate; g.gain.value = .95; e.delayTime.value = .21; eg.gain.value = .26; lp.type = 'lowpass'; lp.frequency.value = 1500; s.connect(g); g.connect(out); g.connect(e); e.connect(lp); lp.connect(eg); eg.connect(out); eg.connect(e); s.start(t); keep(s); });
  }
  function back(d) { if (typeof SCORE16 !== 'undefined') SCORE16.silentUntil = Math.min(SCORE16.silentUntil || 0, performance.now() + 700); if (typeof AC !== 'undefined' && AC && typeof master !== 'undefined' && master && S.volume) { const n = AC.currentTime; master.gain.cancelScheduledValues(n); master.gain.setTargetAtTime((S.volume ?? 1) * .7 * .55, n, d / 3); } }
  function quiet() { try { if (typeof AC === 'undefined' || !AC) return; const n = AC.currentTime; if (out) { out.gain.cancelScheduledValues(n); out.gain.setTargetAtTime(0, n, .06); } for (const s of playing.splice(0)) try { s.stop(n + .3); } catch (_) {} if (typeof master !== 'undefined' && master) { master.gain.cancelScheduledValues(n); master.gain.setTargetAtTime((S.volume ?? 1) * .7, n, .15); } } catch (_) {} }
  return { state: M, kindOf, F, REACH, TELLS, stop, say, PARTS, CUTS, LENS, KEY, LIT, LIEP, HEAD, MAN, EYE, CAM, FACE, V, begin, get island() { return isl; }, get wrap() { return wrap; } };
})();
window.MOMENT16 = MOMENT16;
/* ===================== [THE MOMENT 16] END ===================== */
