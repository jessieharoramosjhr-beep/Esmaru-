/* ===================== [HOMES 16] BEGIN · owner claudeA · HH.homes16 =====================
   Jessie, 23 Dec 2026: "I'm thinking leveling up the plants, and homes, also the stones ... I'm going for realism", and yes to the plan
   that lowers the roofs of the Keilan houses from 7 metres to about 5.5.

   What it does, for the round houses of 012 (islMesh82 calls it and keeps the old way if this file is missing):
     wall   broken basalt blocks laid without mortar. Each block is set on the lowest open place of the course below, the way a dry wall is
            built, so sizes run together and small stones fill the gaps. They were rows of smooth sausages.
     roof   a low earth roof on beams: flat slabs on the wall head, the ends of the beams, a torn edge of sod, and real grass (the tufts
            of 055zzzzz4, drawn with the other plants). It was a tall dome with black spikes and grass like icicles.
     bank   the sod round the wall runs down to the ground instead of ending in the air. Where the drop is high it stays a stone face.
   Old saves: the hidden earth of the taller roof is taken off once the save is open, where nobody has changed it.

   Research (docs/VILLAGE-REALISM.md): [S] round or oval houses of dry unhewn stone, half sunk, under a roof of beams and earth. No source
   gives the roof's shape or height. [G] 5.5 metres, the slabs under the sod, and how far the beams reach. The rooms inside are as they were.
   Frame rules: the walls are built once with the house; the grass is a list made once a house, drawn within 58 m. */
const HOME16 = { on: true, tufts: new Map(), n: 0, err: null };
HH.homes16 = (() => {
  const V3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* one broken block: five faces (the one against the wall is never seen), worn edges, and a front that broke unevenly.
     e, between 0 and .5, gives each stone its own piece of the rock, so no crack runs on into its neighbour */
  function block(s, x, y, z, a, hw, hh, hd, seed, col, o) {
    const R = [Math.cos(a), 0, -Math.sin(a)], O = [Math.sin(a), 0, Math.cos(a)], h = k => hash81(Math.floor(seed * 13) + k, k * 7 + 3, 911), e = .03 + h(77) * .44, jag = o?.jag ?? .2, bev = Math.min(hw, hh) * (o?.bev ?? .24);
    const P = (r, u, d) => [x + R[0] * r + O[0] * d, y + u, z + R[2] * r + O[2] * d];
    const C = []; for (let i = 0; i < 8; i++) { const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1, sz = i & 4 ? 1 : -1; C.push([sx * hw * (1 - jag * h(i) * (sz > 0 || o?.back ? 1 : .35)), sy * hh * (1 - jag * h(i + 8) * (sz > 0 || o?.back ? 1 : .35)), sz * hd * (1 - jag * .9 * h(i + 16))]); }
    const W = l => [R[0] * l[0] + O[0] * l[2], l[1], R[2] * l[0] + O[2] * l[2]];
    const put = (l, n) => { const p = P(l[0], l[1], l[2]), w = unit(W(n)); s.V.push(p[0], p[1], p[2], w[0], w[1], w[2], ...col(p, w), e); };
    /* the corner of a face, pulled in by the wear; its normal leans out toward the corner */
    const F = (i, ax) => { const c = C[i], g = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1], p = c.slice(), n = [g[0] * .32, g[1] * .32, g[2] * .32]; for (let k = 0; k < 3; k++) if (k !== ax) p[k] -= g[k] * bev * (.7 + .6 * h(i * 3 + k + 30)); n[ax] = g[ax]; return [p, n]; };
    const tri = (A, B, D) => { put(A[0], A[1]); put(B[0], B[1]); put(D[0], D[1]); }, quad = (A, B, D, E) => { tri(A, B, D); tri(A, D, E); };
    /* fine: a front with more points, for a big stone that something lies on in part (soot over a door) */
    const half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], split = (a, b, d, na, nb, nd, k) => { if (!k) { put(a, na); put(b, nb); put(d, nd); return; } const ab = half(a, b), bd = half(b, d), da = half(d, a), x = half(na, nb), y1 = half(nb, nd), z1 = half(nd, na); split(a, ab, da, na, x, z1, k - 1); split(ab, b, bd, x, nb, y1, k - 1); split(da, bd, d, z1, y1, nd, k - 1); split(ab, bd, da, x, y1, z1, k - 1); };
    { /* the front, broken round a high or low point */
      const q = [F(4, 2), F(5, 2), F(7, 2), F(6, 2)], m = [(h(50) - .5) * hw * .8, (h(51) - .5) * hh * .8, hd * (1 + (h(52) - .38) * .5)];
      for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4], u = [A[0][0] - m[0], A[0][1] - m[1], A[0][2] - m[2]], v = [B[0][0] - m[0], B[0][1] - m[1], B[0][2] - m[2]]; let n = unit(cross82(u, v)); if (n[2] < 0) n = [-n[0], -n[1], -n[2]]; split(m, A[0], B[0], n, V3(n, A[1], .35), V3(n, B[1], .35), o?.fine | 0); }
    }
    if (o?.back) { /* where a wall has fallen it is seen from behind too: as broken as its front, with the same worn edges */
      const q = [F(1, 2), F(0, 2), F(2, 2), F(3, 2)], m = [(h(54) - .5) * hw * .8, (h(55) - .5) * hh * .8, -hd * (1 + (h(56) - .3) * .5)];
      for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4], u = [A[0][0] - m[0], A[0][1] - m[1], A[0][2] - m[2]], v = [B[0][0] - m[0], B[0][1] - m[1], B[0][2] - m[2]]; let n = unit(cross82(u, v)); if (n[2] > 0) n = [-n[0], -n[1], -n[2]]; split(m, A[0], B[0], n, V3(n, A[1], .35), V3(n, B[1], .35), 0); }
      for (const [i, j, p, q] of [[0, 1, 2, 1], [2, 3, 2, 1], [0, 2, 2, 0], [1, 3, 2, 0]]) quad(F(i, p), F(j, p), F(j, q), F(i, q)); for (const i of [0, 1, 2, 3]) tri(F(i, 0), F(i, 1), F(i, 2));
    }
    quad(F(2, 1), F(3, 1), F(7, 1), F(6, 1)); quad(F(0, 1), F(1, 1), F(5, 1), F(4, 1)); quad(F(1, 0), F(3, 0), F(7, 0), F(5, 0)); quad(F(0, 0), F(2, 0), F(6, 0), F(4, 0));
    for (const [i, j, p, q] of [[4, 5, 2, 1], [6, 7, 2, 1], [4, 6, 2, 0], [5, 7, 2, 0], [0, 4, 0, 1], [1, 5, 0, 1], [2, 6, 0, 1], [3, 7, 0, 1]]) quad(F(i, p), F(j, p), F(j, q), F(i, q));
    for (const i of [4, 5, 6, 7]) tri(F(i, 0), F(i, 1), F(i, 2));
  }
  /* mostly dark basalt, some weathered brown, a few pale ones; the lichen is small and sits on top */
  let EACH = null, HUE = null;   /* who lives in the house that is being built, and what that does to its stones (HH.each16, 055zzzzzzzzp); null: nobody asks */
  const own = (c, f) => { const E = HH.each16; EACH = E && E.on && c.each ? c.each : null; HUE = EACH ? E.hue(c, EACH) : null; try { f(); } finally { EACH = HUE = null; } };
  const tone = (seed, k, light, bare) => { const h0 = HUE, q0 = tone0(seed, k, light, bare); return h0 ? (p, n) => h0(q0(p, n), p, n) : q0; };
  const tone0 = (seed, k, light = 1, bare) => { const f = hash81(Math.floor(seed * 7), k, 613), g = hash81(k, Math.floor(seed * 7), 614), b = f < .12 ? [.36, .3, .235] : f < .2 ? [.42, .395, .35] : BASALT82[Math.floor(f * 60) % 6]; return stoneCol82(scl82(b, (.72 + g * .5) * light), seed + k, bare ? .04 : .45); };
  function wall(s, c) {
    const { cx, cz, g, R, sd, wallAt, bankY, cut, broken } = c, N = 236, st = 6.2832 / N, w1 = st * R, top = g + 3.88, H = new Float32Array(N), ang = i => { const a = (i + .5) * st; return a > Math.PI ? a - 6.2832 : a; };
    const low = Math.max(g + .98, bankY(R) - .34); let id = 0;
    for (let i = 0; i < N; i++) { const a = Math.abs(ang(i)); H[i] = a < .235 && broken !== 2 ? g + 3.5 : a < .34 ? g + 3.12 : cut(ang(i)) ? g + .98 : Math.max(g + .98, Math.min(low, bankY(R, ang(i)) - (HH.yard16 && HH.yard16.on ? .46 : .34))); }   /* deep enough that no underside shows where the turf falls away from the wall */
    for (let guard = 0; guard < 3000; guard++) {
      let i0 = -1, m = top - .07; for (let i = 0; i < N; i++) if (H[i] < m) { m = H[i]; i0 = i; } if (i0 < 0) break;
      for (let k = 0; k < 4 && H[(i0 + N - 1) % N] - m < .05; k++) i0 = (i0 + N - 1) % N;
      let span = 1; while (span < 12 && H[(i0 + span) % N] - m < .06) span++;
      const r = hash81(id, sd, 21), r2 = hash81(sd, id, 22), one = EACH ? HH.each16.stone(EACH, (i0 + 2) * st, m + .15) : null, big = r2 < .16 && !(one && one.w); let w = Math.min(span, one && one.w ? one.w + Math.floor(r * 2) : big ? 7 + Math.floor(r * 4) : 3 + Math.floor(r * 4)); if (span - w === 1) w = span;
      let base = 0; for (let k = 0; k < w; k++) base = Math.max(base, H[(i0 + k) % N]);
      let h = w < 3 ? .1 + r2 * .1 : one && one.h ? one.h + r2 * .06 : (big ? .34 + r * .16 : .19 + hash81(id, sd, 23) * .17); if (base + h > top - .13) h = top - base; h = Math.min(h, .56);
      const a = (i0 + w / 2) * st, y = base + h / 2, seed = sd + id * 3.7; id++;
      for (let k = 0; k < w; k++) H[(i0 + k) % N] = base + h - hash81(id, k, 24) * .02;
      if (!wallAt(a, Math.min(y, g + 3.5)) || one && one.gone) continue;
      const out = R - .05 + (hash81(id, 3, sd) - .5) * .07 + (one && one.out || 0); block(s, cx + Math.sin(a) * out, y, cz + Math.cos(a) * out, a + (hash81(id, 4, sd) - .5) * .06, w * w1 / 2 - .008, h / 2 + .004, .27, seed, tone(seed, id, one && one.tone || 1, one && one.bare), EACH && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .5 ? { fine: 1, back: broken } : broken ? { back: true } : undefined);
    }
    /* the doorway: tall stones on both sides, one long stone over it */
    for (const sg of [-1, 1]) { let y = g + 1; for (let j = 0; j < 3; j++) { const h = [.8, .72, .56][j], a = sg * .285; block(s, cx + Math.sin(a) * (R + .02), y + h / 2, cz + Math.cos(a) * (R + .02), a * .4, .27 - j * .015, h / 2 + .004, .36, sd + sg * 5 + j, tone(sd + sg, j), { jag: .12, bev: .16, fine: EACH ? 2 : 0 }); y += h; } }
    if (broken !== 2) block(s, cx, g + 3.29, cz + R + .06, 0, 1.2, .2, .42, sd + 55, tone(sd, 55), { jag: .1, bev: .2, fine: EACH ? 3 : 0 });
    HOME16.n = id;
  }
  function eave(s, c) {   /* slabs on the wall head, the ends of the roof beams on them */
    const { cx, cz, g, R, sd, wallAt } = c;
    for (let a = 0, i = 0; a < 6.2; i++) { const w = .26 + hash81(i, sd, 31) * .26, da = w * 2 / R, m = a + da / 2; a += da; if (!wallAt(m, g + 3.5) || EACH && HH.each16.lost(EACH, m, i)) continue; const o = R - .02 + hash81(sd, i, 32) * .1; block(s, cx + Math.sin(m) * o, g + 3.93 + hash81(i, 2, sd) * .02, cz + Math.cos(m) * o, m, w - .008, .05 + hash81(i, sd, 33) * .025, .4, sd + i * 2.3 + 300, tone(sd + 9, i), { jag: .14, bev: .5, fine: EACH && Math.cos(m) > .9 ? 1 : 0 }); }
    for (let i = 0; i < 38; i++) { const m = (i + .3 + hash81(i, sd, 34) * .4) / 38 * 6.2832, down = EACH && HH.each16.lost(EACH, m, i) ? 1 : 0; if (!wallAt(m, g + 3.5)) continue; const q = r => [cx + Math.sin(m) * r, g + 4.055 + (R - r) * .1 - down * Math.max(0, r - R + .5) * (.42 + .2 * hash81(i, 9, sd)), cz + Math.cos(m) * r], r1 = R + .3 + hash81(sd, i, 35) * .13, k = .05 + hash81(i, 5, sd) * .02;
      tube82(s, [{ p: q(R - .5), r: k }, { p: q(r1), r: k * .92 }], { seg: 6, cap: true, col: (p, n) => { const e = Math.abs(n[0] * Math.sin(m) + n[2] * Math.cos(m)) > .8; return c.broken ? [.175, .155, .130] : e ? [.33, .235, .14] : [.2, .135, .085]; } }); }
  }
  /* the cut through the bank to the door: a cheek of dry stone on each side, its courses stepping down with the earth it holds back (it was two rows of round stones, one standing on the other in the air) */
  function cheeks(s, c) {
    const { cx, cz, g, R, sd, bankY } = c, X = .90, H = VALE63.structures[2], own = !!H && H.x + MID81 + .5 === cx && H.z + MID81 + .5 === cz;   /* Lisuna's: she comes up the steps on that side */
    for (const sg of [-1, 1]) for (let j = 0, y = g + .98; j < 6; j++) { const h = .17 + hash81(j, sd, 41) * .06; let z = cz + R + .30 - hash81(sg + 2, j, sd) * .14, n = 0;
      while (n++ < 12) { const w = .24 + hash81(n + j * 13, sd, 42 + sg) * .24, m = z + w / 2, top = bankY(Math.hypot(X, m - cz)); if (y + h * .55 > Math.max(top + .05, g + 1.16) || m > cz + R + (sg > 0 && own ? 1.5 : 2.35)) break;
        const q = sd + sg * 7 + j * 3.1 + n * 1.7; block(s, cx + sg * (X + .11 + hash81(n, j, sd) * .03), y + h / 2, m, -sg * Math.PI / 2 + (hash81(j, n, sd) - .5) * .08, w / 2 - .005, h / 2 + .003, .15, q, tone(q, j)); z += w; }
      y += h; }
  }
  /* the sod's torn edge: grass above, dark soil and roots under it, tucked in over the slabs */
  function sod(s, c, SG, edgeAt) {
    const { cx, cz, g, R } = c, soil = [.128, .088, .050] /* so warm that the wall's paint takes it for earth and not for rock (skHome, 055zzzzz1) */, P = (a, r, y) => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r], T = (A, B, D, col) => { let n = nrm82(cross82([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [D[0] - A[0], D[1] - A[1], D[2] - A[2]])); const mx = (A[0] + B[0] + D[0]) / 3 - cx, mz = (A[2] + B[2] + D[2]) / 3 - cz; if (n[0] * mx + n[2] * mz < 0) n = [-n[0], -n[1], -n[2]]; for (const p of [A, B, D]) s.v(p[0], p[1], p[2], n[0], n[1], n[2], col); };
    for (let k = 0; k < SG; k++) { const A = edgeAt(k), B = edgeAt((k + 1) % SG); if (!A || !B) continue; const a = k / SG * 6.2832, b = (k + 1) / SG * 6.2832, d = q => .13 + hash81(q % SG, c.sd, 36) * .12, A2 = P(a, R + .24, A[1] - d(k)), B2 = P(b, R + .24, B[1] - d(k + 1)), A3 = P(a, R - .3, g + 4.0), B3 = P(b, R - .3, g + 4.0), f = scl82(soil, .8 + hash81(k, 6, c.sd) * .3); T(A, A2, B, f); T(B, A2, B2, f); T(A2, A3, B2, soil); T(B2, A3, B3, soil); }
  }
  /* what grows on the roof and the bank: a list, drawn with the plants */
  function grass(h, c, roofY, bankAt) {
    const L = [], { cx, cz, sd, R, broken } = c, add = (m, x, y, z, k) => L.push({ m, x, y, z, a: hash81(k, sd, 61) * 6.2832, s: .62 + hash81(sd, k, 62) * .5, sy: .55 + hash81(k, 63, sd) * .55 });
    if (roofY) for (let i = 0; i < 128; i++) { const rim = i < 62, a = rim ? (i + hash81(i, sd, 64) * .9) / 62 * 6.2832 : hash81(sd, i, 65) * 6.2832, r = rim ? RE82 - .1 - hash81(i, 3, sd) * .22 : (RE82 - .5) * Math.sqrt(hash81(i, sd, 66)), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (broken === 1 && z < cz) continue; const f = !rim && hash81(i, sd, 67) < .16, t = c.each && HH.each16 && HH.each16.on ? HH.each16.tuft(c.each, x, z) : 1; if (!t) continue; add(f ? 'edgef116' + i % 3 : 'edgeg116' + i % 3, x, roofY(r, x, z) - .04, z, i); if (t !== 1) { const b = L[L.length - 1]; b.s *= .9 + .25 * t; b.sy *= t; } }
    for (let i = 0; i < 46; i++) { const a = .56 + hash81(i, sd, 71) * (6.2832 - 1.12), r = R + .35 + hash81(sd, i, 72) * 1.9, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, f = hash81(i, sd, 73) < .2; add(f ? 'edgef116' + i % 3 : 'edgeg116' + i % 3, x, bankAt(r, a) - .04, z, i + 200); }
    HOME16.tufts.set(h.x + ':' + h.z, { x: cx, y: h.y + 3, z: cz, L, h, seed: SEED });
  }
  function drawGrass() {
    const q = S.quality ?? 1, fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz, far = bmOn ? 80 : q ? 58 : 40, skip = q ? 1 : 2;
    for (const [k, t] of HOME16.tufts) { if (t.seed !== SEED /* a roof of the island before this one: its grass hung in the air there */ || t.h.removed || t.h.x + MID81 + .5 !== t.x) { HOME16.tufts.delete(k); continue; } const dx = t.x - fx, dz = t.z - fz, d = Math.hypot(dx, dz); if (d > far + 7 || !frusSphere(t.x, t.y, t.z, 7.6)) continue; for (let i = 0; i < t.L.length; i += d > 34 ? skip * 2 : skip) { const b = t.L[i]; ibAdd(b.m, b.x, b.y, b.z, b.a, b.s, b.sy, b.s, 1, 1, 1, 1, 0, 1, 0); } }
  }
  /* what hangs by a door: a net bag on a peg. A mesh of its own, because everything in the house's mesh gets the look of stone (the basket was a cracked yellow bucket). Origin: the wall's face
     over the doorstep, on the ground */
  /* Beside Lisuna's own door they all stand on the side the way home (055zzzzzzzm) does not come from: she walked through the pots (29 Dec 2026). Each: [basket x, z], then pots [x, z, how wide, how high, seed] */
  const DOORSET = { '': [[1.42, 2.42], [-1.38, 2.38, .165, .29, 3], [-1.68, 2.66, .12, .21, 9]], E: [[1.42, 2.42], [1.90, 2.30, .165, .29, 3], [1.84, 2.72, .12, .21, 9]], W: [[-1.95, 2.28], [-1.38, 2.38, .165, .29, 3], [-1.68, 2.70, .12, .21, 9]] };
  HOME16.doorset = DOORSET;   /* the basket and the pots are real things now, that can be kicked, carried off by the foot and broken (HH.loose16 sets them down here). What was drawn here looked like plastic rings, and she walked through it (30 Dec 2026) */
  ib82Def('door16things', s => { const N = (x, y, z, k) => vn82(x * k, y * k, z * k), TAU = 6.2832;
    { const nx = 1.30, nz = .12, top = 1.60, R0 = v => .035 + .118 * Math.pow(Math.sin(Math.PI * Math.pow(v, .62)), .8), Y = v => top - .06 - v * .44, at = (u, v, o) => { const r = Math.max(.002, R0(v) + o); return [nx + Math.cos(u * TAU) * r, Y(v), nz + .10 + Math.sin(u * TAU) * r * .72]; };
      tube82(s, [{ p: [nx, top + .04, nz - .12], r: .014 }, { p: [nx, top + .055, nz + .10], r: .011 }], { seg: 6, cap: true, col: () => [.17, .12, .08] }); tube82(s, [{ p: [nx, top + .05, nz + .07], r: .006 }, { p: at(0, .02, -.02), r: .008 }], { seg: 5, col: () => [.24, .18, .11] });
      const P = []; for (let j = 0; j <= 14; j++) { const c = at(0, j / 14, 0); P.push({ p: [nx, c[1], nz + .10], r: Math.max(.004, R0(j / 14) * .86) }); } tube82(s, P, { seg: 14, cap: true, col: p => { const k = .55 + .6 * N(p[0], p[1], p[2], 26); return [.36 * k, .235 * k, .14 * k]; } });   /* what is in it: dried figs */
      for (const d of [-1, 1]) for (let h = 0; h < 9; h++) { const L = []; for (let j = 0; j <= 16; j++) { const v = .01 + j / 16 * .98; L.push({ p: at(h / 9 + d * v * .42, v, .004), r: .0042 }); } tube82(s, L, { seg: 4, cap: false, col: p => { const k = .7 + .5 * N(p[0], p[1], p[2], 60); return [.36 * k, .275 * k, .165 * k]; } }); } }
  });
  function drawDoor() {
    const fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz; for (const h of VALE63.structures || []) { if (!h.style82 || h.removed || h.broken81) continue; const c = h.at16 || (h.at16 = { x: h.x + MID81 + .5, z: h.z + MID81 + .5 + 4.75, ver: -1, sun: 1, bl: 0, ok: true }), d = Math.hypot(c.x - fx, c.z - fz); if (d > 46 || !frusSphere(c.x, h.y + 1.8, c.z + 1.4, 3)) continue;
      if (c.ver !== worldVer) { c.ver = worldVer; const X = Math.floor(c.x), Z = Math.floor(c.z + 2.2); c.sun = sunFrac(X, h.y + 2, Z); c.bl = blight[IDX(clamp(X, 0, SX - 1), clamp(h.y + 1, 0, SY - 1), clamp(Z, 0, SZ - 1))] / 10; let n = 0, t = 0; for (const [x, y, z, b] of h.blocks) if (y === h.y + 2) { t++; if (get(x, y, z) === b) n++; } c.ok = n > t * .8; c.m = 'door16things'; }
      if (c.ok) ib82Add(c.m, c.x, h.y + 1, c.z, 0, 1, 1, 1, 1, 1, 1, c.sun, c.bl); }
  }
  return { block, tone, wall: (s, c) => own(c, () => wall(s, c)), eave: (s, c) => own(c, () => eave(s, c)), cheeks: (s, c) => own(c, () => cheeks(s, c)), sod, grass, drawGrass, drawDoor, state: HOME16 };
})();
{ const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); if (!IN.on && LW16.ready) try { HH.homes16.drawGrass(); HH.homes16.drawDoor(); } catch (e) { HOME16.err = e && e.message; } return r; }; }
/* a save made under the tall roof keeps its hidden earth, and you would bump into it: take off what stands above the low one */
HH.on('extLoad:after', () => {
  for (const h of VALE63.structures || []) { if (!h.style82 || h.removed || !h.blocks) continue; let cut = 0;
    h.blocks = h.blocks.filter(([x, y, z, b]) => { if (b !== BID.dirt || y < h.y + 4) return true; const u = x - h.x, v = z - h.z, c = inside82(u, v) ? ceil82(u, v) : 3; if (y - h.y <= roofTop82(u, v, c)) return true; if (get(x, y, z) === BID.dirt) { setBlock(x, y, z, AIR); cut++; } return false; });
    if (cut) markBox(h.x - 2, h.y, h.z - 2, h.x + N81 + 2, h.y + 9, h.z + N81 + 2); }
}, { id: 'homes16/roof', owner: 'claudeA', order: 191100 });
window.HOME16 = HOME16;
/* ===================== [HOMES 16] END ===================== */
