/* ===================== [THE BLACK CAR v1.12] =====================
   The 2026 visit's end: a black full-size SUV and the two men in black who step out of it.
   This first part is the car. It is a generic three-row SUV of the kind used for close protection, with no make and no
   badge. It is built after the reference photograph the player supplied (a black SUV parked on a kerb, two men in
   black suits beside it), as geometry, not as a picture:
   - the body is one smooth surface: a distance field of the tub, the raked windscreen, the near-upright tailgate, the
     tumblehome of the glasshouse, the wheel arches with a rolled lip and the crease along the flank, meshed with
     surface nets at under 3 cm, with normals from the field itself (so the panels catch light like pressed steel);
   - its finish is worked out per pixel: deep black clear-coat that mirrors the sky, the trees and the street (the look
     of the photograph), near-black tinted glass, chrome on the window line, the lower doors, the grille and the
     running boards, matt black trim; the door shut lines, the hood and tailgate gaps and the fuel flap are drawn
     where they fall on the body, at any distance, without being cut into the mesh;
   - wheels: tall tyres with a tread and a rounded sidewall, six double-spoke alloy rims, brake discs behind;
   - grille with chrome bars, headlights with an LED strip, tail lamps that light on braking, number plates (blank),
     mirrors, roof rails, door handles, running boards, wipers, exhaust tips;
   - the right-hand doors are separate and swing open on their hinges; through them, and through the glass, there is a
     cabin: seats, dashboard and wheel in dark leather;
   - it sits on its wheels: the body follows the ground under the four tyres, the wheels turn with the distance driven,
     the nose dips as it brakes, and it throws a soft shadow.
   Nothing here is saved. */
const BC112 = { mesh: null, prog: null, sprog: null, err: '', ms: 0, debug: null };
const bcSm112 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bcSmin112 = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const bcSmax112 = (a, b, k) => -bcSmin112(-a, -b, k);
/* the car's own measures, in metres: x across (+x the right side), y up from the ground, z along (+z forward) */
const BC_AX112 = [[1.62, .485], [-1.38, .49]];   /* axle z, arch radius */
const BC_WR112 = .415, BC_TRACK112 = .86;
/* the SUV's measures for the pose and the shadow: track, axles, tyre, the height it pitches about, tyre give, shadow */
const BC_KSUV112 = { T: BC_TRACK112, zf: BC_AX112[0][0], zr: BC_AX112[1][0], wr: BC_WR112, ph: .62, df: .019, sx: 1.12, sz: 2.75, sh: .85 };
function bcSdf112(x, y, z) {
  const ax = Math.abs(x);
  /* the tub: rounded in plan at the corners, the fascia leaning back above the bumper, the hood falling a little to the front */
  const zz = z > 0 ? z + Math.max(0, y - .75) * .07 : z - Math.max(0, y - .7) * .03;
  const rc = .26, qx = ax - (1.0 - rc), qz = Math.abs(zz) - (2.58 - rc);
  const d2 = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rc;
  const ytop = 1.245 - .05 * bcSm112(1.0, 2.6, z), yb = .33, r = .075;
  const wx = d2 + r, wy = Math.abs(y - (yb + ytop) / 2) - (ytop - yb) / 2 + r;
  let d = Math.min(Math.max(wx, wy), 0) + Math.hypot(Math.max(wx, 0), Math.max(wy, 0)) - r;
  /* the glasshouse: sides leaning in, the windscreen raked from the cowl to the roof, the tailgate nearly upright */
  const half = 1.0 - Math.max(0, y - 1.2) * .26, side = (ax - half) * .966;
  const roof = y - (1.905 + .012 * (1 - x * x / .7));
  const ws = (z - 1.27) * .637 + (y - 1.27) * .771, tg = -(z + 2.5) * .998 + (y - 1.89) * .067;
  let cab = bcSmax112(bcSmax112(side, roof, .085), bcSmax112(ws, tg, .05), .05); cab = Math.max(cab, 1.12 - y);
  d = bcSmin112(d, cab, .03);
  /* bumpers stand a little proud of the body */
  { const fx = ax - .96, fz = z - 2.6, fy = Math.abs(y - .48) - .15; const q = Math.max(fx, Math.abs(fz) - .05, fy); d = bcSmin112(d, q - .015, .02); }
  { const fx = ax - .97, fz = z + 2.6, fy = Math.abs(y - .5) - .14; const q = Math.max(fx, Math.abs(fz) - .06, fy); d = bcSmin112(d, q - .015, .02); }
  /* wheel arches cut through the sides, with a rolled lip round each */
  for (const [za, R] of BC_AX112) { const rr = Math.hypot(y - BC_WR112, z - za);
    const lip = Math.hypot(rr - (R + .035), ax - .985) - .034; d = bcSmin112(d, lip, .02);
    d = bcSmax112(d, -Math.max(rr - R, .6 - ax), .025); }
  return d; }
/* the body's vertices only say shell (0) or the dark wheel wells and underside (10): where the glass, the lamps, the grille
   and the chrome fall is worked out per pixel in the shader, so their edges are clean lines, not the mesh's steps */
function bcMatBody112(x, y, z, nx, ny, nz) { const ax = Math.abs(x);
  for (const [za, R] of BC_AX112) if (Math.hypot(y - BC_WR112, z - za) < R + .012 && ax < .7) return 10;
  if (ny < -.45 && y < .42) return 10;
  return 0; }
/* ---------- a small mesh builder: positions, normals, a finish per vertex, triangles ---------- */
function bcMB112() { const P = [], N = [], M = [], I = [];
  const B = { P, N, M, I,
    v(p, n, m) { P.push(p[0], p[1], p[2]); const l = Math.hypot(n[0], n[1], n[2]) || 1; N.push(n[0] / l, n[1] / l, n[2] / l); M.push(m); return P.length / 3 - 1; },
    tri(a, b, c) { I.push(a, b, c); },
    fix() { for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2];
        const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], wx = P[c * 3] - P[a * 3], wy = P[c * 3 + 1] - P[a * 3 + 1], wz = P[c * 3 + 2] - P[a * 3 + 2];
        const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx;
        const d = cx * (N[a * 3] + N[b * 3] + N[c * 3]) + cy * (N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1]) + cz * (N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]);
        if (d < 0) { I[t + 1] = c; I[t + 2] = b; } }
      /* a triangle whose corners carry different finishes would blend the finish numbers across it (and show the ones
         between, as thin false bands): give each such triangle its own corners, all of the finish most of them have */
      const n0 = P.length / 3; for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (M[a] === M[b] && M[b] === M[c]) continue;
        const m = M[a] === M[b] || M[a] === M[c] ? M[a] : M[b] === M[c] ? M[b] : Math.max(M[a], M[b], M[c]);
        for (let k = 0; k < 3; k++) { const i = I[t + k]; if (M[i] === m) continue; I[t + k] = B.v([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], m); } }
      return B; },
    /* a rounded box: each face a grid pushed out onto the box with its edges rounded by r */
    rbox(c, h, r, m, n, xf) { n = n || 4; const ih = [Math.max(0, h[0] - r), Math.max(0, h[1] - r), Math.max(0, h[2] - r)];
      for (let f = 0; f < 6; f++) { const ax = f >> 1, sg = f & 1 ? 1 : -1, u = (ax + 1) % 3, w = (ax + 2) % 3, base = P.length / 3;
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const q = [0, 0, 0]; q[ax] = sg * h[ax]; q[u] = (i / n * 2 - 1) * h[u]; q[w] = (j / n * 2 - 1) * h[w];
          const k = [Math.max(-ih[0], Math.min(ih[0], q[0])), Math.max(-ih[1], Math.min(ih[1], q[1])), Math.max(-ih[2], Math.min(ih[2], q[2]))], dd = [q[0] - k[0], q[1] - k[1], q[2] - k[2]], dl = Math.hypot(dd[0], dd[1], dd[2]) || 1;
          let p = [k[0] + dd[0] / dl * r, k[1] + dd[1] / dl * r, k[2] + dd[2] / dl * r], nn = [dd[0] / dl, dd[1] / dl, dd[2] / dl]; if (r <= 0) { p = q; nn = [0, 0, 0]; nn[ax] = sg; }
          if (xf) { p = xf(p); nn = xf(nn, 1); } B.v([c[0] + p[0], c[1] + p[1], c[2] + p[2]], nn, m); }
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + 1, cc = a + n + 2, dd = a + n + 1; if (sg > 0) { B.tri(a, b, cc); B.tri(a, cc, dd); } else { B.tri(a, cc, b); B.tri(a, dd, cc); } } } },
    /* a tube from a to b, radius r (or r0 to r1), seg sides, closed ends */
    tube(a, b, r0, m, seg, r1, caps) { r1 = r1 === undefined ? r0 : r1; seg = seg || 10; const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(e[0], e[1], e[2]) || 1, t = [e[0] / L, e[1] / L, e[2] / L];
      const u0 = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [t[1] * u0[2] - t[2] * u0[1], t[2] * u0[0] - t[0] * u0[2], t[0] * u0[1] - t[1] * u0[0]]; const ul = Math.hypot(...u); u = u.map(q => q / ul); const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
      const base = P.length / 3; for (let k = 0; k <= seg; k++) { const an = k / seg * 6.2832, ca = Math.cos(an), sa = Math.sin(an), nn = [u[0] * ca + w[0] * sa, u[1] * ca + w[1] * sa, u[2] * ca + w[2] * sa];
        B.v([a[0] + nn[0] * r0, a[1] + nn[1] * r0, a[2] + nn[2] * r0], nn, m); B.v([b[0] + nn[0] * r1, b[1] + nn[1] * r1, b[2] + nn[2] * r1], nn, m); }
      for (let k = 0; k < seg; k++) { const p0 = base + k * 2; B.tri(p0, p0 + 2, p0 + 3); B.tri(p0, p0 + 3, p0 + 1); }
      if (caps !== false) for (const [pt, rr, sg] of [[a, r0, -1], [b, r1, 1]]) { const c0 = B.v(pt, t.map(q => q * sg), m), b0 = P.length / 3;
        for (let k = 0; k <= seg; k++) { const an = k / seg * 6.2832, ca = Math.cos(an), sa = Math.sin(an); B.v([pt[0] + (u[0] * ca + w[0] * sa) * rr, pt[1] + (u[1] * ca + w[1] * sa) * rr, pt[2] + (u[2] * ca + w[2] * sa) * rr], t.map(q => q * sg), m); }
        for (let k = 0; k < seg; k++) sg > 0 ? B.tri(c0, b0 + k, b0 + k + 1) : B.tri(c0, b0 + k + 1, b0 + k); } } };
  return B; }
/* surface nets over the field: one vertex per cell the surface crosses, faces wound outward, normals from the field */
function bcNets112(sdf, X0, Y0, Z0, H, NX, NY, NZ, matFn, B) {
  const F = new Float32Array(NX * NY * NZ); let o = 0;
  for (let l = 0; l < NZ; l++) { const z = Z0 + l * H; for (let j = 0; j < NY; j++) { const y = Y0 + j * H; for (let i = 0; i < NX; i++) F[o++] = sdf(X0 + i * H, y, z); } }
  const CX = NX - 1, CY = NY - 1, CZ = NZ - 1, vid = new Int32Array(CX * CY * CZ).fill(-1), NXY = NX * NY, v = new Float32Array(8), e = .003;
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let l = 0; l < CZ; l++) for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { let m = 0;
    for (let q = 0; q < 8; q++) { const a = F[(i + (q & 1)) + NX * (j + (q >> 1 & 1)) + NXY * (l + (q >> 2 & 1))]; v[q] = a; if (a < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [e0, e1] of E) { const a = v[e0], b = v[e1]; if ((a < 0) === (b < 0)) continue; const t = a / (a - b);
      sx += (e0 & 1) + ((e1 & 1) - (e0 & 1)) * t; sy += (e0 >> 1 & 1) + ((e1 >> 1 & 1) - (e0 >> 1 & 1)) * t; sz += (e0 >> 2 & 1) + ((e1 >> 2 & 1) - (e0 >> 2 & 1)) * t; n++; }
    const x = X0 + (i + sx / n) * H, y = Y0 + (j + sy / n) * H, z = Z0 + (l + sz / n) * H;
    const nx = sdf(x + e, y, z) - sdf(x - e, y, z), ny = sdf(x, y + e, z) - sdf(x, y - e, z), nz = sdf(x, y, z + e) - sdf(x, y, z - e), nl = Math.hypot(nx, ny, nz) || 1;
    vid[i + CX * (j + CY * l)] = B.v([x, y, z], [nx, ny, nz], matFn(x, y, z, nx / nl, ny / nl, nz / nl)); }
  const P = B.P, N = B.N, quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return;
    /* wind it so its face points the way the field rises (outward) */
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], wx = P[c * 3] - P[a * 3], wy = P[c * 3 + 1] - P[a * 3 + 1], wz = P[c * 3 + 2] - P[a * 3 + 2];
    const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx, nn = (N[a * 3] + N[c * 3]) * cx + (N[a * 3 + 1] + N[c * 3 + 1]) * cy + (N[a * 3 + 2] + N[c * 3 + 2]) * cz;
    if (nn < 0) { const t = b; b = d; d = t; }
    /* split on the shorter diagonal */
    const d1 = (P[a * 3] - P[c * 3]) ** 2 + (P[a * 3 + 1] - P[c * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[c * 3 + 2]) ** 2, d2 = (P[b * 3] - P[d * 3]) ** 2 + (P[b * 3 + 1] - P[d * 3 + 1]) ** 2 + (P[b * 3 + 2] - P[d * 3 + 2]) ** 2;
    if (d1 <= d2) { B.tri(a, b, c); B.tri(a, c, d); } else { B.tri(a, b, d); B.tri(b, c, d); } };
  const ci = (a, b, c) => vid[a + CX * (b + CY * c)];
  for (let l = 1; l < NZ - 1; l++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const q = i + NX * j + NXY * l, s0 = F[q] < 0;
    if (s0 !== (F[q + 1] < 0)) quad(ci(i, j - 1, l - 1), ci(i, j, l - 1), ci(i, j, l), ci(i, j - 1, l));
    if (s0 !== (F[q + NX] < 0)) quad(ci(i - 1, j, l - 1), ci(i, j, l - 1), ci(i, j, l), ci(i - 1, j, l));
    if (s0 !== (F[q + NXY] < 0)) quad(ci(i - 1, j - 1, l), ci(i, j - 1, l), ci(i, j, l), ci(i - 1, j, l)); }
}
/* the right-hand doors: which body triangles belong to them, and where each hangs */
const BC_DOORS112 = [{ k: 'fr', z0: -.33, z1: 1.11, hz: 1.09, open: 1.08 }, { k: 'rr', z0: -1.43, z1: -.33, hz: -.35, open: 1.12 }];
function bcDoorOf112(x, y, z) { if (x < .55 || y < .37 || y > 1.84) return -1; const rr = Math.hypot(y - BC_WR112, z - BC_AX112[1][0]);
  if (z > BC_DOORS112[0].z0 && z < BC_DOORS112[0].z1) return 0; if (z > BC_DOORS112[1].z0 && z < BC_DOORS112[1].z1 && rr > .56) return 1; return -1; }
/* ---------- the parts ---------- */
function bcWheel112(B, side) { const s = side, W = .143, Ro = BC_WR112, Ri = .282, rc = (Ro + Ri) / 2, hr = (Ro - Ri) / 2, pe = 5, seg = 72;
  /* the tyre: a rounded square section (a superellipse) turned about the axle (x), open only at the bead where the rim sits */
  const prof = []; for (let k = 0; k <= 28; k++) { const th = -.86 * Math.PI + k / 28 * 1.72 * Math.PI, sn = Math.sin(th), cs = Math.cos(th);
    const x = W * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / pe), r = rc + hr * Math.sign(cs) * Math.pow(Math.abs(cs), 2 / pe);
    const gx = Math.sign(x) * Math.pow(Math.abs(x / W), pe - 1) / W, gr = Math.sign(r - rc) * Math.pow(Math.abs((r - rc) / hr), pe - 1) / hr, gl = Math.hypot(gx, gr) || 1; prof.push([x, r, gx / gl, gr / gl]); }
  const base = B.P.length / 3, pl = prof.length;
  for (let i = 0; i <= seg; i++) { const an = i / seg * 6.2832, c = Math.cos(an), sn = Math.sin(an);
    for (const [x, r, nx, nr] of prof) B.v([x, r * sn, r * c], [nx, nr * sn, nr * c], 3); }
  for (let i = 0; i < seg; i++) for (let k = 0; k < pl - 1; k++) { const a = base + i * pl + k, b = a + pl; B.tri(a, b, b + 1); B.tri(a, b + 1, a + 1); }
  /* the rim's face: six pairs of spokes standing out of a dark dish, a polished lip, a plain cap; one side faces out (+x for s=1) */
  const rings = [0, .028, .05, .062, .07, .085, .11, .14, .17, .2, .225, .24, .25, .262, .274, .284];
  const spokeAt = (an, r) => { let best = 0; for (let k = 0; k < 6; k++) { const c0 = k / 6 * 6.2832 + .26; for (const off of [-1, 1]) { const ang = c0 + off * (.03 + .1 * (r - .07) / .18);
        const da = Math.atan2(Math.sin(an - ang), Math.cos(an - ang)); best = Math.max(best, 1 - bcSm112(.011, .019, Math.abs(da) * r)); } } return best; };
  const rb = B.P.length / 3, sg2 = 240, rl = rings.length;
  for (let i = 0; i <= sg2; i++) { const an = i / sg2 * 6.2832, c = Math.cos(an), sn = Math.sin(an);
    for (const r of rings) { const hub = r < .068, lip = r > .247, sp = hub || lip ? 1 : spokeAt(an, r);
      const x = hub ? .128 - r * r * 2 : lip ? .118 + (r - .247) * .3 : .06 + .058 * sp + .02 * (1 - r / .25);
      B.v([x * s, r * sn, r * c], [s, sn * (lip ? .45 : .12) * (1 - sp * .6), c * (lip ? .45 : .12) * (1 - sp * .6)], hub ? 4 : lip ? 2 : sp > .5 ? 4 : 11); } }
  for (let i = 0; i < sg2; i++) for (let k = 0; k < rl - 1; k++) { const a = rb + i * rl + k, b = a + rl; B.tri(a, b, b + 1); B.tri(a, b + 1, a + 1); }
  /* lug nuts round the cap */
  for (let k = 0; k < 6; k++) { const an = k / 6 * 6.2832, r = .052; B.tube([.12 * s, r * Math.sin(an), r * Math.cos(an)], [.136 * s, r * Math.sin(an), r * Math.cos(an)], .009, 2, 6); }
  /* the barrel behind the spokes, the brake disc and the caliper */
  B.tube([.115 * s, 0, 0], [-.12 * s, 0, 0], .27, 10, 40, .27, false);
  B.tube([.03 * s, 0, 0], [-.005 * s, 0, 0], .19, 11, 40);
  B.rbox([.01 * s, .13, -.11], [.04, .055, .06], .02, 5, 2);
}
function bcTrim112(B) {
  const ch = 2, bl = 5, fz = 2.648;
  /* grille: a chrome surround, four bars across, a bar down the middle */
  const gx = .6, gy0 = .66, gy1 = 1.11, gz = fz - .02;
  B.tube([-gx, gy0, gz], [gx, gy0, gz], .022, ch, 10); B.tube([-gx, gy1, gz - .03], [gx, gy1, gz - .03], .024, ch, 10);
  for (const s of [-1, 1]) B.tube([s * gx, gy0, gz], [s * gx, gy1, gz - .03], .022, ch, 10);
  for (let k = 1; k <= 4; k++) { const y = gy0 + (gy1 - gy0) * k / 5; B.rbox([0, y, gz - .006 * k], [gx - .02, .012, .014], .008, ch, 2); }
  B.rbox([0, (gy0 + gy1) / 2, gz - .012], [.016, (gy1 - gy0) / 2 - .02, .016], .01, ch, 2);
  /* fog lamps in the bumper */
  for (const sx of [-1, 1]) B.tube([sx * .72, .47, fz - .01], [sx * .72, .47, fz + .006], .045, 7, 16);
  /* the lower intake and bumper chrome */
  B.rbox([0, .5, fz + .005], [.5, .06, .015], .015, 14, 3); B.rbox([0, .61, fz + .012], [.82, .008, .01], .006, ch, 2);
  /* number plates (blank) */
  B.rbox([0, .43, fz + .028], [.26, .056, .006], .004, 9, 2); B.rbox([0, .82, -2.582], [.26, .056, .006], .004, 9, 2);
  /* the tailgate's chrome bar over the plate, and exhaust tips */
  B.rbox([0, .98, -2.575], [.48, .018, .008], .008, ch, 2);
  for (const s of [-1, 1]) B.tube([s * .62, .36, -2.56], [s * .62, .36, -2.64], .045, ch, 14, .045, true);
  /* running boards: a black step with a chrome top strip, between the arches */
  for (const s of [-1, 1]) { B.rbox([s * 1.06, .385, .13], [.07, .025, 1.02], .02, bl, 3); B.rbox([s * 1.075, .412, .13], [.05, .006, 1.0], .005, ch, 2); }
  /* mirrors on short arms by the A-pillars (gloss black, like the photograph) */
  for (const s of [-1, 1]) { B.rbox([s * 1.12, 1.36, 1.0], [.1, .075, .06], .045, 0, 4); B.rbox([s * 1.02, 1.32, 1.04], [.04, .02, .03], .015, bl, 2); }
  /* roof rails on posts */
  for (const s of [-1, 1]) { B.tube([s * .66, 1.955, .25], [s * .66, 1.955, -2.25], .016, ch, 8); for (const z of [.22, -1, -2.22]) B.rbox([s * .66, 1.93, z], [.02, .03, .04], .012, bl, 2); }
  /* wipers lying at the foot of the windscreen */
  for (const s of [-1, 1]) B.tube([s * .05, 1.3, 1.2], [s * .62 - .25, 1.31, 1.16], .008, bl, 6);
  /* door handles on the left (the right ones hang on their doors) */
  for (const z of [.25, -.95]) B.rbox([-1.003, 1.12, z], [.012, .018, .1], .009, ch, 2);
}
function bcDoorTrim112(B, k) { const z = k ? -.95 : .25; B.rbox([1.003, 1.12, z], [.012, .018, .1], .009, 2, 2); }
/* the cabin: dark leather seats in three rows, a dashboard and the wheel (the driver sits on the left), a B-pillar */
function bcCabin112(B) { const L = 6;
  for (const s of [-1, 1]) { B.rbox([s * .45, .74, .02], [.25, .09, .27], .07, L, 3); B.rbox([s * .45, 1.15, -.24], [.25, .34, .08], .08, L, 3); B.rbox([s * .45, 1.56, -.27], [.13, .08, .06], .05, L, 3); }
  B.rbox([0, .74, -1.05], [.8, .09, .27], .07, L, 3); B.rbox([0, 1.14, -1.32], [.8, .33, .08], .08, L, 3);
  B.rbox([0, .76, -1.95], [.8, .08, .24], .07, L, 3); B.rbox([0, 1.12, -2.18], [.8, .3, .08], .08, L, 3);
  B.rbox([0, 1.12, .98], [.9, .14, .22], .1, L, 3); B.rbox([0, .66, .45], [.12, .14, .45], .06, L, 2);
  B.tube([-.45, 1.2, .62], [-.45, 1.24, .6], .19, 5, 18, .19, true); B.tube([-.45, 1.12, .76], [-.45, 1.2, .62], .03, 5, 8);
  B.rbox([.93, 1.1, -.335], [.05, .74, .06], .03, 5, 3); B.rbox([0, .4, 0], [.96, .03, 2.3], .02, 6, 3);
  B.rbox([0, 1.86, -.9], [.86, .02, 1.5], .02, 6, 3); }
/* build everything once: the body (the doors cut out of it), the doors, wheels, trim, cabin; uploaded as one buffer */
function bcBuild112() { if (BC112.mesh) return BC112.mesh; const t0 = performance.now();
  const H = gl.getExtension('OES_element_index_uint') ? .026 : .036, X0 = -1.09, Y0 = .27, Z0 = -2.68, NX = Math.ceil(2.18 / H) + 1, NY = Math.ceil(1.72 / H) + 1, NZ = Math.ceil(5.36 / H) + 1;
  const SB = bcMB112(); bcNets112(bcSdf112, X0, Y0, Z0, H, NX, NY, NZ, bcMatBody112, SB);
  /* split the body's triangles: those of each right-hand door go to the door */
  const parts = {}, mk = () => bcMB112(), body = mk(), doors = [mk(), mk()];
  const copyTri = (dst, map, a, b, c) => { const g = i => { let j = map.get(i); if (j === undefined) { j = dst.v([SB.P[i * 3], SB.P[i * 3 + 1], SB.P[i * 3 + 2]], [SB.N[i * 3], SB.N[i * 3 + 1], SB.N[i * 3 + 2]], SB.M[i]); map.set(i, j); } return j; }; dst.tri(g(a), g(b), g(c)); };
  const maps = [new Map(), new Map(), new Map()];
  for (let t = 0; t < SB.I.length; t += 3) { const a = SB.I[t], b = SB.I[t + 1], c = SB.I[t + 2], cx = (SB.P[a * 3] + SB.P[b * 3] + SB.P[c * 3]) / 3, cy = (SB.P[a * 3 + 1] + SB.P[b * 3 + 1] + SB.P[c * 3 + 1]) / 3, cz = (SB.P[a * 3 + 2] + SB.P[b * 3 + 2] + SB.P[c * 3 + 2]) / 3;
    const dk = cy > 1.832 ? -1 : bcDoorOf112(cx, cy, cz);
    if (dk >= 0) copyTri(doors[dk], maps[dk + 1], a, b, c); else copyTri(body, maps[0], a, b, c); }
  bcTrim112(body); bcCabin112(body); bcDoorTrim112(doors[0], 0); bcDoorTrim112(doors[1], 1);
  const wl = mk(), wr = mk(); bcWheel112(wl, -1); bcWheel112(wr, 1);
  const list = [['body', body], ['fr', doors[0]], ['rr', doors[1]], ['wl', wl], ['wr', wr]];
  for (const [, b] of list) b.fix();
  let nv = 0, ni = 0; for (const [, b] of list) { nv += b.P.length / 3; ni += b.I.length; }
  const V = new Float32Array(nv * 7), I32 = nv > 65535, I = I32 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0;
  for (const [k, b] of list) { const n = b.P.length / 3; for (let i = 0; i < n; i++) { const o = (vo + i) * 7; V[o] = b.P[i * 3]; V[o + 1] = b.P[i * 3 + 1]; V[o + 2] = b.P[i * 3 + 2]; V[o + 3] = b.N[i * 3]; V[o + 4] = b.N[i * 3 + 1]; V[o + 5] = b.N[i * 3 + 2]; V[o + 6] = b.M[i]; }
    parts[k] = { off: io, n: b.I.length }; for (let i = 0; i < b.I.length; i++) I[io + i] = b.I[i] + vo; vo += n; io += b.I.length; }
  const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  BC112.ms = Math.round(performance.now() - t0); return (BC112.mesh = { vb, ib, I32, parts, nv, ni }); }
/* ---------- the finish ---------- */
function bcProg112() { if (BC112.prog) return BC112.prog;
  BC112.prog = mkProg(`attribute vec3 aPos,aNor;attribute float aM;uniform mat4 uVP,uM;uniform vec3 uCam;uniform vec4 uWh;varying vec3 vW,vN,vL,vNL;varying float vM,vD;
void main(){vec3 p=aPos,q=aNor;
/* a wheel (uWh.w): it turns about its axle here, then the tyre, carrying the car's weight, flattens where it meets the road (uWh.y the
   deflection, uWh.z the tyre's radius) and its sidewalls bulge out just above the flat */
if(uWh.w>.5){float c=cos(uWh.x),s=sin(uWh.x);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);
 if(aM>2.5&&aM<3.5){float fl=uWh.y-uWh.z,b=smoothstep(fl+.1,fl,p.y);p.x+=sign(p.x)*uWh.y*.7*b*smoothstep(.06,.13,abs(p.x));if(p.y<fl){p.y=fl;q=normalize(mix(q,vec3(0.,-1.,0.),.85));}}}
vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=(uM*vec4(q,0.)).xyz;vL=aPos;vNL=aNor;vM=aM;vD=length(w.xyz-uCam);gl_Position=uVP*w;}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uCam,uSun,uSkyCol,uTop,uHor,uPaint;uniform vec4 uK1,uK2,uK3,uK4;uniform float uSkyLevel,uAmb,uSunW,uHead,uBrake,uDrl,uSpin,uKind,uShell;varying vec3 vW,vN,vL,vNL;varying float vM,vD;${FOGF}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
/* what the car mirrors: the sky, a band of trees and buildings along the horizon, the street below */
vec3 env(vec3 r){float y=r.y,az=atan(r.z,r.x);vec3 sky=mix(uHor*1.15,uTop*1.1,smoothstep(.0,.6,y));
 float sil=.06+.1*vn(vec2(az*5.,1.3))+.07*vn(vec2(az*17.,7.))+.03*vn(vec2(az*41.,3.));
 float band=smoothstep(-.02,.01,y)*(1.-smoothstep(sil-.025,sil+.015,y));
 vec3 tre=mix(vec3(.05,.065,.045),vec3(.13,.12,.11),vn(vec2(az*7.,2.)))*(uSkyLevel*.8+.15);
 vec3 c=mix(sky,tre,band*.92);vec3 grd=mix(uHor*.5,vec3(.07,.075,.07)*(uSkyLevel+.15),smoothstep(-.01,-.25,y));return y<0.?grd:c;}
float line(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}
float box(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec3 n=normalize(vN),V=normalize(uCam-vW);float m=floor(vM+.5);if(uShell>.5)m=vM>5.?10.:0.;/* a city car's shell is only paint or wheel well: no blend between */bool bk=!gl_FrontFacing;if(bk){n=-n;m=6.;}
 vec3 L=vL,NL=normalize(vNL);float ax=abs(L.x),w=.0035+vD*.0007,aa=w;
 vec3 alb=vec3(.016);float f0=.06,rf=1.,sp=1400.,spk=45.,mt=0.,em=0.,ke=1.7;vec3 emc=vec3(0.);
 if(m<.5&&uKind>.5){/* any other car (54o): the same finish, its lines worked out from its own measures. uK1 belt, roof,
   half width, half length; uK2 the windscreen (z at the belt, run per height) and the tail (the same); uK3 tumblehome,
   ground clearance, the pickup's bed, the B-pillar's z; uK4 the axles, the tyre's radius */
  bool side=abs(NL.x)>.42;float bl=uK1.x,rf0=uK1.y,hwc=uK1.z,hl=uK1.w,cl=uK3.y,dy=max(0.,L.y-bl);
  float zw=uK2.x-dy*uK2.y,zb=uK2.z+dy*uK2.w,hwy=hwc-.02-dy*uK3.x,g=0.;bool up=L.y>bl+.03&&L.y<rf0-.045&&NL.y<.8;
  if(up&&side){float e=min(min(zw-.07-L.z,L.z-zb-.07),min(L.y-bl-.045,rf0-.06-L.y));if(e>0.)g=e<.018?2.:1.;if(abs(L.z-uK3.w)<.045)g=2.;}
  if(up&&NL.z>.25&&L.z>zw-.25){float e=min(hwy-.07-ax,min(L.y-bl-.05,rf0-.07-L.y));if(e>0.)g=e<.03?2.:1.;}
  if(up&&NL.z<-.25&&L.z<zb+.25){float e=min(hwy-.08-ax,min(L.y-bl-.07,rf0-.08-L.y));if(e>0.)g=e<.03?2.:1.;}
  if(g>1.5)m=5.;else if(g>.5)m=1.;
  if(m<.5&&L.z>hl-.4&&NL.z>.3){float hb=box(vec2(ax,L.y),vec2(hwc-.25,bl-.1),vec2(.17,.055),.03);
   if(hb<0.){m=7.;float d=length(vec2(ax-(hwc-.31),L.y-(bl-.1)))-.035;if(d<0.)m=d>-.008?2.:15.;if(abs(L.y-(bl-.06))<.006)m=12.;}else if(hb<.008)m=2.;
   else if(ax<hwc-.47&&L.y>bl-.3&&L.y<bl-.15)m=14.;/* a slim upper grille between the lamps */
   else if(ax<hwc-.36&&L.y>cl+.1&&L.y<cl+.27)m=box(vec2(ax,L.y),vec2(0.,cl+.185),vec2(hwc-.36,.085),.04)<0.?14.:0.;/* the intake in the bumper */
   else if(L.y<cl+.08)m=5.;}
  if(m<.5&&L.z<-hl+.4&&NL.z<-.3){float tb=box(vec2(ax,L.y),vec2(hwc-.15,bl-.07),vec2(.12,.08),.02);
   if(tb<0.)m=8.;else if(ax<.25&&abs(L.y-(cl+.36))<.06)m=9.;else if(L.y<cl+.12)m=5.;}
  if(m<.5&&side&&L.y<cl+.09)m=5.;
  if(m<.5){float sd=0.;
   if(side&&L.y>cl+.06&&L.y<bl+.02){float z1=uK4.x-uK4.z-.12,z3=uK4.y+uK4.z+.16;sd=max(sd,line(L.z-z1,w));sd=max(sd,line(L.z-uK3.w,w));if(uK3.z<.5&&z3<uK3.w-.4)sd=max(sd,line(L.z-z3,w));
    if(abs(L.y-(bl-.12))<.012&&(abs(L.z-(uK3.w-.15))<.07||abs(L.z-(z3+.12))<.07))sd=max(sd,.8);}
   if(NL.y>.55&&L.z>zw+.03){sd=max(sd,line(L.z-(zw+.06),w)*step(ax,hwc-.08));}
   alb=uPaint*(1.-sd);rf=1.-.92*sd;f0=.05;sp=1800.;spk=38.;ke=1.;/* a clear coat's own reflection, not the black SUV's mirror */
   if(side){float cr=smoothstep(bl-.2,bl-.19,L.y)-smoothstep(bl-.18,bl-.165,L.y);n=normalize(n+vec3(0.,.5,0.)*cr);}}}
 else if(m<.5){/* the body's shell: first, where the glass, lamps, grille and black trim fall on it */
  bool side=abs(NL.x)>.42;float hw=1.-max(0.,L.y-1.2)*.26,zA=1.17-(L.y-1.27)*1.2097;
  float g=0.,ch=0.;
  if(side&&ax>.6){float dg=max(max(1.292-L.y,L.y-1.812),max(L.z-zA,-2.22-L.z));
   if(dg<0.){g=1.;if((L.z>-.405&&L.z<-.27)||(L.z>-1.5&&L.z<-1.385))g=2.;}
   else if(dg<.02&&L.y>1.25)ch=1.;}
  if(L.z>.4&&NL.z>.3&&NL.y>.2&&L.y>1.28){float e=min(min(hw-.06-ax,1.875-L.y),L.y-1.29);if(e>0.)g=e<.045?2.:1.;}
  if(L.z<-2.4&&NL.z<-.55){float e=min(min(.82-ax,1.82-L.y),L.y-1.38);if(e>0.)g=e<.03?2.:1.;}
  if(L.z<-2.27&&ax>.64&&L.y>.98&&L.y<1.66){float t=min(min(L.y-.98,1.66-L.y),ax-.64);m=8.;if(t<.012)m=2.;}
  if(L.z>2.3&&NL.z>.4){
   float hl=box(vec2(ax,L.y),vec2(.785,1.025),vec2(.18,.095),.04);
   if(hl<0.){m=7.;for(int i=0;i<3;i++){float d=length(vec2(ax-(.66+float(i)*.095),L.y-1.0))-.034;if(d<0.)m=d>-.008?2.:15.;}if(abs(L.y-1.1)<.006&&ax<.94)m=12.;}
   else if(hl<.01)m=2.;
   if(abs(ax-.945)<.007&&L.y>.66&&L.y<1.1)m=12.;
   if(ax<.63&&L.y>.64&&L.y<1.13)m=14.;
   if(L.y<.42)m=5.;}
  if(L.z<-2.42&&NL.z<-.5&&L.y<.46)m=5.;
  if(L.y<.4&&ax>.85&&side)m=5.;
  if(g>1.5)m=5.;else if(g>.5)m=1.;else if(ch>.5)m=2.;
  if(m<.5){/* paint: the shut lines, the crease, the chrome strips */
   float sd=0.;
   if(side&&L.y>.37&&L.y<1.84){sd=max(sd,line(L.z-1.11,w));sd=max(sd,line(L.z+.33,w));sd=max(sd,line(L.z+1.43,w)*step(.86,L.y));
    float rr=length(vec2(L.y-.415,L.z+1.38));sd=max(sd,line(rr-.56,w)*step(L.z,-.88)*step(-1.43,L.z)*step(L.y,.9));
    sd=max(sd,line(L.y-.375,w)*step(-1.43,L.z)*step(L.z,1.11));}
   if(NL.y>.55&&L.z>1.2){sd=max(sd,line(L.z-1.3,w)*step(ax,.93));sd=max(sd,line(ax-.93,w)*step(1.3,L.z));}
   if(L.z<-2.38&&NL.z<-.45){sd=max(sd,line(ax-.62,w)*step(.64,L.y)*step(L.y,1.86));sd=max(sd,line(L.y-.64,w)*step(ax,.62));}
   if(L.x<-.6&&side){sd=max(sd,line(box(vec2(L.z,L.y),vec2(-1.96,1.07),vec2(.085,.075),.02),w));}
   alb*=1.-sd;rf=1.-.92*sd;
   if(side){float cr=smoothstep(.948,.958,L.y)-smoothstep(.962,.974,L.y);n=normalize(n+vec3(0.,.55,0.)*cr);
    float k=line(L.y-.517,.022)*step(-1.4,L.z)*step(L.z,1.08);if(k>.5)m=2.;}}}
 if(m>.5&&m<1.5){alb=vec3(.004,.005,.006);f0=.05;sp=2400.;spk=70.;ke=1.9;}
 if(m>1.5&&m<2.5){alb=vec3(.06);mt=1.;sp=700.;spk=35.;}
 if(m>2.5&&m<3.5){float r=length(L.yz),tr=smoothstep(.39,.405,r);float gx=fract(L.x*24.+.5);float gr=tr*(step(.88,gx)+step(gx,.06));
  float lug=tr*step(.55,fract(atan(L.y,L.z)*15.92+floor(L.x*12.)*.5))*step(.09,abs(L.x));
  alb=vec3(.03,.03,.032)*(1.-.55*gr)*(1.-.25*lug);f0=.03;rf=.22;sp=36.;spk=1.5;ke=1.;}
 if(m>3.5&&m<4.5){alb=vec3(.55,.56,.58);mt=.8;sp=420.;spk=25.;}
 if(m>4.5&&m<5.5){alb=vec3(.008);f0=.05;rf=.85;sp=900.;spk=30.;}
 if(m>5.5&&m<6.5){alb=vec3(.075,.064,.055);rf=.1;sp=30.;spk=.6;ke=.6;}
 if(m>6.5&&m<7.5){alb=vec3(.05,.055,.06);f0=.08;sp=2000.;spk=60.;ke=2.;em=uHead*.8;emc=vec3(1.,.96,.88)*2.;}
 if(m>7.5&&m<8.5){float rib=step(.5,fract(L.y*36.));alb=vec3(.24,.012,.016)*(.8+.4*rib);f0=.06;sp=1600.;spk=40.;em=max(uBrake,.16*uDrl);emc=vec3(1.7,.08,.05)*(.8+.4*rib);}
 if(m>8.5&&m<9.5){alb=vec3(.82,.82,.8);if(abs(L.x)>.2)alb=L.z>0.?vec3(.06,.18,.6):vec3(.82,.82,.8);rf=.3;sp=60.;spk=3.;ke=.6;}
 if(m>9.5&&m<10.5){alb=vec3(.01);rf=.05;sp=20.;spk=.3;ke=.3;}
 if(m>10.5&&m<11.5){alb=vec3(.1,.1,.11);mt=.35;sp=90.;spk=4.;}
 if(m>11.5&&m<12.5){alb=vec3(.4);f0=.08;em=uDrl;emc=vec3(.95,.97,1.)*1.5;}
 if(m>14.5){alb=vec3(.2,.21,.23);mt=1.;sp=3000.;spk=80.;em=uHead;emc=vec3(1.,.97,.9)*3.;}
 if(m>13.5&&m<14.5){float hx=fract(L.x*30.),hy=fract(L.y*30.+step(.5,fract(L.x*15.))*.5);float cell=step(.18,hx)*step(.18,hy);
  alb=mix(vec3(.005),vec3(.06),1.-cell);mt=(1.-cell)*.9;f0=.05;rf=.6;sp=500.;spk=15.;}
 /* the light */
 vec3 sky=max(uSkyCol*uSkyLevel,vec3(.8,.88,1.)*uAmb),sunC=vec3(1.,.95,.86)*uSkyLevel*1.05*uSunW;
 float ao=clamp(.35+(L.y-.24)*1.4,.35,1.);if(bk)ao*=.6;if(m>9.5&&m<10.5)ao*=.4;
 float ndl=max(dot(n,uSun),0.),nv=max(dot(n,V),0.);
 vec3 col=alb*(sky*(.55+.45*n.y)*ao+sunC*ndl*(.35+.65*ao));
 vec3 R=reflect(-V,n);float fr=f0+(1.-f0)*pow(1.-nv,5.);
 vec3 en=env(R)*mix(1.,.5,1.-ao);
 if(mt>.5)col+=en*alb*1.6*(.8+.2*fr)*mt+col*(1.-mt);else if(mt>.01)col+=en*mt*.5;else col+=en*fr*rf*ke;
 float rs=max(dot(R,uSun),0.);col+=sunC*(pow(rs,sp)*spk+pow(rs,sp*.03)*.04)*(mt>.5?1.:rf)*(.3+.7*ao);
 col+=emc*em;
 gl_FragColor=vec4(post(col,vD),1.);}`);
  return BC112.prog; }
function bcShadowProg112() { if (BC112.sprog) return BC112.sprog;
  BC112.sprog = mkProg(`attribute vec3 aPos,aQ;uniform mat4 uVP;varying vec3 vQ;void main(){vQ=aQ;gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;varying vec3 vQ;void main(){vec2 q=abs(vQ.xy);float d=length(max(q-vec2(.72,.86),0.))/.28;float a=vQ.z*(1.-smoothstep(0.,1.,d));if(a<.003)discard;gl_FragColor=vec4(0.,0.,0.,a);}`);
  return BC112.sprog; }
/* ---------- matrices (column-major, like the game's) ---------- */
const bcM4112 = { I: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  T(x, y, z) { const o = bcM4112.I(); o[12] = x; o[13] = y; o[14] = z; return o; },
  Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  S(k) { return [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1]; } };
/* a car's pose: where it stands (x, z, the heading yaw: its nose points along (sin yaw, cos yaw)), the ground under each
   wheel, how far its wheels have turned, how far the nose dips, how wide each right-hand door stands, the lamps */
function bcPose112(c, groundAt) { const M4 = bcM4112, s = Math.sin(c.yaw), co = Math.cos(c.yaw), at = (lx, lz) => groundAt(c.x + co * lx + s * lz, c.z - s * lx + co * lz);
  const K = c.K || BC_KSUV112, T = K.T, zf = K.zf, zr = K.zr, WB = zf - zr, ph = K.ph, wk = K.wr / BC_WR112;
  const hf = (at(-T, zf) + at(T, zf)) / 2, hr = (at(-T, zr) + at(T, zr)) / 2, hl = (at(-T, zf) + at(-T, zr)) / 2, hR = (at(T, zf) + at(T, zr)) / 2;
  const rp = Math.atan2(hf - hr, WB), rr = Math.atan2(hl - hR, 2 * T), y = (hf * -zr + hr * zf) / WB, S = c.sus || { h: 0, p: 0, r: 0 };
  /* the road's plane under the four tyres; the body rides above it on its springs: heave, pitch about a point near its
     centre of mass (a little ahead of the middle, at about hip height) and roll */
  const W = M4.mul(M4.mul(M4.T(c.x, y, c.z), M4.Ry(c.yaw)), M4.mul(M4.Rx(-rp), M4.Rz(rr)));
  const Bd = M4.mul(W, M4.mul(M4.T(0, S.h, .15), M4.mul(M4.T(0, ph, 0), M4.mul(M4.mul(M4.Rx(-S.p), M4.Rz(S.r)), M4.T(0, -ph, -.15)))));
  const out = { body: Bd, wheels: [] };
  if (!c.K) BC_DOORS112.forEach((d, i) => { const a = (c.doors ? c.doors[i] : 0) * d.open; out[d.k] = M4.mul(Bd, M4.mul(M4.T(.99, 0, d.hz), M4.mul(M4.Ry(-a), M4.T(-.99, 0, -d.hz)))); });
  /* each wheel on its own: it stands on the ground right under it, tilted to that ground, whatever the body does; the
     tyre gives under its share of the weight, more at the front as the car brakes and the load moves forward */
  for (const za of [zf, zr]) for (const sd of [-1, 1]) { const lx = sd * T, wx = c.x + co * lx + s * za, wz = c.z - s * lx + co * za, g = groundAt(wx, wz);
    const ga = Math.atan2(at(lx, za + .2) - at(lx, za - .2), .4), gc = Math.atan2(at(lx - .12, za) - at(lx + .12, za), .24), st = za > 0 ? (c.steer || 0) : 0;
    const ld = 1 + (za > 0 ? 1 : -1) * S.p * 9 - sd * S.r * 6, df = Math.max(.006, Math.min(.034, K.df * ld));
    out.wheels.push({ k: sd < 0 ? 'wl' : 'wr', df, m: M4.mul(M4.mul(M4.T(wx, g, wz), M4.Ry(c.yaw)), M4.mul(M4.mul(M4.Rx(-ga), M4.Rz(gc)), M4.mul(M4.T(0, K.wr - df, 0), M4.mul(M4.Ry(st), M4.S(wk))))), g, x: wx, z: wz, wk }); }
  out.y = y; out.pitch = rp + S.p; return out; }
/* the springs: a full-size SUV's body bounces at about 1.3 times a second and settles within a cycle or so (damped to
   about a third of critical); braking hard (three quarters of g) dips the nose about a degree and a half, and when it
   stops the nose comes back up past level and settles; pulling away squats it a little; weight getting out of one side
   dips that side, then the body rises once the weight is off. Worked in small steps so a slow frame cannot blow it up. */
function bcSusp112(c, dt) { const S = c.sus || (c.sus = { h: 0, hv: 0, p: 0, pv: 0, r: 0, rv: 0, vp: c.v || 0, a: 0, occ: 3 });
  if (!(dt > 0)) return; const a = ((c.v || 0) - S.vp) / dt; S.vp = c.v || 0; S.a += (a - S.a) * Math.min(1, dt * 30);
  const pT = S.a < 0 ? -S.a * .0036 : -S.a * .0022, hT = (3 - (c.occ ?? S.occ)) * .0042 - Math.abs(S.a) * .0004, rT = c.lean || 0;
  const n = Math.min(80, Math.ceil(dt / (1 / 240))), h = dt / n, wp = 7.9, wh = 8.5, wr = 10, zp = .32, zh = .3, zr = .36;
  for (let i = 0; i < n; i++) { S.pv += (wp * wp * (pT - S.p) - 2 * zp * wp * S.pv) * h; S.p += S.pv * h; S.hv += (wh * wh * (hT - S.h) - 2 * zh * wh * S.hv) * h; S.h += S.hv * h;
    S.rv += (wr * wr * (rT - S.r) - 2 * zr * wr * S.rv) * h; S.r += S.rv * h; } }
/* draw one car: sk is the sky (skyState), the fog as the pass has it */
function bcDraw112(c, sk, amb, fn, ff, fc, groundAt) { const mesh = c.K ? c.K.mesh : bcBuild112(); if (!mesh) return; const K = c.K || BC_KSUV112; const pr = bcProg112(), Q = bcPose112(c, groundAt);
  const s0 = sunDir(), sl = Math.hypot(s0[0], s0[1], s0[2]) || 1, s = [s0[0] / sl, s0[1] / sl, s0[2] / sl], sw = Math.max(0, Math.min(1, (s[1] - .03) * 4)) * Math.max(0, Math.min(1, skyDay() * 1.4));
  gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aM); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
  gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(pr.a.aM, 1, gl.FLOAT, false, 28, 24);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb);
  gl.uniform3fv(pr.u.uTop, sk.top || sk.sc); gl.uniform3fv(pr.u.uHor, sk.hor || fc); gl.uniform3f(pr.u.uSun, s[0], s[1], s[2]); gl.uniform1f(pr.u.uSunW, sw);
  const night = 1 - Math.max(0, Math.min(1, skyDay() * 1.6)); gl.uniform1f(pr.u.uHead, c.lamps === false ? 0 : night); gl.uniform1f(pr.u.uBrake, c.brake || 0); gl.uniform1f(pr.u.uDrl, c.lamps === false ? 0 : 1); gl.uniform1f(pr.u.uSpin, c.spin || 0);
  setFogU(pr, fn, ff, fc); gl.disable(gl.CULL_FACE);
  const ty = mesh.I32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, bpe = mesh.I32 ? 4 : 2, part = (k, m) => { const p = mesh.parts[k]; gl.uniformMatrix4fv(pr.u.uM, false, new Float32Array(m)); gl.drawElements(gl.TRIANGLES, p.n, ty, p.off * bpe); };
  gl.uniform1f(pr.u.uKind, c.K ? 1 : 0); if (c.K) { const p = c.col || [.7, .7, .7]; gl.uniform3f(pr.u.uPaint, p[0], p[1], p[2]); gl.uniform4fv(pr.u.uK1, K.u1); gl.uniform4fv(pr.u.uK2, K.u2); gl.uniform4fv(pr.u.uK3, K.u3); gl.uniform4fv(pr.u.uK4, K.u4); }
  gl.uniform4f(pr.u.uWh, 0, 0, 0, 0); gl.uniform1f(pr.u.uShell, c.K ? 1 : 0); part('body', Q.body); gl.uniform1f(pr.u.uShell, 0); if (!c.K) { part('fr', Q.fr); part('rr', Q.rr); }
  for (const w of Q.wheels) { gl.uniform4f(pr.u.uWh, c.spin || 0, w.df / w.wk, BC_WR112, 1); part(w.k, w.m); } gl.uniform4f(pr.u.uWh, 0, 0, 0, 0);
  gl.enable(gl.CULL_FACE);
  /* the shadow, laid over the ground in a grid so it follows every rise and dip: dark right under the body, thrown off
     along the sun; and under each tyre a small, nearly black contact shadow where the rubber presses on the road, the
     crease of shade that makes a car look heavy rather than pasted on */
  const sp = bcShadowProg112(), co = Math.cos(c.yaw), sn = Math.sin(c.yaw), SH = [];
  const quad = (cx, cz, hx, hz, ox, oz, al, nu, nv) => { const P = (u, v) => { const lx = u * hx, lz = v * hz, x = cx + co * lx + sn * lz + ox, z = cz - sn * lx + co * lz + oz; return [x, groundAt(x, z) + .025, z, u, v, al]; };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = -1 + 2 * i / nu, u1 = -1 + 2 * (i + 1) / nu, v0 = -1 + 2 * j / nv, v1 = -1 + 2 * (j + 1) / nv, A = P(u0, v0), B2 = P(u1, v0), C2 = P(u1, v1), D = P(u0, v1); SH.push(...A, ...B2, ...C2, ...A, ...C2, ...D); } };
  quad(c.x, c.z, K.sx, K.sz, 0, 0, .62, 4, 10); if (sw > .05 && s[1] > .1) { const k = Math.min(3, K.sh / s[1]); quad(c.x, c.z, K.sx * 1.04, K.sz * 1.04, -s[0] * k, -s[2] * k, .34 * sw, 4, 10); }
  for (const w of Q.wheels) quad(w.x, w.z, .2 * w.wk, .34 * w.wk, 0, 0, .9, 1, 2);
  gl.useProgram(sp.p); enableAttrs(sp.a.aPos, sp.a.aQ); if (!BC112.sb) BC112.sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, BC112.sb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SH), gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(sp.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(sp.a.aQ, 3, gl.FLOAT, false, 24, 12); gl.uniformMatrix4fv(sp.u.uVP, false, mVP);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); gl.disable(gl.CULL_FACE);
  gl.drawArrays(gl.TRIANGLES, 0, SH.length / 6); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
  return Q; }
/* ===================== the two men =====================
   Close protection, cut after the reference sheet: a black two-button suit, white shirt, black satin tie,
   black cap-toe oxfords, a steel watch, dark glasses, and a clear coiled earpiece running from the ear down into the
   collar. They are the game's own MakeHuman bodies; the suit is cut from the body like every other garment (54j): the
   jacket closes below the chest and its hem falls over the seat, its sleeves stop just short of the wrist so the white
   shirt cuff shows; the open V of the jacket shows the shirt and the tie, edged by the lapels; two buttons, a breast welt. */
const BC_SUIT112 = { n: 'suit', top: 'shirt', long: 1, topRGB: [.04, .04, .046], bot: 'trousers', botRGB: [.035, .035, .04], shoe: 'loafer', shoeRGB: [.02, .02, .022], shades: 1, suit: 1 };
function bcGuardDNA112(R) { const u = R(), skin = u < .5 ? .05 + R() * .25 : u < .85 ? .3 + R() * .25 : .6 + R() * .3;
  const d = randomDNA('m', { skin }); d.hair.style = R() < .6 ? 'short' : R() < .7 ? 'crop' : 'bald'; d.beard = R() < .75 ? 'none' : d.beard; d.frame = Math.max(d.frame ?? .7, .72);
  const out = { top: 'shirt', topC: 0, sleeves: 'long', bottom: 'trousers', botC: 1, shoes: 'shoes', shoeC: 2, head: 'none', headC: 14, belt: false, apron: false, cloak: false, accC: 10, mod: Object.assign({}, BC_SUIT112) };
  d.out = { everyday: out, work: out, feast: out, sleep: out, cold: out }; d._v = (d._v || 0) + 1; return d; }
{ const old = mbGarments; mbGarments = function (dn, out, kid) { const G = old.apply(this, arguments); const m = out && out.mod; if (!m || !m.suit) return G;
    try { const top = G.find(q => q.k === 'top'); if (top) { const f0 = top.f, IN = 1;
        top.f = (g, lt, y, J, i) => g === 1 ? IN : g === 7 ? (.15 - lt) : g === 4 ? IN : g === 5 ? (.985 - lt) : f0(g, lt, y, J, i);
        const jk = MW_RGB112(m.topRGB), wh = [.9, .9, .88], tie = [.012, .012, .015], steel = [.6, .61, .64];   /* wh: the white shirt */
        top.col = jk; top.colorAt = i => { const g = MB.gc[i], x = MB.pos[i * 3], y = MB.pos[i * 3 + 1], z = MB.pos[i * 3 + 2], t = MB.lt[i] / 1e4;
          if (g === 5 && t > .925) return x > 0 && t > .935 && t < .965 ? steel : wh;   /* the shirt cuff; a steel watch on the left wrist */
          if (g === 2) return Math.abs(x) < 1.05 && (z > -.15 || y > 6.02) ? wh : jk;
          if (g === 0 && z > .25) { const ax = Math.abs(x);
            /* the V of the open jacket: about 9 cm each side at the collarbone, closing at the top button; as narrow as the
               body's vertex spacing (about 2.3 cm) allows without the colour bleeding into a bow across the chest */
            if (y > 3.2) { const vw = .1 + (y - 3.2) / (5.96 - 3.2) * .85;
              if (ax < vw) { const tw = y > 5.5 ? .26 + (y - 5.5) * .1 : .3 + (5.5 - y) * .06; return ax < tw ? (ax < .07 ? sc3(tie, 2.6) : y > 5.5 ? sc3(tie, 1.6) : tie) : wh; }   /* satin: a sheen down the middle of the tie */
              if (ax < vw + .5) return ax < vw + .08 ? sc3(jk, .5) : sc3(jk, 1.18); }
            if (ax < .13 && (Math.abs(y - 3.08) < .11 || Math.abs(y - 2.38) < .11)) return [.012, .012, .014];
            if (Math.abs(x - .95) < .42 && Math.abs(y - 4.95) < .035) return sc3(jk, .6); }
          return jk; }; } } catch (e) { try { logErr(e && e.message, 'suit112'); } catch (_) {} }
    return G; }; }
{ const old = mwKit112; mwKit112 = function (M, D, dn) { const r = old.apply(this, arguments); const m = dn && dn.out && dn.out.everyday && dn.out.everyday.mod; if (!m || !m.suit) return r;
    try { /* their glasses: larger lenses standing clear of the face, with the heavy top rim of a classic frame */
      const hs0 = D.headH / .235, ex = .3 + dn.eyeGap * .14, ey = .05 + (dn.eyeY - .5) * .16;
      for (const sd of [-1, 1]) { const L = headPoint(D, dn, ex * sd, ey - .005, -.024); hEll(M, 2, L, [.034 * hs0, .025 * hs0, .006], d => d[1] > .45 ? [.2, .22, .26] : [.03, .034, .04], { seg: 12, ring: 4 });
        const q = headPoint(D, dn, ex * sd, ey + .045, -.026); hEll(M, 2, q, [.036 * hs0, .006 * hs0, .007], [.02, .02, .024], { seg: 10, ring: 4 }); } } catch (_) {}
    try { /* the earpiece in the right ear and its clear coil, down behind the jaw into the collar */
      const hs = D.headH / .235, p = headPoint(D, dn, -.975, -.03, 0), cl = [.74, .77, .8], T = D.torso;
      hEll(M, 2, [p[0] - .006, p[1], p[2] + .004], [.009 * hs, .011 * hs, .011 * hs], [.82, .84, .86], { seg: 8, ring: 4 });
      for (let k = 1; k <= 12; k++) { const u = k / 12; hEll(M, 2, [p[0] + .004 + .01 * u, p[1] - .012 - .13 * u * hs, p[2] + .012 + .035 * u * hs], [.0042, .0042, .0042], cl, { seg: 5, ring: 3 }); }
      for (let k = 0; k <= 6; k++) { const u = k / 6; hEll(M, 1, [-D.shH * (.2 - .06 * u), T + D.neck * (.55 - .5 * u), D.chD * (.5 + .2 * u)], [.0042, .0042, .0042], cl, { seg: 5, ring: 3 }); } } catch (e) { try { logErr(e && e.message, 'suitkit112'); } catch (_) {} }
    return r; }; }
/* their stances: hands clasped low in front (as they stand by the car), both arms out to take hold, a straight right */
HH.on('poseBones:pose', function (A, D, dn, o) { const q = o && o.bc112; if (!q) return;
  try { if (q === 'clasp') { A.la = .1; A.lf = .95; A.ra = .1; A.rf = .95; A.lz = .55; A.rz = -.55; }
    else if (q === 'grab') { const k = Math.min(1, o.k112 || 0); A.la = .2 + 1.15 * k; A.lf = .9 - .6 * k; A.ra = .2 + 1.2 * k; A.rf = .9 - .55 * k; A.lz = .1; A.rz = -.1; A.T1[0] = .1 * k; }
    else if (q === 'punch') { const k = o.k112 || 0, sm = x => x * x * (3 - 2 * x), th = k < .5 ? 0 : k < .62 ? sm((k - .5) / .12) : 1 - sm(Math.min(1, (k - .62) / .38)), gu = Math.min(1, k / .3);
      A.la = .1 + .6 * gu; A.lf = .95 + 1.0 * gu; A.lz = .25; A.ra = .1 + .45 * gu + .95 * th; A.rf = .95 + 1.15 * gu - 2.0 * th; A.rz = -.1 - .1 * th; A.T1[1] = (A.T1[1] || 0) - .35 * th + .12 * gu * (1 - th); A.T1[0] = .06 + .08 * th; } } catch (_) {} },
  { id: 'claudeA-blackcar112-pose', owner: 'claudeA', order: 9100 });

/* ===================== the visit to 2026 =====================
   The present the cave shows is the one vision you can walk in. You come out of the cave mouth into the city; you have
   a little under half a minute of it. Then a black SUV turns into the street you are nearest to and comes for you.
   Anyone who has seen it once knows what it means. It stops on your side, the two doors on that side open, two men in
   black get out and walk straight at you, and run if you run. One takes hold of you; the other hits you once. The
   ground comes up, the light goes, there is a ringing; and you wake in your own time, hours later, somewhere else on
   the island, in clothes from the city.
   Walking: the same sticks and keys, at walking and sprinting pace; you cannot walk into the sea, up a wall or through
   a building (each building and terrace of the city is kept as a footprint when the city is made). The vision does not
   end on its own while you walk, and it stands still while the game is paused. */
function bcSolid112(x, z, r, climb) { const S = TC112.solid || []; for (const q of S) { if (q.c) { if (Math.hypot(x - q.x, z - q.z) < q.r + r) return true; } else if (x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r) return true; }
  /* the island's own rock at chest height (the headland over a cave mouth, a cliff): natural ground blocks only, since
     the vision hides everything built in the 1400s */
  /* the cave rock is a smoothed surface that bulges about half a block past the blocks it is made from: keep that far off */
  if (climb) return false;   /* a man who has been held up long enough goes over it */
  try { const R = r + .45, g0 = bcGround112(x, z); for (let k = 0; k < 9; k++) { const ox = k ? Math.cos(k * .785) * R : 0, oz = k ? Math.sin(k * .785) * R : 0, X = Math.floor(x + ox), Z = Math.floor(z + oz);
      /* a 2026 street is cut down through that ground (54p grades them): the island's blocks over it are gone there */
      if (TC112.vis && TC112.vis.era === 'now' && typeof stInfo112 === 'function' && stInfo112(x + ox, z + oz)) continue;
      /* a step up of a metre and a half (a street's retaining wall, a bank) is climbed, not a wall: only a cliff stops you */
      if (bcGround112(x + ox, z + oz) - g0 < 1.6) continue;
      for (const dy of [1.0, 1.6]) { const Y = Math.floor(g0 + dy); if (inB(X, Y, Z) && TC_GROUND112.has(world[IDX(X, Y, Z)])) return true; } } } catch (_) {}
  return false; }
function bcGround112(x, z) { let h = tcH112(x, z), f = false; for (const t of TC112.terr || []) if (x >= t[0] && x <= t[2] && z >= t[1] && z <= t[3] && t[4] > h) { h = t[4]; f = true; }
  /* the streets (54p): graded, the sidewalk on its kerb 15 cm over the road; a tyre or a shoe stands on them */
  if (!f && TC112.city && typeof stSurfY112 === 'function') { const y = stSurfY112(x, z); if (y !== null) h = y; } return h; }   /* graded: cut into the ground or built up over it */
/* the buildings' footprints, kept as the city is made */
{ const rect = (fn, pick) => { const old = fn; return function (M) { const r = old.apply(this, arguments); try { (TC112.solid || (TC112.solid = [])).push(pick(arguments)); } catch (_) {} return r; }; };
  tcSlab112 = rect(tcSlab112, a => [Math.min(a[1], a[3]), Math.min(a[2], a[4]), Math.max(a[1], a[3]), Math.max(a[2], a[4])]);
  tcMid112 = rect(tcMid112, a => [Math.min(a[1], a[3]), Math.min(a[2], a[4]), Math.max(a[1], a[3]), Math.max(a[2], a[4])]);
  tcTwin112 = rect(tcTwin112, a => [a[1] - 8.5, a[2] - 7.5, a[1] + 8.5, a[2] + 7.5]);
  tcRound112 = rect(tcRound112, a => [a[1] - 18, a[2] - 11, a[1] + 18, a[2] + 11]);
  const hh = tcHillHouse112; tcHillHouse112 = function (M, x, z, R) { const mb = M.box; let first = null; M.box = function (x0, y0, z0, x1, y1, z1) { if (!first) first = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]; return mb.apply(this, arguments); };
    try { return hh.apply(this, arguments); } finally { M.box = mb; if (first) (TC112.solid || (TC112.solid = [])).push(first); } }; }
/* a roll of the view about the line of sight (the fall), applied only inside the vision */
{ const old = viewM; viewM = function (o, ex, ey, ez, yaw, pitch) { const r = old.apply(this, arguments); const a = BC112.roll || 0; if (!a || !TC112.vis) return r;
    try { const c = Math.cos(a), s = Math.sin(a), R0 = [o[0], o[4], o[8]], U0 = [o[1], o[5], o[9]], Rr = [R0[0] * c + U0[0] * s, R0[1] * c + U0[1] * s, R0[2] * c + U0[2] * s], Uu = [U0[0] * c - R0[0] * s, U0[1] * c - R0[1] * s, U0[2] * c - R0[2] * s];
      o[0] = Rr[0]; o[4] = Rr[1]; o[8] = Rr[2]; o[1] = Uu[0]; o[5] = Uu[1]; o[9] = Uu[2]; o[12] = -(Rr[0] * ex + Rr[1] * ey + Rr[2] * ez); o[13] = -(Uu[0] * ex + Uu[1] * ey + Uu[2] * ez);
      if (r && r.r && r.u) { r.r = Rr; r.u = Uu; } } catch (_) {}
    return r; }; }
/* the overlays: a black that comes down at the end, a white flash at the blow */
function bcVeil112(k, a, col) { const id = 'bc112' + k; let o = BC112[k]; if (!o) { o = BC112[k] = document.createElement('div'); o.id = id; o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:' + (k === 'flash' ? 63 : 62) + ';opacity:0;display:none;background:' + col; document.body.appendChild(o); }
  o.style.opacity = String(Math.max(0, Math.min(1, a))); o.style.display = a > .002 ? 'block' : 'none'; }
/* the street it comes along: of the roads round you, the nearest one paved back far enough to come down; it keeps to
   the lane on your side and drives on the right, so its right-hand doors open toward you */
function bcRoad112(px, pz) { const G = 24, out = [];
  for (const alongX of [true, false]) { const c = alongX ? pz : px, base = Math.floor(c / G) * G;
    for (const g0 of [base - G, base, base + G]) { const centre = g0 + 3, side = Math.sign(c - centre) || 1, lane = centre + side * 1.6;
      const dir = alongX ? (side < 0 ? 1 : -1) : (side > 0 ? 1 : -1), sP = alongX ? px : pz;
      const paved = s => { const x = alongX ? s : lane, z = alongX ? lane : s; return x > 4 && z > 4 && x < SX - 4 && z < SZ - 4 && tcH112(x, z) > SEA + 3.6 && tcSlope112(x, z) < .55; };
      let back = 0; for (let d = 2; d <= 84; d += 2) { if (!paved(sP - dir * d)) break; back = d; }
      /* where it can stand: the first place short of you where the road is paved under all four wheels */
      let stopD = -1; for (let d = .45; d <= 40; d += .5) { const s = sP - dir * d; if (paved(s) && paved(s + 2.4) && paved(s - 2.4) && paved(s + 1.2) && paved(s - 1.2)) { stopD = d; break; } }
      const dist = Math.abs(c - lane);
      if (stopD >= 0) { back = 0; for (let d = 2; d <= 84; d += 2) { if (!paved(sP - dir * (stopD + d))) break; back = d; } }
      out.push({ alongX, lane, dir, sP, back, dist, stopD, score: (stopD < 0 ? -200 : 40 - stopD * 1.6) + Math.min(back, 70) * .8 - dist * 2.2 }); } }
  out.sort((a, b) => b.score - a.score); return out[0]; }
const bcYaw112 = r => r.alongX ? (r.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (r.dir > 0 ? 0 : Math.PI);
const bcToW112 = (c, lx, lz) => { const s = Math.sin(c.yaw), co = Math.cos(c.yaw); return [c.x + co * lx + s * lz, c.z - s * lx + co * lz]; };
/* the engine: two low saws through a low-pass, and tyre hiss from the game's noise, louder as it nears and faster */
function bcEngine112(on, spd, d) { if (!AC || !master) return; let E = BC112.eng;
  if (on && !E) { try { E = BC112.eng = { g: AC.createGain(), f: AC.createBiquadFilter(), o: [], n: null, ng: AC.createGain(), nf: AC.createBiquadFilter() }; E.g.gain.value = 0; E.f.type = 'lowpass'; E.f.frequency.value = 340; E.f.connect(E.g); E.g.connect(master);
      for (const [m, ty, v] of [[1, 'sawtooth', .5], [1.5, 'sawtooth', .22], [.5, 'sine', .6]]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.value = 40 * m; g.gain.value = v; o.connect(g); g.connect(E.f); o.start(); E.o.push([o, m]); }
      if (noiseBuffer) { const n = AC.createBufferSource(); n.buffer = noiseBuffer; n.loop = true; E.nf.type = 'bandpass'; E.nf.frequency.value = 900; E.nf.Q.value = .5; E.ng.gain.value = 0; n.connect(E.nf); E.nf.connect(E.ng); E.ng.connect(master); n.start(); E.n = n; } } catch (_) { return; } }
  if (!E) return; const t = AC.currentTime;
  if (!on) { try { E.g.gain.setTargetAtTime(0, t, .25); E.ng.gain.setTargetAtTime(0, t, .25); for (const [o] of E.o) o.stop(t + 1.2); if (E.n) E.n.stop(t + 1.2); } catch (_) {} BC112.eng = null; return; }
  const near = Math.pow(Math.max(0, 1 - d / 110), 1.6) * (S.volume > 0 ? 1 : 0);
  try { for (const [o, m] of E.o) o.frequency.setTargetAtTime((34 + spd * 3.4) * m, t, .12); E.f.frequency.setTargetAtTime(260 + spd * 28, t, .12); E.g.gain.setTargetAtTime(.12 * near * (.55 + .45 * Math.min(1, spd / 10)), t, .1); E.ng.gain.setTargetAtTime(.05 * near * Math.min(1, spd / 12), t, .1); } catch (_) {}
}
function bcRing112(on) { if (!AC || !master) return; if (on && !BC112.ring) { try { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'sine'; o.frequency.value = 3150; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(S.volume > 0 ? .05 : 0, t + .08); g.gain.setTargetAtTime(0, t + 1.5, 1.6); o.connect(g); g.connect(master); o.start(); o.stop(t + 9); BC112.ring = { o, g }; } catch (_) {} }
  if (!on && BC112.ring) { try { BC112.ring.g.gain.setTargetAtTime(0, AC.currentTime, .3); } catch (_) {} BC112.ring = null; } }
/* the game's sounds, by name, heard as your own (the vision is not where your body stands) */
function bcSnd112(kind, pos, o) { try { if (typeof snd === 'function') return snd(kind, null, o); const A = window.HearthIslandAudio; if (A && A.play) return A.play(kind, null, Object.assign({ group: 'audio106-world' }, o || {})); } catch (_) {} }
/* the visit's clock and everything that happens in it */
function bcBegin112(v) { let sd = (v.seed ^ 0x5b1ac) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  v.bc = { ph: 'walk', vt: 0, last: performance.now(), tArrive: 22 + R() * 8, men: [bcGuardDNA112(R), bcGuardDNA112(R)], walked: 0, eyeY: v.cam.y, car: null, R }; BC112.roll = 0; }
function bcTick112(v) { const now = performance.now(), B = v.bc; let dt = Math.min(.05, (now - B.last) / 1000); B.last = now;
  if (!running || paused || inMenu) { v.t0 += now - (B.lastT || now); B.lastT = now; bcEngine112(!!B.car && B.ph !== 'out', 0, 999); return; } B.lastT = now;
  const cam = v.cam; P.x = v.px; P.y = v.py; P.z = v.pz; P.vx = P.vy = P.vz = 0; B.vt += dt;
  if (v.vy !== undefined && (Math.abs(P.pitch - v.vp) > .3 || Math.abs(Math.atan2(Math.sin(P.yaw - v.vy), Math.cos(P.yaw - v.vy))) > .45)) { P.yaw = v.vy; P.pitch = v.vp; }
  /* walking: the sticks and the keys, as on the island; held still once they have hold of you */
  const free = B.ph === 'walk' || B.ph === 'drive' || B.ph === 'stop' || B.ph === 'chase';
  if (free) { const [kx, kz] = kbMove(); let ix = (inp.mx || 0) + kx, iz = (inp.mz || 0) + kz; const mag = Math.hypot(ix, iz); if (mag > 1) { ix /= mag; iz /= mag; }
    if (mag > .05) { const sp = P.sprint ? 6.4 : 4.4, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), wx = (-sy * iz + cy * ix) * sp * dt, wz = (-cy * iz - sy * ix) * sp * dt, g0 = bcGround112(cam.x, cam.z);
      const can = (x, z) => x > 3 && z > 3 && x < SX - 3 && z < SZ - 3 && tcH112(x, z) > SEA + .45 && bcGround112(x, z) - g0 < .62 && !bcSolid112(x, z, .32) && !(B.car && bcInCar112(B.car, x, z, .35));
      let nx = cam.x + wx, nz = cam.z + wz; if (!can(nx, nz)) { if (can(cam.x + wx, cam.z)) nz = cam.z; else if (can(cam.x, cam.z + wz)) nx = cam.x; else { nx = cam.x; nz = cam.z; } }
      B.walked += Math.hypot(nx - cam.x, nz - cam.z); cam.x = nx; cam.z = nz; } }
  const gy = bcGround112(cam.x, cam.z) + 1.62 + Math.sin(B.walked * 2.2) * .035; if (B.ph !== 'fall' && B.ph !== 'black') cam.y += (gy - cam.y) * Math.min(1, dt * 12);
  v.vy = P.yaw; v.vp = P.pitch;
  /* the car comes */
  if (B.ph === 'walk' && B.vt > B.tArrive) { const r = bcRoad112(cam.x, cam.z), sStop = r.sP - r.dir * Math.max(.45, r.stopD), s0 = sStop - r.dir * Math.max(26, Math.min(80, r.back));
    B.car = { r, s: s0, sStop, v: 13, x: 0, z: 0, yaw: bcYaw112(r), spin: 0, steer: 0, doors: [0, 0], brake: 0, t: 0 }; bcCarAt112(B.car); B.ph = 'drive'; B.tPh = B.vt;
    v.clear = (x, z) => { const c = B.car; if (!c) return false; const q = r.alongX ? [x, z] : [z, x]; return Math.abs(q[1] - r.lane) < 3.6 && Math.abs(q[0] - c.sStop) < 70; }; }
  const C = B.car;
  if (C) { if (B.ph === 'drive') { const sP = C.r.alongX ? cam.x : cam.z, dS = (C.sStop - C.s) * C.r.dir;
      if (dS > 14) { const want = sP - C.r.dir * .45, pv = s => { const x = C.r.alongX ? s : C.r.lane, z = C.r.alongX ? C.r.lane : s, f = stInfo112(x, z); return !!f && f.k === 1 && f.L !== 2; }; if ((want - C.s) * C.r.dir > 8 && (want - C.sStop) * C.r.dir > 0 && [0, 1.2, -1.2, 2.4, -2.4].every(o => pv(want + o))) C.sStop = want; }
      const target = Math.min(13.5, Math.sqrt(2 * 5.2 * Math.max(0, dS))), acc = target < C.v ? -7.5 : 3.2; C.v = Math.max(0, Math.min(target, C.v + acc * dt));
      C.brake = target < C.v + .3 && dS < 40 ? 1 : 0;
      C.s += C.r.dir * C.v * dt; C.spin -= C.v * dt / BC_WR112; if (dS < .25 || (C.v < .05 && dS < 1.5)) { C.v = 0; B.ph = 'stop'; B.tPh = B.vt; bcSnd112('door', null, { cooldown: 0, level: .5 }); } bcCarAt112(C); }
    else C.brake = Math.max(0, C.brake - dt * .5);
    bcSusp112(C, dt); const dd = Math.hypot(C.x - cam.x, C.z - cam.z); bcEngine112(true, C.v, dd);
    if (B.ph === 'stop') { const k = B.vt - B.tPh; C.doors[0] = bcSm112(.45, 1.2, k); C.doors[1] = bcSm112(.6, 1.35, k);
      /* two big men climb out on the right: the right side sinks as their weight goes onto the sill, and the car rises once they are off */
      C.lean = -.009 * bcSm112(.75, 1.0, k) * (1 - bcSm112(1.25, 1.55, k)); C.occ = k > 1.4 ? 1 : 3;
      if (k > .9 && !B.out) { B.out = true; bcSnd112('door', null, { cooldown: 0, level: .8 });
        B.M = [0, 1].map(i => { const lz = i ? -.9 : .4, p = bcToW112(C, .55, lz); return { i, dn: B.men[i], x: p[0], z: p[1], yaw: C.yaw - Math.PI / 2, anim: 0, mvf: 0, spd: 0, lz, born: B.vt }; }); }
      if (k > 1.5) { B.ph = 'chase'; B.tPh = B.vt; } }
    if (B.M) bcMen112(v, B, dt); }
  if (B.ph === 'grab' && !B.swing && B.si === undefined) B.si = 1;
  if (B.ph === 'grab' && !B.swing && B.si === 1 && B.vt - B.tPh > 1.2 && B.gd && Math.hypot(B.M[1].x - cam.x - B.gd[0] * .95, B.M[1].z - cam.z - B.gd[1] * .95) > .5) {
    /* the second man is held up (rock, a wall): the one holding you swings round in front and hits you himself */
    const h = B.M[0]; let gx = h.x - cam.x, gz = h.z - cam.z, L = Math.hypot(gx, gz) || 1; B.gd = [gx / L, gz / L]; B.gs = -B.gs; B.si = 0; }
  if (B.ph === 'grab') { const k = B.vt - B.tPh, m = B.M[B.si ?? 1], ang = Math.atan2(-(m.x - cam.x), -(m.z - cam.z));
    P.yaw += Math.atan2(Math.sin(ang - P.yaw), Math.cos(ang - P.yaw)) * Math.min(1, dt * 7); P.pitch += (-.08 - P.pitch) * Math.min(1, dt * 5); v.vy = P.yaw; v.vp = P.pitch;
    BC112.roll = Math.sin(k * 23) * .02 * Math.max(0, 1 - k);
    if (!B.swing && k > .55 && B.gd && (Math.hypot(m.x - cam.x - B.gd[0] * .95, m.z - cam.z - B.gd[1] * .95) < .3 || (k > 3 && Math.hypot(m.x - cam.x, m.z - cam.z) < 1.3))) { B.swing = B.vt; }   /* only from arm's length */ if (B.swing && B.vt - B.swing > .55 && B.ph === 'grab') { B.ph = 'fall'; B.tPh = B.vt; bcVeil112('flash', 1, 'radial-gradient(circle at 50% 50%,rgba(255,250,240,1),rgba(255,235,220,.9) 70%,rgba(120,30,20,.8))'); bcSnd112('hitFist', null, { cooldown: 0, level: 1, heavy: true }); bcRing112(true); B.fy = cam.y; B.fyaw = P.yaw; } }
  if (B.ph === 'fall') { const k = B.vt - B.tPh; bcVeil112('flash', Math.max(0, 1 - k / .25), null); const f = bcSm112(0, .95, k);
    cam.y = B.fy + (bcGround112(cam.x, cam.z) + .28 - B.fy) * f; BC112.roll = 1.25 * f; P.pitch = -.08 + .62 * f; P.yaw = B.fyaw + .35 * f; v.vy = P.yaw; v.vp = P.pitch;
    if (k > .9 && !B.thud) { B.thud = true; bcSnd112('koFall', null, { cooldown: 0, level: .9 }); }
    bcVeil112('black', bcSm112(.5, 2.1, k), '#000'); if (k > 2.2) { B.ph = 'black'; B.tPh = B.vt; } }
  if (B.ph === 'black' && B.vt - B.tPh > 1.4) { bcEnd112(v); return; }
  if (B.ph === 'walk' || B.ph === 'drive') tcOverlay112(B.vt < .5 ? 1 - B.vt / .5 : 0);
}
/* the car's place from its distance along the road; the ground under it is the city's */
function bcCarAt112(C) { const r = C.r; C.x = r.alongX ? C.s : r.lane; C.z = r.alongX ? r.lane : C.s; }
function bcInCar112(C, x, z, pad) { const s = Math.sin(C.yaw), co = Math.cos(C.yaw), dx = x - C.x, dz = z - C.z, lx = co * dx - s * dz, lz = s * dx + co * dz; return Math.abs(lx) < 1.05 + pad && Math.abs(lz) < 2.65 + pad; }
/* the men: out of the doors, round toward you; walking fast, running if you are far or getting away; the first takes
   hold, the second steps in front and hits */
function bcMen112(v, B, dt) { const cam = v.cam, C = B.car;
  /* whoever reaches you first takes hold: if the second man is at your side while the first is still held up far behind
     (a wall, a building in the way), they change places in the plan, and the late one catches up or the holder strikes */
  if (B.ph === 'chase' && B.M.length === 2) { const d0 = Math.hypot(B.M[0].x - cam.x, B.M[0].z - cam.z), d1 = Math.hypot(B.M[1].x - cam.x, B.M[1].z - cam.z);
    if (d1 < 1.6 && d0 > 4) { B.M.reverse(); B.M[0].i = 0; B.M[1].i = 1; } }
  for (const m of B.M) { const age = B.vt - m.born;
    if (age < .7) { const k = bcSm112(0, .7, age), p = bcToW112(C, .55 + .95 * k, m.lz); m.x = p[0]; m.z = p[1]; m.yaw = C.yaw - Math.PI / 2; m.mvf = 1; m.spd = 1.4; m.anim += 1.4 * dt * 2.6; m.pose = null; continue; }
    if (B.ph === 'fall' || B.ph === 'black') { m.mvf = 0; m.spd = 0; m.pose = m.i ? m.pose : 'clasp'; continue; }
    let tx = cam.x, tz = cam.z; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    if (B.ph === 'grab' && B.gd) { const [gx, gz] = B.gd, px = -gz * B.gs, pz = gx * B.gs;
      if (m.i === (B.si ?? 1)) { tx = cam.x + gx * .95; tz = cam.z + gz * .95; } else { tx = cam.x + px * .6 - gx * .12; tz = cam.z + pz * .6 - gz * .12; } }
    else if (m.i === 1) { tx = cam.x + fx * 1.05; tz = cam.z + fz * 1.05; }
    else if (B.ph !== 'grab') { tx = cam.x - fx * .2 + fz * .9; tz = cam.z - fz * .2 - fx * .9; }
    const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz), dp = Math.hypot(cam.x - m.x, cam.z - m.z), late = B.vt - B.tPh > 14;
    let sp = 0; if (B.ph === 'chase' || B.ph === 'stop') sp = dp > 7 || (B.lastD && dp > B.lastD[m.i] + .02) ? (late ? 9 : 6.6) : 2.1; else if (B.ph === 'grab') sp = d > .08 ? (m.i === 1 ? 4 : 2.4) : 0;
    if (d > .05 && sp > 0) { const st = Math.min(d, sp * dt), nx = m.x + dx / d * st, nz = m.z + dz / d * st, x0 = m.x, z0 = m.z, cl = (m.stuck || 0) > 2;
      if (!bcSolid112(nx, nz, .3, cl) && !bcInCar112(C, nx, nz, .25)) { m.x = nx; m.z = nz; } else if (!bcSolid112(nx, m.z, .3, cl) && !bcInCar112(C, nx, m.z, .25)) m.x = nx; else if (!bcSolid112(m.x, nz, .3, cl) && !bcInCar112(C, m.x, nz, .25)) m.z = nz;
      else { /* blocked both ways: step round it, keeping to one side until clear */ const sd = m.side || (m.side = m.i ? 1 : -1), qx = m.x - dz / d * st * sd, qz = m.z + dx / d * st * sd;
        if (!bcSolid112(qx, qz, .3, cl) && !bcInCar112(C, qx, qz, .25)) { m.x = qx; m.z = qz; } else m.side = -sd; }
      /* held up (making less than a fifth of his pace toward you) for two seconds: he climbs over whatever it is */
      const made = ((m.x - x0) * dx + (m.z - z0) * dz) / d; m.stuck = made < st * .2 ? (m.stuck || 0) + dt : Math.max(0, (m.stuck || 0) - dt * 2);
      m.anim += st * 2.6; m.mvf = 1; m.spd = sp; } else { m.mvf = 0; m.spd = 0; }
    const ly = B.ph === 'grab' || dp < 3 ? Math.atan2(-(cam.x - m.x), -(cam.z - m.z)) : (d > .05 ? Math.atan2(-dx, -dz) : m.yaw); m.yaw += Math.atan2(Math.sin(ly - m.yaw), Math.cos(ly - m.yaw)) * Math.min(1, dt * 9);
    if (B.ph === 'chase' && m.i === 0 && dp < 1.15) { const a = B.M[1]; let gx = a.x - cam.x, gz = a.z - cam.z, L = Math.hypot(gx, gz); if (L < .3) { gx = -Math.sin(P.yaw); gz = -Math.cos(P.yaw); L = 1; }
      gx /= L; gz /= L;
      /* he comes in where there is room: turn the line, a little at a time, until the spot in front of you is clear */
      for (const da of [0, .45, -.45, .9, -.9, 1.4, -1.4, 2, -2, 2.6, -2.6, 3.14]) { const c = Math.cos(da), sn = Math.sin(da), ux = gx * c - gz * sn, uz = gx * sn + gz * c;
        if (!bcSolid112(cam.x + ux * .95, cam.z + uz * .95, .3)) { gx = ux; gz = uz; break; } }
      B.gd = [gx, gz]; B.gs = Math.sign(gx * (m.z - cam.z) - gz * (m.x - cam.x)) || 1; B.ph = 'grab'; B.tPh = B.vt; bcSnd112('punch', null, { cooldown: 0, level: .35 }); }
    { const si = B.si ?? 1, hit = m.i === si && B.swing; m.pose = B.ph === 'grab' ? (hit ? 'punch' : m.i === 0 && si !== 0 ? 'grab' : 'clasp') : null; m.k = hit ? (B.vt - B.swing) / 1.0 : m.i === 0 ? Math.min(1, (B.vt - B.tPh) / .3) : 0; } }
  { const [a, b] = B.M, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < .7) { const ux = d > 1e-3 ? dx / d : 1, uz = d > 1e-3 ? dz / d : 0, h = (.7 - d) / 2;
      if (!bcSolid112(a.x - ux * h, a.z - uz * h, .3)) { a.x -= ux * h; a.z -= uz * h; } if (!bcSolid112(b.x + ux * h, b.z + uz * h, .3)) { b.x += ux * h; b.z += uz * h; } } }
  B.lastD = B.M.map(m => Math.hypot(cam.x - m.x, cam.z - m.z));
}
/* the end of it: the vision closes in the dark, and you wake in your own time */
function bcEnd112(v) { const cave = v.c; bcEngine112(false); tcStop112(); BC112.roll = 0; bcVeil112('flash', 0, null);
  try { bcWake112(cave); } catch (e) { BC112.err = 'wake: ' + (e && e.message || e); }
  const t0 = performance.now(), fade = () => { const k = (performance.now() - t0) / 1000; bcVeil112('black', k < 1.2 ? 1 : 1 - (k - 1.2) / 3.2, '#000'); if (k < 4.4) requestAnimationFrame(fade); else { bcVeil112('black', 0, '#000'); bcRing112(false); } }; fade();
  setTimeout(() => { try { bcSnd112('koWake', null, { cooldown: 0, level: .8 }); } catch (_) {} }, 1300);
}
/* somewhere else on the island, on open ground, well away from any of the caves; hours later; in the city's clothes */
function bcWake112(cave) { let best = null;
  for (let k = 0; k < 600 && !best; k++) { const x = 20 + Math.floor(Math.random() * (SX - 40)), z = 20 + Math.floor(Math.random() * (SZ - 40)), h = terrainHeights[x + z * SX]; if (!(h > SEA + 2)) continue;
    let ok = true; for (let dz = -1; dz <= 1 && ok; dz++) for (let dx = -1; dx <= 1; dx++) { const hh = terrainHeights[x + dx + (z + dz) * SX]; if (Math.abs(hh - h) > 1) { ok = false; break; } for (let y = hh + 1; y <= hh + 3; y++) if (world[IDX(x + dx, y, z + dz)] !== AIR) { ok = false; break; } if (!ok) break; }
    if (!ok) continue; try { if (waterAt(x + .5, h + 1.2, z + .5)) continue; } catch (_) {}
    if (TC112.caves.some(c => Math.hypot(x - c.mx, z - c.mz) < (c === cave ? 150 : 60))) continue;
    /* natural ground the game can stand you on: surfY has no answer on a path, a lot or a road, and an empty answer
       used to put you at the bottom of the world, under everything, unable to move */
    let y = null; try { y = surfY(x + .5, z + .5); } catch (_) {} if (!Number.isFinite(y) || y < h - .5 || y > h + 2.5) continue; best = { x: x + .5, z: z + .5, y }; }
  if (!best) { const i = Math.floor(P.x) + Math.floor(P.z) * SX; let y = null; try { y = surfY(P.x, P.z); } catch (_) {} best = { x: P.x, z: P.z, y: Number.isFinite(y) ? y : terrainHeights[i] + 1 }; }
  P.x = best.x; P.z = best.z; P.y = best.y + .05; P.vx = P.vy = P.vz = 0; P.yaw = Math.random() * 6.283; P.pitch = .35;
  const hrs = 5 + Math.random() * 4; tod += hrs / 24; while (tod >= 1) { tod -= 1; dayCount++; }
  const dn = playerDNA(), fem = (dn.frame ?? .5) < .5, out = mwOutfit112(fem, Math.random); dn.out112prev = dn.out112prev || dn.out; dn.out = { everyday: out, work: out, feast: out, cold: out, sleep: Object.assign({}, out, { shoes: 'bare' }) }; dn._v = (dn._v || 0) + 1;
  BC112.woke = (BC112.woke || 0) + 1;
  setTimeout(() => { try { toast('bc112', 'You wake in the grass with your head pounding. Hours have gone. These are not your clothes.', 7000); } catch (_) {} }, 1600);
  try { HH.run('timecave:knockout', { hours: hrs, x: best.x, z: best.z }); } catch (_) {}
}
/* the vision's clock, for the present: the walk instead of six seconds */
{ const old = tcTick112; tcTick112 = function () { const v = TC112.vis; if (!v || v.era !== 'now' || v.hold) return old.apply(this, arguments);
    if (!v.show) { const t = (performance.now() - v.t0) / 1000; if ((!running || paused || inMenu)) { tcStop112(); return; } P.x = v.px; P.y = v.py; P.z = v.pz;
      if (t < .45) { tcOverlay112(t / .45); return; }
      const b0 = performance.now(); try { tcBuild112(v); } catch (e) { tcErr112('build', e); tcStop112(); return; } v.buildMs = performance.now() - b0; v.t0 += v.buildMs; v.show = true; tcAmb112(v.era); tcHum112(0); tcOverlay112(1); bcBegin112(v); return; }
    try { bcTick112(v); } catch (e) { BC112.err = 'tick: ' + (e && e.message || e); tcStop112(); bcEngine112(false); BC112.roll = 0; } }; }
/* drawing the car and the men into the vision */
{ const old = tcRender112; tcRender112 = function () { const v = TC112.vis, B = v && v.bc, Q = BC112.qaCam; let r, keep = null;
    /* QA only: look from somewhere else for one frame (the walk itself is untouched) */
    if (Q && v) { keep = [v.cam.x, v.cam.y, v.cam.z, P.yaw, P.pitch]; v.cam.x = Q.x; v.cam.y = Q.y; v.cam.z = Q.z; P.yaw = Q.yaw; P.pitch = Q.pitch; }
    try { r = old.apply(this, arguments); if (!B || !B.car) return r; return bcVisDraw112(v, B, r); } finally { if (keep) { v.cam.x = keep[0]; v.cam.y = keep[1]; v.cam.z = keep[2]; P.yaw = keep[3]; P.pitch = keep[4]; } } }; }
function bcVisDraw112(v, B, r) {
    try { let sk; { const F = typeof FOG119 !== 'undefined' ? FOG119 : null, on = F && F.on; if (F) F.on = false; try { sk = skyState(); } finally { if (F) F.on = on; } }
      const nightK = 1 - clamp(skyDay(), 0, 1), far = 300, fn = far * (.45 + .3 * nightK), ff = far * (1 + .5 * nightK), fc = sk.hor, amb = .09 + S.bright * .34, gC = (x, z) => bcGround112(x, z) - .004;
      const sf = setFogU; setFogU = function (p) { tcFogU112(p, fn, ff, fc); }; try { bcDraw112(B.car, sk, amb, fn, ff, fc, gC); } finally { setFogU = sf; }
      if (B.M) { const t = (performance.now() - v.t0) / 1000, base = HU.res; setFogU = function (p) { tcFogU112(p, fn, ff, fc); };
        try { HU.res = base; for (const m of B.M) { const o = { bc112: m.pose, k112: m.k || 0, spd: m.spd || 0 }; drawHumanMesh(m.dn, 34, 'everyday', null, m.x, bcGround112(m.x, m.z) + .01, m.z, m.yaw, m.anim, m.mvf, t + m.i * 7, o, { vp: mVP, sc: sk.sc, lvl: sk.lvl, amb, sunF: 1, bl: .35 * nightK, fogNear: fn, fogFar: ff, fogCol: fc, a: 1 }); } }
        finally { HU.res = base; setFogU = sf; restoreProgE(); } } } catch (e) { BC112.err = 'vdraw: ' + (e && e.message || e); }
    return r; }
/* QA: a car parked in the present world, to look at it (window.__bc112.park()) */
{ const old = drawHouses; drawHouses = function (sk, amb, fogNear, fogFar, fogCol) { const r = old.apply(this, arguments);
    const c = BC112.debug; if (c) try { bcDraw112(c, sk, amb, fogNear, fogFar, fogCol, (x, z) => { try { return surfY(x, z); } catch (_) { return terrainHeights[Math.floor(x) + Math.floor(z) * SX] + 1; } }); } catch (e) { BC112.err = 'draw: ' + (e && e.message || e); BC112.debug = null; }
    return r; }; }
if (typeof window !== 'undefined' && (window.__HH_TEST || /[?&]qa\b/.test(location.search))) window.__bc112 = { st: () => { const v = TC112.vis, B = v && v.bc; return { err: BC112.err, ms: BC112.ms, nv: BC112.mesh && BC112.mesh.nv, ni: BC112.mesh && BC112.mesh.ni, ph: B && B.ph, vt: B && +B.vt.toFixed(2), car: B && B.car && { x: +B.car.x.toFixed(1), z: +B.car.z.toFixed(1), v: +B.car.v.toFixed(1) }, men: B && B.M && B.M.map(m => [+m.x.toFixed(1), +m.z.toFixed(1), m.pose]), yaw: +P.yaw.toFixed(2), si: B && B.si, cam: v && [+v.cam.x.toFixed(1), +v.cam.z.toFixed(1)], woke: BC112.woke || 0 }; }, ev: s => eval(s) };
/* [THE BLACK CAR v1.12] END */
