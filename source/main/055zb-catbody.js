/* ===================== [CAT BODY v1.12.29] =====================
   Jessie: "This animation is a mess! Capture every detail of the cat, no circles, capture all of the facial details, research
   cat anatomy". Mantecas is 14.5 lb with a big belly and a lot of fur, so it is hard to tell where his legs start.
   The old cat was a set of separate pieces (balls and tubes), and every join showed as a disc or a ring. This draws a cat as
   one smooth body over a real skeleton:
   - the skeleton: shoulder, upper arm, forearm, wrist and paw; hip, thigh, shin, hock, foot and paw; pelvis and chest so the
     spine can twist as he walks; neck; head; ten tail joints; ears; upper and lower eyelids; pupils; and the belly pouch.
     Proportions from cat anatomy: the forearm and shin are a little longer than the upper arm and thigh, the hock sits about a
     quarter of the way up the leg, and the legs join high, inside the body, so a fat, furry cat shows only the lower legs.
   - the body is one surface, grown out of the skeleton the way an artist builds a cat from big masses (a deep barrel chest, a
     heavy belly with the loose "primordial pouch" that swings when he walks, big haunches, a round head), blended together
     with no seams. A longhair gets the coat's own volume on top: the ruff round the neck, the cheek fluff, the "trousers" on
     the back legs, the hanging belly fringe and the plumed tail, all a little uneven, the way fur clumps.
   - fur: shells, the technique games use for fluffy coats (Lengyel et al. 2001): the body is drawn again in a few thin layers,
     each a little further out, keeping only the strands, so the edge of the coat is soft.
   - the face: a skull with brow ridges, cheekbones and jowls, a nose bridge, the leather of the nose with its nostrils, the
     philtrum and the line of the mouth, puffy whisker pads with rows of whiskers, a chin and jaw; eyes as glossy eyeballs with
     a patterned iris and a vertical slit pupil that widens in the dark, set in sockets, with upper and lower lids that blink and
     narrow (dark-rimmed, as cats' lids are) and the corner of the third eyelid; ears with a hollow, pink inner side, long
     furnishings, the little fold at the outer base (Henry's pocket) and, on a longhair, tufts at the tips.
   The body is built once, a little at a time over the first frames (until then the old drawing stands in). */
const CB130 = { on: true, err: null, prog: null, geo: {}, coat: {}, job: null, jobKey: null, RB: null, locB: null, nB: 37, built: 0 };
const BONE130 = { pelvis: 0, chest: 1, neck: 2, head: 3, humL: 4, foreL: 5, fpawL: 6, humR: 7, foreR: 8, fpawR: 9, thighL: 10, shinL: 11, metaL: 12, hpawL: 13, thighR: 14, shinR: 15, metaR: 16, hpawR: 17, tail0: 18, earL: 28, earR: 29, lidUL: 30, lidUR: 31, lidLL: 32, lidLR: 33, pupL: 34, pupR: 35, pouch: 36 };

/* ---------- small maths ---------- */
function inv130(m) { const o = new Float32Array(16);
  const r00 = m[0], r10 = m[1], r20 = m[2], r01 = m[4], r11 = m[5], r21 = m[6], r02 = m[8], r12 = m[9], r22 = m[10];
  const c00 = r11 * r22 - r12 * r21, c01 = -(r10 * r22 - r12 * r20), c02 = r10 * r21 - r11 * r20, id = 1 / (r00 * c00 + r01 * c01 + r02 * c02);
  const i00 = c00 * id, i01 = -(r01 * r22 - r02 * r21) * id, i02 = (r01 * r12 - r02 * r11) * id, i10 = c01 * id, i11 = (r00 * r22 - r02 * r20) * id, i12 = -(r00 * r12 - r02 * r10) * id, i20 = c02 * id, i21 = -(r00 * r21 - r01 * r20) * id, i22 = (r00 * r11 - r01 * r10) * id;
  o[0] = i00; o[1] = i10; o[2] = i20; o[4] = i01; o[5] = i11; o[6] = i21; o[8] = i02; o[9] = i12; o[10] = i22; o[15] = 1;
  const tx = m[12], ty = m[13], tz = m[14]; o[12] = -(i00 * tx + i01 * ty + i02 * tz); o[13] = -(i10 * tx + i11 * ty + i12 * tz); o[14] = -(i20 * tx + i21 * ty + i22 * tz); return o; }
const tp130 = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
const tn130 = (m, x, y, z) => { const v = [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z], l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const org130 = m => [m[12], m[13], m[14]];

/* ---------- the skeleton, posed from the same numbers as before (so all the poses carry over) ---------- */
function bones130(Q, o, X) {
  X = X || {}; const bow = X.bow || 0, piv = (m, y, z, R) => mM(m, mT(0, y, z), R, mT(0, -y, -z));
  let body = mT(0, Q.h, 0); body = piv(body, .21, .15, mRx(Q.pit)); body = piv(body, .205, 0, mRz(Q.rol));
  const w = Q.wag || 0, arc = Q.arc || 0;
  const pelvis = piv(piv(body, .205, 0, mRy(-w)), .205, .02, mRx(-arc)), chest = piv(piv(body, .205, 0, mRy(w)), .205, .02, mRx(arc));
  o[0] = pelvis; o[1] = chest;
  for (const [k, sd, b] of [['fl', -1, 4], ['fr', 1, 7]]) {
    const n0 = Q[k + '0'], n1 = Q[k + '1'], ab = sd * (Q[k + 'a'] || 0) + sd * .12 * bow, bz = -sd * .3 * bow;
    const hum = mM(chest, mT(sd * .036, .214, -.135), mRz(ab), mRx(n0)), fore = mM(hum, mT(0, -.1, 0), mRx(n1 - n0), mRz(bz));
    o[b] = hum; o[b + 1] = fore; o[b + 2] = mM(fore, mT(0, -.105, 0), mRz(-bz), mRx(-n1), mRz(-ab), mRy(sd * .3 * bow), mRx(Q[k + '2'] || 0));
  }
  for (const [k, sd, b] of [['hl', -1, 10], ['hr', 1, 14]]) {
    const n0 = Q[k + '0'], n1 = Q[k + '1'], n2 = Q[k + '2'], ab = sd * (Q[k + 'a'] || 0);
    const th = mM(pelvis, mT(sd * .038, .222, .14), mRz(ab), mRx(n0)), sh = mM(th, mT(0, -.09, 0), mRx(n1 - n0)), mt = mM(sh, mT(0, -.095, 0), mRx(n2 - n1));
    o[b] = th; o[b + 1] = sh; o[b + 2] = mt; o[b + 3] = mM(mt, mT(0, -.065, 0), mRx(-n2), mRz(-ab), mRx(Q[k + '3'] || 0));
  }
  const N = mM(chest, mT(0, .238, -.17), mRx(Q.na)); o[2] = N;
  const Hd = mM(N, mT(0, .085, -.004), mRx(-Q.na), mRx(-arc), mRz(-Q.rol), mRx(-Q.pit), mRy(Q.hy), mRx(Q.hp), mRz(Q.hr), mT(0, .016, 0), mS(X.hk || 1, X.hk || 1, X.hk || 1)); o[3] = Hd;
  /* the tail: ten joints, the curl and the turn spread smoothly round points a third and two thirds of the way up */
  let T = mM(pelvis, mT(0, .222, .205), mRz(Q.tz), mRx(Q.tb)); const g = (s, m) => Math.exp(-((s - m) * (s - m)) / (2 * .035 * .035)) / (.035 * 2.5066);
  for (let i = 0; i < 10; i++) { o[18 + i] = T; const s = (i + 1) * .03; T = mM(T, mT(0, -.03, 0), mRx((Q.tc1 * g(s, .1) + Q.tc2 * g(s, .2)) * .03), mRz((Q.tz1 * g(s, .1) + Q.tz2 * g(s, .2)) * .03)); }
  for (const sd of [-1, 1]) {
    const flat = Math.min(1, sd < 0 ? Q.efL : Q.efR), tw = sd < 0 ? Q.etL : Q.etR, prick = Q.ep;
    o[sd < 0 ? 28 : 29] = mM(Hd, mT(sd * .024, .028, .006), mRz(-sd * (.32 + flat * .9 - prick * .3)), mRx(-.18 - prick + flat * .9 + tw));
    const Ey = mM(Hd, mT(sd * .0195, .006, -.0385), mRy(-sd * .38), mRz(sd * .14)), sh = Math.max(0, Math.min(1, Q.sh));
    o[sd < 0 ? 30 : 31] = mM(Ey, mRx(.61 - 1.1 * sh)); o[sd < 0 ? 32 : 33] = mM(Ey, mRx(-.1 + .43 * sh));
    o[sd < 0 ? 34 : 35] = mM(Ey, mT(0, 0, -.0091), mS(X.dil || 1, 1, 1));
  }
  /* the belly pouch hangs from the pelvis and swings */
  o[36] = mM(pelvis, mT(0, .17, .03), mRz(X.pz || 0), mRx(X.px || 0), mT(0, -.17, -.03));
  return o;
}

/* ---------- shapes: signed distance to each mass, blended smoothly ---------- */
const smin130 = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function sdE130(x, y, z, c, r) { const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2], k0 = Math.sqrt(px * px + py * py + pz * pz), qx = px / r[0], qy = py / r[1], qz = pz / r[2], k1 = Math.sqrt(qx * qx + qy * qy + qz * qz); return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1; }
function sdC130(x, y, z, a, b, ra, rb) { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); }
function prim130(t, o) { /* bounding box for culling */
  let lo, hi; if (t === 'E') { lo = o.c.map((v, i) => v - o.r[i]); hi = o.c.map((v, i) => v + o.r[i]); } else { const m = Math.max(o.ra, o.rb); lo = o.a.map((v, i) => Math.min(v, o.b[i]) - m); hi = o.a.map((v, i) => Math.max(v, o.b[i]) + m); }
  const pad = (o.k || .01) + (o.f || 0) * 1.6 + .004; return Object.assign({ t, lo: lo.map(v => v - pad), hi: hi.map(v => v + pad), k: .01, f: 0, g: .002, op: 1 }, o); }
function field130(prims, long, noisy) {
  const add = prims.filter(p => p.op > 0 && !(p.only === 'L' && !long) && !(p.only === 'S' && long)), sub = prims.filter(p => p.op < 0);
  return (x, y, z) => {
    let d = 1e9, nf = -1;
    for (const p of add) {
      if (x < p.lo[0] || y < p.lo[1] || z < p.lo[2] || x > p.hi[0] || y > p.hi[1] || z > p.hi[2]) continue;
      let di = p.t === 'E' ? sdE130(x, y, z, p.c, p.r) : sdC130(x, y, z, p.a, p.b, p.ra, p.rb);
      const fur = long ? p.f : p.g;
      if (fur) { if (nf < 0) nf = noisy && long ? .78 + .4 * (noise111(x * 38 + 3, y * 38, z * 38) * .75 + noise111(x * 90, y * 90 + 5, z * 90) * .25) : 1; di -= fur * nf; }
      d = smin130(d, di, p.k);
    }
    for (const p of sub) {
      if (x < p.lo[0] || y < p.lo[1] || z < p.lo[2] || x > p.hi[0] || y > p.hi[1] || z > p.hi[2]) continue;
      const di = p.t === 'E' ? sdE130(x, y, z, p.c, p.r) : sdC130(x, y, z, p.a, p.b, p.ra, p.rb); d = -smin130(-d, di, p.k);
    }
    return d;
  };
}
const E130 = (c, r, o) => prim130('E', Object.assign({ c, r }, o)), C130 = (a, b, ra, rb, o) => prim130('C', Object.assign({ a, b, ra, rb }, o));

/* the body, in the standing pose, built round the joints of the skeleton */
function bodyPrims130(R) {
  const P = [], J = (i, x, y, z) => tp130(R[i], x || 0, y || 0, z || 0);
  /* trunk: a deep barrel chest, the withers, a big belly, the haunches and the rump (a heavy 14.5 lb cat) */
  P.push(E130([0, .196, -.085], [.066, .08, .094], { k: .04, f: .018 }));
  P.push(E130([0, .238, -.116], [.046, .03, .052], { k: .03, f: .02 }));
  P.push(E130([0, .186, .02], [.068, .078, .088], { k: .045, f: .02 }));
  P.push(E130([0, .2, .118], [.064, .07, .072], { k: .04, f: .02 }));
  P.push(E130([0, .22, .165], [.05, .052, .052], { k: .03, f: .02 }));
  /* the primordial pouch: loose skin and fur hanging low between the back legs, and the belly fringe of a longhair */
  P.push(E130([0, .142, .05], [.05, .034, .075], { k: .04, f: .02, g: 0, pouch: 1 }));
  P.push(E130([0, .132, -.01], [.05, .024, .085], { k: .04, f: .024, only: 'L', pouch: 1 }));
  /* neck and the longhair's ruff, a mane round the neck and down the chest */
  P.push(C130(J(1, 0, .235, -.15), J(2, 0, .07, 0), .046, .034, { k: .035, f: .028 }));
  P.push(E130([0, .21, -.165], [.064, .074, .052], { k: .035, f: .03, only: 'L' }));
  for (const sd of [-1, 1]) {
    const h = sd < 0 ? 4 : 7, sh = org130(R[h]), el = org130(R[h + 1]), wr = org130(R[h + 2]);
    P.push(E130([sd * .045, .19, -.138], [.026, .048, .038], { k: .025, f: .016 }));                 /* the shoulder blade and its muscles */
    P.push(C130(sh, el, .025, .018, { k: .02, f: .014 }));                                             /* upper arm */
    P.push(E130([el[0], el[1] - .025, el[2] + .002], [.017, .032, .018], { k: .016, f: .008 }));        /* forearm muscles below the elbow */
    P.push(C130(el, wr, .016, .0105, { k: .014, f: .007 }));                                           /* forearm, thinning to the wrist */
    P.push(E130([wr[0], .0115, wr[2] - .012], [.0148, .0112, .0195], { k: .009, f: .004 }));             /* front paw */
    for (let k = -1.5; k <= 1.5; k++) P.push(E130([wr[0] + k * .0068, .0075, wr[2] - .028], [.0052, .0062, .0062], { k: .005, f: .003 })); /* toes */
    const t = sd < 0 ? 10 : 14, hip = org130(R[t]), kn = org130(R[t + 1]), hk = org130(R[t + 2]), pw = org130(R[t + 3]);
    P.push(C130(hip, kn, .04, .022, { k: .03, f: .02 }));                                              /* thigh */
    P.push(E130([sd * .042, .168, .128], [.034, .056, .052], { k: .03, f: .022 }));                    /* the big haunch muscles */
    P.push(E130([sd * .044, .135, .156], [.03, .05, .04], { k: .03, f: .028, only: 'L' }));           /* a longhair's trousers */
    P.push(C130(kn, hk, .019, .0105, { k: .016, f: .012 }));                                           /* shin */
    P.push(E130([kn[0], kn[1] - .03, kn[2] + .012], [.015, .03, .017], { k: .014, f: .01 }));          /* calf */
    P.push(E130([hk[0], hk[1] + .003, hk[2] + .008], [.0085, .011, .0095], { k: .008, f: .006 }));     /* the point of the hock */
    P.push(C130(hk, pw, .0095, .0085, { k: .01, f: .005 }));                                          /* the long foot */
    P.push(E130([pw[0], .0105, pw[2] - .012], [.0138, .0102, .02], { k: .009, f: .004 }));             /* back paw */
    for (let k = -1.5; k <= 1.5; k++) P.push(E130([pw[0] + k * .0064, .007, pw[2] - .029], [.005, .0058, .006], { k: .005, f: .003 }));
  }
  /* the tail, thick at the root and plumed on a longhair */
  const fl = [.018, .034, .05, .057, .052, .034];
  for (let i = 0; i < 6; i++) { const a = J(18, 0, 0, 0), z0 = .2 + i * .05, z1 = z0 + .05; P.push(C130([0, a[1], z0], [0, a[1], z1], .0165 - i * .0013, .0165 - (i + 1) * .0013, { k: .02, f: fl[i], g: .002 })); }
  return P;
}
/* the head, in its own frame: nose toward -z, up +y */
const EYE130 = sd => [sd * .0195, .006, -.0385];
function headPrims130() {
  const P = [];
  P.push(E130([0, .006, 0], [.036, .032, .037], { k: .015, f: .004 }));            /* cranium */
  P.push(E130([0, .0, .022], [.03, .03, .022], { k: .015, f: .006 }));             /* back of the skull */
  P.push(E130([0, -.002, -.03], [.026, .022, .022], { k: .012, f: .002 }));        /* forehead into the muzzle */
  P.push(C130([0, .008, -.034], [0, -.006, -.057], .0095, .0072, { k: .008, f: .001 })); /* bridge of the nose */
  P.push(E130([0, -.019, -.05], [.014, .008, .01], { k: .006, f: .001 }));         /* upper lip */
  P.push(E130([0, -.0305, -.0445], [.0102, .0075, .011], { k: .006, f: .002 }));   /* chin */
  P.push(E130([0, -.022, -.026], [.024, .014, .028], { k: .01, f: .004 }));        /* jaw */
  P.push(E130([0, -.0102, -.0612], [.0074, .0052, .0045], { k: .002, f: 0, g: 0 }));/* nose leather */
  for (const sd of [-1, 1]) {
    P.push(E130([sd * .018, .013, -.032], [.012, .006, .01], { k: .006, f: .002 }));        /* brow ridge */
    P.push(E130([sd * .028, -.006, -.014], [.016, .017, .02], { k: .01, f: .006 }));        /* cheekbone */
    P.push(E130([sd * .0102, -.0195, -.0505], [.0115, .0112, .0115], { k: .006, f: .002 }));/* whisker pad */
    P.push(E130([sd * .03, -.016, -.006], [.018, .02, .022], { k: .012, f: .012 }));        /* a tomcat's jowls */
    P.push(E130([sd * .041, -.026, .006], [.016, .026, .026], { k: .015, f: .018, only: 'L' })); /* the longhair's cheek ruff */
    P.push(prim130('E', { c: EYE130(sd), r: [.0107, .0098, .0101], k: .0035, op: -1 }));                     /* eye socket */
    P.push(E130([sd * .0032, -.0118, -.0652], [.0016, .0011, .0022], { k: .0008, op: -1 })); /* nostril */
    P.push(C130([0, -.0215, -.0605], [sd * .008, -.0238, -.0565], .0009, .0009, { k: .0009, op: -1 })); /* mouth */
    P.push(C130([sd * .008, -.0238, -.0565], [sd * .0145, -.0218, -.0465], .0009, .0008, { k: .0009, op: -1 }));
  }
  P.push(E130([0, -.042, -.012], [.022, .014, .026], { k: .014, f: .016, only: 'L' }));      /* fluff under the chin */
  return P;
}
/* an ear (the right one; the left is its mirror): a thin, curved triangle, hollow in front, with the fold at the outer base */
function tri130(px, py, ax, ay, bx, by, cx, cy) {
  const e = [[bx - ax, by - ay], [cx - bx, cy - by], [ax - cx, ay - cy]], v = [[px - ax, py - ay], [px - bx, py - by], [px - cx, py - cy]], s = Math.sign(e[0][0] * e[2][1] - e[0][1] * e[2][0]);
  let dx = 1e9, dy = 1e9;
  for (let i = 0; i < 3; i++) { const E = e[i], V = v[i], t = Math.max(0, Math.min(1, (V[0] * E[0] + V[1] * E[1]) / (E[0] * E[0] + E[1] * E[1]))), qx = V[0] - E[0] * t, qy = V[1] - E[1] * t; dx = Math.min(dx, qx * qx + qy * qy); dy = Math.min(dy, s * (V[0] * E[1] - V[1] * E[0])); }
  return -Math.sqrt(dx) * Math.sign(dy);
}
const earBowl130 = (x, y) => .0065 * (1 - Math.min(1, (x / .019) ** 2)) * Math.max(0, 1 - y / .06);
function earField130(x, y, z) {
  const d2 = tri130(x, y, -.019, 0, .017, 0, .003, .045) - .0012, th = .0016 + .0012 * Math.max(0, 1 - y / .045);
  let d = Math.max(d2, Math.abs(z - earBowl130(x, y)) - th);
  d = Math.max(d, -(Math.hypot(x - .0178, y - .009, z) - .0034)); /* Henry's pocket */
  return d;
}

/* ---------- surface nets: one smooth surface from the field, built a slab at a time ---------- */
function* nets130(fn, lo, hi, h, out) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, F = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  /* first a coarse look (every 4th point): blocks far from the surface are just inside or outside, and only the thin shell
     round the surface is worked out in full detail */
  const Q = 4, cx = Math.ceil((nx - 1) / Q) + 1, cy = Math.ceil((ny - 1) / Q) + 1, cz = Math.ceil((nz - 1) / Q) + 1, Fc = new Float32Array(cx * cy * cz), cid = (i, j, k) => (k * cy + j) * cx + i;
  for (let k = 0; k < cz; k++) { for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) Fc[cid(i, j, k)] = fn(lo[0] + i * Q * h, lo[1] + j * Q * h, lo[2] + k * Q * h); if (k % 6 === 5) yield; }
  const band = Q * h * 1.9;
  for (let bk = 0; bk < cz - 1; bk++) { for (let bj = 0; bj < cy - 1; bj++) for (let bi = 0; bi < cx - 1; bi++) {
    let mn = 1e9, pos = 0; for (let c = 0; c < 8; c++) { const d = Fc[cid(bi + (c & 1), bj + ((c >> 1) & 1), bk + ((c >> 2) & 1))]; mn = Math.min(mn, Math.abs(d)); if (d > 0) pos++; }
    const far = mn > band && (pos === 0 || pos === 8), fill = (pos ? 1 : -1) * Math.max(h * .5, mn - 1.75 * Q * h);
    for (let k = bk * Q; k <= Math.min(nz - 1, bk * Q + Q); k++) for (let j = bj * Q; j <= Math.min(ny - 1, bj * Q + Q); j++) { const o = (k * ny + j) * nx; for (let i = bi * Q; i <= Math.min(nx - 1, bi * Q + Q); i++) F[o + i] = far ? fill : fn(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  } yield; }
  const VI = new Int32Array(nx * ny * nz).fill(-1), P = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) { for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0; for (let c = 0; c < 8; c++) { v[c] = F[id(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))]; if (v[c] < 0) neg++; }
    if (!neg || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; n++; }
    VI[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  } if (k % 4 === 0) yield; }
  const T = [], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) T.push(a, b, c, a, c, d); else T.push(a, c, b, a, d, c); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const s0 = F[id(i, j, k)] < 0;
    if (j > 0 && k > 0 && (F[id(i + 1, j, k)] < 0) !== s0) quad(VI[id(i, j - 1, k - 1)], VI[id(i, j, k - 1)], VI[id(i, j, k)], VI[id(i, j - 1, k)], s0);
    if (i > 0 && k > 0 && (F[id(i, j + 1, k)] < 0) !== s0) quad(VI[id(i - 1, j, k - 1)], VI[id(i - 1, j, k)], VI[id(i, j, k)], VI[id(i, j, k - 1)], s0);
    if (i > 0 && j > 0 && (F[id(i, j, k + 1)] < 0) !== s0) quad(VI[id(i - 1, j - 1, k)], VI[id(i, j - 1, k)], VI[id(i, j, k)], VI[id(i - 1, j, k)], s0);
  }
  /* normals from the field */
  const N = new Float32Array(P.length), e = h * .5;
  for (let q = 0; q < P.length; q += 3) { const x = P[q], y = P[q + 1], z = P[q + 2], gx = fn(x + e, y, z) - fn(x - e, y, z), gy = fn(x, y + e, z) - fn(x, y - e, z), gz = fn(x, y, z + e) - fn(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1; N[q] = gx / l; N[q + 1] = gy / l; N[q + 2] = gz / l; if (q % 3000 === 0) yield; }
  out.P = new Float32Array(P); out.N = N; out.I = T;
}
/* a grid mesh from a function (for eyes, lids, whiskers and tufts) */
function grid130(nu, nv, f, closeU) {
  const P = [], N = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, n] = f(i / nu, j / nv); P.push(...p); N.push(...n); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, c, b, b, c, d); }
  return { P: new Float32Array(P), N: new Float32Array(N), I };
}
const sph130 = (r, a0, a1) => (u, v) => { const th = a0 + (a1 - a0) * v, ph = u * 6.2832, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; return [[d[0] * r, d[1] * r, d[2] * r], d]; };
function tube130(pts, r0, r1, seg) { /* a thin strand along points */
  return grid130(seg, pts.length - 1, (u, v) => { const i = Math.min(pts.length - 2, Math.floor(v * (pts.length - 1))), a = pts[i], b = pts[i + 1], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1, T = t.map(x => x / l);
    let A = Math.abs(T[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; const B1 = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]], lb = Math.hypot(...B1); const X = B1.map(x => x / lb), Y = [T[1] * X[2] - T[2] * X[1], T[2] * X[0] - T[0] * X[2], T[0] * X[1] - T[1] * X[0]];
    const k = v * (pts.length - 1) - i, p = a.map((x, q) => x + (b[q] - x) * Math.min(1, k)), r = r0 + (r1 - r0) * v, an = u * 6.2832, n = X.map((x, q) => x * Math.cos(an) + Y[q] * Math.sin(an)); return [p.map((x, q) => x + n[q] * r), n]; });
}

/* ---------- building one fur type (long or short): the parts, their bones and where each vertex sits ---------- */
function* build130(long, G) {
  const RB = CB130.RB, H = RB[3], parts = [];
  /* the body */
  const bp = bodyPrims130(RB), bodyF = field130(bp, long, true), mb = {};
  yield* nets130(bodyF, [-.14, -.012, -.33], [.14, .38, .58], long ? .0074 : .0068, mb);
  /* bone segments for skin weights */
  const seg = []; const S = (b, a, c) => seg.push([b, a, c]);
  S(0, [0, .21, .23], [0, .205, .04]); S(1, [0, .205, .03], [0, .215, -.17]); S(2, org130(RB[2]), tp130(RB[2], 0, .08, 0));
  for (const b of [4, 7]) { S(b, org130(RB[b]), org130(RB[b + 1])); S(b + 1, org130(RB[b + 1]), org130(RB[b + 2])); S(b + 2, org130(RB[b + 2]), tp130(RB[b + 2], 0, -.008, -.03)); }
  for (const b of [10, 14]) { S(b, org130(RB[b]), org130(RB[b + 1])); S(b + 1, org130(RB[b + 1]), org130(RB[b + 2])); S(b + 2, org130(RB[b + 2]), org130(RB[b + 3])); S(b + 3, org130(RB[b + 3]), tp130(RB[b + 3], 0, -.006, -.03)); }
  for (let i = 0; i < 10; i++) S(18 + i, org130(RB[18 + i]), tp130(RB[18 + i], 0, -.03, 0));
  const dseg = (p, a, c) => { const bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1))); return [Math.hypot(px - bx * t, py - by * t, pz - bz * t), t]; };
  const legSide = b => b >= 4 && b <= 9 ? (b < 7 ? -1 : 1) : b >= 10 && b <= 17 ? (b < 14 ? -1 : 1) : 0;
  { const n = mb.P.length / 3, BI = new Uint8Array(n * 4), BW = new Float32Array(n * 4), tag = new Uint8Array(n), AL = new Float32Array(n), AR = new Float32Array(n), U = new Float32Array(n), FL = new Float32Array(n);
    for (let v = 0; v < n; v++) {
      const p = [mb.P[v * 3], mb.P[v * 3 + 1], mb.P[v * 3 + 2]], c = [];
      for (const [b, a, e] of seg) { const sd = legSide(b); if (sd && p[0] * sd < -.012) continue; let [d, t] = dseg(p, a, e); if ((b === 4 || b === 7 || b === 10 || b === 14) && t < .4) d = d * (1.9 - t * 2) + .008 * (1 - t / .4); /* the tops of the legs are inside the body: let the trunk carry its own fur */ c.push([b, d, t]); }
      c.sort((x, y) => x[1] - y[1]); const k4 = c.slice(0, 4); let ws = 0; const w = k4.map(q => { const x = 1 / Math.pow(q[1] + .007, 4); ws += x; return x; });
      for (let q = 0; q < 4; q++) { BI[v * 4 + q] = k4[q] ? k4[q][0] : 0; BW[v * 4 + q] = k4[q] ? w[q] / ws : 0; }
      /* the loose belly skin follows the pouch bone */
      const pw = Math.max(0, Math.min(1, (.15 - p[1]) / .05)) * Math.max(0, 1 - Math.abs(p[2] - .03) / .11) * .75;
      if (pw > 0) { const r = (1 - pw) / Math.max(1e-6, 1 - BW[v * 4 + 3]); for (let q = 0; q < 3; q++) BW[v * 4 + q] *= r; BI[v * 4 + 3] = 36; BW[v * 4 + 3] = pw; }
      const b0 = k4[0][0], T0 = k4[0][2];
      tag[v] = b0 <= 1 ? 0 : b0 === 2 ? 1 : (b0 === 6 || b0 === 9 || b0 === 13 || b0 === 17) ? 3 : b0 >= 18 ? 4 : 2;
      if (tag[v] === 4) { U[v] = Math.min(1, Math.max(0, (p[2] - .205) / .3)); AL[v] = p[2]; AR[v] = Math.atan2(p[1] - .222, p[0]) * .03; }
      else if (tag[v] >= 2) { AL[v] = -p[1]; AR[v] = Math.atan2(p[2] - k4[0][2], p[0]) * .015; }
      else { AL[v] = p[2]; AR[v] = Math.atan2(p[1] - .2, p[0]) * .07; }
      const ruff = Math.max(0, 1 - Math.hypot(p[1] - .2, p[2] + .16) / .08), under = Math.max(0, Math.min(1, (.16 - p[1]) / .05));
      FL[v] = long ? (tag[v] === 3 ? .003 : tag[v] === 2 ? .007 + .006 * Math.max(0, Math.min(1, (p[1] - .08) / .08)) : tag[v] === 4 ? .02 : .011 + .01 * ruff + .008 * under) : (tag[v] === 3 ? .001 : .0028);
      if (v % 2000 === 0) yield;
    }
    parts.push({ name: 'body', P: mb.P, N: mb.N, LP: mb.P, LN: mb.N, I: mb.I, BI, BW, tag, AL, AR, U, FL, shell: 1 }); }
  /* the head, in finer detail */
  const hf = field130(headPrims130(), long, true), mh = {};
  yield* nets130(hf, [-.068, -.064, -.074], [.068, .054, .064], .0024, mh);
  { const n = mh.P.length / 3, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), BI = new Uint8Array(n * 4), BW = new Float32Array(n * 4), tag = new Uint8Array(n).fill(5), AL = new Float32Array(n), AR = new Float32Array(n), U = new Float32Array(n), FL = new Float32Array(n);
    for (let v = 0; v < n; v++) { const x = mh.P[v * 3], y = mh.P[v * 3 + 1], z = mh.P[v * 3 + 2], q = tp130(H, x, y, z), nn = tn130(H, mh.N[v * 3], mh.N[v * 3 + 1], mh.N[v * 3 + 2]);
      P.set(q, v * 3); Nn.set(nn, v * 3); BI[v * 4] = 3; BW[v * 4] = 1; AL[v] = -z; AR[v] = Math.atan2(y, x) * .03;
      const nose = sdE130(x, y, z, [0, -.0102, -.0612], [.0092, .0068, .006]) < 0, eyes = Math.min(Math.hypot(x - .0195, y - .006, z + .0385), Math.hypot(x + .0195, y - .006, z + .0385)) < .0135;
      const cheek = Math.max(0, Math.min(1, (Math.abs(x) - .025) / .02)), back = Math.max(0, Math.min(1, z / .03));
      FL[v] = nose || eyes ? 0 : long ? .003 + .011 * cheek + .006 * back : .0012; if (z < -.048 && !nose) FL[v] = Math.min(FL[v], .0012);
      if (v % 3000 === 0) yield; }
    parts.push({ name: 'head', P, N: Nn, LP: mh.P, LN: mh.N, I: mh.I, BI, BW, tag, AL, AR, U, FL, shell: 1 }); }
  /* the ears */
  const me = {}; yield* nets130(earField130, [-.024, -.005, -.009], [.024, .05, .016], .0011, me);
  for (const sd of [-1, 1]) {
    const b = sd < 0 ? 28 : 29, M = mM(RB[b], mS(sd, 1, 1)), n = me.P.length / 3, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), BI = new Uint8Array(n * 4), BW = new Float32Array(n * 4), tag = new Uint8Array(n).fill(6), AL = new Float32Array(n), AR = new Float32Array(n), U = new Float32Array(n), FL = new Float32Array(n);
    for (let v = 0; v < n; v++) { const x = me.P[v * 3], y = me.P[v * 3 + 1], z = me.P[v * 3 + 2]; P.set(tp130(M, x, y, z), v * 3); Nn.set(tn130(M, me.N[v * 3], me.N[v * 3 + 1], me.N[v * 3 + 2]), v * 3); BI[v * 4] = b; BW[v * 4] = 1; AL[v] = y; AR[v] = x; const inner = z < earBowl130(x, y); FL[v] = inner ? (long ? .007 : .003) * Math.max(0, 1 - y / .035) : .0015; }
    parts.push({ name: 'ear', P, N: Nn, LP: me.P, LN: me.N, I: me.I, BI, BW, tag, AL, AR, U, FL, shell: 1 });
    /* ear tufts on a longhair, and the furnishings: long pale hairs inside the ear */
    const hairs = [];
    for (let h = 0; h < (long ? 9 : 4); h++) { const a = (h / 8 - .5) * 1.1, x0 = -.008 + h * .0018, y0 = .004 + (h % 3) * .003, L = (long ? .024 : .012) * (.7 + .3 * ((h * 7) % 5) / 4);
      hairs.push([[x0, y0, .002], [x0 + Math.sin(a) * L * .4, y0 + L * .55, -.004], [x0 + Math.sin(a) * L * .9, y0 + L, -.007]]); }
    if (long) for (let h = 0; h < 3; h++) hairs.push([[.002 + h * .001, .042, .0], [.0025 + h * .0012, .047, -.001], [.003 + h * .0015, .051, -.002]]);
    for (const pts of hairs) { const g = tube130(pts, .0005, .00012, 4), n = g.P.length / 3, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), BI = new Uint8Array(n * 4), BW = new Float32Array(n * 4);
      for (let v = 0; v < n; v++) { P.set(tp130(M, g.P[v * 3], g.P[v * 3 + 1], g.P[v * 3 + 2]), v * 3); Nn.set(tn130(M, g.N[v * 3], g.N[v * 3 + 1], g.N[v * 3 + 2]), v * 3); BI[v * 4] = b; BW[v * 4] = 1; }
      parts.push({ name: 'hair', P, N: Nn, LP: g.P, LN: g.N, I: g.I, BI, BW, tag: new Uint8Array(n).fill(7), AL: new Float32Array(n), AR: new Float32Array(n), U: new Float32Array(n), FL: new Float32Array(n), shell: 0 }); }
  }
  yield;
  /* eyes: the eyeball, the lids, the pupil and the corner of the third eyelid */
  for (const sd of [-1, 1]) {
    const Ey = mM(H, mT(...EYE130(sd)), mRy(-sd * .38), mRz(sd * .14));
    const put = (g, M, b, tg) => { const n = g.P.length / 3, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), BI = new Uint8Array(n * 4), BW = new Float32Array(n * 4);
      for (let v = 0; v < n; v++) { P.set(tp130(M, g.P[v * 3], g.P[v * 3 + 1], g.P[v * 3 + 2]), v * 3); Nn.set(tn130(M, g.N[v * 3], g.N[v * 3 + 1], g.N[v * 3 + 2]), v * 3); BI[v * 4] = b; BW[v * 4] = 1; }
      parts.push({ name: tg, P, N: Nn, LP: g.P, LN: g.N, I: g.I, BI, BW, tag: new Uint8Array(n).fill({ eye: 8, lidU: 9, lidL: 9, pupil: 10, third: 11, whisk: 7 }[tg]), AL: new Float32Array(n), AR: new Float32Array(n), U: new Float32Array(n).fill(tg === 'lidL' ? 1 : 0), FL: new Float32Array(n), shell: 0, sd }); };
    put(grid130(40, 28, sph130(.0098, 0, Math.PI)), Ey, 3, 'eye');
    put(grid130(36, 12, sph130(.0104, 0, 1.22)), RB[sd < 0 ? 30 : 31], sd < 0 ? 30 : 31, 'lidU');
    put(grid130(36, 10, (u, v) => { const [p, n] = sph130(.0103, 0, 1.13)(u, v); return [[p[0], -p[1], p[2]], [n[0], -n[1], n[2]]]; }), RB[sd < 0 ? 32 : 33], sd < 0 ? 32 : 33, 'lidL');
    { const dl = Math.hypot(.75, .12, .65), cn = [-sd * .75 / dl * .0091, -.12 / dl * .0091, -.65 / dl * .0091];
      put(grid130(10, 6, (u, v) => { const th = v * Math.PI, ph = u * 6.2832, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; return [[cn[0] + d[0] * .0011, cn[1] + d[1] * .0033, cn[2] + d[2] * .0011], d]; }), Ey, 3, 'third'); }
    /* whiskers: four rows on the whisker pad, two over each eye and one on the cheek */
    const W = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const x = sd * (.0105 + c * .0032 + r * .0008), y = -.0165 - r * .0023, z = -.0545 + c * .0025, L = .052 + .012 * (1 - r / 3) - c * .004, ax = sd * (1.25 + r * .1), ay = -.18 + r * .12 - c * .05;
      W.push([[x, y, z], [x + Math.sin(ax) * L * .5, y + ay * L * .3, z - Math.cos(ax) * L * .5 + L * .12], [x + Math.sin(ax) * L, y + ay * L * .7 - L * .08, z - Math.cos(ax) * L + L * .35]]); }
    for (let c = 0; c < 2; c++) { const x = sd * (.012 + c * .006), y = .017, z = -.036; W.push([[x, y, z], [x + sd * .008, y + .018, z - .004], [x + sd * .017, y + .03, z + .004]]); }
    W.push([[sd * .033, -.004, -.018], [sd * .048, .0, -.014], [sd * .062, -.002, -.006]]);
    for (const pts of W) put(tube130(pts, .00045, .00012, 4), H, 3, 'whisk');
  }
  G.parts = parts; G.ready = true; CB130.built++;
}

/* ---------- colour for one coat ---------- */
function paint130(G, C) {
  const out = [], groups = [[], [], []], cBody = catCol111(C, 'body'), cNeck = catCol111(C, 'neck'), cLeg = catCol111(C, 'leg'), cPaw = catCol111(C, 'paw'), cTail = catCol111(C, 'tail'), cHead = catCol111(C, 'head');
  for (const p of G.parts) {
    const n = p.P.length / 3, A = new Float32Array(n * 21);
    for (let v = 0; v < n; v++) {
      const lp = [p.LP[v * 3], p.LP[v * 3 + 1], p.LP[v * 3 + 2]], ln = [p.LN[v * 3], p.LN[v * 3 + 1], p.LN[v * 3 + 2]], tg = p.tag[v]; let c, kind = 0;
      if (tg === 0) c = cBody(lp, ln, 0, 0, p.AL[v]); else if (tg === 1) c = cNeck(lp, ln, 0, 0, p.AL[v]); else if (tg === 2) c = cLeg(lp, ln, 0, 0, -p.AL[v]); else if (tg === 3) c = cPaw(lp, ln, 0, 0, 0); else if (tg === 4) c = cTail(lp, ln, p.U[v], 0, p.AL[v]);
      else if (tg === 5) { const [x, y, z] = lp; c = cHead(lp, ln, 0, 0, 0);
        if (sdE130(x, y, z, [0, -.0102, -.0612], [.0092, .0068, .006]) < 0 && ln[2] < .3) { c = mul111(C.nose, .95 + .1 * noise111(x * 900, y * 900, z * 900)); kind = 3; if (Math.hypot((Math.abs(x) - .0032) / 1.4, y + .0118, (z + .0652) / 1.4) < .0024) c = [.18, .1, .1]; }
        const md = Math.min(sdC130(x, y, z, [0, -.0145, -.064], [0, -.0215, -.0605], 0, 0), sdC130(Math.abs(x), y, z, [0, -.0215, -.0605], [.008, -.0238, -.0565], 0, 0), sdC130(Math.abs(x), y, z, [.008, -.0238, -.0565], [.0145, -.0218, -.0465], 0, 0));
        if (md < .0018) c = mix111(c, [.22, .15, .14], (1 - md / .0018) * .85);
        const ed = Math.min(Math.hypot(x - .0195, y - .006, z + .0385), Math.hypot(x + .0195, y - .006, z + .0385)); if (ed < .0122) c = mix111(c, [.2, .14, .11], .55 * (1 - Math.max(0, ed - .0106) / .0016)); /* thin dark lid rims */
        if (Math.abs(x) > .006 && Math.abs(x) < .021 && y < -.013 && y > -.026 && z < -.044) { const r = Math.round((y + .0165) / -.0023), cc = Math.round((Math.abs(x) - .0105) / .0032); if (r >= 0 && r < 4 && cc >= 0 && cc < 3 && Math.hypot(Math.abs(x) - (.0105 + cc * .0032 + r * .0008), y + .0165 + r * .0023) < .0009) c = mul111(c, .72); } /* whisker roots */
        if (y < -.024 && z < -.03) c = mix111(c, C.white ? C.belly : mix111(C.belly, [1, 1, 1], .3), .5); /* pale chin */ }
      else if (tg === 6) { const [x, y, z] = lp, inner = z < earBowl130(x, y) - .0004 && ln[2] < .2; if (inner) { const fh = noise111(x * 900, y * 300, 1); c = mix111([.86, .62, .6], mix111(C.belly, [1, 1, 1], .2), Math.max(0, Math.min(1, (1 - y / .03) * .8 * fh + .15))); kind = 2; } else c = mix111(C.base, C.stripe, .3 * C.k); }
      else if (tg === 7) { c = mix111(C.belly, [.97, .96, .93], .6); kind = 1; }
      else if (tg === 8) { p.AL[v] = Math.atan2(lp[0], -lp[2]); p.AR[v] = Math.atan2(lp[1], Math.hypot(lp[0], lp[2])); const a = Math.acos(Math.max(-1, Math.min(1, -lp[2] / .0098))), ang = Math.atan2(lp[1], lp[0]);
        if (a < 1.05) { const r = a / 1.05, streak = .85 + .3 * noise111(Math.cos(ang) * 6 + 9, Math.sin(ang) * 6, r * 3); c = mul111(mix111(mix111(C.eye, [.86, .72, .32], .35), C.eye, Math.min(1, r * 1.6)), streak * (r > .86 ? 1 - (r - .86) * 3.2 : 1)); kind = 4; }
        else { c = [.2, .17, .14]; kind = 3; } }
      else if (tg === 9) { const lower = p.U[v] > .5, th = Math.acos(Math.max(-1, Math.min(1, (lower ? -1 : 1) * lp[1] / .0104))); c = th > (lower ? 1.0 : 1.08) ? [.1, .07, .06] : mix111(C.base, C.belly, lower ? .5 : .15); kind = 1; }
      else if (tg === 10) { c = [.008, .008, .008]; kind = 3; }
      else if (tg === 11) { c = [.82, .7, .68]; kind = 3; }
      const o = v * 21; A[o] = p.P[v * 3]; A[o + 1] = p.P[v * 3 + 1]; A[o + 2] = p.P[v * 3 + 2]; A[o + 3] = p.N[v * 3]; A[o + 4] = p.N[v * 3 + 1]; A[o + 5] = p.N[v * 3 + 2];
      A[o + 6] = c[0]; A[o + 7] = c[1]; A[o + 8] = c[2]; A[o + 9] = p.AL[v]; A[o + 10] = p.AR[v]; A[o + 11] = kind;
      for (let q = 0; q < 4; q++) { A[o + 12 + q] = p.BI[v * 4 + q]; A[o + 16 + q] = p.BW[v * 4 + q]; } A[o + 20] = p.FL[v];
    }
    groups[p.name === 'body' ? 0 : p.shell ? 1 : 2].push([A, p.I]);
  }
  /* three buffers: the body, the head with its ears (both with fur shells), and the eyes, lids, whiskers and ear hairs */
  groups.forEach((g, gi) => {
    let nv = 0, ni = 0; for (const [A, I] of g) { nv += A.length / 21; ni += I.length; }
    const AA = new Float32Array(nv * 21), II = new Uint16Array(ni); let ov = 0, oi = 0;
    for (const [A, I] of g) { AA.set(A, ov * 21); for (let q = 0; q < I.length; q++) II[oi + q] = I[q] + ov; ov += A.length / 21; oi += I.length; }
    if (nv > 65535) throw new Error('cat mesh too big: ' + nv);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, AA, gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, II, gl.STATIC_DRAW);
    out.push({ b, ib, n: ni, shell: gi < 2 });
  });
  return out;
}

/* ---------- the shader: the island's fur shader, with the skeleton and the fur shells ---------- */
function prog130() {
  if (CB130.prog || CB130.prog === false) return CB130.prog;
  try {
    if (gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) < CB130.nB * 3 + 24) throw new Error('not enough vertex uniforms');
    const vs = `attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute vec3 aF;attribute vec4 aBi;attribute vec4 aBw;attribute float aL;
uniform mat4 uVP,uModel;uniform vec3 uCam;uniform vec4 uB[${CB130.nB * 3}];uniform float uShell,uSz;uniform vec3 uGrav;
varying vec3 vN,vV,vC,vF,vW,vR;varying float vD,vSh;
vec3 bx(float i,vec4 p){int k=int(i+.5)*3;return vec3(dot(uB[k],p),dot(uB[k+1],p),dot(uB[k+2],p));}
void main(){vec4 p=vec4(aPos,1.),n=vec4(aNor,0.);
vec3 sp=bx(aBi.x,p)*aBw.x+bx(aBi.y,p)*aBw.y+bx(aBi.z,p)*aBw.z+bx(aBi.w,p)*aBw.w;
vec3 sn=bx(aBi.x,n)*aBw.x+bx(aBi.y,n)*aBw.y+bx(aBi.z,n)*aBw.z+bx(aBi.w,n)*aBw.w;
vec4 wp=uModel*vec4(sp,1.);vec3 wn=normalize((uModel*vec4(sn,0.)).xyz+vec3(0.,1e-6,0.));
float L=aL*uShell*uSz;wp.xyz+=wn*L+uGrav*L*uShell;
vR=aPos;vW=wp.xyz;gl_Position=uVP*wp;vN=wn;vV=uCam-wp.xyz;vD=length(vV);vC=aCol;vF=aF;vSh=uShell;}`;
    let fs = FRAG130.replace('varying vec3 vN,vV,vC,vF,vW;varying float vD;', 'varying vec3 vN,vV,vC,vF,vW,vR;varying float vD,vSh;');
    fs = fs.replace('void main(){', 'void main(){if(vSh>0.){if(vF.z>.5)discard;vec3 sg=vR*vec3(720.,760.,700.);vec3 sc=floor(sg);float sr=h21(sc.xy+vec2(17.,3.)+sc.z*vec2(.618,1.732));vec3 sf=fract(sg)-.5;if(sr<vSh*.9||dot(sf,sf)>(1.1-vSh)*(1.1-vSh)*.3)discard;}');
    fs = fs.replace('float ink=smoothstep(.24,.07,facing)*uInk', 'float ink=smoothstep(.24,.07,facing)*uInk*(1.-step(.001,vSh))');
    fs = fs.replace('uniform vec4 uRim,', 'uniform float uDil;uniform vec4 uRim,');
    fs = fs.replace('float ink=smoothstep(.24,.07,facing)', 'if(kind>3.5){float py=vF.y/.92;float pw=.07*uDil*sqrt(max(0.,1.-py*py));c=mix(c,vec3(.008),(1.-smoothstep(pw*.75,pw*1.15+.006,abs(vF.x)))*step(abs(py),1.));}float ink=smoothstep(.24,.07,facing)');
    fs = fs.replace('float stroke=fur*near*', 'float stroke=.3*fur*near*');
    fs = fs.replace('vec3 alb=vC*uColor.rgb*grain', 'vec3 alb=vC*uColor.rgb*(vSh>0.?.94+.14*vSh:.92)*grain');
    if (fs.indexOf('uDil;') < 0 || fs.indexOf('pw*1.15') < 0 || fs.indexOf('step(.001,vSh)') < 0 || fs.indexOf('vSh>0.?') < 0 || fs.indexOf('if(vSh>0.){') < 0) throw new Error('fur shader text changed');
    const pr = mkProg(vs, fs); pr.locB = gl.getUniformLocation(pr.p, 'uB[0]') || gl.getUniformLocation(pr.p, 'uB'); CB130.prog = pr;
  } catch (err) { CB130.err = 'shader: ' + (err && err.message); CB130.prog = false; }
  return CB130.prog;
}
const FRAG130 = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 uColor;uniform vec3 uSkyCol,uSunD,uSunC;uniform float uSkyLevel,uAmb,uSunF,uBL,uShade,uSunUp,uInk,uNight;uniform vec4 uRim,uFlesh,uFlesh2,uPeel;varying vec3 vN,vV,vC,vF,vW;varying float vD;${FOGF}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 n=normalize(vN);vec3 V=normalize(vV);float facing=dot(n,V);if(facing<0.){n=-n;facing=-facing;}
vec3 L=length(uSunD)>.1?normalize(uSunD):normalize(vec3(.4,.8,-.45));float key=uShade*uSunUp;float ndl=dot(n,L);float kind=vF.z;
float fd=dot(vW,uPeel.xyz)+uPeel.w;float fm=uFlesh.a*smoothstep(-.002,.002,fd);float lip=uFlesh.a*(1.-smoothstep(0.,.024,-fd))*step(fd,0.);if(fm>.5)kind=3.;
float fur=1.-step(.5,kind);float near=1.-smoothstep(2.5,9.,vD);
vec2 g=vec2(vF.x*160.,vF.y*100.);vec2 cell=floor(g);float r=h21(cell);vec2 f=fract(g);
float stroke=fur*near*step(.38,r)*smoothstep(0.,.2,f.x)*(1.-smoothstep(.6,1.,f.x))*(1.-smoothstep(.05,.3,abs(f.y-.5+(r-.5)*.5)));
float grain=mix(1.,.94+.12*h21(floor(vec2(vF.x*260.,vF.y*170.))),fur*near);
vec3 alb=vC*uColor.rgb*grain*(1.-stroke*.3)+vC*uColor.rgb*fur*near*.08*step(.95,r)*smoothstep(.3,.0,abs(f.x-.4));
if(uFlesh.a>0.){float mv=.86+.26*sin(vW.x*95.+sin(vW.z*61.+vW.y*40.)*2.4)*sin(vW.y*73.+vW.z*35.);float fas=smoothstep(.9,1.,abs(sin(vW.z*52.+vW.x*21.+sin(vW.y*30.))));float spot=step(.985,h21(floor(vW.xz*260.)));
vec3 fl=mix(uFlesh.rgb*mv,uFlesh2.rgb,fas*uFlesh2.a);fl=mix(fl,vec3(.42,.04,.05),spot*.8);alb=mix(alb,fl,fm);alb=mix(alb,alb*.55+vec3(.06,.05,.05),lip*.85);}
float d=clamp((ndl+.35)/1.35,0.,1.);float s=.46+.54*d*key+.26*(1.-key)*(n.y*.5+.5);
vec3 hemi=mix(vec3(.72,.66,.58),vec3(1.04,1.04,1.07),n.y*.5+.5);
vec3 lit=max(uSkyCol*uSkyLevel*uSunF,vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*uBL;
vec3 H=normalize(L+V);float nh=max(dot(n,H),0.);
float spec=(kind>2.5?pow(nh,110.)*2.2+pow(nh,12.)*.12:kind>.5&&kind<1.5?pow(nh,28.)*.22:pow(nh,9.)*.08*fur)*max(key,.25);
float thru=(kind>1.5&&kind<2.5)?pow(max(0.,dot(-V,L)),2.)*.9*key+max(0.,-ndl)*.35*key:0.;
float edge=pow(1.-facing,2.2);float rimL=edge*(.12+.55*uRim.w)*fur*max(0.,dot(n,normalize(uRim.xyz+vec3(0.,.0001,0.))))+edge*.1*fur*key*max(0.,ndl);
vec3 c=alb*lit*s*hemi*mix(vec3(1.),uSunC,d*key*.6)+lit*spec+alb*lit*thru*vec3(1.,.5,.42)+lit*rimL*mix(vC,vec3(1.),.35);
if(kind>3.5)c+=vec3(.5,.9,.35)*uNight*pow(facing,5.)*1.6;
float ink=smoothstep(.24,.07,facing)*uInk*(kind>2.5?.4:1.);c=mix(c,vec3(.055,.045,.04),ink*.88);
gl_FragColor=vec4(post(c,vD),uColor.a);}`;

/* ---------- drawing ---------- */
const BU130 = new Float32Array(37 * 12);
function catBody130(e, B, Q, t, md, v, dil) {
  if (!CB130.on) return false;
  try {
    if (!CB130.RB) CB130.RB = bones130(pz129({ tb: -1.5708, tc1: 0, tc2: 0, tz: 0, tz1: 0, tz2: 0, sh: 0, efL: 0, efR: 0, ep: 0, etL: 0, etR: 0, wag: 0, arc: 0 }), [], {});
    const C = typeof v === 'string' ? STRAYCAT111[v] : CATCOAT111[v]; if (!C) return false;
    const long = !!C.long, key = long ? 'L' : 'S', G = CB130.geo[key] || (CB130.geo[key] = {});
    if (!G.ready) { /* build a little each frame */
      if (!CB130.job) { CB130.job = build130(long, G); CB130.jobKey = key; }
      if (CB130.jobKey === key) { const t0 = performance.now(); while (performance.now() - t0 < 9) { const r = CB130.job.next(); if (r.done) { CB130.job = null; break; } } }
      else if (CB130.job) { const t0 = performance.now(); while (performance.now() - t0 < 9) { const r = CB130.job.next(); if (r.done) { CB130.job = null; break; } } }
      return false;
    }
    const pr = prog130(); if (!pr) return false;
    const ck = key + ':' + (typeof v === 'string' ? v : 'c' + v), M = CB130.coat[ck] || (CB130.coat[ck] = paint130(G, C));
    /* bones: the pose, the cat's own size, the belly pouch swinging with the stride */
    if (CB130.dbg && CB130.dbg.sh != null) Q = Object.assign({}, Q, { sh: CB130.dbg.sh });
    const c129 = e.c129, sw = c129 ? Math.min(1, c129.sp / .3) : 0, ph = c129 ? c129.ph * 6.2832 : 0;
    const hk = e.young111 ? 1.3 : (e.kind === 'cream' || e.coat111 === 'cream') ? 1.2 : e.male111 ? 1.07 : 1;
    const cur = bones130(Q, [], { hk,  bow: e.kind === 'cream' || e.coat111 === 'cream' ? 1 : 0, dil: dil || 1, pz: Math.sin(ph + 1.2) * .09 * sw, px: Math.sin(ph * 2 + .4) * .05 * sw });
    for (let i = 0; i < 37; i++) { const m = mM(cur[i], inv130(CB130.RB[i])), o = i * 12; BU130[o] = m[0]; BU130[o + 1] = m[4]; BU130[o + 2] = m[8]; BU130[o + 3] = m[12]; BU130[o + 4] = m[1]; BU130[o + 5] = m[5]; BU130[o + 6] = m[9]; BU130[o + 7] = m[13]; BU130[o + 8] = m[2]; BU130[o + 9] = m[6]; BU130[o + 10] = m[10]; BU130[o + 11] = m[14]; }
    /* the program, lit like the old fur */
    const F = HU.frame; if (!F) return false;
    gl.useProgram(pr.p); const a = pr.a; enableAttrs(a.aPos, a.aNor, a.aCol, a.aF, a.aBi, a.aBw, a.aL);
    const sf = sunFrac(Math.floor(e.x), Math.floor(e.y + 1), Math.floor(e.z));
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, F.sk.sc); gl.uniform1f(pr.u.uSkyLevel, F.sk.lvl); gl.uniform1f(pr.u.uAmb, F.amb); gl.uniform1f(pr.u.uSunF, sf); gl.uniform1f(pr.u.uBL, 0);
    if (pr.u.uInk) gl.uniform1f(pr.u.uInk, (S.drawn84 === 'off' || S.drawn84 === false) ? .55 : 1); if (pr.u.uNight) gl.uniform1f(pr.u.uNight, Math.max(0, 1 - skyDay() * 1.6));
    setFogU(pr, F.fogNear, F.fogFar, F.fogCol); try { bodyLightU(pr, e.x, e.z, { vp: mVP, sunF: sf }); } catch (_) { }
    if (pr.u.uFlesh) gl.uniform4f(pr.u.uFlesh, 0, 0, 0, 0);
    gl.uniformMatrix4fv(pr.u.uModel, false, B); gl.uniform4f(pr.u.uColor, 1, 1, 1, 1); if (pr.u.uDil) gl.uniform1f(pr.u.uDil, dil || 1); gl.uniform4fv(pr.locB, BU130);
    const s = Math.hypot(B[0], B[1], B[2]); gl.uniform1f(pr.u.uSz, s); gl.uniform3f(pr.u.uGrav, 0, -.35, 0);
    const cull = gl.isEnabled(gl.CULL_FACE); if (cull) gl.disable(gl.CULL_FACE); /* thin parts (lids, ears, whiskers) are seen from both sides */
    const dist = Math.hypot(e.x - camEx, e.z - camEz), shells = dist > 12 ? 0 : (long ? (dist < 4 ? 6 : 3) : (dist < 4 ? 3 : 1));
    for (const m of M) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      gl.vertexAttribPointer(a.aPos, 3, gl.FLOAT, false, 84, 0); gl.vertexAttribPointer(a.aNor, 3, gl.FLOAT, false, 84, 12); gl.vertexAttribPointer(a.aCol, 3, gl.FLOAT, false, 84, 24); gl.vertexAttribPointer(a.aF, 3, gl.FLOAT, false, 84, 36);
      gl.vertexAttribPointer(a.aBi, 4, gl.FLOAT, false, 84, 48); gl.vertexAttribPointer(a.aBw, 4, gl.FLOAT, false, 84, 64); gl.vertexAttribPointer(a.aL, 1, gl.FLOAT, false, 84, 80);
      gl.uniform1f(pr.u.uShell, 0); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
      if (m.shell) for (let k = 1; k <= shells; k++) { gl.uniform1f(pr.u.uShell, k / shells); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null); if (cull) gl.enable(gl.CULL_FACE);
    furBegin111(e); /* hand the old fur shader back for anything drawn after */
    return true;
  } catch (err) { CB130.err = String(err && err.stack || err).slice(0, 400); CB130.on = false; return false; }
}
window.__catbody130 = { eyecheck: () => { const G = CB130.geo.L; if (!G || !G.ready) return null; const sk = (p, v) => { const q = [0, 0, 0]; for (let j = 0; j < 4; j++) { const b = p.BI[v * 4 + j], w = p.BW[v * 4 + j]; if (!w) continue; const o = b * 12; for (let r = 0; r < 3; r++) q[r] += w * (BU130[o + r * 4] * p.P[v * 3] + BU130[o + r * 4 + 1] * p.P[v * 3 + 1] + BU130[o + r * 4 + 2] * p.P[v * 3 + 2] + BU130[o + r * 4 + 3]); } return q; };
    const eye = G.parts.find(p => p.name === 'eye' && p.sd === 1); let c = [0, 0, 0]; const n = eye.P.length / 3; for (let v = 0; v < n; v++) { const q = sk(eye, v); c = c.map((x, i) => x + q[i] / n); }
    const out = {}; for (const nm of ['eye', 'lidU', 'lidL', 'third']) { const p = G.parts.find(p => p.name === nm && p.sd === 1); let lo = 1e9, hi = 0; for (let v = 0; v < p.P.length / 3; v++) { const q = sk(p, v), d = Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]); lo = Math.min(lo, d); hi = Math.max(hi, d); } out[nm] = [+lo.toFixed(5), +hi.toFixed(5)]; } return out; }, dbg: o => { CB130.dbg = o; }, face: (name, yaw) => { const a = STRAY107.list.find(q => q.K.name === name); if (!a) return false; a.yaw = yaw; if (a.hold111) a.hold111.yaw = yaw; return true; }, boxes: () => { const out = []; for (const [k, G] of Object.entries(CB130.geo)) if (G.ready) for (const p of G.parts) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let v = 0; v < p.P.length / 3; v++) { const q = [0, 0, 0]; for (let j = 0; j < 4; j++) { const b = p.BI[v * 4 + j], w = p.BW[v * 4 + j]; if (!w) continue; const o = b * 12; for (let r = 0; r < 3; r++) q[r] += w * (BU130[o + r * 4] * p.P[v * 3] + BU130[o + r * 4 + 1] * p.P[v * 3 + 1] + BU130[o + r * 4 + 2] * p.P[v * 3 + 2] + BU130[o + r * 4 + 3]); } for (let r = 0; r < 3; r++) { lo[r] = Math.min(lo[r], q[r]); hi[r] = Math.max(hi[r], q[r]); } } out.push(k + ' ' + p.name + ' ' + lo.map(x => x.toFixed(3)) + ' / ' + hi.map(x => x.toFixed(3))); } return out; }, nan: () => Array.from(BU130).map((x, i) => isFinite(x) ? null : i).filter(x => x !== null), bones: () => Array.from({ length: 37 }, (_, i) => Array.from(BU130.slice(i * 12, i * 12 + 12)).map(x => +x.toFixed(3)).join(',')), prebuild: () => { if (!CB130.RB) CB130.RB = bones130(pz129({ tb: -1.5708, tc1: 0, tc2: 0, tz: 0, tz1: 0, tz2: 0, sh: 0, efL: 0, efR: 0, ep: 0, etL: 0, etR: 0, wag: 0, arc: 0 }), [], {}); CB130.job = null; for (const k of ['L', 'S']) { const G = CB130.geo[k] || (CB130.geo[k] = {}); if (!G.ready) for (const _ of build130(k === 'L', G)); } return CB130.built; }, bench: long => { if (!CB130.RB) CB130.RB = bones130(pz129({ tb: -1.5708, tc1: 0, tc2: 0, tz: 0, tz1: 0, tz2: 0, sh: 0, efL: 0, efR: 0, ep: 0, etL: 0, etR: 0, wag: 0, arc: 0 }), [], {}); const G = {}, t0 = performance.now(), it = build130(!!long, G), marks = []; let n = 0, last = t0; for (;;) { const r = it.next(); n++; const now = performance.now(); if (now - last > 300) { marks.push([n, Math.round(now - t0)]); } last = now; if (r.done) break; } return { ms: Math.round(performance.now() - t0), steps: n, marks: marks.slice(0, 20), parts: G.parts.map(p => p.name + ':' + p.P.length / 3 + '/' + p.I.length / 3) }; }, err: () => CB130.err, built: () => CB130.built, on: v => { CB130.on = v !== false; }, geo: () => Object.fromEntries(Object.entries(CB130.geo).map(([k, G]) => [k, G.ready ? G.parts.map(p => p.name + ':' + p.P.length / 3).join(' ') : 'building'])) };
/* ===================== [CAT BODY v1.12.29] END ===================== */
