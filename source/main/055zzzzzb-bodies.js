/* ===================== [BODIES 16] BEGIN · owner claudeA · HH.bodies16 =====================
   Jessie, 23 Dec 2026: "Also level up the rotting corpse system", "remember realism, and smart illusions".

   What was wrong (looked at in all six stages side by side): a black rectangle under the body, flies like flying bricks, and "bones" that
   were still a whole dressed person painted beige. When the body was buried or taken, the ground forgot it at once.

   What this does. The rules of decay stay ROT16's (055zzf). This changes only what is seen.
     flesh     goes in patches, the face, the hands and the feet ahead of the trunk, and shows real bones underneath (uRotB, added to the body shader through BODYGL16)
     clothes   sink onto what is left and rot into holes
     bones     a skeleton built once from the joints of that body, so it lies as they fell. Where animals fed, parts of it lie apart.
     ground    a soft stain in the shape of the slope, dark and greasy at first, the grass yellow round it. It stays after a burial, and
               later the grass there grows thicker and greener than anywhere near.
     flies     as small as flies. They circle, settle and walk. Grubs while there is flesh.

   Research (docs/CANARY-YEAR.md, "The dead"): [S] decay stages, heat, vultures that scatter bones (sources there). [S] A body puts a strong
   local pulse of carbon and nutrients into the soil, and the place becomes a habitat for flies, beetles and pioneer plants (Carter, Yellowlees
   & Tibbett 2007). [S] Head, trunk and limbs decay at different rates and are scored apart (Megyesi's method). [G] the order in which bone
   shows, the holes in cloth, every size and time here.

   Written with care: nothing sprays, nothing is played for shock. A small body is drawn by the same rules as any other.
   Frame rules: one skeleton is built at most in a frame, and kept; the stain is one small mesh a body, multiplied over the ground so it takes the
   ground's own light; flies are positions from the clock. Nothing is drawn past 45 m, flies past 9 m. */
/* the body shader's part of it, added through BODYGL16 (010) */
BODYGL16.vHead += 'uniform vec4 uRotB;';
BODYGL16.vPos += `if(uRotB.z>.001){float kB=uRotB.z,limb=step(2.5,bn)*step(bn,10.5),trunk=step(bn,1.5)+step(10.5,bn)*step(bn,12.5);pA.xz*=1.-kB*limb*.42;pB.xz*=1.-kB*limb*.42;pA.z*=1.-kB*trunk*.4;pB.z*=1.-kB*trunk*.4;pA.x*=1.-kB*trunk*.08;pB.x*=1.-kB*trunk*.08;}`;
BODYGL16.vEnd += 'if(uRotB.z>.001)wp.y-=.045*uRotB.z;';
BODYGL16.fHead += 'uniform vec4 uRotB;';
BODYGL16.fSkin += `if(uRotB.x+uRotB.y>.002){vec3 qb=vLP*27.+uRotB.w;float n1=sin(qb.x*1.1+sin(qb.y*.9)*1.7)*sin(qb.y*1.3+sin(qb.z*1.1)*1.5)*sin(qb.z*1.2+sin(qb.x*.8)*1.6)*.5+.5,n2=sin(qb.x*3.1+qb.y*1.7)*sin(qb.y*2.9-qb.z*2.1)*sin(qb.z*3.3+qb.x*1.3)*.5+.5,nb=n1*.68+n2*.32;
float part=abs(vBn-2.)<.5?.2:vBn>18.5?.24:vBn>2.5&&vBn<10.5?.05:-.05;float gone=uRotB.x*1.5-.3+part*step(.03,uRotB.x);if(eye>.5&&uRotB.x>.05)discard;if(skin+hair>.5){if(nb<gone)discard;cc=mix(cc,vec3(.085,.05,.035),(1.-smoothstep(gone,gone+.16,nb))*.85);}
else if(cloth+leather>.5){float ho=uRotB.y*1.15-.12;float nc=n2*.6+n1*.4;if(nc<ho)discard;cc=mix(cc,cc*vec3(.42,.36,.3),clamp(uRotB.y*1.6,0.,.75)+(1.-smoothstep(ho,ho+.1,nc))*step(.01,uRotB.y)*.25);}}`;
const BODY16 = { on: true, err: null, bones: 0, stains: 0, flies: 0, list: [] };
HH.bodies16 = (() => {
  const M = BODY16, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const uidOf = p => p.bodyDNA63 && p.bodyDNA63.uid, REC = new Map();
  /* flesh lost, holes in the cloth, how far it has sunk */
  function lookB(p, L) { const a = p.add16 || 0, dry = p.dry16 || 0, cured = dry > .55 || p.burned16; L[0] = cured ? sm(90, 220, a) * .22 : clamp((a - 62) / 100, 0, 1) * (p.eaten72 ? 1.12 : 1); L[1] = sm(110, 330, a) * .42 + (p.eaten72 ? .1 * sm(40, 90, a) : 0); L[2] = cured ? sm(50, 150, a) * .55 : sm(58, 165, a); L[3] = (p.id * 7.31) % 13; return L; }
  const rec = p => { const u = uidOf(p); if (!u) return null; let r = REC.get(u); if (!r) { r = { u, L: new Float32Array(4), J: null, name: '', at: [0, 0, 0], st: null }; REC.set(u, r); } return r; };

  /* ---------- the skeleton ---------- */
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const gy = (x, z, y0) => { try { if (HH.dead16 && HH.dead16.ground && y0 < terrainHeights[Math.floor(x) + Math.floor(z) * SX] - 2) { const g = HH.dead16.ground(x, y0, z); return g == null ? y0 : g; } const y = surfY(x, z); if (y != null && Math.abs(y - y0) < 1.2) return y; } catch (_) {} return y0; };
  const JN = { PEL: 0, CHE: 1, NEC: 13, HED: 2, LSH: 3, LEL: 4, LWR: 19, RSH: 5, REL: 6, RWR: 21, LHP: 7, LKN: 8, LAN: 22, RHP: 9, RKN: 10, RAN: 24 };
  function capture() { const J = {}, W = HM.w; for (const k in JN) { const m = W[JN[k]]; if (!m) return null; const l = Math.hypot(m[4], m[5], m[6]) || 1; J[k] = { p: [m[12], m[13], m[14]], X: [m[0] / l, m[1] / l, m[2] / l], Y: [m[4] / l, m[5] / l, m[6] / l], Z: [m[8] / l, m[9] / l, m[10] / l], s: l }; } return J; }
  function build(s, r, p) {
    const J = r.J, O = r.at, g0 = p.y, sc = J.PEL.s, sd = (p.id * 13 + 7) % 991, eaten = !!p.eaten72, R = (i, j) => hash81(i + sd, j, 517);
    const old = clamp(((p.add16 || 0) - 150) / 200, 0, 1), col = q => { const n = vn82(q[0] * 19 + sd, q[1] * 19, q[2] * 19), m = vn82(q[0] * 61, q[1] * 61 + sd, q[2] * 61), low = 1 - sm(0, .09, q[1] - (g0 - O[1])); return mix82(mix82([.56, .48, .35], [.66, .62, .52], old), [.27, .2, .13], clamp(.12 + (n - .45) * 1.1 + low * .5 + (m - .5) * .25, 0, .85)); };
    /* the parts settle as the flesh goes; where animals fed, some lie apart */
    let off = null; const F = q => { let x = q[0], z = q[2], y = q[1]; const a = gy(x, z, g0); let h = Math.max(.012, (y - a) * .62); if (off) { const cx = x - off[2], cz = z - off[3], c = Math.cos(off[4]), n = Math.sin(off[4]); x = off[2] + cx * c + cz * n + off[0]; z = off[3] - cx * n + cz * c + off[1]; h = Math.max(.012, h * .55); } return [x - O[0], gy(x, z, g0) + h - O[1], z - O[2]]; };
    const part = (k, c) => { off = null; if (eaten && R(k, 1) < .62) { const a = R(k, 2) * 6.283, d = .45 + R(k, 3) * R(k, 4) * 2.6; off = [Math.cos(a) * d, Math.sin(a) * d, c[0], c[2], (R(k, 5) - .5) * 3]; } };
    const tube = (P, rr, seg) => tube82(s, P.map((q, i) => ({ p: F(q), r: (Array.isArray(rr) ? rr[i] : rr) * sc })), { seg: seg || 6, col });
    const knob = (q, a, b, c) => { const f = F(q); lump82(s, { x: f[0], y: f[1], z: f[2], rx: a * sc, ry: (b || a) * sc, rz: (c || a) * sc, seg: 8, ring: 5, rough: .18, seed: sd + a * 99, col }); };
    const long = (A, B, r0, r1, e0, e1) => { const P = [], Q = [], T = [0, .05, .14, .38, .66, .87, .95, 1]; for (const t of T) { const m = mid(A, B, t); m[1] += Math.sin(t * 3.14) * .012 * sc; P.push(m); Q.push(t < .1 ? e0 * (1 - t * 2) : t > .9 ? e1 * (1 - (1 - t) * 2) : t < .5 ? r0 : r1); } tube(P, Q, 7); };
    /* legs and arms */
    let k = 1; for (const [h, n, a] of [['LHP', 'LKN', 'LAN'], ['RHP', 'RKN', 'RAN']]) {
      const H = J[h], N = J[n], A = J[a]; part(k++, H.p); long(H.p, N.p, .0145, .015, .021, .03); knob(add(H.p, J.PEL.X, h === 'LHP' ? .03 : -.03), .022); part(k++, N.p); long(N.p, A.p, .0135, .011, .029, .019); const sd1 = add(N.p, N.X, .03), sd2 = add(A.p, A.X, .022); long(sd1, sd2, .006, .006, .011, .012); knob(add(N.p, N.Z, -.035), .019, .016, .019);
      part(k++, A.p); const fw = [-A.Z[0], -A.Z[1], -A.Z[2]]; knob(add(A.p, A.Z, .03), .026, .021, .03); knob(add(A.p, fw, .03), .02, .015, .026); for (let i = 0; i < 5; i++) { const o = add(add(A.p, A.X, (i - 2) * .012), fw, .05), e = add(add(o, A.X, (i - 2) * .006), fw, .062), f = add(add(e, A.X, (R(i, k) - .5) * .02), fw, .035 + R(i, 9) * .01); tube([o, mid(o, e, .5), e, f], [.007, .0045, .006, .0035], 5); } }
    for (const [h, n, a, sg] of [['LSH', 'LEL', 'LWR', 1], ['RSH', 'REL', 'RWR', -1]]) {
      const H = J[h], N = J[n], A = J[a]; part(k++, H.p); long(H.p, N.p, .0115, .0105, .02, .022); part(k++, N.p); long(add(N.p, N.X, .012), add(A.p, N.X, .014), .0062, .0068, .011, .012); long(add(N.p, N.X, -.012), add(A.p, N.X, -.012), .0072, .0055, .014, .007);
      const D = [-N.Y[0], -N.Y[1], -N.Y[2]]; for (let i = 0; i < 6; i++) knob(add(add(A.p, D, .012 + (i % 2) * .013), N.X, (i - 2.5) * .008), .008); for (let i = 0; i < 5; i++) { const o = add(add(A.p, D, .035), N.X, (i - 2) * .011), sp = (i - 2) * .22 + (R(i, k) - .5) * .3, d1 = add(D, N.X, sp), e = add(o, d1, i ? .055 : .035), f = add(e, add(d1, N.X, (R(i, 7) - .5) * .7), .036), h1 = add(f, add(d1, N.X, (R(i, 8) - .5) * .8), .022); tube([o, mid(o, e, .5), e, f, h1], [.0056, .0038, .0048, .0036, .0024], 5); } }
    /* the spine and the hips */
    off = null; const C = J.CHE, B = J.PEL, Nk = J.NEC, Hd = J.HED, sp = t => { const q = t < .34 ? mid(B.p, C.p, t / .34) : t < .82 ? mid(C.p, Nk.p, (t - .34) / .48) : mid(Nk.p, Hd.p, (t - .82) / .18); return add(q, C.Z, (t < .82 ? .055 : .02) * sc); };
    for (let i = 0; i < 24; i++) { const t = i / 23.5, q = sp(t), w = .021 - t * .008; knob(q, w, w * .8, w); tube([q, add(q, C.Z, .034 * sc)], [.006, .003], 4); if (i % 2 === 0) tube([add(q, C.X, -.03 * sc), add(q, C.X, .03 * sc)], .004, 4); }
    for (const sg of [-1, 1]) { const b0 = add(B.p, B.Z, .055 * sc), arc = []; for (let i = 0; i <= 8; i++) { const u = i / 8, a = u * 2.5; arc.push(add(add(add(b0, B.X, sg * (.03 + Math.sin(a) * .095) * sc), B.Y, (.03 + Math.sin(u * 3.14) * .075) * sc), B.Z, -(1 - Math.cos(a)) * .062 * sc)); } tube(arc, [.012, .013, .011, .011, .011, .011, .011, .01, .008], 6);
      const c0 = add(add(B.p, B.X, sg * .075 * sc), B.Y, -.02 * sc), cc = F(c0); for (let i = 0; i < 8; i++) { const a = F(arc[i]), b = F(arc[i + 1]), n = nrm82(cross82([a[0] - cc[0], a[1] - cc[1], a[2] - cc[2]], [b[0] - cc[0], b[1] - cc[1], b[2] - cc[2]])), v = (q, e) => s.v(q[0], q[1], q[2], n[0] * e, n[1] * e, n[2] * e, col(q)); v(cc, 1); v(a, 1); v(b, 1); v(cc, -1); v(b, -1); v(a, -1); }
      const pb = add(add(B.p, B.Z, -.06 * sc), B.Y, -.045 * sc); tube([c0, add(pb, B.X, sg * .02 * sc)], [.014, .01], 6); tube([c0, add(add(c0, B.Y, -.075 * sc), B.X, -sg * .02 * sc), add(pb, B.X, sg * .012 * sc)], [.013, .012, .008], 6); }
    knob(add(add(B.p, B.Z, .058 * sc), B.Y, .02 * sc), .04, .036, .022);
    /* the ribs, the breastbone, shoulder blades and collarbones */
    const Lc = dist(C.p, Nk.p), rib = (i, sg, own) => { const t = i / 11, c = add(add(C.p, C.Y, (-.1 + t * 1.02) * Lc), C.Z, .055 * sc), w = (.06 + .078 * Math.sin(Math.min(1, (1.08 - t) * 1.35) * 1.57)) * sc, d = (.058 + .042 * Math.sin((1.04 - t) * 2.1)) * sc, end = i < 2 ? .42 : i < 5 ? .74 : 1, P = []; for (let j = 0; j <= 9; j++) { const u = j / 9 * end, a = u * 2.86; P.push(add(add(add(c, C.X, sg * Math.sin(a) * w), C.Z, -(1 - Math.cos(a)) * d), C.Y, -(u * .062 + Math.sin(u * 3.14) * .02) * sc)); } tube(P, [.0065, .006, .0055, .0055, .0055, .0055, .0055, .005, .0045, .004], 5); };
    for (let i = 0; i < 12; i++) for (const sg of [-1, 1]) { if (eaten && R(i + sg * 20, 11) < .34) { const a = R(i, 12 + sg) * 6.283, d = .3 + R(i, 14 + sg) * 1.5; off = [Math.cos(a) * d, Math.sin(a) * d, C.p[0], C.p[2], R(i, 15) * 6]; } else off = null; rib(i, sg); }
    off = null; const st0 = add(add(C.p, C.Y, .86 * Lc), C.Z, -.052 * sc), st1 = add(add(C.p, C.Y, .28 * Lc), C.Z, -.098 * sc); tube([st0, mid(st0, st1, .2), mid(st0, st1, .6), st1], [.02, .014, .015, .008], 6);
    for (const [h, sg] of [['LSH', 1], ['RSH', -1]]) { const S0 = J[h].p, side = Math.sign((S0[0] - C.p[0]) * C.X[0] + (S0[1] - C.p[1]) * C.X[1] + (S0[2] - C.p[2]) * C.X[2]) || sg; tube([st0, add(mid(st0, S0, .5), C.Z, -.012), S0], [.0085, .006, .0085], 6);
      const a = add(add(S0, C.Z, .055 * sc), C.X, -side * .02 * sc), b = add(add(a, C.X, -side * .075 * sc), C.Y, .02 * sc), c = add(add(a, C.X, -side * .062 * sc), C.Y, -.125 * sc), T = [F(a), F(b), F(c)], n = nrm82(cross82([T[1][0] - T[0][0], T[1][1] - T[0][1], T[1][2] - T[0][2]], [T[2][0] - T[0][0], T[2][1] - T[0][1], T[2][2] - T[0][2]])); for (const e of [1, -1]) for (const q of e > 0 ? T : [T[0], T[2], T[1]]) s.v(q[0], q[1], q[2], n[0] * e, n[1] * e, n[2] * e, col(q)); tube([a, b], .006, 5); tube([a, c], .0055, 5); tube([b, c], .004, 5); }
    /* the skull: sockets, the nose, cheekbones, teeth and the jaw fallen open */
    part(31, Hd.p); { const h = Hd, cN = add(add(h.p, h.Y, .105 * sc), h.Z, -.012 * sc), S1 = 26, R1 = 18, G = [], K = []; for (let r1 = 0; r1 <= R1; r1++) { const th = r1 / R1 * 3.14159, a = [], b = []; for (let q = 0; q < S1; q++) { const ph = q / S1 * 6.28318, d = [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)]; /* +z is the back of the head */
        let m = 1, dark = 0; const f = -d[2]; for (const e of [-1, 1]) { const w = Math.hypot((d[0] - e * .37) / .21, (d[1] + .16) / .19); if (f > 0 && w < 1.25) { const u = 1 - sm(.62, 1.2, w); m -= .3 * u; dark = Math.max(dark, u); } const c1 = Math.hypot((d[0] - e * .62) / .2, (d[1] + .38) / .13); if (f > -.1) m += .05 * Math.max(0, 1 - c1); }
        { const w = Math.hypot(d[0] / (.13 - (d[1] + .4) * .16), (d[1] + .45) / .15); if (f > 0 && w < 1.15) { const u = 1 - sm(.6, 1.1, w); m -= .17 * u; dark = Math.max(dark, u); } } const br = Math.exp(-Math.pow((d[1] - .07) / .07, 2)) * (f > .3 ? 1 : 0); m += .035 * br; const jaw = sm(-.45, -.95, d[1]); m *= 1 - .24 * jaw * (f > 0 ? .55 : 1); if (Math.abs(d[0]) > .72 && Math.abs(d[1]) < .35 && f > -.2) m -= .05;
        const w = [d[0] * .071 * m * sc, d[1] * .094 * m * sc, d[2] * .093 * m * sc]; a.push(F(add(add(add(cN, h.X, w[0]), h.Y, w[1]), h.Z, w[2]))); b.push(dark); } G.push(a); K.push(b); }
      const nor = (r1, q) => { const a = G[Math.max(0, r1 - 1)][q], b = G[Math.min(R1, r1 + 1)][q], c = G[r1][(q + S1 - 1) % S1], d = G[r1][(q + 1) % S1]; let n = cross82([d[0] - c[0], d[1] - c[1], d[2] - c[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]]); const m = F(cN), p1 = G[r1][q], u = [p1[0] - m[0], p1[1] - m[1], p1[2] - m[2]]; if (Math.hypot(n[0], n[1], n[2]) < 1e-9) return nrm82(u); if (n[0] * u[0] + n[1] * u[1] + n[2] * u[2] < 0) n = [-n[0], -n[1], -n[2]]; return nrm82(n); };
      const put = (r1, q) => { q %= S1; const p1 = G[r1][q], n = nor(r1, q), c = mix82(col(p1), [.035, .027, .02], Math.min(1, K[r1][q] * 1.25)); s.v(p1[0], p1[1], p1[2], n[0], n[1], n[2], c); }; for (let r1 = 0; r1 < R1; r1++) for (let q = 0; q < S1; q++) { put(r1, q); put(r1, q + 1); put(r1 + 1, q + 1); put(r1, q); put(r1 + 1, q + 1); put(r1 + 1, q); }
      const arch = (yy, zz, wd, n, up) => { for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 2, q = add(add(add(cN, h.X, u * wd * sc), h.Y, yy * sc), h.Z, (zz + u * u * .032) * sc), f = F(q); lump82(s, { x: f[0], y: f[1], z: f[2], rx: .0032 * sc, ry: .0052 * sc, rz: .0032 * sc, seg: 5, ring: 3, seed: i, col: () => [.62, .55, .4] }); } }; arch(-.077, -.074, .021, 12);
      part(32, h.p); const jw = u => add(add(add(cN, h.X, u * .046 * sc), h.Y, (-.122 + Math.abs(u) * .022 + Math.pow(Math.abs(u), 6) * .055) * sc), h.Z, (-.078 + u * u * .078) * sc); tube([-1, -.96, -.8, -.5, -.2, 0, .2, .5, .8, .96, 1].map(jw), [.007, .009, .0105, .0095, .0095, .0105, .0095, .0095, .0105, .009, .007], 6); arch(-.108, -.074, .02, 11); }
    off = null;
  }
  const NEED = [];
  function drop(r) { if (r.bones) { HH.dead16.lose(r.bones); r.bones = null; } const m = IB82.M[r.name]; if (m) { if (m.buf) gl.deleteBuffer(m.buf); delete IB82.M[r.name]; } if (IB82.q[r.name]) IB82.q[r.name].n = 0; r.name = ''; r.J = null; }
  function bonesFor(p, r) { /* after the body is drawn its joints stand in HM.w */
    const J = capture(); if (!J) return; const D = HH.dead16;
    /* since 1 Jan 2027 the bones are the sculpted ones (055zzzzzzzzw): worked out anew when it has gone a stage further, or was moved */
    if (D && D.on && D.ready && !D.err) { const st = ((p.add16 || 0) > 300 ? 3 : (p.add16 || 0) > 190 ? 2 : (p.add16 || 0) > 168 ? 1 : 0) + (p.eaten72 ? 4 : 0); if (r.bones && r.bst === st && Math.hypot(J.PEL.p[0] - r.at[0], J.PEL.p[2] - r.at[2]) < .12) return; if (r.bones && !r.bones.D) return; const o = D.ofBody(J, p); if (o) { const was = r.bones; drop(r); void was; r.J = J; r.at = [J.PEL.p[0], p.y, J.PEL.p[2]]; r.bones = o; r.bst = st; M.bones++; } return; }
    if (r.name && Math.hypot(J.PEL.p[0] - r.at[0], J.PEL.p[2] - r.at[2]) < .12 && r.eat === !!p.eaten72 && r.old === ((p.add16 || 0) > 250)) return;
    drop(r); r.J = J; r.at = [J.PEL.p[0], p.y, J.PEL.p[2]]; r.eat = !!p.eaten72; r.old = (p.add16 || 0) > 250; r.name = 'bones16_' + r.u; ib82Def(r.name, s => build(s, r, p), { yaw: false }); M.bones++;
  }

  /* ---------- the stain: multiplied over the ground, so it takes the ground's light, shade and rain ---------- */
  let SP = null; const GN = 15;
  function stainProg() { if (SP) return SP; return SP = mkProg(`attribute vec3 aPos;attribute vec2 aQ;uniform mat4 uVP;uniform vec3 uO,uCam;varying vec2 vQ;varying vec3 vW;varying float vD;void main(){vQ=aQ;vec3 w=aPos+uO;vW=w;vD=distance(w,uCam);gl_Position=uVP*vec4(w,1.);gl_Position.z-=.0006*gl_Position.w;}`,
    `/*nolight116*/precision highp float;uniform vec4 uA;varying vec2 vQ;varying vec3 vW;varying float vD;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 w=vW.xz;float a=n(w*3.1+uA.w)*.5+n(w*7.3)*.3+n(w*17.)*.2,fine=n(w*61.)*.6+n(w*133.)*.4;
 /* the shape of someone lying there: a long soft oval, wider at the trunk, torn by the ground */
 float r=length(vec2(vQ.x*(1.18-.3*smoothstep(-.8,.2,vQ.y)),vQ.y*.62))+(a-.5)*.4;
 float wet=uA.x*(1.-smoothstep(.06+.18*uA.x,.2+.27*uA.x,r)),ring=uA.y*(1.-smoothstep(.36,.72,r)),green=uA.z*(1.-smoothstep(.3,.8,r+(fine-.5)*.2));
 vec3 c=vec3(1.);c=mix(c,vec3(1.12,1.,.62),ring*(1.-green)*.75);c=mix(c,vec3(.4,.335,.26)*(.75+.5*fine),wet*.9);c=mix(c,vec3(.84,1.1,.66)*(.85+.3*fine),green*.65);
 float f=1.-smoothstep(30.,44.,vD);c=mix(vec3(1.),c,f*(1.-smoothstep(.86,1.,max(abs(vQ.x),abs(vQ.y)))));gl_FragColor=vec4(c*.5,1.);}`); }
  function stainMesh(o) { const V = [], c = Math.cos(o.yaw), s = Math.sin(o.yaw), H = 1.55 * o.k, P = (i, j) => { const u = i / (GN - 1) * 2 - 1, v = j / (GN - 1) * 2 - 1, lx = u * H, lz = v * H, x = o.x + c * lx + s * lz, z = o.z - s * lx + c * lz; return [x - o.x, gy(x, z, o.y) - o.y + .012, z - o.z, u, v]; }; for (let j = 0; j < GN - 1; j++) for (let i = 0; i < GN - 1; i++) { const a = P(i, j), b = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); V.push(...a, ...b, ...d, ...a, ...d, ...e); } o.n = V.length / 5; o.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); }
  /* every body leaves its place in the ground, and the place outlives the body: [x, y, z, yaw, size, degree days, day] */
  const near = (x, z) => M.list.find(o => Math.abs(o.x - x) < .5 && Math.abs(o.z - z) < .5);
  function stain(x, y, z, yaw, k, a) { if (a < 5) return; let o = near(x, z); if (!o) { if (M.list.length > 60) { const q = M.list.shift(); if (q.buf) gl.deleteBuffer(q.buf); } o = { x, y, z, yaw, k, a: 0, d: dayCount, buf: null, n: 0 }; M.list.push(o); } o.a = Math.max(o.a, a); o.d = dayCount; }
  const ageOf = o => o.a + Math.max(0, (dayCount || 0) - (o.d || 0)) * 14;
  const A4 = new Float32Array(4);
  function drawStains(any) {
    let pr = null, wasB = false, wasC = false; M.stains = 0;
    for (const o of M.list) { const d2 = (o.x - camEx) ** 2 + (o.z - camEz) ** 2; if (d2 > 1900) continue; const a = ageOf(o); A4[0] = sm(8, 95, a) * (1 - sm(260, 520, a) * .85); A4[1] = sm(30, 130, a) * (1 - sm(230, 330, a)); A4[2] = sm(235, 420, a) * (1 - sm(900, 1500, a)); A4[3] = (o.x * 3.7 + o.z * 1.9) % 17; if (A4[0] + A4[1] + A4[2] < .02) continue;
      if (!o.buf) stainMesh(o); if (!pr) { pr = stainProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aQ); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); wasB = gl.isEnabled(gl.BLEND); wasC = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); gl.depthMask(false); gl.disable(gl.CULL_FACE); }
      gl.bindBuffer(gl.ARRAY_BUFFER, o.buf); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 20, 12); gl.uniform3f(pr.u.uO, o.x, o.y, o.z); gl.uniform4fv(pr.u.uA, A4); gl.drawArrays(gl.TRIANGLES, 0, o.n); M.stains++; }
    if (pr) { gl.depthMask(true); if (!wasB) gl.disable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (wasC) gl.enable(gl.CULL_FACE); restoreProgE(); }
  }
  /* the grass the body fed, thicker than its neighbours */
  function lush(o) { const a = ageOf(o), g = sm(245, 430, a) * (1 - sm(900, 1500, a)); if (g < .05) return; if (!o.t) { o.t = []; const c = Math.cos(o.yaw), s = Math.sin(o.yaw); for (let i = 0; i < 15; i++) { const q = hash81(i, Math.floor(o.x * 7), 73), w = Math.sqrt(hash81(i, Math.floor(o.z * 7), 74)) * .95, lx = Math.cos(q * 6.283) * w * .62 * o.k, lz = Math.sin(q * 6.283) * w * 1.15 * o.k, x = o.x + c * lx + s * lz, z = o.z - s * lx + c * lz; o.t.push(x, gy(x, z, o.y), z, q * 6.283, .5 + hash81(i, 9, 75) * .5); } } for (let i = 0; i < o.t.length; i += 5) { const h = o.t[i + 4] * (.35 + .75 * g); const g1 = 'edgeg116m' + (i / 5 | 0) % 4; if (IB82.M[g1]) ib82Add(g1, o.t[i], o.t[i + 1] - .02, o.t[i + 2], o.t[i + 3], h * .8, h, h * .8, .8, 1.12, .62, 1, 0); } }

  /* ---------- flies and grubs ---------- */
  function insects(x, y, z, yaw, k, a, id, dry, d2) {
    if (d2 > 81 || (WX.r || 0) > .3) return; const t = performance.now() / 1000, day = typeof skyDay === 'function' ? skyDay() : 1, c = Math.cos(yaw), s = Math.sin(yaw);
    const n = a > 5 && a < 175 ? Math.round((a < 100 ? 20 : 8) * (.15 + .85 * day) * (dry > .55 ? .4 : 1)) : 0;
    for (let f = 0; f < n; f++) { const h1 = hash81(f, id % 97, 61), h2 = hash81(f, id % 97, 62), h3 = hash81(f, id % 97, 63), T = t * (.7 + h1 * .5) + h2 * 40, seg = Math.floor(T / 5), u = T / 5 - seg, sit = hash81(seg, f, 64) < .55; let lx, ly, lz, w = 1;
      const px = (hash81(seg, f, 65) - .5) * .42 * k, pz = (hash81(seg, f, 66) - .5) * 1.5 * k;
      if (sit) { lx = px + Math.sin(T * 1.3 + h1 * 9) * .02; lz = pz + Math.cos(T * .9 + h3 * 9) * .025; ly = (.16 + .05 * h3) * k * (a > 100 ? .6 : 1); } /* walks a little, stops, walks */
      else { const e = Math.sin(u * 3.1416); lx = px + (Math.sin(T * 5.1 + h1 * 20) * .28 + Math.sin(T * 11.7 + h2 * 9) * .08) * e; lz = pz + (Math.cos(T * 4.3 + h3 * 20) * .34 + Math.sin(T * 13.1 + h1 * 7) * .07) * e; ly = (.18 + .42 * e * (.5 + h2 * .6) + Math.sin(T * 9.3 + h3 * 5) * .05 * e) * k; w = 1.5; }
      ibAdd('ell81', x + c * lx + s * lz, y + ly, z - s * lx + c * lz, T * 3 + h1 * 6, .0032 * w, .0026, .0052, .05, .055, .06, 1, 0, .8 * day + .1, 0); M.flies++; }
    if (d2 < 20 && a > 26 && a < 120 && dry < .5) for (let i = 0; i < 26; i++) { const w = i % 2, q = hash81(i, id % 89, 67) * 6.283, r = Math.sqrt(hash81(i, id % 89, 68)) * .055, lx = (w ? .02 : -.05) * k + Math.cos(q) * r, lz = (w ? -.72 : -.12) * k + Math.sin(q) * r, b = Math.sin(t * (1.6 + hash81(i, 3, 69) * 1.4) + i); ibAdd('ell81', x + c * lx + s * lz + b * .002, y + (w ? .15 : .19) * k * (a > 70 ? .75 : 1) + hash81(i, 4, 70) * .012, z - s * lx + c * lz, q + b * .5, .002, .002, .0055 + b * .0009, .66, .6, .46, 1, 0, .9 * day + .1, 0); }
  }

  /* ---------- once a real second: who lies where, and how far gone ---------- */
  let acc = 0; const LIVE = new Set();
  function pass(dt) { acc += dt; if (acc < 1) return; acc = 0; LIVE.clear(); for (const p of props) if (p.tid === 'body' && !p.living63) { const r = rec(p); if (!r) continue; LIVE.add(r.u); lookB(p, r.L); r.p = p; if (!p.own16) stain(p.rx116 ?? p.cx, p.y, p.rz116 ?? p.cz, p.ryaw116 ?? (p.rot || 0) * Math.PI / 2, 1, p.add16 || 0); }
    for (const [u, r] of REC) if (!LIVE.has(u)) { drop(r); REC.delete(u); } }
  const lying = p => !(p.lift63 > 0) && !(p.fall63 > 0);

  const Z = new Float32Array(4); let cur = null;
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o) {
    try { cur = null; const pr = huProg(); if (!pr.u.uRotB) return; const r = M.on && o && o.corpse63 && dn ? REC.get(dn.uid) : null, L = r && r.p && lying(r.p) && !(BODY63.carry && BODY63.carry.bodyDNA63 === dn) ? r.L : Z; if (L !== Z) cur = r; if (L === Z && !pr._rotB) return; gl.useProgram(pr.p); gl.uniform4fv(pr.u.uRotB, L); pr._rotB = L !== Z; } catch (_) {}
  }, { id: 'claudeA/bodies16:look', owner: 'claudeA', order: 99440 });
  HH.on('drawHumanMesh:after', function () { const r = cur; cur = null; if (!r || r.L[0] < .02 || !r.p) return; try { bonesFor(r.p, r); } catch (e) { M.err = 'bones ' + (e && e.message); r.L[0] = 0; } }, { id: 'claudeA/bodies16:bones', owner: 'claudeA', order: 99440 });
  { const old = scatterDraw82; scatterDraw82 = function () { const q = old.apply(this, arguments); if (!M.on) return q; try { for (const r of REC.values()) if (r.bones && r.p && lying(r.p) && r.L[0] > .02) HH.dead16.show(r.bones, 45); else if (r.name && r.p && lying(r.p) && r.L[0] > .02) { const d = (r.at[0] - camEx) ** 2 + (r.at[2] - camEz) ** 2; if (d < 2025) { const sun = sunFrac(Math.floor(r.at[0]), Math.floor(r.at[1] + .5), Math.floor(r.at[2])); ib82Add(r.name, r.at[0], r.at[1], r.at[2], 0, 1, 1, 1, 1, 1, 1, sun, 0); } }
      for (const o of M.list) if ((o.x - camEx) ** 2 + (o.z - camEz) ** 2 < 900) lush(o); } catch (e) { M.err = 'draw ' + (e && e.message); } return q; }; }
  HH.on('drawProps:filter', function (r) { if (!M.on || !(IB.ext && PF.L) || S.people === false || IN.on) return r; try { M.flies = 0; drawStains(); for (const p of props) { if (p.tid !== 'body' || p.living63 || p.own16) continue; const x = p.rx116 ?? p.cx, z = p.rz116 ?? p.cz, d2 = (x - camEx) ** 2 + (z - camEz) ** 2; if (d2 > 81 || !lying(p)) continue; insects(x, p.y, z, p.ryaw116 ?? (p.rot || 0) * Math.PI / 2, 1, p.add16 || 0, p.id, p.dry16 || 0, d2); } if (HH.animalRot16 && S.rot16aMarks !== false) for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!e.rot16a || !HH.animalRot16.isCarc(e)) continue; const d2 = (e.x - camEx) ** 2 + (e.z - camEz) ** 2; if (d2 > 1900) continue; const a = e.rot16a.add16 || 0, big = (e.sz111 || 1) * (e.type === 'lizard72' ? .3 : .8); stain(e.x, e.y, e.z, e.yaw || 0, big, a); if (d2 < 81) insects(e.x, e.y, e.z, e.yaw || 0, big, a, i, e.rot16a.dry16 || 0, d2); }
    if (M.flies) ibFlush(PF.L); } catch (e) { M.err = 'ground ' + (e && e.message); } return r; }, { id: 'claudeA/bodies16:ground', owner: 'claudeA', order: 99434 });
  HH.on('tick:filter', function (r, dt) { if (M.on && running && !(typeof bmOn !== 'undefined' && bmOn)) try { pass(dt || 0); } catch (e) { M.err = 'pass ' + (e && e.message); } return r; }, { id: 'claudeA/bodies16:pass', owner: 'claudeA', order: 99442 });
  /* old saves have no stains and simply start without them */
  HH.on('extSave:filter', d => { try { if (M.list.length) d.stain16 = M.list.map(o => [+o.x.toFixed(2), +o.y.toFixed(2), +o.z.toFixed(2), +o.yaw.toFixed(2), o.k, Math.round(o.a), o.d]); } catch (_) {} return d; }, { id: 'claudeA/bodies16:save', owner: 'claudeA', order: 180341 });
  function reset() { for (const o of M.list) if (o.buf) gl.deleteBuffer(o.buf); M.list.length = 0; for (const r of REC.values()) drop(r); REC.clear(); }
  HH.on('extLoad:filter', (r, d) => { try { reset(); for (const q of d && d.stain16 || []) if (Array.isArray(q) && q.length >= 7 && q.every(Number.isFinite)) M.list.push({ x: q[0], y: q[1], z: q[2], yaw: q[3], k: q[4], a: q[5], d: q[6], buf: null, n: 0 }); } catch (_) {} return r; }, { id: 'claudeA/bodies16:load', owner: 'claudeA', order: 180341 });
  HH.on('startGame:before', reset, { id: 'claudeA/bodies16:reset', owner: 'claudeA', order: 180341 });
  return { stain, insects, lookB, REC, pass, state: M, ageOf };
})();
window.BODY16 = BODY16;
/* ===================== [BODIES 16] END ===================== */
