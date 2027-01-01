/* ===================== [TURF TO THE WALL] BEGIN · owner claude1 · HH.yard16 =====================
   The ground round a stone house is ground: the meadow runs up to the wall.

   Why: Jessie's order for the village, 30 Dec 2026 ("Yes that works"): fire and light, the spring, then the ground round the houses. The earth banked against a house was a part of the house (012): a smooth ring with a
   picture of grass on it, blades a hand wide and not one that stands. It met the meadow in a hard edge, nothing grew over that edge, and corners of rock from the land below came up through it.
   What: in that ring the land itself is drawn as high as the bank lies, in squares of 25 cm, with the earth, the wet, the dust and the light of the ground beside it (V[3] = -1, as every natural square). It is put over
   whatever the land has there, so nothing sticks out of it, and falls to the lane at the door as a slope of earth, not as a cut wall. Because it is land, the grass that stands (055zzzzzzw), tracks, bare paths,
   loose stones and plants go by it: they all ask HH.rooted16 how high the ground is drawn.
   What was drawn there before is left out of the house's mesh: 012 asks HH.yard16.on. Where the ground falls away under the bank by more than a man's waist its dry stone plinth stays.
   Collision: HH.underBank16.bank says how high one stands on it; the slope beside the door is the same number here and there (side()).
   Research: docs/research/YARDS.md. Cost: worked out once when a piece of ground is built, about 1500 triangles a house, drawn with the ground in the same call; the house loses as many. Nothing per picture.
   ?yards=off leaves the old ring. */
HH.yard16 = (() => {
  const M = { err: null, on: !/[?&]yards=off/.test(location.search), n: 0, tris: 0, ms: 0 }, U = HH.underBank16, T0 = HH.rooted16; if (!U || !T0) M.on = false; if (!M.on) return M;
  const { sin, cos, min, max, abs, hypot, floor, ceil, pow, PI } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x, IN_ = 4.63, OUT = 6.98, DOOR = .5, NO = -1e9;
  /* the slope down to the lane, beside the door: how high the earth may lie, a metres-along-the-ring from the edge of the cut */
  const side = M.side = (a, r) => max(0, (abs(a) - DOOR) * r) * 1.35;
  let L = [], ver = -1, seed = 0; const houses = () => { if (ver === worldVer && seed === SEED) return L; ver = worldVer; seed = SEED; L = []; for (const A of [typeof VALE63 !== 'undefined' && VALE63.structures || [], HH.fourDoors16 ? HH.fourDoors16.all() : []]) for (const h of A) if (h && h.style82 && !h.removed && L.length < 250) L.push(h); return L; };
  let here = null;   /* while a piece of ground is built: only the houses that reach it */
  const near = (x, z, d) => { let b = null, m = d * d; for (const h of here || houses()) { const u = x - h.x - MID81 - .5, v = z - h.z - MID81 - .5, q = u * u + v * v; if (q < m) { m = q; b = h; } } return b; };
  /* how high the earth lies at (x, z) of house h, or NO */
  function bank(h, x, z) {
    const u = x - h.x - MID81 - .5, v = z - h.z - MID81 - .5, r = hypot(u, v), g = h.y; if (r < IN_ - .02 || r > 8.95) return NO; if (r > OUT + .04) return U.bank(x, z);
    const a = Math.atan2(u, v), e = side(a, r); if (e <= 0) return g + .985;
    const k = pow(cl(1 - (r - IN_ + .03) / 2.3, 0, 1), 1.4) * 1.4, t = cl((r - IN_) / 2.35, 0, 1); return g + 1.02 + min(k + (fbm82(x * .8, 7, z * .8) - .5) * .16 * sin(t * PI), e);
  }
  M.bank = (x, z) => { const h = near(x, z, 8.95); return h ? bank(h, x, z) : NO; };
  /* is this the turf of a bank (not the lane at the door)? the carpet of grass asks */
  M.turf = (x, z) => { const h = near(x, z, 7.2); if (!h) return false; const u = x - h.x - MID81 - .5, v = z - h.z - MID81 - .5, r = hypot(u, v); return r > IN_ + .1 && side(Math.atan2(u, v), r) > .12; };

  const Q = 4, N = CH * Q + 1, NONE = -32768, Y = new Float32Array(N * N), G0 = new Float32Array(N * N), X_ = new Float32Array(N * N), Z_ = new Float32Array(N * N), ID = new Int32Array(N * N), S = new Uint8Array(N * N), LANE = new Uint8Array(N * N);
  function lay(c, r) {
    const x0 = c.cx * CH, z0 = c.cz * CH, T = c.root16; if (!T) return; const A = []; let i0 = N, i1 = -1, k0 = N, k1 = -1; for (const h of houses()) { const cx = h.x + MID81 + .5 - x0, cz = h.z + MID81 + .5 - z0; if (cx < -9 || cx > CH + 9 || cz < -9 || cz > CH + 9) continue; A.push(h); i0 = min(i0, max(0, floor((cx - 9) * Q))); i1 = max(i1, min(N - 1, ceil((cx + 9) * Q))); k0 = min(k0, max(0, floor((cz - 9) * Q))); k1 = max(k1, min(N - 1, ceil((cz + 9) * Q))); } if (!A.length) return; here = A;
    const sp = HH.spring16, V = r.V, I = r.I;
    /* S: 0 not ours, 1 in the ring, 2 moved out to the wall's face, 3 inside the wall */
    S.fill(0); LANE.fill(0); Y.fill(NO); G0.fill(NO); for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) { const o = i + k * N; let x = x0 + i / Q, z = z0 + k / Q; S[o] = 0; X_[o] = x; Z_[o] = z; const g = G0[o] = T[o] === NONE ? NO : T[o] / 200; Y[o] = g; const h = near(x, z, 8.95); if (!h) continue; const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, d = hypot(x - cx, z - cz);
      if (d < IN_) { if (d < IN_ - .36) { S[o] = 3; continue; } const f = IN_ / d; X_[o] = x = cx + (x - cx) * f; Z_[o] = z = cz + (z - cz) * f; S[o] = 2; } else S[o] = 1;
      if (sp && sp.inIt && sp.inIt(x, z, .2)) { S[o] = 0; continue; }
      const b = bank(h, x, z), u = x - cx, v = z - cz; if (d < OUT + .5 && side(Math.atan2(u, v), d) <= 0) LANE[o] = 1; if (b > NO + 1) Y[o] = max(b, S[o] === 2 ? NO : d < OUT && side(Math.atan2(u, v), d) > 0 ? g + .02 /* turf over it too: it may be rock */ : g); if (Y[o] < -1e8) S[o] = 3; }
    /* where the land comes up through the bank it becomes a swell in the turf, no steeper than one can stand on */
    for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) { const o = i + k * N; if (S[o] !== 1 || !(G0[o] > -1e8) || Y[o] > G0[o] + .021) continue; const h = near(X_[o], Z_[o], 7.4); if (!h) continue; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const p = i + a, q = k + b; if (p < 0 || q < 0 || p >= N || q >= N) continue; const w = p + q * N; if (S[w] !== 1 || LANE[w]) continue; const y = G0[o] - hypot(a, b) / Q * 1.1; if (y > Y[w] && y - Y[w] < 1.2) Y[w] = y; } }
    ID.fill(-1); const y_ = (i, k, o) => { if (i < 0 || k < 0 || i >= N || k >= N) return Y[o]; const w = i + k * N; return S[w] === 3 || !(Y[w] > -1e8) || abs(Y[w] - Y[o]) > 1.6 ? Y[o] : Y[w]; };
    const put = (i, k) => { const o = i + k * N; if (ID[o] >= 0) return ID[o]; const x = X_[o], z = Z_[o], gx = (y_(i + 1, k, o) - y_(i - 1, k, o)) * Q / 2, gz = (y_(i, k + 1, o) - y_(i, k - 1, o)) * Q / 2, vx = Math.round(x), vz = Math.round(z), h = near(x, z, 8.95), d = h ? hypot(x - h.x - MID81 - .5, z - h.z - MID81 - .5) : 9;
      const n = ID[o] = V.length / 8, wall = .8 + .2 * cl((d - IN_) / .7, 0, 1)   /* a little less sky under the eave */; V.push(x, Y[o] + .004, z, -1, gEnc(x, z, min(1, hypot(gx, gz) * .9) * .55, 0), max(.8, vSun(vx, vz, .9)), vBl(vx, vz, 0), cl((1 - gx * .42 - gz * .3) / hypot(gx, 1, gz), .55, 1.06) * wall); return n; };
    let n = 0; for (let k = k0; k < k1; k++) for (let i = i0; i < i1; i++) { const a = i + k * N, b = a + 1, d = a + N, e = d + 1; if (!S[a] || !S[b] || !S[d] || !S[e] || S[a] === 3 || S[b] === 3 || S[d] === 3 || S[e] === 3) continue; if (S[a] === 2 && S[b] === 2 && S[d] === 2 && S[e] === 2) continue;
      if (Y[a] < G0[a] + .012 && Y[b] < G0[b] + .012 && Y[d] < G0[d] + .012 && Y[e] < G0[e] + .012) continue; const A = put(i, k), B = put(i + 1, k), D = put(i, k + 1), E = put(i + 1, k + 1);
      if (abs(Y[a] - Y[e]) <= abs(Y[b] - Y[d])) I.push(A, D, E, A, E, B); else I.push(A, D, B, B, D, E); n += 2; }
    if (!n) return; for (let o = 0; o < N * N; o++) if (ID[o] >= 0) T[o] = Math.round(Y[o] * 200); c.rootN16 = ((c.rootN16 || 0) + 1) & 255; M.n++; M.tris += n;
  }
  { const was = meshChunk; meshChunk = function (c) { const r = was.apply(this, arguments); if (M.on && r && r.V && r.I && c && !IN.on) try { const t = performance.now(); lay(c, r); M.ms = max(M.ms, performance.now() - t); } catch (e) { M.err = String(e && e.stack || e).slice(0, 300); } finally { here = null; } return r; }; }
  /* a house that comes or goes: the ground round it once more */
  let sig = 0; M.look = () => { let q = SEED | 0; const H = houses(); for (const h of H) q = Math.imul(q ^ (h.x + h.z * 512 + h.y * 262144), 16777619) | 0; if (q === sig) return; sig = q; for (const h of H) markBox(h.x - 3, h.y, h.z - 3, h.x + 2 * MID81 + 4, h.y + 3, h.z + 2 * MID81 + 4); };
  setInterval(() => { try { if (running && !IN.on && ver !== worldVer) M.look(); } catch (_) {} }, 700);
  return M;
})();
/* ===================== [TURF TO THE WALL] END ===================== */
