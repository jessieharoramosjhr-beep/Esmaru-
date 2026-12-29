/* BODYFORM16: where each part of a body sits, and what shape it has. Not how big it is: that is BODYPARTS16 (055zzjc).
   What: for every part of the Body page a few sliders of place and shape. The breasts: higher or lower on the chest, closer or further apart, how wide they stand, how far out, how full above
   and below, how much they hang, which way they point. The shoulders slope or stand square, roll forward or are held back; the waist sits high or low; the belly sits high or low, hangs, spills
   over at the sides; the hips have a dip or none; the buttocks sit high or low, are full above or below; the calf muscle sits high or low; and so on (LIST below).
   And before anybody has moved a slider: breasts that look like breasts. Whatever model they were taken from, they stand on the ribs, lie nearly straight above, are round below, hang more the
   heavier they are and the older the person is, point a little outwards, and the two are never quite the same.
   Why: Jessie, 29 Dec 2026: "Alongside being able to adjust the size of the breast, you should be able to adjust where on the chest they are. And kind of be able to adjust [...] different
   things around it so it looks more natural and is more customizable. Because those look fake and don't look very good." And: "I feel like you could use that concept for other parts of the body".
   Research: docs/BODY-SHAPE.md, "Where the parts sit" (the footprint between second and sixth rib, breastbone and side; the fold at the sixth rib; upper part to lower part 45 to 55, the upper
   line straight or a little hollow; what makes them hang: age, weight, size, pregnancies; most women's two are not alike; the four outlines of a seat, and the dip at the hip joint).
   How: each is a small smooth push on the points of the game's coarse body, made once when the shape is made (BODYPARTS16 calls apply); clothes, wounds, hunger and every movement work on what
   comes out. The breasts are taken off the ribs first (the wall under them is the smooth sheet spanned by the skin around them), changed as a mound on that wall, and put back.
   Who: adults. Under 18 nothing is offered or drawn. The people of the story keep their own bodies: only people with parts or a form of their own come here.
   Saves: optional, bf: { 'bust.up': 40, ... }, -100 to 100, nothing for nought. Cost: under 2 ms, once per change of a body. Nothing per frame. Owner claude1. */
const BODYFORM16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, bell = x => { const q = 1 - x * x; return q > 0 ? q * q : 0; };
  /* key, less, more, label. w: women only */
  const LIST = [
    ['bust.up', 'lower', 'higher', 'Place on the chest', 'w'], ['bust.apart', 'closer together', 'further apart', 'Apart', 'w'], ['bust.wide', 'narrower', 'wider', 'How wide they stand', 'w'], ['bust.out', 'flatter', 'further out', 'How far out', 'w'],
    ['bust.top', 'less above', 'fuller above', 'Upper part', 'w'], ['bust.low', 'less below', 'fuller below', 'Lower part', 'w'], ['bust.hang', 'firmer', 'hang more', 'Hang', 'w'], ['bust.turn', 'forwards', 'outwards', 'Which way they point', 'w'],
    ['shoulders.slope', 'sloping', 'square', 'Slope'], ['shoulders.fwd', 'held back', 'rolled forward', 'Carried'], ['shoulders.round', 'flatter', 'rounder', 'Roundness'], ['shoulders.neck', 'flat', 'rising to the neck', 'Neck line'],
    ['chest.deep', 'flatter', 'deeper', 'Depth'], ['chest.low', 'drawn in', 'flaring', 'Lower ribs'], ['chest.back', 'flatter', 'rounder', 'Upper back'],
    ['arms.upper', 'thinner', 'thicker', 'Upper arm'], ['arms.fore', 'thinner', 'thicker', 'Forearm'], ['arms.wrist', 'thinner', 'thicker', 'Wrist'],
    ['waist.up', 'lower', 'higher', 'Where it is narrowest'], ['waist.back', 'flat', 'hollow', 'Small of the back'], ['waist.side', 'straight', 'drawn in', 'Curve'],
    ['belly.up', 'lower', 'higher', 'Where it is roundest'], ['belly.hang', 'firm', 'hanging', 'Hang'], ['belly.top', 'flatter', 'rounder', 'Above the navel'], ['belly.side', 'none', 'spilling over', 'Over the hips'],
    ['hips.up', 'lower', 'higher', 'Where they are widest'], ['hips.dip', 'filled', 'dipping in', 'Between hip and thigh'], ['hips.bone', 'soft', 'bony', 'Hip bones'],
    ['buttocks.up', 'lower', 'higher', 'Place'], ['buttocks.top', 'flatter', 'fuller', 'Upper part'], ['buttocks.low', 'flatter', 'fuller', 'Lower part'], ['buttocks.side', 'hollow', 'full', 'Sides'], ['buttocks.hang', 'firm', 'hanging', 'Hang'],
    ['thighs.in', 'apart', 'touching', 'Inside'], ['thighs.out', 'straight', 'rounded', 'Outside'], ['thighs.front', 'flatter', 'fuller', 'Front'], ['thighs.back', 'flatter', 'fuller', 'Back'],
    ['calves.up', 'lower', 'higher', 'Where the muscle sits'], ['calves.back', 'flatter', 'fuller', 'Muscle'], ['calves.knee', 'thinner', 'thicker', 'Knee'], ['calves.ankle', 'thinner', 'thicker', 'Ankle']
  ].map(([k, less, more, label, w]) => ({ k, part: k.split('.')[0], less, more, label, w: !!w }));
  const BY = new Map(LIST.map(f => [f.k, f])), api = { LIST, BY, made: 0, ms: 0 };
  api.of = (part, fem) => LIST.filter(f => f.part === part && (!f.w || fem));
  api.get = (d, k) => d.bf && d.bf[k] || 0;
  api.set = (d, k, v) => { if (!BY.has(k)) return; v = Math.round(clamp(+v || 0, -100, 100)); const b = Object.assign({}, d.bf || {}); if (v) b[k] = v; else delete b[k]; if (Object.keys(b).length) d.bf = b; else delete d.bf; };
  /* what sets one body apart from the next: for whoever the game makes up, one thing about each part and three about the breasts, seldom much of it */
  const some1 = (rnd, m) => Math.round((rnd() + rnd() + rnd() - 1.5) / 1.5 * m), full = o => Object.keys(o).length ? o : null;
  api.some = (fem, rnd = Math.random) => { const o = {}; for (const p of new Set(LIST.map(f => f.part))) { const L = api.of(p, fem); for (let n = p === 'bust' ? 3 : 1; n > 0 && L.length; n--) { const f = L.splice(Math.min(L.length - 1, (rnd() * L.length) | 0), 1)[0], v = some1(rnd, 60); if (Math.abs(v) >= 6) o[f.k] = v; } } return full(o); };
  /* a child has it from both, more from the parent of the same sex, and a little that is nobody's */
  api.child = (same, other, fem, rnd = Math.random) => { const a = same && same.bf || {}, b = other && other.bf || {}, o = api.some(fem, rnd) || {}; for (const k in o) o[k] = Math.round(o[k] * .5); for (const f of LIST) { if (f.w && !fem) continue; const v = clamp(Math.round((o[f.k] || 0) + (a[f.k] || 0) * .5 + (b[f.k] || 0) * .25), -100, 100); if (Math.abs(v) >= 5) o[f.k] = v; else delete o[f.k]; } return full(o); };

  /* ---------- the net: who stands next to whom ---------- */
  let NB = null, NS = null; function net() { if (NB) return; const n = MB.n, [r0, rn] = MB.R.b0, S = Array.from({ length: n }, () => new Set()); for (let t = r0; t < r0 + rn; t += 3) { const a = MB.idx[t], b = MB.idx[t + 1], c = MB.idx[t + 2]; S[a].add(b).add(c); S[b].add(a).add(c); S[c].add(a).add(b); } NS = new Int32Array(n + 1); let k = 0; for (let i = 0; i < n; i++) { NS[i] = k; k += S[i].size; } NS[n] = k; NB = new Int32Array(k); k = 0; for (let i = 0; i < n; i++) for (const j of S[i]) NB[k++] = j; }
  let SEAM = null;      /* the skin lies in several sheets that share an edge: points in one place move as one */
  function seams() { if (SEAM) return SEAM; const m = new Map(), P = MB.pos; SEAM = []; for (let i = 0; i < MB.n; i++) { const k = Math.round(P[i * 3] * 2000) + ',' + Math.round(P[i * 3 + 1] * 2000) + ',' + Math.round(P[i * 3 + 2] * 2000); const a = m.get(k); if (a) a.push(i); else m.set(k, [i]); } for (const a of m.values()) if (a.length > 1) SEAM.push(a); return SEAM; }

  /* ---------- the breasts ---------- */
  let BS = null;      /* for each side: the points of the mound, the ring around it counted in */
  function sides(B) {
    if (BS) return BS; net(); const n = MB.n, P = MB.pos, out = []; for (const sd of [1, -1]) { const L = []; for (let i = 0; i < n; i++) if (B[i] > 0 && P[i * 3] * sd > 0) L.push(i); const at = new Map(L.map((i, k) => [i, k])); out.push({ sd, L: Int32Array.from(L), at, w: Float32Array.from(L, i => B[i]), W: new Float32Array(L.length * 3), O: new Float32Array(L.length * 3) }); } return BS = out;
  }
  let MD = null, SK = null, ND = null;      /* how far the skin around goes along when a breast is moved: all of it near by, less and less away from it, as skin does. ND: which way that skin looks */
  function skin(B) { if (SK) return SK; net(); const n = MB.n; let a = Float32Array.from(B), b = new Float32Array(n); for (let it = 0; it < 9; it++) { for (let i = 0; i < n; i++) { if (coords().arm[i] || MB.gc[i] === 3) { b[i] = 0; continue; } let s = 0; const p = NS[i], q = NS[i + 1]; for (let k = p; k < q; k++) s += a[NB[k]]; b[i] = Math.max(B[i] > .5 ? 1 : 0, (s / (q - p || 1)) * .72 + a[i] * .28); } const t = a; a = b; b = t; } ND = new Float32Array(n * 3); return SK = a; }
  function slide(P, B, ap, up) {
    const F = skin(B), n = MB.n, [r0, rn] = MB.R.b0; ND.fill(0); for (let t = r0; t < r0 + rn; t += 3) { const a = MB.idx[t], b = MB.idx[t + 1], c = MB.idx[t + 2]; if (!(F[a] + F[b] + F[c])) continue; const i = a * 3, j = b * 3, k = c * 3, ux = P[j] - P[i], uy = P[j + 1] - P[i + 1], uz = P[j + 2] - P[i + 2], vx = P[k] - P[i], vy = P[k + 1] - P[i + 1], vz = P[k + 2] - P[i + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [i, j, k]) { ND[q] += x; ND[q + 1] += y; ND[q + 2] += z; } }
    for (let i = 0; i < n; i++) { const f = F[i]; if (f < .004 || B[i] > 0) continue; const o = i * 3, l = Math.hypot(ND[o], ND[o + 1], ND[o + 2]) || 1, x = ND[o] / l, y = ND[o + 1] / l, z = ND[o + 2] / l, dx = Math.sign(MB.pos[o]) * ap * f * sm(0, .35, Math.abs(MB.pos[o])), dy = up * f, d = dx * x + dy * y; P[o] += dx - d * x; P[o + 1] += dy - d * y; P[o + 2] -= d * z; }
  }
  const A6 = new Float64Array(42);      /* a curved sheet z = a + bx + cy + dx2 + exy + fy2 through the wall: how deep the ribs lie where the mound is moved to */
  function sheet(S, q) {
    A6.fill(0); const f = new Float64Array(6), W = S.W; let cx = 0, cy = 0; const m = S.L.length; for (let k = 0; k < m; k++) { cx += W[k * 3]; cy += W[k * 3 + 1]; } cx /= m; cy /= m;
    for (let k = 0; k < m; k++) { const x = W[k * 3] - cx, y = W[k * 3 + 1] - cy, z = W[k * 3 + 2]; f[0] = 1; f[1] = x; f[2] = y; f[3] = x * x; f[4] = x * y; f[5] = y * y; for (let r = 0; r < 6; r++) { for (let c = 0; c < 6; c++) A6[r * 7 + c] += f[r] * f[c]; A6[r * 7 + 6] += f[r] * z; } } for (let r = 0; r < 6; r++) A6[r * 7 + r] += 1e-6;
    for (let r = 0; r < 6; r++) { let p = r; for (let i = r + 1; i < 6; i++) if (Math.abs(A6[i * 7 + r]) > Math.abs(A6[p * 7 + r])) p = i; for (let c = 0; c < 7; c++) { const t = A6[r * 7 + c]; A6[r * 7 + c] = A6[p * 7 + c]; A6[p * 7 + c] = t; } for (let i = 0; i < 6; i++) if (i !== r) { const g = A6[i * 7 + r] / A6[r * 7 + r]; for (let c = r; c < 7; c++) A6[i * 7 + c] -= g * A6[r * 7 + c]; } } for (let r = 0; r < 6; r++) q[r] = A6[r * 7 + 6] / A6[r * 7 + r];
    return (x, y) => { x -= cx; y -= cy; return q[0] + q[1] * x + q[2] * y + q[3] * x * x + q[4] * x * y + q[5] * y * y; };
  }
  function bust(dn, age, P, B, v) {
    /* breasts of somebody else's body on this chest, or made much larger with the size alone, have edges where theirs ended: those are made anew. Somebody's own keep their own shape */
    const bp = dn.bp || {}, alien = Math.max(bp.bust && bp.bust !== 'own' && bp.bust !== bp.chest ? 1 : 0, sm(.55, .95, dn.chest ?? .5), bp.bust === 'own' ? .5 : 0);
    let most = 0; const S2 = sides(B), F = skin(B), seed = Math.abs(Math.imul((dn.uid | 0) ^ 0x5bd1e995, 0x9E3779B1)) % 1000 / 1000;
    for (const S of S2) {
      const { sd, L, at, w, W, O } = S, m = L.length; for (let k = 0; k < m; k++) for (let c = 0; c < 3; c++) W[k * 3 + c] = P[L[k] * 3 + c];
      /* the wall: the sheet the skin around the breast would span without it */
      for (let it = 0; it < 70; it++) for (let k0 = 0; k0 < m; k0++) { const k = it & 1 ? m - 1 - k0 : k0, i = L[k], a = NS[i], b = NS[i + 1]; let x = 0, y = 0, z = 0; for (let q = a; q < b; q++) { const j = NB[q], h = at.get(j); if (h === undefined) { x += P[j * 3]; y += P[j * 3 + 1]; z += P[j * 3 + 2]; } else { x += W[h * 3]; y += W[h * 3 + 1]; z += W[h * 3 + 2]; } } const c = b - a; W[k * 3] = x / c; W[k * 3 + 1] = y / c; W[k * 3 + 2] = z / c; }
      let hm = 0, hs = 0, cx = 0, cy = 0, sw = 0, nx = 0, ny = 0, nz = 0; for (let k = 0; k < m; k++) { let l = 0; for (let c = 0; c < 3; c++) { O[k * 3 + c] = P[L[k] * 3 + c] - W[k * 3 + c]; } l = Math.max(0, O[k * 3 + 2]); hm = Math.max(hm, l); const q = l * l; cx += W[k * 3] * q; cy += W[k * 3 + 1] * q; sw += q; nx += O[k * 3] * l; ny += O[k * 3 + 1] * l; nz += O[k * 3 + 2] * l; }
      if (hm < .12) continue; cx /= sw; cy /= sw;
      /* the footprint is that of the chest itself; where the model had most of it pulls the middle a little */
      let fx = 0, fy = 0, fw = 0, sx = 0, sy = 0; for (let k = 0; k < m; k++) { fx += W[k * 3] * w[k]; fy += W[k * 3 + 1] * w[k]; fw += w[k]; } fx /= fw; fy /= fw; cx = fx + (cx - fx) * .25; cy = fy + (cy - fy) * .3; const z = sheet(S, S.q || (S.q = new Float64Array(6))), zm = z(cx, cy), across = (X, Z) => { const x = X - cx, d = Math.hypot(x, Z - zm); return x * sd < 0 ? -d : d; };      /* measured along the ribs, which go round to the side */
      let Rm = .2, Rl = .2, Rt = .2, Rb = .2; for (let k = 0; k < m; k++) { if (w[k] < .06) continue; const s = across(W[k * 3], W[k * 3 + 2]), y = W[k * 3 + 1] - cy; if (Math.abs(y) < .4) { Rm = Math.max(Rm, -s); Rl = Math.max(Rl, s); } Rt = Math.max(Rt, y); Rb = Math.max(Rb, -y); } Rt *= .92; Rb *= .76; hs = hm;
      /* no breast stands out further than its own foot is wide: what is too much goes into the width */
      { const far = .78 * (Rm + Rl) * .5 * 1.15; if (hm > far) hm = far + (hm - far) * .30; } most = Math.max(most, hs);
      /* what is natural for their size and age; what the model already has of it is counted. The mound itself is drawn towards the shape a breast has: long and nearly straight above, round
         below, its furthest point a little under the middle; the fuller, the more, for a full one from a heavy body keeps the edges of that body otherwise, and stands like half a ball */
      const big = sm(.30, 1.05, hm), old = sm(26, 72, age), had = clamp(Math.atan2(-ny, nz), -.4, .8), want = .06 + .20 * big + .30 * old * (.35 + .65 * big), odd = (seed - .5) * sd, keep = .95 - .89 * alien * sm(.42, .80, hs), ay = cy - .12 * Rb;
      const th = Math.max(0, want - Math.max(0, had) * keep) + v('bust.hang') * (v('bust.hang') > 0 ? .42 : .26) + odd * .03, tn = (.05 + .08 * big) * sd + v('bust.turn') * .30 * sd, up = v('bust.up') * (v('bust.up') > 0 ? .24 : .32) + odd * .03 - .05 * old, ap = v('bust.apart') * .20, wd = v('bust.wide') * .26, out = (1 + v('bust.out') * .34 + odd * .05) * (1 - .10 * v('bust.wide')) * (1 - .10 * big), top = v('bust.top') * .5, low = v('bust.low') * .42;
      if (api.tell) api.tell({ sd, hs, hm, had, Rm, Rl, Rt, Rb, keep, cx, cy, want, th, m });
      for (let k = 0; k < m; k++) {
        const i = L[k] * 3, o = k * 3, f = F[L[k]], fx_ = f * sm(0, .35, Math.abs(MB.pos[i])), X = W[o], Y = W[o + 1], u = Y > ay ? (Y - ay) / (Rt + cy - ay) : (Y - ay) / (Rb - cy + ay), s0 = across(X, W[o + 2]), s = s0 < 0 ? s0 / Rm : s0 / Rl; let ox = O[o], oy = O[o + 1], oz = O[o + 2];
        /* the line down the middle: long and almost straight from the top, softly over the furthest point, round below; across it is an arch, a little narrower at the top */
        const up_ = u > 0, tu = clamp(Math.abs(u), 0, 1), A = up_ ? (1 - tu) * (1 + .42 * tu) * (1 - .10 * bell(tu / .3)) + .10 * bell(tu / .3) : Math.pow(1 - tu * tu, .62), wd1 = up_ ? Math.sqrt(1 - .45 * tu * tu) : Math.sqrt(1 - .30 * tu * tu), C = Math.pow(Math.max(0, 1 - (s / wd1) ** 2), .66), H = hm * A * C * sm(0, .35, w[k] + .12);
        const e = .06, gx = (z(X + e, Y) - z(X - e, Y)) / (2 * e), gy = (z(X, Y + e) - z(X, Y - e)) / (2 * e), gl = Math.hypot(gx, gy, 1), sp = .55; let ux = -gx / gl * sp, uy = -gy / gl * sp * .5, uz = 1 / gl * sp + 1 - sp; const ul = Math.hypot(ux, uy, uz);
        ox = ox * keep + ux / ul * H * (1 - keep); oy = oy * keep + uy / ul * H * (1 - keep); oz = oz * keep + uz / ul * H * (1 - keep); const h = clamp(oz / (hs * keep + hm * (1 - keep)), 0, 1);
        let g = u > 0 ? 1 + top * bell((u - .55) / .7) : 1 + low * bell((u + .5) / .75); g *= out; ox *= g; oy *= g; oz *= g;
        const a = th * sm(0, 1, h), ca = Math.cos(a), sa = Math.sin(a), y1 = oy * ca - oz * sa, z1 = oz * ca + oy * sa; const t = tn * sm(0, .9, h), ct = Math.cos(t), st = Math.sin(t); const x2 = ox * ct + z1 * st, z2 = z1 * ct - ox * st;
        const nX = X + fx_ * sd * ap + w[k] * (X - cx) * wd, nY = Y + f * up + w[k] * (Y - cy) * wd * .6, dz = z(nX, nY) - z(X, Y); P[i] = nX + x2; P[i + 1] = nY + y1; P[i + 2] = W[o + 2] + dz + z2; }
      /* one soft pass, so that no point stands out alone */
      for (let it = 0; it < 2; it++) { for (let k = 0; k < m; k++) { const i = L[k], a = NS[i], b = NS[i + 1]; let x = 0, y = 0, z = 0; for (let q = a; q < b; q++) { const j = NB[q] * 3; x += P[j]; y += P[j + 1]; z += P[j + 2]; } const c = b - a; O[k * 3] = x / c; O[k * 3 + 1] = y / c; O[k * 3 + 2] = z / c; } for (let k = 0; k < m; k++) { const i = L[k] * 3, e = .22; for (let c = 0; c < 3; c++) P[i + c] += (O[k * 3 + c] - P[i + c]) * e; } }
    }
    /* between them and below the skin is drawn over what lies there: no ridge down the middle. The bigger they were made, the more of it */
    { const e = .5 * alien * sm(.35, .75, most), F2 = skin(B); if (e > .02) { if (!MD) { const l = []; for (let i = 0; i < MB.n; i++) if (F2[i] > .03 && B[i] < .4 && MB.pos[i * 3 + 2] > .2 && Math.abs(MB.pos[i * 3]) < .75) l.push(i); MD = { l: Int32Array.from(l), o: new Float32Array(l.length * 3) }; } const { l, o } = MD; for (let it = 0; it < 8; it++) { for (let k = 0; k < l.length; k++) { let x = 0, y = 0, z = 0; const p = NS[l[k]], q = NS[l[k] + 1]; for (let j = p; j < q; j++) { const u = NB[j] * 3; x += P[u]; y += P[u + 1]; z += P[u + 2]; } o[k * 3] = x / (q - p); o[k * 3 + 1] = y / (q - p); o[k * 3 + 2] = z / (q - p); } for (let k = 0; k < l.length; k++) { const i = l[k] * 3, w = e * sm(.03, .22, F2[l[k]]); for (let c = 0; c < 3; c++) P[i + c] += (o[k * 3 + c] - P[i + c]) * w; } } } }
    if (v('bust.up') || v('bust.apart')) slide(P, B, v('bust.apart') * .20, v('bust.up') * (v('bust.up') > 0 ? .24 : .32));
  }

  /* ---------- everything else: pushes on the points, told from the plain body ---------- */
  let CO = null;      /* T: 0 at the hip joints, 1 at the shoulder joints; L: 0 hip, 1 knee, 2 ankle; s: -1 to 1 across; f: 1 in front, -1 behind; A: 0 shoulder, 1 elbow, 2 wrist */
  function coords() {
    if (CO) return CO; const n = MB.n, P = MB.pos, J = MHB.J, hy = J.hpL[1], sy = J.shL[1], ky = J.knL[1], ay = J.anL[1], ey = J.elL[1], wy = J.wrL[1]; CO = { T: new Float32Array(n), L: new Float32Array(n), A: new Float32Array(n), side: new Float32Array(n), front: new Float32Array(n), trunk: new Uint8Array(n), arm: new Uint8Array(n), head: new Uint8Array(n) };
    const ax = Math.abs(J.hpL[0]), az = J.hpL[2]; for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], g = MB.gc[i]; CO.arm[i] = g >= 4 && g <= 6 ? 1 : 0; CO.head[i] = g === 3 ? 1 : 0; CO.trunk[i] = g <= 2 || g >= 7 && g <= 9 ? 1 : 0; CO.T[i] = (y - hy) / (sy - hy); CO.L[i] = y > ky ? (hy - y) / (hy - ky) : 1 + (ky - y) / (ky - ay); CO.A[i] = y > ey ? (sy - y) / (sy - ey) : 1 + (ey - y) / (ey - wy);
      const cz = .22, a = Math.atan2(z - cz, Math.abs(x)); CO.side[i] = Math.cos(a) ** 2 * (x < 0 ? -1 : 1); CO.front[i] = Math.sin(a) * Math.abs(Math.sin(a)); }
    return CO;
  }
  function apply(dn, age, Rs, M, B) {
    const t0 = performance.now(), bf = dn.bf, P = Rs.P, J = Rs.J, n = MB.n, v = k => (bf && bf[k] || 0) / 100, fem = (dn.frame ?? .5) < .5; if (fem && B) bust(dn, age, P, B, v); if (!bf) { api.ms = performance.now() - t0; return; }
    const C = coords(), NR = M.length / n, any = p => LIST.some(f => f.part === p && bf[f.k]);
    /* the trunk and the seat, in one walk */
    if (['chest', 'waist', 'belly', 'hips', 'buttocks'].some(any)) {
      const cd = v('chest.deep') * .14, cl = v('chest.low') * .16, cb = v('chest.back') * .30, wu = v('waist.up') * .40, wb = v('waist.back') * .38, ws = v('waist.side') * -.17, bu = v('belly.up') * .34, bh = v('belly.hang') * (v('belly.hang') < 0 ? .5 : .85), bt = v('belly.top') * .26, bs = v('belly.side') * (v('belly.side') < 0 ? .10 : .17), hu = v('hips.up') * .34, hd = v('hips.dip') * -.10, hb = v('hips.bone'), su = v('buttocks.up') * .36, st = v('buttocks.top') * .19, sl = v('buttocks.low') * .19, ss = v('buttocks.side') * .20, sh = v('buttocks.hang');
      for (let i = 0; i < n; i++) { if (C.arm[i] || C.head[i]) continue; const T = C.T[i]; if (T > 1.2 || T < -.75) continue; const s = C.side[i], as = Math.abs(s), sg = s < 0 ? -1 : 1, f = C.front[i], ff = Math.max(0, f), bk = Math.max(0, -f), x = MB.pos[i * 3], ax = Math.abs(x), mid = sm(0, .25, ax); let dx = 0, dy = 0, dz = 0;
        if (cd) dz += (P[i * 3 + 2] - .15) * cd * bell((T - .80) / .42); if (cl) { const q = cl * bell((T - .56) / .22); dx += sg * as * q; dz += ff * q * .5; } if (cb) dz -= bk * cb * bell((T - .92) / .34);
        if (wu) dy += wu * bell((T - .42) / .42); if (wb) dz += bk * wb * bell((T - .34) / .34); if (ws) dx += sg * as * ws * bell((T - .42) / .30);
        if (bu) dy += bu * ff * bell((T - .22) / .42); if (bt) dz += bt * ff * bell((T - .46) / .24) * (1 - .35 * ax); if (bs) { const q = bs * bell((T - .235) / .20); dx += sg * as * q; dz += (bk * -.35) * q * sm(.6, 1.2, ax); }
        if (bh) { const q = ff * (1 - .3 * ax); dz += bh * q * (.24 * bell((T - .10) / .20) - .10 * bell((T - .42) / .22)); dy -= bh * q * .20 * bell((T - .13) / .26); }
        if (hu) dy += hu * (as + .4 * bk) * bell((T - .0) / .46); if (hd) dx += sg * as * hd * bell((T - .075) / .17); if (hb) { const q = hb * bell((T - .175) / .085) * bell((ax - 1.12) / .55) * sm(-.1, .5, f); dz += q * .10; dx += sg * q * .05; }
        if (su) dy += su * bk * bell((T + .04) / .42); if (st) dz -= st * bk * mid * bell((T - .105) / .24); if (sl) dz -= sl * bk * mid * bell((T + .08) / .22); if (ss) { const q = ss * bell((T + .01) / .20) * sm(.9, 1.5, ax) * sm(.5, -.2, f); dx += sg * q * .7; dz -= q * .7; }
        if (sh) { const q = bk * mid; dy -= sh * q * .18 * bell((T + .05) / .28); dz -= sh * q * (.09 * bell((T + .09) / .19) - .11 * bell((T - .12) / .22)); }
        P[i * 3] += dx; P[i * 3 + 1] += dy; P[i * 3 + 2] += dz; }
    }
    if (any('thighs') || any('calves')) {
      const ti = v('thighs.in') * (v('thighs.in') > 0 ? .15 : .22), to = v('thighs.out') * .19, tf = v('thighs.front') * .20, tb = v('thighs.back') * .22, cu = v('calves.up') * .30, cb = v('calves.back') * .22, kn = v('calves.knee') * .16, an = v('calves.ankle') * .24, hx = Math.abs(MHB.J.hpL[0]), hz = MHB.J.hpL[2];
      for (let i = 0; i < n; i++) { const g = MB.gc[i]; if (C.arm[i] || g === 2 || g === 3) continue; const L = C.L[i]; if (L < -.25 || L > 2.2) continue; const x = MB.pos[i * 3], sg = x < 0 ? -1 : 1, rx = Math.abs(x) - hx, rz = MB.pos[i * 3 + 2] - hz, l = Math.hypot(rx, rz) || 1, ca = rx / l, sa = rz / l, leg = L > .12 || g >= 7 ? 1 : 0; let dx = 0, dy = 0, dz = 0;
        if (ti && leg) dx -= sg * ti * Math.max(0, -ca) * bell((L - .30) / .34); if (to) dx += sg * to * Math.max(0, ca) ** 1.5 * bell((L - .17) / .38); if (tf && leg) dz += tf * Math.max(0, sa) * bell((L - .48) / .46); if (tb && leg) dz -= tb * Math.max(0, -sa) * bell((L - .52) / .42);
        if (cu) dy += cu * bell((L - 1.32) / .30) * (.35 + .65 * Math.max(0, -sa)); if (cb) dz -= cb * Math.max(0, -sa) * bell((L - 1.30) / .34); if (kn || an) { const q = kn * bell((L - 1.0) / .17) + an * bell((L - 1.90) / .24); const D = 'LR'[J.hpL[0] > 0 === x > 0 ? 0 : 1], j = L < 1 ? 0 : 1, a = J[(j ? 'kn' : 'hp') + D], b = J[(j ? 'an' : 'kn') + D], t = clamp(L - j, 0, 1); dx += (P[i * 3] - (a[0] + (b[0] - a[0]) * t)) * q; dz += (P[i * 3 + 2] - (a[2] + (b[2] - a[2]) * t)) * q; }
        P[i * 3] += dx; P[i * 3 + 1] += dy; P[i * 3 + 2] += dz; }
    }
    if (any('arms')) { const u = v('arms.upper') * .30, f = v('arms.fore') * .28, w = v('arms.wrist') * .22; for (let i = 0; i < n; i++) { const g = MB.gc[i]; if (g !== 4 && g !== 5 && g !== 6) continue; const A = C.A[i], q = u * bell((A - .55) / .48) + f * bell((A - 1.30) / .42) + w * bell((A - 1.93) / .20); if (!q) continue; const D = J.shL[0] > 0 === MB.pos[i * 3] > 0 ? 'L' : 'R', j = A < 1 ? 0 : 1, a = J[(j ? 'el' : 'sh') + D], b = J[(j ? 'wr' : 'el') + D], t = clamp(A - j, 0, 1); P[i * 3] += (P[i * 3] - (a[0] + (b[0] - a[0]) * t)) * q; P[i * 3 + 2] += (P[i * 3 + 2] - (a[2] + (b[2] - a[2]) * t)) * q; } }
    if (any('shoulders')) {
      /* the whole arm goes with the shoulder, joints and all */
      const sy = v('shoulders.slope') * (v('shoulders.slope') > 0 ? .15 : .26), sz = v('shoulders.fwd') * .34, r = v('shoulders.round') * .13, nk = v('shoulders.neck') * (v('shoulders.neck') < 0 ? .10 : .20), sx = Math.abs(MHB.J.shL[0]);
      for (let i = 0; i < n; i++) { if (C.head[i]) continue; const ax = Math.abs(MB.pos[i * 3]), T = C.T[i], a = C.arm[i] ? 1 : sm(.35, 1.45, ax) * sm(.55, .92, T) * (MB.gc[i] <= 2 ? 1 : 0); let q = a; if (!q) continue; P[i * 3 + 1] += sy * q; P[i * 3 + 2] += sz * q;
        if (r) { const k = r * bell((T - .93) / .26) * sm(1.35, 2.0, ax); P[i * 3] += (MB.pos[i * 3] < 0 ? -1 : 1) * k; } if (nk && !C.arm[i]) P[i * 3 + 1] += nk * bell((ax - .78) / .72) * sm(.95, 1.08, T); }
      for (const D of ['L', 'R']) for (const k of ['sh', 'el', 'wr']) if (J[k + D]) { J[k + D][1] += sy; J[k + D][2] += sz; }
    }
    /* points that lie in one place stay in one place */
    for (const a of seams()) { for (let c = 0; c < 3; c++) { let s = 0; for (const i of a) s += P[i * 3 + c]; s /= a.length; for (const i of a) P[i * 3 + c] = s; } }
    api.made++; api.ms = performance.now() - t0;
  }
  api.apply = apply; return api;
})();
