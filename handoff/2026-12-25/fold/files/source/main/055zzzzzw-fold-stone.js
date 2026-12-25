/* ===================== [FOLD STONE 16] BEGIN · owner claudeB · FOLD16 =====================
   Oren's goat fold (055zzzc) and the bowl he feeds Oswin from. Jessie, 24 Dec 2026: "I want photorealism, not just realism".

   Why: with Oswin and Oren drawn as real people the fold round them read as toys: smooth coloured blocks with chips floating beside them, a
   faceted grey seat, a plastic post, a bright red bowl, a striped cuff for a bandage.
   What it does:
     wall     two faces of broken basalt with rubble between them, each stone set on the lowest open place of the course below, the way the houses'
              walls are laid (055zzzzz7, `block`). Same ring, same height, same gap, so the staging and the lens rules of 055zzzc still hold
     seat     two flat boulders. post: a stripped branch, grey, checked along its length, worn where the rope goes round
     bowl     low, thick, pressed by hand from coils, uneven at the rim, smoked on one side; what is in it is dark and wet, not red paint
     bandage  a strip of soft hide wound round the wrist, blood come through on the bitten side and gone brown at its edge
   How: these props have one shader (031, c117Prog) with a flat colour a corner. A mesh can now say what it is made of by the LENGTH of its normals
   (1 plain, 3 stone, 5 wood, 7 clay or hide, and up to .5 more to give each stone its own piece of the rock); the shader normalises them, so
   where the real light is off nothing changes. The surface is the baked basalt of 055zzzzz, as on the houses.

   Research: docs/LISUNA-DAYS.md section 3 [S] dry stone without mortar, small stones wedged between, two faces with rubble between them, biggest at the bottom;
   a gambuesa wall is double and about a metre high. docs/VILLAGE-REALISM.md [S] the island's rock is dark basalt full of gas holes. [G] every size here, the
   bowl's shape (a plain hand-built bowl; no island people's design is copied) and the bandage.
   Frame rules: built once, the first time each is seen; one draw each, as before; nothing a frame. */
const FOLD16 = { on: true, prog: 0, miss: [], tris: {} };
{
  const h = (a, b, c) => hash81(a | 0, b | 0, c | 0), TAU = Math.PI * 2, unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  /* what a corner is made of goes into the length of its normal */
  const put = (d, p, n, c, m, e) => { const k = 1 + 2 * m + (e || 0); d.push(p[0], p[1], p[2], n[0] * k, n[1] * k, n[2] * k, c[0], c[1], c[2]); };
  /* one stone of 055zzzzz7, turned from that module's ten numbers a corner to the nine of these props */
  function laid(d, x, y, z, a, hw, hh, hd, seed, col, o) {
    const s = { V: [] }; HH.homes16.block(s, x, y, z, a, hw, hh, hd, seed, col, o); const V = s.V;
    for (let i = 0; i < V.length; i += 10) put(d, [V[i], V[i + 1], V[i + 2]], [V[i + 3], V[i + 4], V[i + 5]], [V[i + 6], V[i + 7], V[i + 8]], 1, Math.min(.48, V[i + 9]));
  }
  /* a closed surface from f(u, v), smooth: a boulder, a post, a bowl */
  function skin(d, nu, nv, f, col, m, e) {
    const P = [], N = []; for (let i = 0; i <= nu; i++) { P.push([]); for (let j = 0; j <= nv; j++) P[i].push(f(i / nu, j / nv)); }
    for (let i = 0; i <= nu; i++) { N.push([]); for (let j = 0; j <= nv; j++) { const a = P[Math.max(0, i - 1)][j], b = P[Math.min(nu, i + 1)][j], c = P[i][(j + nv - 1) % nv], g = P[i][(j + 1) % nv]; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [g[0] - c[0], g[1] - c[1], g[2] - c[2]]; N[i].push(unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]])); } }
    /* where the rows close to a point the normal is the middle of the ring beside it */
    for (const [i, k] of [[0, 1], [nu, nu - 1]]) { const m = [0, 0, 0]; for (let j = 0; j < nv; j++) for (let c = 0; c < 3; c++) m[c] += N[k][j][c]; const q = unit(m); for (let j = 0; j <= nv; j++) { const n = N[i][j]; if (Math.hypot(n[0], n[1], n[2]) < .5) N[i][j] = q; } }
    const at = (i, j) => { const c = typeof col === 'function' ? col(P[i][j], i / nu, j / nv, N[i][j]) : col; put(d, P[i][j], N[i][j], c, m, e); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { at(i, j); at(i + 1, j); at(i + 1, j + 1); at(i, j); at(i + 1, j + 1); at(i, j + 1); }
  }
  /* a boulder as it broke: a box gone round, then four flat breaks across it, its edges worn */
  function boulder(d, c, r, yaw, seed, col, nu, nv) {
    const q = k => h(seed, k, 71), sq = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), ca = Math.cos(yaw), sa = Math.sin(yaw), CUT = [];
    for (let i = 0; i < 5; i++) { const a = q(i + 20) * TAU, up = i < 1 ? .92 : (q(i + 30) - .35) * 1.1, w = Math.sqrt(Math.max(.05, 1 - up * up)); CUT.push([Math.cos(a) * w, up, Math.sin(a) * w, i < 1 ? .78 : .74 + q(i + 40) * .24]); }
    skin(d, nu || 10, nv || 16, (u, v) => { const t = u * Math.PI, p = v * TAU, sn = sq(Math.sin(t), .6); let x = sn * sq(Math.cos(p), .62), z = sn * sq(Math.sin(p), .62), y = sq(Math.cos(t), .5); const k = 1 + .06 * Math.sin(x * 2.1 + q(1) * 6 + z * 1.7) + .045 * Math.sin(z * 3.3 + q(2) * 6 - y * 1.9); x *= k; z *= k; y *= 1 + (k - 1) * .6;
      for (const n of CUT) { const o = x * n[0] + y * n[1] + z * n[2] - n[3]; if (o > 0) { x -= n[0] * o * .9; y -= n[1] * o * .9; z -= n[2] * o * .9; } }
      const X = x * r[0], Z = z * r[2]; return [c[0] + X * ca + Z * sa, c[1] + y * r[1], c[2] - X * sa + Z * ca]; }, col, 1, .04 + q(9) * .42);
  }
  const TONE = [[.29, .27, .25], [.33, .3, .27], [.24, .23, .22], [.35, .32, .285], [.27, .245, .225]], RED = [.285, .205, .17];   /* [S] the island's red scoria: one stone in twenty [G] */
  const tone = (s, k, dark) => { const f = h(s, k, 613), b = f < .05 && !dark ? RED : TONE[Math.floor(f * 97) % 5], w = .78 + h(k, s, 614) * .4; return p => { const foot = .82 + .18 * Math.min(1, Math.max(0, p[1] / .3)); return [b[0] * w * foot, b[1] * w * foot, b[2] * w * foot]; }; };
  const R = 2.3, A0 = .36, A1 = TAU - .36, TOP = .99, LOW = -.9;
  /* one face of the wall. out: +1 the side the village sees, -1 the side the goats see */
  function face(d, out, sd) {
    const n = 176, st = (A1 - A0) / n, H = new Float32Array(n).fill(LOW), thick = y => (.31 - .06 * Math.min(1, Math.max(0, y))) - .02, tops = i => TOP - .1 * h(i >> 3, sd, 31) - .03 * h(i, sd, 32); let id = 0;
    for (let guard = 0; guard < 1400; guard++) {
      let i0 = -1, m = 9; for (let i = 0; i < n; i++) if (H[i] < tops(i) - .06 && H[i] < m) { m = H[i]; i0 = i; } if (i0 < 0) break;
      while (i0 > 0 && H[i0 - 1] - m < .035) i0--; let span = 1; while (i0 + span < n && span < 14 && H[i0 + span] - m < .045) span++;
      const w1 = st * (R + out * thick(m)), a = h(id, sd, 21), b = h(sd, id, 22), deep = m < -.28, low = m < .22;   /* the biggest go at the bottom, and nobody sees what is in the ground */
      const want = deep ? .75 + a * .3 : low ? .34 + a * .3 : b < .22 ? .13 + a * .08 : .2 + a * .26; let w = Math.max(1, Math.min(span, Math.round(want / w1))); if (span - w < 2) w = span;
      let base = m; for (let k = 0; k < w; k++) base = Math.max(base, H[i0 + k]);
      let hi = w * w1 < .12 ? .06 + b * .05 : deep ? .44 + b * .12 : low ? .2 + b * .12 : .1 + b * .13; const cap = tops(i0); if (base + hi > cap - .05) hi = Math.max(.05, cap - base + .02);
      for (let k = 0; k < w; k++) H[i0 + k] = base + hi - h(id, k, 24) * .012;
      const am = A0 + (i0 + w / 2) * st, y = base + hi / 2, r = R + out * (thick(y) - .075 + (h(id, 3, sd) - .5) * .05), seed = sd + id * 3; id++;
      laid(d, Math.sin(am) * r, y, Math.cos(am) * r, (out > 0 ? am : am + Math.PI) + (h(id, 4, sd) - .5) * .1, w * w1 / 2 - .003, hi / 2 + .005, .095, seed, tone(seed, id), { jag: .2, bev: .17 });
    }
    return id;
  }
  C117_BUILD.stoneRing16 = d => {
    face(d, 1, 401); face(d, -1, 577);
    /* rubble between the faces, seen from above */
    for (let i = 0, a = A0 + .05; a < A1 - .04; i++) { const r = R + (h(i, 1, 91) - .5) * .27, s = .075 + h(i, 2, 91) * .075; a += s * 1.02 / R;
      boulder6(d, Math.sin(a) * r, .845 + h(i, 3, 91) * .05, Math.cos(a) * r, s, i); }
    /* some of the top stones reach across the wall and hold it together */
    for (let i = 0, a = A0 + .2; a < A1 - .2; i++) { boulder(d, [Math.sin(a) * R, .955 + h(i, 5, 93) * .03, Math.cos(a) * R], [.12 + h(i, 6, 93) * .07, .062 + h(i, 7, 93) * .03, .3 + h(i, 8, 93) * .04], a + (h(i, 9, 93) - .5) * .5, 900 + i, tone(900 + i, 3, 1), 7, 11); a += .17 + h(i, 4, 93) * .42; }
    /* the two ends of the gap: long stones laid through the wall */
    for (const g of [1, -1]) { const a = g > 0 ? A0 : A1, n = g > 0 ? a - Math.PI / 2 : a + Math.PI / 2; let y = LOW;
      for (let i = 0; y < TOP - .06; i++) { let t = y < -.2 ? .36 : .17 + h(i, g + 2, 95) * .13; if (y + t > TOP - .05) t = TOP + .015 - y; const e = a + g * .125, w = .315 - .05 * Math.max(0, y + t / 2);
        laid(d, Math.sin(e) * R, y + t / 2, Math.cos(e) * R, n + (h(i, 7, 95) - .5) * .08, w, t / 2 + .004, .2 + h(i, 8, 95) * .03, 1200 + i * 3 + g, tone(1200 + i, g + 3), { jag: .13, bev: .17 }); y += t; } }
    FOLD16.tris.wall = d.length / 27;
  };
  /* a loose stone, small: few faces */
  function boulder6(d, x, y, z, s, i) { const c = tone(700 + i, 5), yaw = h(i, 11, 91) * 3, q = k => h(i, k, 97), ca = Math.cos(yaw), sa = Math.sin(yaw);
    skin(d, 3, 7, (u, v) => { const t = u * Math.PI, p = v * TAU, sn = Math.pow(Math.sin(t), .7), k = .82 + .36 * h(i * 5 + Math.round(u * 3), Math.round(v * 7) % 7, 98), X = sn * Math.cos(p) * s * (1 + q(1) * .4) * k, Z = sn * Math.sin(p) * s * k; return [x + X * ca + Z * sa, y + Math.cos(t) * s * .62 * k, z - X * sa + Z * ca]; }, c, 1, .04 + q(2) * .42); }
  /* the tethering post, and the two flat stones Oswin sits on: same height as before */
  C117_BUILD.post16 = d => {
    boulder(d, [.01, .12, .3], [.31, .2, .29], .3, 31, tone(31, 2, 1)); boulder(d, [0, .355, .285], [.335, .088, .3], -.2, 47, tone(52, 4, 1));
    const bend = y => [.02 * Math.sin(y * 2.4), .016 * Math.sin(y * 3.1 + 1)];
    skin(d, 18, 12, (u, v) => { const y = Math.min(1.27, -.15 + u * 1.46), p = v * TAU, worn = Math.exp(-(((y - .44) / .05) ** 2)) * .007, knot = .012 * Math.exp(-(((y - .83) / .05) ** 2)) * Math.max(0, Math.cos(p - 1)), top = u > .985 ? .02 : u > .94 ? .86 : 1;
      const r = (.071 - .012 * u - worn + knot + .0025 * Math.sin(p * 3 + y * 2) + .0016 * Math.sin(p * 7 - y * 3)) * top, b = bend(y); return [b[0] + Math.cos(p) * r, y, b[1] + Math.sin(p) * r]; },
      (p, u, v) => { const g = .85 + .3 * h(Math.round(v * 12) % 12, 5, 33), foot = .7 + .3 * Math.min(1, Math.max(0, p[1] / .25)); return [.3 * g * foot, .262 * g * foot, .215 * g * foot]; }, 2, .1);
    /* what is left of the tether: three turns of twisted bark fibre */
    for (let k = 0; k < 3; k++) skin(d, 6, 22, (u, v) => { const p = v * TAU, q = u * TAU, y = .422 + k * .017 + .006 * Math.sin(p + k * 2), b = bend(y), w = .0078 + .0016 * Math.sin(p * 11 + q), r = .064 + .005 + Math.cos(q) * w; return [b[0] + Math.cos(p) * r, y + Math.sin(q) * w, b[1] + Math.sin(p) * r]; }, (p, u, v) => { const g = .8 + .35 * h(Math.round(v * 22) % 22, k, 34); return [.36 * g, .295 * g, .19 * g]; }, 2, .3);
    FOLD16.tris.post = d.length / 27;
  };
  C117_BUILD.bowl16 = d => {
    const PRO = [[.004, .004], [.05, .002], [.072, .01], [.101, .032], [.126, .062], [.142, .09], [.1475, .102], [.143, .1065], [.1345, .102], [.125, .083], [.1, .058], [.02, .05]];
    const rim = (p, u) => 1 + u * (.022 * Math.sin(p * 2 + .6) + .012 * Math.sin(p * 5 + 2) + .007 * Math.sin(p * 9));
    skin(d, PRO.length - 1, 30, (u, v) => { const i = Math.round(u * (PRO.length - 1)), p = v * TAU, q = PRO[i], k = rim(p, Math.min(1, q[0] / .13)); return [Math.cos(p) * q[0] * k, q[1] * (1 + .035 * Math.sin(p * 3 + 1) * Math.min(1, q[1] / .06)), Math.sin(p) * q[0] * k]; },
      (p, u, v) => { const smoke = Math.max(0, Math.cos(v * TAU - 2.2)) * (.35 + .3 * h(Math.round(v * 30) % 30, 1, 41)), g = (.86 + .2 * h(Math.round(v * 30) % 30, Math.round(u * 11), 42)) * (1 - smoke * .75) * (u > .72 ? .7 : 1); return [.285 * g, .172 * g, .115 * g]; }, 3, .2);
    /* what is in it: a thin dark broth and soaked pieces that stand out of it */
    skin(d, 5, 24, (u, v) => { const p = v * TAU, r = u * .1285; return [Math.cos(p) * r, .0835 + .0012 * Math.sin(p * 4 + r * 60), Math.sin(p) * r]; }, (p, u) => [.115 - .03 * u, .03 - .008 * u, .021 - .005 * u], 0);
    for (let i = 0; i < 11; i++) { const a = h(i, 1, 43) * TAU, r = .098 * Math.sqrt(h(i, 2, 43)), s = .017 + h(i, 3, 43) * .015, x = Math.cos(a) * r, z = Math.sin(a) * r, y = .086, sx = 1 + h(i, 4, 43) * .7, yaw = h(i, 5, 43) * 3, ca = Math.cos(yaw), sa = Math.sin(yaw), g = .7 + .6 * h(i, 6, 43);
      skin(d, 5, 9, (u, v) => { const t = u * Math.PI, p = v * TAU, k = 1 + .16 * Math.sin(p * 2 + i) + .1 * Math.sin(p * 3 + t * 4 + i * 2), X = Math.sin(t) * Math.cos(p) * s * sx * k, Z = Math.sin(t) * Math.sin(p) * s * k; return [x + X * ca + Z * sa, y + Math.cos(t) * s * .62 * k, z - X * sa + Z * ca]; }, [.17 * g, .056 * g, .036 * g], 3, .1 + .3 * h(i, 7, 43)); }
    FOLD16.tris.bowl = d.length / 27;
  };
  /* the strip round Oren's bitten wrist: hide, wound three times with each turn over the last, the end tucked in */
  C117_BUILD.band16 = d => {
    const turns = 3.6, L = .142, w = .062;
    const blood = (x, y, z) => { const a = Math.atan2(z, x), q = Math.exp(-(((a + 1.75) / .85) ** 2) - (((y - .045) / .037) ** 2)); return q * (.8 + .5 * h(Math.round(a * 9), Math.round(y * 160), 52)); };
    skin(d, 4, 96, (u, v) => { const p = v * turns * TAU, k = v * (1 - w / L), y0 = -.02 + k * L, end = Math.min(1, v / .1) * Math.min(1, (1 - v) / .1), tip = .08 + .92 * end * (2 - end), y = v < .5 ? y0 + u * w * tip : y0 + w * (1 - tip) * .3 + u * w * tip, up = (y + .02) / .14, lap = .0016 * (v * turns) + .0022 * Math.sin(Math.PI * u) + .0011 * Math.sin(p * 4.3 + u * 5), r = .0605 + .0065 * up + lap + (u < .01 || u > .99 ? -.0016 : 0); return [Math.cos(p) * r, y + .003 * Math.sin(p * 2 + 1), Math.sin(p) * r]; },
      (p, u, v) => { const g = (.84 + .22 * h(Math.round(v * 96), Math.round(u * 4), 51)) * (u < .01 || u > .99 ? .66 : 1), b = Math.min(1, blood(p[0], p[1], p[2])), edge = b > .12 && b < .45 ? .45 : 0, c = [.44 * g, .345 * g, .235 * g]; const k = Math.min(1, b * 1.5); return [c[0] * (1 - k) + (.17 - edge * .09) * k, c[1] * (1 - k) + (.035 + edge * .02) * k, c[2] * (1 - k) + .024 * k]; }, 3, .15);
    FOLD16.tris.band = d.length / 27;
  };
  /* ---------- the surface ---------- */
  const WORDS = `
varying vec2 vMk;vec3 gM=vec3(0.);
/* a stripped branch: grey, checked along its length */
vec3 skWood(SFQ vec3 w,vec3 N,vec3 C){vec3 a=sfW(N);vec4 x=sfR(vec2(w.z*2.6,w.y*.34)),z=sfR(vec2(w.x*2.6+.3,w.y*.34)),y=sfR(w.xz*1.8);vec4 t=x*a.x+z*a.z+y*a.y;
 vec3 b=vec3(0.,(x.g*2.-1.)*.2,x.r*2.-1.)*a.x+vec3(z.r*2.-1.,(z.g*2.-1.)*.2,0.)*a.z+vec3(y.r*2.-1.,0.,y.g*2.-1.)*a.y;gSk=C*mix(.42,1.45,smoothstep(.15,.75,t.b))*mix(.55,1.,t.a);gSkO=mix(.5,1.,t.a);return normalize(N+b*.6);}
/* clay pressed by hand, and soft hide: grain, small hollows, no pattern */
vec3 skClay(SFQ vec3 w,vec3 N,vec3 C){vec3 a=sfW(N);vec4 x=sfS(w.zy*3.1),y=sfS(w.xz*3.1),z=sfS(w.xy*3.1),t=x*a.x+y*a.y+z*a.z;
 vec3 b=vec3(0.,x.g*2.-1.,x.r*2.-1.)*a.x+vec3(y.r*2.-1.,0.,y.g*2.-1.)*a.y+vec3(z.r*2.-1.,z.g*2.-1.,0.)*a.z;gSk=C*(.72+.6*t.b);gSkO=mix(.7,1.,t.a);return normalize(N+b*.28);}
`;
  function dress(r, vs, fs) {
    if (vs.indexOf('attribute vec3 aCol;') < 0 || vs.indexOf('vC=aCol;') < 0 || fs.indexOf('uTint') < 0 || fs.indexOf('vec3 b=vC*uTint;') < 0) return r;
    let v = r.vs, f = r.fs; const flip = 'if(dot(n116,V116)<0.)n116=-n116;', m = /void\s+main\s*\(\s*\)\s*\{/.exec(f), hem = 'vec3 hem116=mix(uL116G,uL116F,up116);', amb = 'L116P=l116pts(vL116W,n116);';
    for (const [t, a, k] of [[v, 'vC=aCol;', 'corner'], [f, flip, 'surface'], [f, hem, 'open sky'], [f, amb, 'shade'], [f, 'vec3 b=vC*uTint;', 'colour']]) if (t.indexOf(a) < 0) { FOLD16.miss.push(k); return r; }
    if (!m) { FOLD16.miss.push('main'); return r; }
    v = v.replace(/void\s+main\s*\(\s*\)\s*\{/, x => 'varying vec2 vMk;' + x).replace('vC=aCol;', 'vC=aCol;{float mk=length(aNor),mn=floor((mk-.9)*.5);vMk=vec2(mn,mk-1.-2.*mn);}');
    f = f.slice(0, m.index) + surf16Lib() + SKIN16_WORDS + WORDS + f.slice(m.index);
    f = f.replace(flip, () => flip + 'if(vMk.x>.5){SFQ vec3 wM=vL116W+vec3(vMk.y*71.,vMk.y*37.,vMk.y*53.);if(vMk.x<1.5)n116=skStone(wM,n116,vC,.8,.95,0.);else if(vMk.x<2.5)n116=skWood(wM,n116,vC);else n116=skClay(wM,n116,vC);}')
      .replace(hem, () => 'vec3 hem116=mix(uL116G,uL116F,up116)*gSkO;').replace(amb, () => 'L116A*=gSkO;' + amb).replace('vec3 b=vC*uTint;', () => 'vec3 b=(vMk.x>.5&&uL116On>.5?gSk:vC)*uTint;');
    FOLD16.prog++; return { vs: v, fs: f };
  }
  if (typeof l116Patch === 'function' && typeof surf16Lib === 'function' && typeof SKIN16_WORDS === 'string') { const old = l116Patch; l116Patch = function (vs, fs) { const r = old.apply(this, arguments); if (!r || !r.fs || !FOLD16.on) return r; try { return dress(r, vs, fs); } catch (e) { FOLD16.miss.push('error ' + String(e && e.message || e).slice(0, 120)); return r; } }; }
}
window.FOLD16 = FOLD16;
/* ===================== [FOLD STONE 16] END ===================== */
