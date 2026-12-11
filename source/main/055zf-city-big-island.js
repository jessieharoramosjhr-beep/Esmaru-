/* ===================== [2026 CITY ON THE BIG ISLAND v1.13.3] =====================
   The 2026 vision (054i, 054p) was laid out on the old island, which was low and gentle. On the 320 m island with its
   massif and barrancos it went wrong in two ways (playtest screenshots, seed 777, the river head cave):
   - The street grid ran up the slopes in short broken pieces that ended in the grass, some standing on tall walls well
     above the ground and some cut deep into it. Real streets keep to a grade a car can climb and to the lie of the land;
     where they cannot, there is no street. Here a stretch steeper than 16 % or more than 2.2 m off the ground is not laid,
     and a stretch that meets no cross street and is too short to be a road of its own is taken away. The grades are
     worked out again after each pass.
   - The houses on the hills were plain white boxes with one dark square for a window. A hillside house in Puerto Rico is
     a flat-roofed concrete house painted a strong pastel colour, on a concrete deck carried by columns where the ground
     falls away, with aluminium jalousie windows (rows of louvres), iron bars on the lower windows, a parapet round the
     roof, the black water tank on it, and on some, the steel bars left standing for the floor still to come. */
const CB113 = { houses: [] };
function cbStreets113() {
  const { G, C, RW } = ST112; if (!ST112.px || !ST112.pz || !ST112.gx || !ST112.gz) return;
  const GRADE = .16, BANK = 2.2; let total = 0;
  for (let it = 0; it < 5; it++) { let cut = 0;
    /* too steep or too far off the ground */
    for (const [P, V, L] of [[ST112.px, ST112.gx, 0], [ST112.pz, ST112.gz, 1]]) P.forEach((a, i) => { const v = V[i], n = a.length, off = [];
      for (let u = 0; u < n; u++) { if (!a[u]) continue; const u0 = Math.max(0, u - 2), u1 = Math.min(n - 1, u + 2), gr = Math.abs(v[u1] - v[u0]) / Math.max(1, u1 - u0);
        let bank = 0; for (const m of [.6, C, RW - .6]) { const x = L === 0 ? i * G + m : u + .5, z = L === 0 ? u + .5 : i * G + m; bank = Math.max(bank, Math.abs(tcH112(x, z) - v[u])); }
        if (gr > GRADE || bank > BANK) off.push(u); }
      for (const u of off) a[u] = 0; cut += off.length; });
    /* pieces that go nowhere: no cross street and too short to be a road, or a stub */
    for (const [P, Q] of [[ST112.px, ST112.pz], [ST112.pz, ST112.px]]) P.forEach((a, i) => { const n = a.length; let u = 0;
      while (u < n) { if (!a[u]) { u++; continue; } let w = u; while (w < n && a[w]) w++;
        let cross = 0; Q.forEach((b, j) => { const at = j * G + C; if (at >= u && at < w && b[i * G + C]) cross++; });
        if (w - u < 24 || (cross === 0 && w - u < 80)) { a.fill(0, u, w); cut += w - u; } u = w; } });
    total += cut; if (!cut) break;
    ST112.inter = new Map(); stGrade112(); }
  ST112.cut113 = total;
}
if (typeof stLayout112 === 'function') { const old = stLayout112; stLayout112 = function () { const r = old.apply(this, arguments); try { cbStreets113(); } catch (e) { try { tcErr112('streets113', e); } catch (_) {} } return r; }; }

/* is there water at the top of any column under or beside the footprint (the sea, a river, the lagoon) */
function cbWet113(x0, z0, x1, z1) {
  for (let X = Math.floor(x0); X <= Math.floor(x1); X++) for (let Z = Math.floor(z0); Z <= Math.floor(z1); Z++) { if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return true;
    for (let y = SY - 1; y >= 0; y--) { const b = world[IDX(X, y, Z)]; if (b === WATER) return true; if (b === AIR || b === LEAVES || b === LOG || !B[b] || !B[b].solid) continue; break; } }
  return false; }
/* the colours the houses are painted: coral, turquoise, mint, lemon, peach, lilac, sky blue, and white */
const CB_PAL113 = [[.9, .55, .47], [.45, .74, .72], [.66, .82, .6], [.95, .85, .5], [.96, .72, .55], [.76, .68, .84], [.58, .74, .88], [.93, .92, .88], [.93, .66, .62], [.98, .9, .72]];
function cbHouse113(M, x, z, R) {
  const w = 5 + R() * 3.5, d = 5 + R() * 2.5, hs = [tcH112(x, z), tcH112(x + w, z), tcH112(x, z + d), tcH112(x + w, z + d), tcH112(x + w / 2, z + d / 2)];
  const g = Math.min(...hs), top = Math.max(...hs), F = top + .35, floors = R() < .4 ? 2 : 1, fh = 3, yt = F + floors * fh;
  /* not on a cliff, and not into the house next door (the block's six were placed at random and could stand in one another) */
  if (top - g > 5.5 || g < SEA + 1.5 || cbWet113(x - 1.5, z - 1.5, x + w + 1.5, z + d + 1.5)) return; const hh = M.hh113 || (M.hh113 = []); if (hh.some(q => x < q[2] + 1.2 && x + w > q[0] - 1.2 && z < q[3] + 1.2 && z + d > q[1] - 1.2)) return; hh.push([x, z, x + w, z + d]); CB113.houses.push([x, z, w, d, g, top]); (TC112.solid || (TC112.solid = [])).push([x - .1, z - .1, x + w + .1, z + d + .1]);   /* a wall to walk into (as 054m kept for the old house) */
  const c = CB_PAL113[Math.floor(R() * CB_PAL113.length)], con = [.7, .69, .66], trim = [.94, .94, .92], alu = [.82, .83, .82], glass = [.2, .23, .26], iron = [.12, .12, .13];
  /* what it stands on: a concrete deck on columns where the hill falls away, a low plinth where it does not */
  if (top - g > 1.1) { M.box(x - .1, F - .32, z - .1, x + w + .1, F, z + d + .1, con, 0, false, true);
    const nx = Math.max(2, Math.round(w / 2.6)), nz = Math.max(2, Math.round(d / 2.6));
    for (let a = 0; a <= nx; a++) for (let b = 0; b <= nz; b++) { if (a > 0 && a < nx && b > 0 && b < nz) continue; const cx = x + w * a / nx, cz = z + d * b / nz, gy = tcH112(cx, cz); if (F - .32 - gy < .2) continue; M.box(cx - .17, gy - .3, cz - .17, cx + .17, F - .32, cz + .17, con); } }
  else M.box(x, g - .6, z, x + w, F, z + d, con);
  /* the walls, a band at the upper floor, the parapet */
  M.vg = [F, yt, .9, 1.02]; M.box(x, F, z, x + w, yt, z + d, c); M.vg = null;
  if (floors === 2) M.box(x - .05, F + fh - .08, z - .05, x + w + .05, F + fh + .14, z + d + .05, trim, 0, true);
  const P = yt + .8, t = .14; M.box(x - .05, yt, z - .05, x + w + .05, P, z + t, c); M.box(x - .05, yt, z + d - t, x + w + .05, P, z + d + .05, c); M.box(x - .05, yt, z + t, x + t, P, z + d - t, c); M.box(x + w - t, yt, z + t, x + w + .05, P, z + d - t, c);
  M.box(x - .08, P, z - .08, x + w + .08, P + .07, z + d + .08, trim);
  /* on the roof: the black water tank on its stand; on some, the steel left for the next floor */
  const tx = x + w * (.25 + R() * .5), tz = z + d * (.25 + R() * .5); M.box(tx - .5, yt, tz - .5, tx + .5, yt + .35, tz + .5, con); M.cyl(tx, tz, yt + .35, yt + 1.55, .55, 10, [.07, .07, .08]);
  if (R() < .35) for (const [rx, rz] of [[x + .2, z + .2], [x + w - .2, z + .2], [x + .2, z + d - .2], [x + w - .2, z + d - .2]]) for (let q = 0; q < 4; q++) { const ox = (q & 1) * .12 - .06, oz = (q >> 1) * .12 - .06; M.box(rx + ox - .015, P, rz + oz - .015, rx + ox + .015, P + .9 + R() * .3, rz + oz + .015, [.33, .2, .14]); }
  /* the windows: aluminium jalousies, the louvres a little open onto the dark room; iron bars over the lower ones; one door */
  const faces = [['x', z, -1, x, x + w], ['x', z + d, 1, x, x + w], ['z', x, -1, z, z + d], ['z', x + w, 1, z, z + d]];
  const door = Math.floor(R() * 4);
  faces.forEach(([ax, at, n, u0, u1], fi) => { const L = u1 - u0, k = Math.max(1, Math.floor((L - .8) / 2.4)), sp = L / k;
    for (let fl = 0; fl < floors; fl++) { const y0 = F + fl * fh + 1, y1 = y0 + 1.2;
      for (let q = 0; q < k; q++) { const m = u0 + sp * (q + .5);
        if (fl === 0 && fi === door && q === Math.floor(k / 2)) { const o = at + n * .03; M.panel(ax, o, n, m - .55, m + .55, F, F + 2.15, [.42, .3, .22]); M.panel(ax, o + n * .02, n, m - .6, m + .6, F + 2.15, F + 2.3, trim);
          for (let b = -.45; b <= .46; b += .15) M.panel(ax, o + n * .04, n, m + b - .015, m + b + .015, F, F + 2.1, iron); continue; }
        const o = at + n * .025; M.panel(ax, o, n, m - .62, m + .62, y0 - .08, y1 + .08, alu); M.panel(ax, o + n * .01, n, m - .55, m + .55, y0, y1, glass, tcWin112(R()));
        for (let yy = y0 + .1; yy < y1 - .05; yy += .16) M.panel(ax, o + n * .02, n, m - .55, m + .55, yy, yy + .07, alu);
        M.panel(ax, o + n * .015, n, m - .025, m + .025, y0, y1, alu);
        if (fl === 0) for (let b = -.5; b <= .51; b += .2) M.panel(ax, o + n * .05, n, m + b - .015, m + b + .015, y0 - .05, y1 + .05, iron); } } });
}
if (typeof tcHillHouse112 === 'function') tcHillHouse112 = function (M, x, z, R) { return cbHouse113(M, x, z, R); };
/* the mirador over water. The sea caves' railing stands six metres out on the ground; at the river cave that is the pool
   and the river, and at some sea caves the sea, and the railing and the tourists stood in the water. There the mirador is a
   concrete viewing deck at the level of the cave floor, on columns, from the mouth out over the water, with a railing round
   its open sides and a gap by the mouth to step down, the way the miradors at the foot of the falls in El Yunque are built.
   At the river cave it keeps clear of the fall and is open to the rock ledge */
const CB_DECK113 = { k0: -6, k1: -.3 };
function cbNeedsDeck113(c) { if (!c || c.closed) return false; if (c.river) return true; const k0 = c.kF || 0;
  for (let k = -6; k <= -1; k += 1) for (let s = -3; s <= 3; s += 1.5) { const p = scW112(c, k0 + k, s, 0), X = Math.floor(p[0]), Z = Math.floor(p[2]);
    if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return true; if (tcH112(p[0], p[2]) < SEA + .9) return true;
    for (let y = SY - 1; y >= 0; y--) { const b = world[IDX(X, y, Z)]; if (b === WATER) return true; if (b === AIR || b === LEAVES || b === LOG || !B[b] || !B[b].solid) continue; break; } }
  return false; }
function cbDeck113(c) { const L = c.river ? -Math.sign(c.fallS || 4) : 1, f = c.river ? 2.1 : 3.4, l = c.river ? 4.2 : 3.4, k0 = c.river ? 0 : (c.kF || 0) - .6, y = c.g + 1.15;
  const P = (k, sp) => scW112(c, k0 + k, sp * L, 0), D = CB_DECK113, a = P(D.k0, -f), b = P(D.k1, l);
  return { x0: Math.min(a[0], b[0]), z0: Math.min(a[2], b[2]), x1: Math.max(a[0], b[0]), z1: Math.max(a[2], b[2]), y, L, P, f, l }; }
function cbMirador113(M) {
  CB113.n = CB113.houses.length; CB113.decks = [];
  for (const c of TC112.caves) { if (!cbNeedsDeck113(c)) continue; const q = cbDeck113(c), D = CB_DECK113, con = [.72, .71, .68], steel = [.25, .28, .3], bed = SEA - 1.5; CB113.decks.push(c.id);
    M.box(q.x0, q.y - .28, q.z0, q.x1, q.y, q.z1, con, 0, false, true); TC112.terr.push([q.x0, q.z0, q.x1, q.z1, q.y]);
    for (const k of [D.k0 + .3, (D.k0 + D.k1) / 2]) for (const sp of [-q.f + .3, q.l - .3]) { const p = q.P(k, sp); M.box(p[0] - .2, bed, p[2] - .2, p[0] + .2, q.y - .28, p[2] + .2, con); }
    /* the railing: posts every 1.5 m, a top rail and a middle rail */
    const run = (k0, s0, k1, s1) => { const A = q.P(k0, s0), B = q.P(k1, s1), n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[2] - A[2]) / 1.5));
      for (let i = 0; i <= n; i++) { const x = A[0] + (B[0] - A[0]) * i / n, z = A[2] + (B[2] - A[2]) * i / n; M.box(x - .04, q.y, z - .04, x + .04, q.y + 1.05, z + .04, steel); }
      M.box(Math.min(A[0], B[0]) - .04, q.y + 1.02, Math.min(A[2], B[2]) - .04, Math.max(A[0], B[0]) + .04, q.y + 1.1, Math.max(A[2], B[2]) + .04, steel);
      M.box(Math.min(A[0], B[0]) - .02, q.y + .5, Math.min(A[2], B[2]) - .02, Math.max(A[0], B[0]) + .02, q.y + .54, Math.max(A[2], B[2]) + .02, steel); };
    run(D.k0, -q.f, D.k0, q.l);
    if (c.river) { run(D.k0, -q.f, D.k1, -q.f); run(D.k0, q.l, -4.2, q.l); }
    else { run(D.k0, -q.f, -2, -q.f); run(D.k0, q.l, -2, q.l); } } }
if (typeof tcCityStatic112 === 'function') { const old = tcCityStatic112; tcCityStatic112 = function (M) { CB113.houses = []; const r = old.apply(this, arguments); try { cbMirador113(M); } catch (e) { try { tcErr112('mirador113', e); } catch (_) {} } return r; }; }
/* the tourists at such a mirador stand on the deck, at the rail */
if (typeof tcNowSetup112 === 'function') { const old = tcNowSetup112; tcNowSetup112 = function (v) { const r = old.apply(this, arguments);
  try { const cam = v.cam, c = TC112.caves.find(o => Math.hypot(o.mx - cam.x, o.mz - cam.z) < 12 && cbNeedsDeck113(o)); if (c && v.tour) { const q = cbDeck113(c);
      [[-4.9, Math.min(2.4, q.l - .8), Math.PI], [-5.3, .2, 0], [-5.2, q.l - .6, Math.PI * .8]].forEach(([k, sp, f], i) => { const p = v.tour[i]; if (!p) return; const w = q.P(k, sp); p.x = w[0]; p.z = w[2]; p.face = cam.yaw + f; }); } } catch (e) { try { tcErr112('tour113', e); } catch (_) {} }
  return r; }; }
/* the dead trees of six hundred years are not left lying in 2026: a fallen trunk or a snag is not drawn in that vision (it
   was drawn where the tree stood in the 1400s, and with the ground of the city under it, a log hung in the air) */
if (typeof plDressTree === 'function') { const old = plDressTree; plDressTree = function (tr) { const r = old.apply(this, arguments);
  try { if (TC112.vis && TC112.vis.era === 'now' && tr && (tr._phase === 'fallen' || tr._phase === 'snag')) { PL.dress = null; return 'gone'; } } catch (_) {} return r; }; }
/* the sea fog of the present day fell on the visions. The island's sea-fog weather (039) feeds every lit program its bank,
   its mist and the shadow it casts, each frame, with today's sun. The vision read the sky with the fog off but drew its
   ground with the fog's uniforms still on: when the fog was in and the sun high, the fog's shadow lay over the whole of 2026
   and the hills came out a flat dark teal (the first vision of a session often escaped it, the next ones did not). While a
   vision is drawn every lit program is fed the fog as off; the island's own frame feeds it again after */
if (typeof tcRender112 === 'function') { const old = tcRender112; tcRender112 = function () {
  const F = typeof FOG119 !== 'undefined' ? FOG119 : null; if (!F || !F.on || typeof fog9Uniforms !== 'function') return old.apply(this, arguments);
  F.on = false;
  try { const list = (typeof L116 !== 'undefined' && L116.progs) ? L116.progs.slice() : []; if (list.indexOf(progT) < 0) list.push(progT);
    for (const pr of list) if (pr && pr.p && pr.u && pr.u.uF9B) { gl.useProgram(pr.p); fog9Uniforms(pr); }
    return old.apply(this, arguments); } finally { F.on = true; } }; }
/* the water you stand in now is not the vision's either. The underwater effects (the caustic light, the tint, the surface
   seen from below: 038) are drawn from the player's own water flags, after the frame, over whatever was drawn; a sea cave
   is walked into through the shallows and the river cave from its pool, and when the vision opened with you in the water
   the hills of 2026 had the sea's caustics playing over them. While a vision is on screen the frame is drawn as on dry land */
{ const old = render; render = function () { const v = typeof TC112 !== 'undefined' && TC112.vis; if (!v || !v.show) return old.apply(this, arguments);
    const iw = P.inWater, hw = P.headWater; P.inWater = false; P.headWater = false; try { return old.apply(this, arguments); } finally { P.inWater = iw; P.headWater = hw; } }; }
/* ===================== [2026 CITY ON THE BIG ISLAND v1.13.3] END ===================== */
