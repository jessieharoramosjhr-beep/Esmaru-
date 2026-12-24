/* ===================== [CLIFFS 16] BEGIN · owner claudeA · HH.cliffs16 =====================
   Jessie, 23 Dec 2026: "Also the cliffs and stones and natural terrains also need a level up, they need realism as well".

   What was wrong: every cliff was one flat sheet a metre wide from its top to its foot. The lava beds were only painted on it, so against the
   sky and the sea a cliff had the outline of a folded card.

   What this does: replaces natFaces (009) with the same faces cut into rows. Each row is pushed in or out along the slope by the same beds the
   rock shader paints (rkCliff, 038): a hard flow stands proud, the crumbling band under it is eaten back, whole blocks have fallen from the
   hard flows along their upright joints, and the foot has a notch where the sea has worked at it.

   Research (docs/VILLAGE-REALISM.md, ART-STANDARDS.md): [S] Los Gigantes: thin lava flows laid over one another, dipping toward the sea and cut
   by upright dykes. [G] how far each bed stands out, block size, the notch.

   No cracks: a point's push depends only on where the point is, never on which face asks, and it fades to nothing at the height of every
   ledge that meets there. Walking is unchanged: the blocks underneath are the same and nothing stands out more than 20 cm.
   Baked into the chunk once. Nothing runs per frame. */
const CLIFF16 = { on: true, faces: 0, rows: 0, err: null };
HH.cliffs16 = (() => {
  const M = CLIFF16, OUT = [0, 0, 0];
  const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y) => vn(x, y) * .5 + vn(x * 2.03 + 5.1, y * 2.03 + 1.7) * .3 + vn(x * 4.1 + 2.3, y * 4.1 + 8.8) * .2;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hAt = (x, z) => terrainHeights[Math.max(0, Math.min(SX - 1, x)) + Math.max(0, Math.min(SZ - 1, z)) * SX];
  /* how far the rock stands out (+) or is eaten back (−) here, metres */
  function bed(x, y, z) {
    const r = Math.hypot(x - SX / 2, z - SZ / 2), wy = y + r * .14 + (fbm(x * .045, z * .045) - .5) * 4.5 + (vn(x * .55, z * .55) - .5) * .6;
    const q = wy * .3 + vn(3.7, wy * .105) * 1.7, L = Math.floor(q), f = q - L, rub = .12 + .26 * h2(L, 3.7);
    const hard = sm(rub - .1, rub + .08, f), lip = sm(.6, .95, f) * hard, al = x * .83 + z * .79;
    const slab = h2(Math.floor(al * .37 + L * .6), L * 1.7), chunk = h2(Math.floor(al * .9 + L * .3), Math.floor(y * .7) + L * 7.3);
    let d = -.62 * (1 - hard) + .1 * hard + .1 * lip - (slab < .3 ? .42 : 0) * hard - (chunk < .22 ? .24 : 0) * hard + (vn(al * 1.7, y * 1.1) - .5) * .22 + (fbm(x * .13 + 9, z * .13 + y * .06) - .5) * .5;
    d -= .45 * (1 - sm(SEA + .9, SEA + 2.4, y)); return Math.max(-1.05, Math.min(.2, d));
  }
  /* the corner's own data, worked out once a face edge: which way is out, and the ledges that meet there */
  const E = [{ ox: 0, oz: 0, k: 0, a: [0, 0, 0, 0] }, { ox: 0, oz: 0, k: 0, a: [0, 0, 0, 0] }];
  function edge(e, vx, vz) {
    const a = hAt(vx - 1, vz - 1), b = hAt(vx, vz - 1), c = hAt(vx - 1, vz), d = hAt(vx, vz); let gx = (b + d) - (a + c), gz = (c + d) - (a + b); const l = Math.hypot(gx, gz);
    if (l < .5) { e.k = 0; return; } e.ox = -gx / l; e.oz = -gz / l; e.k = Math.min(1, (Math.max(a, b, c, d) - Math.min(a, b, c, d) - 2) / 2); if (e.k < 0) e.k = 0;
    e.a[0] = naturalCornerY(vx, vz, a + 1); e.a[1] = naturalCornerY(vx, vz, b + 1); e.a[2] = naturalCornerY(vx, vz, c + 1); e.a[3] = naturalCornerY(vx, vz, d + 1);
  }
  function at(e, x, y, z) { OUT[0] = x; OUT[1] = y; OUT[2] = z; if (!e.k) return OUT; let k = e.k; for (let i = 0; i < 4; i++) k *= sm(.05, .8, Math.abs(y - e.a[i])); if (k < .01) return OUT; const d = bed(x, y, z) * k; OUT[0] += e.ox * d; OUT[2] += e.oz * d; return OUT; }
  const RW = .62;
  function faces(c, r) {
    const V = r.V, I = r.I, x0 = c.cx * CH, z0 = c.cz * CH, top = [0, 0, 0, 0], bot = [0, 0, 0, 0];
    for (let z = z0; z < z0 + CH; z++) for (let x = x0; x < x0 + CH; x++) {
      if (!natCol(x, z)) continue; const hA = terrainHeights[x + z * SX], fbA = hA + 1, topA = world[IDX(x, hA, z)];
      for (const F of SIDEF) {
        const nx = x + F.n[0], nz = z + F.n[2]; if (nx < 0 || nz < 0 || nx >= SX || nz >= SZ) continue; const nat = natCol(nx, nz), hB = terrainHeights[nx + nz * SX], fbB = hB + 1; let any = false, hgt = 0, mid = 0;
        for (let k = 0; k < 4; k++) { const q = F.c[k], vx = x + q[0], vz = z + q[2], a = naturalCornerY(vx, vz, fbA), b = nat ? naturalCornerY(vx, vz, fbB) : Math.min(a, fbA), lo = Math.min(a, b); top[k] = a; bot[k] = lo; if (a - lo > .02) any = true; hgt = Math.max(hgt, a - lo); mid += a + lo; }
        if (!any) continue; mid = Math.max(0, Math.min(SY - 1, Math.floor(mid / 8 - .5)));
        const mb = world[IDX(x, mid, z)], kind = mb === SAND || topA === SAND && hgt < 1.2 ? 1 : mb === STONE || mb === BID.coal_ore || mb === BID.iron_ore || nat && hgt > 2.6 ? 2 : 3;
        const ay = Math.max(0, Math.min(SY - 1, Math.floor(Math.min(fbB, fbA)))), sf = sunFrac(nx, ay, nz), bl = inB(nx, ay, nz) ? blight[IDX(nx, ay, nz)] / 10 : 0;
        if (kind !== 2 || !nat || hgt < 2.2 || !M.on) {
          const base = V.length / 8; for (let k = 0; k < 4; k++) { const q = F.c[k], vx = x + q[0], vz = z + q[2], y = q[1] ? top[k] : bot[k]; V.push(vx, y, vz, -1 - kind, gEnc(vx, vz, 1, 1), q[1] ? vSun(vx, vz, sf) : sf * .8, bl, F.s * vShade(vx, vz) * (q[1] ? 1 : .8)); }
          I.push(base, base + 1, base + 2, base, base + 2, base + 3); continue;
        }
        cliff(V, I, F, x, z, top, bot, sf, bl, kind);
      }
    }
  }
  /* one tall face: its two edges are cut at the same world heights, so the next face along meets it point for point */
  const COL = [[], []];
  function cliff(V, I, F, x, z, top, bot, sf, bl, kind) {
    /* corners of a face run round it: find the two at each side */
    let l0 = -1, l1 = -1, h0 = -1, h1 = -1; for (let k = 0; k < 4; k++) { const q = F.c[k]; if (q[1]) { if (h0 < 0) h0 = k; else h1 = k; } else if (l0 < 0) l0 = k; else l1 = k; }
    const same = (a, b) => F.c[a][0] === F.c[b][0] && F.c[a][2] === F.c[b][2]; if (!same(l0, h0)) { const t = h0; h0 = h1; h1 = t; }
    const lo = [l0, l1], hi = [h0, h1]; M.faces++;
    for (let s = 0; s < 2; s++) {
      const q = F.c[lo[s]], vx = x + q[0], vz = z + q[2], y0 = bot[lo[s]], y1 = top[hi[s]], C = COL[s]; C.length = 0; edge(E[s], vx, vz);
      const g = gEnc(vx, vz, 1, 1), s1 = vSun(vx, vz, sf), sh = F.s * vShade(vx, vz), put = y => { const t = y1 - y0 > .01 ? (y - y0) / (y1 - y0) : 1, p = at(E[s], vx, y, vz); C.push(y, V.length / 8); V.push(p[0], p[1], p[2], -1 - kind, g, sf * .8 + (s1 - sf * .8) * t, bl, sh * (.8 + .2 * t)); };
      put(y0); for (let n = Math.floor(y0 / RW) + 1; n * RW < y1 - .02; n++) if (n * RW > y0 + .02) put(n * RW); put(y1); M.rows += C.length / 2 - 1;
    }
    /* stitch the two edges from the bottom up; the face's own turning order says which side comes first */
    const A = COL[0], B = COL[1], flip = ((l1 - l0 + 4) % 4) !== 1; let i = 0, j = 0; const na = A.length / 2 - 1, nb = B.length / 2 - 1;
    while (i < na || j < nb) { const up = j >= nb || i < na && A[(i + 1) * 2] <= B[(j + 1) * 2]; const a = A[i * 2 + 1], b = B[j * 2 + 1], c = up ? A[(i + 1) * 2 + 1] : B[(j + 1) * 2 + 1]; if (flip) I.push(b, a, c); else I.push(a, b, c); if (up) i++; else j++; }
  }
  return { faces, bed };
})();
{ const old = natFaces; natFaces = function (c, r) { if (!CLIFF16.on) return old.apply(this, arguments); const v = r.V.length, i = r.I.length; try { return HH.cliffs16.faces(c, r); } catch (e) { CLIFF16.err = e && e.message; r.V.length = v; r.I.length = i; return old.apply(this, arguments); } }; }
window.CLIFF16 = CLIFF16;
/* ===================== [CLIFFS 16] END ===================== */
