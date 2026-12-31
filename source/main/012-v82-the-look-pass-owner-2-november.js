/* ===================== v82: THE LOOK PASS (owner, 2 November) =====================
   The owner made reference images with her own image tool (docs/reference/01 to 08) and asked
   for the island to match them before the clothes. The story stays exactly as it is: the images
   set only how things look (owner: "Keep the story these are just references!").
   Her calls: tall grassy domes (01, 02), round rooms with two posts under a cone of rafters (02),
   the back and forth grinding stone only (02), look pass first, then clothes.
   What this module adds, all outside the protected files:
   1. a small mesh kit with colour on every vertex (noise, lumps, tubes, blades);
   2. an instanced pass for those meshes (trees, ground cover), same light as the other instanced things;
   3. the dragon trees and the old tree (refs 01, 02), island pines with long needle tufts;
   4. ground cover: lichen basalt, glossy shrubs with white flowers, yellow broom, ferns, grass tufts, wildflowers;
   5. the round house (voxels for collision and rooms), a new outside skin (big lichen field stone,
      lintel, stepping stones, a tall living dome, banked earth, baskets, nets and pots at the door)
      and a firelit inside drawn in its own pass (ochre band with triangles, posts, rafters, mats, skins, pots);
   6. the grinding stone and its push and pull;
   7. a wattle goat pen at Sela's hearth, the herd kept in it when Oren is not out with them;
   8. the ash wolf and ember lizard redrawn from refs 03 to 06.
   Reuses: hash81, ell81, STONE81, IC81, ROUND81, islStructure81, rebuildHouse81 layout rules, valeSkins63/hsMesh
   (jsFT, jsCV, js9h), ibAdd/IB/ibFlush lighting (js9p), treeModel/treeLOD/treeFallStart (jsA2, jsB7),
   drawHouses (js9h), the sculpted animal renderer (jsFH, jsCK), herdTick81 and brain72 (jsFT, jsFG). */

/* ---------- 1. the kit ---------- */
const V82 = { pen: null };
const mix82 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scl82 = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
const cross82 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm82 = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function vn82(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = x - xi, v = y - yi, w = z - zi, s = t => t * t * (3 - 2 * t), a = s(u), b = s(v), c = s(w);
  const H = (i, j, k) => hash81(xi + i + 1013, yi + j + 2029, zi + k + 3037), L = (p, q, t) => p + (q - p) * t;
  return L(L(L(H(0, 0, 0), H(1, 0, 0), a), L(H(0, 1, 0), H(1, 1, 0), a), b), L(L(H(0, 0, 1), H(1, 0, 1), a), L(H(0, 1, 1), H(1, 1, 1), a), b), c);
}
const fbm82 = (x, y, z) => vn82(x, y, z) * .6 + vn82(x * 2.1 + 5.3, y * 2.1, z * 2.1) * .3 + vn82(x * 4.3, y * 4.3 + 9.1, z * 4.3) * .1;
/* A sink takes vertices (position, normal, colour) and writes the layout its pass needs. */
function sink82(kind, light) {
  const V = [];
  if (kind === 'ib') return { V, v(x, y, z, nx, ny, nz, c) { V.push(x, y, z, nx, ny, nz, c[0], c[1], c[2]); } };
  if (kind === 'hs') return { V, v(x, y, z, nx, ny, nz, c) { V.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], 0); } };
  return { V, v(x, y, z, nx, ny, nz, c) { const L = light(x, y, z, nx, ny, nz, c); V.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], L[0], L[1], L[2]); } };
}
/* A rough ellipsoid: smooth noise shapes it, every vertex gets its own colour. */
function lump82(s, o) {
  const S = o.seg || 10, R = o.ring || 6, cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), sd = o.seed || 0, ro = o.rough || 0, G = [];
  for (let r = 0; r <= R; r++) {
    const th = r / R * Math.PI, row = [];
    for (let k = 0; k < S; k++) {
      const ph = k / S * 6.2832, sq = o.sq || 1, f = q => sq === 1 ? q : Math.sign(q) * Math.pow(Math.abs(q), sq);
      const nx = f(Math.sin(th) * Math.cos(ph)), ny = f(Math.cos(th)), nz = f(Math.sin(th) * Math.sin(ph));
      const j = 1 + (ro ? (fbm82(nx * 1.6 + sd, ny * 1.6 + sd * .37, nz * 1.6 - sd) - .5) * 2 * ro : 0);
      let ly = ny * o.ry * j; const fl = o.flat || 0; if (fl && ly < -o.ry * fl) ly = -o.ry * fl + (ly + o.ry * fl) * .12;
      const lx = nx * o.rx * j, lz = nz * o.rz * j;
      row.push([o.x + lx * cy + lz * sy, o.y + ly, o.z - lx * sy + lz * cy]);
    }
    G.push(row);
  }
  const N = [], Cc = [];
  for (let r = 0; r <= R; r++) {
    const nr = [], cr = [];
    for (let k = 0; k < S; k++) {
      const a = G[r][(k + 1) % S], b = G[r][(k + S - 1) % S], c = G[Math.min(R, r + 1)][k], d = G[Math.max(0, r - 1)][k], p = G[r][k];
      let n = cross82([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [c[0] - d[0], c[1] - d[1], c[2] - d[2]]);
      if (n[0] * (p[0] - o.x) + n[1] * (p[1] - o.y) + n[2] * (p[2] - o.z) < 0) n = [-n[0], -n[1], -n[2]];
      n = Math.hypot(n[0], n[1], n[2]) < 1e-9 ? [0, r === 0 ? 1 : -1, 0] : nrm82(n);
      nr.push(n); cr.push(o.col(p, n));
    }
    N.push(nr); Cc.push(cr);
  }
  for (let r = 0; r < R; r++) for (let k = 0; k < S; k++) {
    const k2 = (k + 1) % S;
    for (const [i, j] of [[r, k], [r + 1, k], [r + 1, k2], [r, k], [r + 1, k2], [r, k2]]) { const p = G[i][j], n = N[i][j]; s.v(p[0], p[1], p[2], n[0], n[1], n[2], Cc[i][j]); }
  }
}
/* A tube along a path of {p, r}: branches, trunks, posts, rafters, horns. */
function tube82(s, pts, o) {
  const S = o.seg || 8, n = pts.length; if (n < 2) return;
  const P = pts.map(q => q.p), T = [];
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; T.push(nrm82([b[0] - a[0], b[1] - a[1], b[2] - a[2]])); }
  let nv = nrm82(cross82(T[0], Math.abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
  const R = [];
  for (let i = 0; i < n; i++) {
    if (i) { const t = T[i], d = nv[0] * t[0] + nv[1] * t[1] + nv[2] * t[2]; nv = nrm82([nv[0] - t[0] * d, nv[1] - t[1] * d, nv[2] - t[2] * d]); }
    const bv = cross82(T[i], nv), row = [];
    for (let k = 0; k <= S; k++) {
      const a = k / S * 6.2832, ca = Math.cos(a), sa = Math.sin(a), r = pts[i].r * (o.rf ? o.rf(a, i / (n - 1)) : 1);
      const dir = [nv[0] * ca + bv[0] * sa, nv[1] * ca + bv[1] * sa, nv[2] * ca + bv[2] * sa], p = [P[i][0] + dir[0] * r, P[i][1] + dir[1] * r, P[i][2] + dir[2] * r];
      row.push([p, dir, o.col(p, dir, i / (n - 1), a)]);
    }
    R.push(row);
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < S; k++) for (const q of [R[i][k], R[i + 1][k], R[i + 1][k + 1], R[i][k], R[i + 1][k + 1], R[i][k + 1]]) s.v(q[0][0], q[0][1], q[0][2], q[1][0], q[1][1], q[1][2], q[2]);
  if (o.cap) { const i = n - 1, c = P[i], t = T[i]; for (let k = 0; k < S; k++) for (const q of [[c, R[i][k][2]], [R[i][k][0], R[i][k][2]], [R[i][k + 1][0], R[i][k][2]]]) s.v(q[0][0], q[0][1], q[0][2], t[0], t[1], t[2], q[1]); }
}
/* A leaf, needle or grass blade: tapers to its tip, sags under its own weight. */
function blade82(s, o) {
  const n = o.seg || 3; let side = cross82(o.d, [0, 1, 0]); side = Math.hypot(side[0], side[1], side[2]) < .02 ? [1, 0, 0] : nrm82(side);
  if (o.roll) { const c = Math.cos(o.roll), sn = Math.sin(o.roll), up = cross82(side, o.d); side = nrm82([side[0] * c + up[0] * sn, side[1] * c + up[1] * sn, side[2] * c + up[2] * sn]); }
  const pts = [];
  for (let j = 0; j <= n; j++) {
    const t = j / n, w = o.w * (o.shape === 'sword' ? Math.sin(Math.PI * (.14 + .86 * t)) : o.shape === 'leaf' ? Math.sin(Math.PI * t) * 1.1 : 1 - t);
    pts.push([o.p[0] + o.d[0] * o.len * t, o.p[1] + o.d[1] * o.len * t - (o.droop || 0) * o.len * t * t, o.p[2] + o.d[2] * o.len * t, Math.max(0, w), t]);
  }
  const up = o.upN ?? .55;
  for (let j = 0; j < n; j++) {
    const a = pts[j], b = pts[j + 1], tg = nrm82([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    let nn = nrm82(cross82(side, tg)); if (nn[1] < 0) nn = [-nn[0], -nn[1], -nn[2]]; nn = nrm82([nn[0], nn[1] + up, nn[2]]);
    const ca = o.cf ? o.cf(a[4]) : mix82(o.c0, o.c1, a[4]), cb = o.cf ? o.cf(b[4]) : mix82(o.c0, o.c1, b[4]);
    const L = (q, f) => [q[0] - side[0] * q[3] * f, q[1] - side[1] * q[3] * f, q[2] - side[2] * q[3] * f];
    const aL = L(a, 1), aR = L(a, -1), bL = L(b, 1), bR = L(b, -1);
    const V = (p, c) => s.v(p[0], p[1], p[2], nn[0], nn[1], nn[2], c);
    if (b[3] < 1e-4) { V(aL, ca); V(aR, ca); V([b[0], b[1], b[2]], cb); }
    else { V(aL, ca); V(aR, ca); V(bR, cb); V(aL, ca); V(bR, cb); V(bL, cb); }
  }
}
/* The colours of the island's stone: dark basalt, pale grey green crust lichen on top, orange spots. */
const BASALT82 = [[.3, .28, .26], [.35, .32, .29], [.25, .24, .23], [.38, .34, .3], [.32, .28, .25], [.28, .27, .26]];
function stoneCol82(base, seed, lichen) {
  const li0 = lichen ?? 1;
  return (p, n) => {
    const nz = fbm82(p[0] * 1.4 + seed, p[1] * 1.4, p[2] * 1.4 - seed); let c = scl82(base, .8 + nz * .34);
    const li = fbm82(p[0] * 2.3 + 17 + seed, p[1] * 2.3 + seed, p[2] * 2.3 - 5), top = Math.max(0, n[1]);
    if (li0 && li > .56 - top * .14) c = mix82(c, top > .4 ? [.66, .68, .5] : [.55, .58, .46], Math.min(1, (li - .56 + top * .14) * 4) * .85 * li0);
    const sp = vn82(p[0] * 7.5 + seed, p[1] * 7.5, p[2] * 7.5); if (li0 && sp > .76) c = mix82(c, [.78, .56, .18], Math.min(1, (sp - .76) * 5) * .8 * li0);
    const pore = vn82(p[0] * 14 - seed, p[1] * 14, p[2] * 14); if (pore < .1) c = scl82(c, .7);
    if (n[1] < -.25) c = scl82(c, .72);
    return c;
  };
}
/* ---------- 2. the instanced pass for meshes with colour on every vertex ---------- */
const IB82 = { prog: null, buf: null, M: {}, q: {}, st: { inst: 0, verts: 0 } };
function ib82Def(name, build, o) { IB82.M[name] = Object.assign({ build, buf: null, n: 0, sway: 0, H: 1, yaw: false }, o || {}); }
function ib82Mesh(name) {
  const m = IB82.M[name]; if (m.buf) return m;
  const s = sink82('ib'); m.build(s); const V = s.V; m.n = V.length / 9;
  m.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); GLMEM16.points(gl, V, 9, 'f3 n3 u3', gl.STATIC_DRAW);
  /* The graphics chip has it now. Every mesh also stayed here whole, 40 MB of them on a phone, for three places that ask where its corners are (055zzzzg, 055zzzzzi, 055zzzzzz4):
     the corners alone, in two bytes a number, are a sixth of that. A corner: m.P[i], m.P[i + 1], m.P[i + 2], each times m.k. */
  let k = 1e-6; for (let i = 0; i < V.length; i += 9) k = Math.max(k, Math.abs(V[i]), Math.abs(V[i + 1]), Math.abs(V[i + 2]));
  m.k = k / 32767; m.P = new Int16Array(m.n * 3); for (let i = 0, o = 0; i < V.length; i += 9) { m.P[o++] = Math.round(V[i] / m.k); m.P[o++] = Math.round(V[i + 1] / m.k); m.P[o++] = Math.round(V[i + 2] / m.k); }
  return m;
}
function ib82Add(name, x, y, z, yaw, sx, sy, sz, r, g, b, sun, bl) {
  const w = IB82.swept; if (w && w.on && (x - w.x) * (x - w.x) + (z - w.z) * (z - w.z) < w.r2) return;   /* ground people have cleared to sit on (055zzzzzw): nothing grows up through it */
  let q = IB82.q[name]; if (!q) q = IB82.q[name] = { n: 0, d: new Float32Array(12 * 128) };
  if ((q.n + 1) * 12 > q.d.length) { const d = new Float32Array(q.d.length * 2); d.set(q.d); q.d = d; }
  const d = q.d, o = q.n * 12; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = yaw; d[o + 4] = sx; d[o + 5] = sy; d[o + 6] = sz; d[o + 7] = sun; d[o + 8] = r; d[o + 9] = g; d[o + 10] = b; d[o + 11] = bl; q.n++;
}
function ib82Prog() {
  if (IB82.prog) return IB82.prog;
  IB82.prog = mkProg(`precision mediump float;attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;uniform mat4 uVP;uniform vec3 uCam,uLkF;uniform float uTime,uSway,uShW;uniform vec4 uSun,uHt;uniform vec4 uLife11,uLifeB,uLifeC,uLifeD;uniform vec3 uIsl11;uniform float uHn11;varying vec3 vC;varying float vS,vD,vSun,vBl;varying vec2 vShU;varying vec3 vMp,vOn;varying vec2 vAt;varying float vLf,vHt,vGr;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 q=aPos*iB.xyz;float h=max(q.y,0.);float fq=max(uLife11.x,.12);float gustAmt=max(uLife11.y,0.);float stiff=clamp(uLife11.z,.4,5.2);float damp=clamp(uLife11.w,.12,1.25);float flutter=uLifeB.x;float recoil=clamp(uLifeB.y,0.,1.25);float leafK=uLifeB.z;float ph=uLifeB.w;float amp=uLifeC.x*max(iB.y,.12);float kind=uLifeC.y;float qv=clamp(uLifeC.z,0.,2.);float inst=fract(sin(iA.x*12.9898+iA.z*78.233)*43758.5453);q.x+=(inst-.5)*uLifeD.x*h;float rad=length(aPos.xz);float radN=clamp(rad/1.55,0.,1.7);float twA=0.;if(kind>2.5&&kind<3.5)twA=sin(uTime*1.15*fq+rad*2.2+ph)*recoil*radN*(.12+.16*step(.5,qv));float ct=cos(twA),st=sin(twA);float qx=ct*q.x+st*q.z;float qz=-st*q.x+ct*q.z;q.x=qx;q.z=qz;vec3 wp=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+iA.xyz;float u=clamp(h/max(uHn11*max(iB.y,.05),.05),0.,1.4);float gA=sin(dot(iA.xz,vec2(.11,.07))-uTime*.8*fq+ph);float gB=sin(dot(iA.xz,vec2(-.055,.13))-uTime*1.36*fq+ph*1.6);float gC=sin(dot(iA.xz,vec2(.04,-.08))-uTime*.46*fq);float gust=smoothstep(-.32,1.,gA*.6+gB*.28+gC*.12);float grn=smoothstep(.012,.1,aCol.g-max(aCol.r*.92,aCol.b));float trunk=pow(max(u,.001),stiff)*sin(uTime*.5*fq+ph+iA.x*.06);float branch=pow(max(u,.001),max(stiff*.56,.8))*radN*sin(uTime*1.08*fq+rad*1.7+ph+1.1);float twig=pow(max(u,.1),max(stiff*.38,.65))*sin(uTime*2.05*fq+aPos.x*3.4+aPos.z*2.6+ph);float leaf=sin(uTime*(4.5+fq*2.)+aPos.x*12.+aPos.z*8.+ph)*grn;float leaf2=qv>.5?sin(uTime*8.2+aPos.y*13.+rad*5.+ph)*grn:0.;float flex=(trunk*.4+branch*damp+twig*damp*(qv>.5?.3:.08))*(.3+gust*gustAmt);flex*=mix(1.,.45+.98*gust,recoil);vec2 wd=vec2(-.72,.68);wp.xz+=wd*(flex*amp+(leaf+.42*leaf2)*flutter*leafK*(.35+gust))+vec2(wd.y,-wd.x)*flex*amp*.16;wp.y-=abs(flex)*amp*recoil*.15*u;vGr=grn;vHt=u;vMp=aPos;vOn=aNor;vAt=iA.xz;vLf=0.;
if(uHt.x>0.){vec2 to=uCam.xz-iA.xz;float dl=length(to)+.001;float seen=dot(normalize(iA.xyz+vec3(0.,2.,0.)-uCam),uLkF);float lean=uHt.x*smoothstep(.86,.3,seen)*smoothstep(46.,8.,dl);float tw=step(.9,fract(sin(floor(uTime*2.3+iA.x*1.7)*12.9898+iA.z*.31)*43758.5453));wp.xz+=to/dl*h*h*.022*lean+vec2(.7,.45)*h*h*.012*tw*uHt.x*sin(uTime*31.+iA.x);}
if(uHt.z>0.){float fl=1.-clamp(aPos.y,0.,1.);wp.xz+=vec2(.55,.35)*uHt.z*fl*sin(uTime*1.9+iA.x*2.3+iA.z*1.7)*.35+vec2(-.3,.5)*uHt.z*fl*sin(uTime*3.7+iA.z*1.3)*.12;}
vec3 nq=aNor/max(abs(iB.xyz),vec3(.001));vec3 n=normalize(vec3(c*nq.x+s*nq.z,nq.y,-s*nq.x+c*nq.z));vec3 V=uCam-wp;if(dot(n,V)<0.)n=-n;
float sk=max(dot(n,length(uSun.xyz)>.1?uSun.xyz:normalize(vec3(.5,.7,.35))),0.);vS=mix(clamp(.64+.22*n.y+.22*max(dot(n,normalize(vec3(.5,.7,.35))),0.),.42,1.12),clamp(.56+.16*n.y+.44*sk,.38,1.16),clamp(uSun.w,0.,1.));vD=length(V);vC=aCol*iC.rgb;
// Keep the species palette. Shade inner foliage and lift exposed tips,
// using normalized plant height so young and mature meshes agree.
float crown=smoothstep(.16,.92,u);
float exposure=crown*(.52+.48*sk);
vC*=mix(vec3(1.),mix(vec3(.87,.91,.95),vec3(1.11,1.065,1.),exposure),
        grn*step(.5,kind)*smoothstep(0.,.85,uSun.w));
vSun=iB.w;vBl=iC.w;vShU=wp.xz*uShW;vec3 sd=length(uSun.xyz)>.1?normalize(uSun.xyz):normalize(vec3(.45,.75,.35));vLf=vGr*pow(max(dot(normalize(uCam-wp),sd),0.),1.15);gl_Position=uVP*vec4(wp,1.);}`,
`precision mediump float;uniform vec3 uSkyCol,uPal9,uIsl11;uniform float uSkyLevel,uAmb,uShK;uniform sampler2D uShM;uniform vec4 uLifeC,uLifeD;varying vec3 vC;varying float vS,vD,vSun,vBl;varying vec2 vShU;varying vec3 vMp,vOn;varying vec2 vAt;varying float vLf,vHt,vGr;${FOGF}
void main(){float shv=uShK>0.?texture2D(uShM,vShU).r*uShK:0.;vec3 lit=(max(uSkyCol*uSkyLevel*vSun*(1.-shv),vec3(.80,.88,1.)*uAmb*(1.-shv*.35))+vec3(1.,.74,.44)*vBl)*vS;float qv=clamp(uLifeC.z,0.,2.);float kind=uLifeC.y;float age=clamp(uLifeC.w,0.,1.);float grn=clamp(vGr,0.,1.);float leaf=clamp(vLf,0.,1.);vec3 col=vC*lit;float lv=fract(sin(dot(floor(vMp*5.3),vec3(12.9898,78.233,37.719))+vAt.x*.37+vAt.y*.11)*43758.5453);col*=mix(1.,.8+.38*lv,grn);col=mix(col,col*vec3(1.1,1.04,.78),grn*smoothstep(.6,1.,lv)*.45);col=mix(col,col*vec3(.86,1.,1.06),grn*smoothstep(.35,0.,lv)*.35);float rr=length(vMp.xz);float inw=rr>.05?-dot(normalize(vOn.xz+vec2(.0001)),vMp.xz/rr):0.;col*=1.-grn*smoothstep(-.1,.8,inw)*.28;
// Transmitted light follows the sky and canopy shade, including after dusk.
vec3 leafLight=clamp(uSkyCol*uSkyLevel*vSun*(1.-shv),0.,1.);
col+=leafLight*leaf*(vec3(.22,.5,.16)*uLifeD.y+
    vec3(.72,.8,.55)*smoothstep(.42,.9,1.-vS)*uLifeD.z);
// Cooler undersides and warm, dusty upper surfaces, tied to the existing leaf normals.
col*=mix(vec3(1.),mix(vec3(.76,.87,.94),vec3(.97,.94,.84),clamp(vOn.y*.6+.44,0.,1.)),grn);
float ao=grn*(1.-clamp(vOn.y,0.,1.))*smoothstep(.12,.82,vHt);col*=1.-ao*(qv<.5?.15:.42);float foot=(1.-grn)*smoothstep(.5,0.,vMp.y);col*=1.-foot*(qv<.5?.2:.5);if(qv>=.5){float a=atan(vOn.z,vOn.x);float ink=0.;vec3 inkC=vec3(.1,.07,.04);if(kind>0.5&&kind<1.5&&grn<.45){float fi=abs(fract(a*.9+vMp.y*.34)-.5);ink=smoothstep(.15,.02,fi);col=mix(col,col*vec3(1.2,.52,.32),.32*(1.-ink));inkC=vec3(.32,.07,.04);}else if(kind>1.5&&kind<2.5){if(grn<.4){float ring=smoothstep(.08,0.,abs(fract(vMp.y*1.65)-.5)-.4);float scar=smoothstep(.2,.03,length(vec2(fract(vMp.y*.5+a*.15)-.3,fract(a*1.2)-.5)));ink=max(ring,scar*.7);}else ink=smoothstep(.16,.02,abs(fract(vMp.y*2.4+a)-.5)-.34);}else if(kind>2.5&&kind<3.5){if(grn<.4){float e=min(abs(fract(a*1.75+vMp.y*2.8)-.5),abs(fract(a*1.75-vMp.y*2.8)-.5));ink=smoothstep(.11,.015,e);}else ink=smoothstep(.18,.02,abs(fract(a*5.+vMp.y*1.2)-.5)-.38);}else if(grn>.4&&((kind>3.5&&kind<4.5)||(kind>6.5&&kind<8.5))){ink=max(smoothstep(.15,.02,abs(fract(vMp.x*3.6+vMp.z*2.8+vMp.y*1.4)-.5)-.36),smoothstep(.07,.015,abs(fract(vMp.x*8.+vMp.z*6.5)-.5)-.46)*(qv>1.2?.75:.4));}else if(kind>4.5&&kind<5.5&&grn>.3){ink=smoothstep(.055,.008,abs(fract(vMp.x*13.+vMp.z*10.+vMp.y*5.)-.5)-.47);}else if(kind>5.5&&kind<6.5){ink=smoothstep(.13,.02,abs(fract(a*.6366)-.5));if(qv>1.2)ink=max(ink,.55*smoothstep(.045,0.,abs(fract(vMp.y*7.+a)-.5)-.47));}col=mix(col,inkC,ink*.7);if((kind>3.5&&kind<5.5)&&uIsl11.z>1.){vec2 rel=(vAt-uIsl11.xy)/uIsl11.z;float belt=smoothstep(-.08,.42,dot(rel,vec2(.707,-.707)));float moss=belt*smoothstep(.3,.85,age)*(1.-grn);col=mix(col,col*vec3(.45,.72,.38),moss*.62);col+=vec3(.62,.74,.6)*moss*(qv>1.2?.34:.2)*(1.-vS);}}col=mix(col,col*uPal9,.12*(qv<.5?.45:1.)*clamp(uLifeD.w,0.,1.));col*=mix(1.,.62+.2*grn,age*(1.-grn)*.85);gl_FragColor=vec4(post(col,vD),1.);}`);
  IB82.buf = gl.createBuffer(); return IB82.prog;
}
function ib82Flush(sk, amb, fogNear, fogFar, fogCol) {
  let any = false; for (const k in IB82.q) if (IB82.q[k].n) { any = true; break; }
  if (!any || !IB.ext) return;
  const pr = ib82Prog(), ext = IB.ext, A = pr.a, wind = typeof windNow === 'function' ? windNow() : .4;
  gl.useProgram(pr.p); enableAttrs(A.aPos, A.aNor, A.aCol, A.iA, A.iB, A.iC);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb);
  setFogU(pr, fogNear, fogFar, fogCol); gl.uniform1f(pr.u.uTime, (performance.now() / 1000) % 600); gl.disable(gl.CULL_FACE);
  /* v83.3: rocks, plants and props receive the island sun shadow map (jsB4) */
  const shk831 = typeof shadowK831 === 'function' ? shadowK831() : 0; if (pr.u.uShM) { gl.uniform1i(pr.u.uShM, 1); gl.uniform1f(pr.u.uShW, 1 / SX); if (shk831) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, SHD.tex); gl.activeTexture(gl.TEXTURE0); } }
  for (const k in IB82.q) {
    const q = IB82.q[k]; if (!q.n) continue; const M = ib82Mesh(k);
    gl.uniform1f(pr.u.uSway, M.sway ? M.sway * wind / (M.H * M.H) : 0);
    if (pr.u.uShK) gl.uniform1f(pr.u.uShK, /^(pine82|drag82|dragold82|strip831|glow831)/.test(k) ? 0 : shk831);
    if (pr.u.uHt) gl.uniform4f(pr.u.uHt, typeof treeHaunt831 === 'function' ? treeHaunt831(k) : 0, 0, k === 'strip831' && typeof stripFlutter831 === 'function' ? stripFlutter831(wind) : 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, M.buf); gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(A.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(A.aCol, 3, gl.FLOAT, false, 36, 24);
    gl.bindBuffer(gl.ARRAY_BUFFER, IB82.buf); gl.bufferData(gl.ARRAY_BUFFER, q.d.subarray(0, q.n * 12), gl.STREAM_DRAW);
    gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(A.iB, 4, gl.FLOAT, false, 48, 16); gl.vertexAttribPointer(A.iC, 4, gl.FLOAT, false, 48, 32);
    ext.vertexAttribDivisorANGLE(A.iA, 1); ext.vertexAttribDivisorANGLE(A.iB, 1); ext.vertexAttribDivisorANGLE(A.iC, 1);
    /* 15 Dec 2026: a mesh may come indexed (the sacred dragon tree from the supplied scan, 055zzb): drawn by its 16-bit indices */
    if (M.ibuf) { const was = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.ibuf); ext.drawElementsInstancedANGLE(gl.TRIANGLES, M.n, gl.UNSIGNED_SHORT, 0, q.n); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, was); M.drawn = (M.drawn || 0) + q.n; }
    else ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, M.n, q.n);
    IB82.st.inst += q.n; IB82.st.verts += q.n * M.n; q.n = 0;
  }
  ext.vertexAttribDivisorANGLE(A.iA, 0); ext.vertexAttribDivisorANGLE(A.iB, 0); ext.vertexAttribDivisorANGLE(A.iC, 0);
  gl.enable(gl.CULL_FACE);
  gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
}
/* Tree parts that name one of these meshes go to this pass; each tree is turned by where it stands. */
{ const old = ibAdd; ibAdd = function (mesh, x, y, z, yaw, sx, sy, sz, r, g, b, a, emit, sunF, bl) {
  let m = IB82.M[mesh]; if (!m) return old.apply(this, arguments);
  if (m.near) { const dx = x - camEx, dz = z - camEz; if (dx * dx + dz * dz > m.near * m.near) { mesh += 'L'; m = IB82.M[mesh]; } }
  ib82Add(mesh, x, y, z, m.yaw ? hash81(Math.floor(x * 4), Math.floor(z * 4), 77) * 6.2832 : yaw, sx, sy, sz, r, g, b, sunF ?? 1, bl || 0);
}; }
/* ---------- 3. island trees ---------- */
/* v119 claudeA: the island pine, dragon tree and old tree meshes (pine82*, drag82*, dragold82) are built in [FLORA v119]. */
/* v119 claudeA: which island tree grows where is decided in [FLORA v119] (spOf), for the whole island. */
/* Island pines and dragon trees use them; the colony's trees keep their own. Saplings and falling trees keep the old parts. */
const FALL82 = { on: false };
{ const old = treeFallStart; treeFallStart = function () { FALL82.on = true; try { return old.apply(this, arguments); } finally { FALL82.on = false; } }; }
/* v119 claudeA: the treeModel mapping for island trees lives in [FLORA v119]. */
{ const old = treeLOD; treeLOD = function (P) {
  if (P.length === 1 && IB82.M[P[0][0]]) { const n = P[0][0]; return IB82.M[n + 'L'] ? [[n + 'L'].concat(P[0].slice(1))] : P; }
  return old.apply(this, arguments);
}; }
/* ---------- 4. ground cover (refs 01, 02): lichen basalt, glossy shrubs in flower, yellow broom, ferns, grass, wildflowers ---------- */
const GC82 = {
  rock: { n: 3, far: 72 }, shrub: { n: 2, far: 80 }, broom: { n: 1, far: 80 }, fern: { n: 1, far: 56 }, tuft: { n: 3, far: 58 }, flw: { n: 3, far: 36 } /* a hill went bald at 30 paces: tufts, broom and shrubs are cards of 30 to 108 points now (055zzzzz4), and can be drawn twice as far (31 Dec 2026). cover16 looks as far as 76 x quality + 6 */
};
for (let v = 0; v < 3; v++) ib82Def('rock82' + v, s => lump82(s, { x: 0, y: 0, z: 0, rx: .6, ry: .42 - v * .05, rz: .5 + v * .06, seg: 11, ring: 6, rough: .24, flat: .4, seed: v * 3.7 + 1, col: stoneCol82(BASALT82[v * 2], v * 3.7) }), { yaw: false });
for (let v = 0; v < 2; v++) ib82Def('shrub82' + v, s => {
  const leaf = (p, n) => { const k = vn82(p[0] * 7 + v, p[1] * 7, p[2] * 7); return mix82([.1, .2, .09], [.24, .37, .16], Math.max(0, n[1]) * .45 + k * .45); };
  for (let i = 0; i < 6; i++) { const a = i * 1.9 + v, r = i ? .32 : 0; lump82(s, { x: Math.cos(a) * r, y: .3 + (i ? 0 : .18) + hash81(i, v, 1) * .08, z: Math.sin(a) * r, rx: .34, ry: .3, rz: .32, seg: 8, ring: 4, rough: .3, seed: i + v * 9, col: leaf }); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + v, r = .2 + hash81(i, v, 4) * .28; lump82(s, { x: Math.cos(a) * r, y: .45 + hash81(i, v, 6) * .25, z: Math.sin(a) * r, rx: .05, ry: .035, rz: .05, seg: 5, ring: 2, col: () => [.92, .9, .82] }); }
}, { sway: .04, H: .8 });
ib82Def('broom820', s => {
  for (let i = 0; i < 6; i++) { const a = i * 2.1, r = i ? .3 : 0; lump82(s, { x: Math.cos(a) * r, y: .3 + (i ? 0 : .15), z: Math.sin(a) * r, rx: .3, ry: .32, rz: .3, seg: 8, ring: 4, rough: .35, seed: i * 5, col: (p, n) => { const y = vn82(p[0] * 9, p[1] * 9, p[2] * 9); return y > .52 ? mix82([.86, .7, .14], [.95, .82, .26], y) : mix82([.24, .32, .14], [.34, .4, .18], Math.max(0, n[1])); } }); }
  for (let i = 0; i < 10; i++) { const a = i * 2.4; blade82(s, { p: [Math.cos(a) * .2, .3, Math.sin(a) * .2], d: nrm82([Math.cos(a) * .5, 1, Math.sin(a) * .5]), len: .5, w: .02, seg: 2, c0: [.28, .36, .16], c1: [.9, .76, .2] }); }
}, { sway: .05, H: .8 });
/* v119 claudeA: fern820 is a small bracken, defined in [FLORA v119]. */
for (let v = 0; v < 3; v++) ib82Def('tuft82' + v, s => {
  const tip = [[.46, .56, .26], [.66, .6, .34], [.52, .55, .3]][v];
  for (let i = 0; i < 9; i++) { const a = i * 2.39996 + v, r = .05 * hash81(i, v, 2), d = nrm82([Math.cos(a) * .45, 1, Math.sin(a) * .45]); blade82(s, { p: [Math.cos(a) * r, 0, Math.sin(a) * r], d, len: .22 + hash81(i, v, 8) * .22, w: .022, droop: .35, seg: 2, c0: [.22, .32, .13], c1: tip, upN: .8 }); }
}, { sway: .08, H: .4 });
for (let v = 0; v < 3; v++) ib82Def('flw82' + v, s => {
  const head = [[.93, .91, .84], [.92, .76, .2], [.62, .5, .76]][v];
  for (let i = 0; i < 7; i++) { const a = i * 1.7 + v, r = .06 + .035 * i, p = [Math.cos(a) * r, 0, Math.sin(a) * r], h = .18 + hash81(i, v, 5) * .16; blade82(s, { p, d: [0, 1, 0], len: h, w: .008, seg: 2, c0: [.22, .32, .13], c1: [.3, .42, .18] }); lump82(s, { x: p[0], y: h, z: p[2], rx: .035, ry: .02, rz: .035, seg: 6, ring: 2, col: () => head }); }
  for (let i = 0; i < 4; i++) { const a = i * 2.2; blade82(s, { p: [0, 0, 0], d: nrm82([Math.cos(a), .7, Math.sin(a)]), len: .14, w: .02, seg: 2, shape: 'leaf', c0: [.2, .3, .12], c1: [.3, .42, .16] }); }
}, { sway: .06, H: .35 });
const SC82 = { key: '', items: [], grid: new Map(), ver: -2 };
function valeCentre82() {
  const S = (VALE63.structures || []).filter(h => h && !h.removed).slice(0, 4); if (!S.length) return null;
  return { x: S.reduce((a, h) => a + h.x + h.W / 2, 0) / S.length, z: S.reduce((a, h) => a + h.z + h.D / 2, 0) / S.length };
}
function gcQ82() { const q = S.quality ?? 1; return q >= 2 ? 1 : q === 1 ? .8 : .55; }
function scatterBuild82() {
  const c = valeCentre82(); if (!c) return;
  const key = (typeof SEED !== 'undefined' ? SEED : 0) + ':' + Math.round(c.x) + ':' + Math.round(c.z) + ':' + (VALE63.structures || []).length;
  if (SC82.key === key) return; SC82.key = key; SC82.items = []; SC82.grid.clear(); SC82.ver = -2;
  const H = (VALE63.structures || []).filter(h => h?.style81 && !h.removed).map(h => ({ x: h.x + MID81 + .5, z: h.z + MID81 + .5 })), R = 95;
  const sac = ISL81.sacred, hall = town.hall;
  for (let z = Math.floor(c.z - R); z <= c.z + R; z++) for (let x = Math.floor(c.x - R); x <= c.x + R; x++) {
    if (x < 3 || z < 3 || x >= SX - 3 || z >= SZ - 3) continue;
    const d = Math.hypot(x + .5 - c.x, z + .5 - c.z); if (d > R) continue;
    const p = hash81(x, z, 821), dens = d < 60 ? 1 : 1 - (d - 60) / 35 * .55;
    if (p > .43 * dens) continue;
    let kind, v = Math.floor(hash81(z, x, 824) * 3);
    if (p < .012) kind = 'rock'; else if (p < .024) kind = 'shrub'; else if (p < .034) kind = 'broom'; else if (p < .056) kind = 'fern'; else if (p < .1) kind = 'flw'; else kind = 'tuft';
    const gy = groundY(x, z); if (gy < SEA + 1) continue;
    const b = get(x, gy, z); if (!(b === GRASS || (kind === 'rock' && (b === DIRT || b === STONE)))) continue;
    { const up = get(x, gy + 1, z); if (up !== AIR && up !== LEAVES) continue; }   /* a crown's leaf block low over a slope is never drawn and stops nothing from growing (31 Dec 2026) */
    if (H.some(h => Math.hypot(x + .5 - h.x, z + .5 - h.z) < BERMR81 + 1.7)) continue;
    if (hall && Math.hypot(x - hall.cx, z - hall.cz) < 5) continue;
    if (sac && Math.hypot(x + .5 - sac.x, z + .5 - sac.z) < 2.2) continue;
    if (kind === 'tuft' && hash81(x, z, 829) < .5) kind = 'flw'; /* v83.4: denser wildflowers (concept sheets) */
    const sl = Math.abs(groundY(x + 1, z) - gy) + Math.abs(groundY(x, z + 1) - gy);
    if (kind === 'tuft' && sl > 0 && hash81(x, z, 830) < .25) kind = 'rock';
    v = Math.min(v, GC82[kind].n - 1);
    const sc = kind === 'rock' ? .45 + hash81(x, z, 825) * (sl ? 1.15 : .8) : kind === 'shrub' ? .8 + hash81(x, z, 825) * .7 : kind === 'broom' ? .8 + hash81(x, z, 825) * .6 : .8 + hash81(x, z, 825) * .5;
    const it = { m: kind + '82' + v, k: kind, x: x + .2 + hash81(x, z, 826) * .6, z: z + .2 + hash81(z, x, 827) * .6, gy, cx: x, cz: z, yaw: hash81(x, z, 828) * 6.2832, s: sc, sy: kind === 'rock' ? sc * (.7 + hash81(z, x, 831) * .5) : sc, ok: true, sun: 1, bl: 0 };
    /* v83.1: natural slopes are drawn below the block tops (jsB9 surfY); rocks and plants sat on the block top and hovered over hillsides */
    const sy831 = typeof surfY === 'function' ? surfY(it.x, it.z) : null; const base831 = sy831 != null && sy831 <= gy + 1.05 ? sy831 : gy + 1;
    it.y = base831 - (kind === 'rock' ? .1 * it.sy + .06 : .02);
    /* 29 Dec 2026: a stone up to two metres across was set down by the height under its middle; on a slope a third of them hung in the air on the low side. It is dug in to its lowest edge now, and is smaller where it is steep */
    if (kind === 'rock' && typeof c117Gy === 'function') { let lo = it.y; const r = .5 * it.s; for (let a = 0; a < 6.2; a += .785) lo = Math.min(lo, c117Gy(it.x + Math.cos(a) * r, it.z + Math.sin(a) * r)); const drop = base831 - lo; if (drop > .12 && drop < 3) { const k = Math.max(.55, 1 - .55 * (drop - .12)); it.s *= k; it.sy *= Math.max(.8, k); it.y = Math.max(base831 - .30 * it.sy, Math.min(it.y, base831 - drop * k - .02)); } }
    const gk = (x >> 3) * 4096 + (z >> 3); let g = SC82.grid.get(gk); if (!g) SC82.grid.set(gk, g = { x: (x >> 3) * 8 + 4, z: (z >> 3) * 8 + 4, y: gy, items: [], ver: -2 }); g.items.push(it); SC82.items.push(it);
  }
}
/* claudeA 23 Dec 2026: nothing grows where feet have worn the ground bare (055zzv) */
function worn82(x, z) { const W = HH.worn16, D = W && W.data; if (!D) return 0; const N = SX * 2, X = Math.floor(x * 2), Z = Math.floor(z * 2); return X >= 0 && Z >= 0 && X < N && Z < N ? D[(X + Z * N) * 2] : 0; }
function gcValid82(it) {
  const x = it.cx, z = it.cz, b = get(x, it.gy, z), i = x + z * SX;
  it.ok = (b === GRASS || (it.k === 'rock' && (b === DIRT || b === STONE))) && (get(x, it.gy + 1, z) === AIR || get(x, it.gy + 1, z) === LEAVES) && !pcell.has(IDX(x, it.gy + 1, z)) && !roadG[i] && !lotAt[i];
  if (it.ok) { it.sun = sunFrac(x, it.gy + 1, z); it.bl = blight[IDX(x, Math.min(SY - 1, it.gy + 1), z)] / 10; }
}
/* claudeA 23 Dec 2026: seen through the player's own eyes a plant stays where it is, and only the leaves against the lens thin out (055zzzzz5). The follow camera still looks past the bush it is in */
function ownEyes82() { return !bmOn && !(typeof CINE84 !== 'undefined' && CINE84.on) && Math.abs(camEx - P.x) < .5 && Math.abs(camEz - P.z) < .5; }
function scatterDraw82() { cover16(); }
/* the ground cover, into the lists (kept from one picture to the next by 055zzzzzzzm) */
function cover16() {
  if (!SC82.items.length) return; const eyes = ownEyes82(); const q = gcQ82(), fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz, D = 76 * q + 6, ver = worldVer + (HH.worn16 ? HH.worn16.builds : 0) * 1e7;
  for (const g of SC82.grid.values()) {
    const dx = g.x - fx, dz = g.z - fz; if (dx * dx + dz * dz > D * D) continue;
    if (!frusSphere(g.x, g.y + 1, g.z, 8)) continue;
    const c16 = chunks[(g.x >> 4) + (g.z >> 4) * NCX], ver16 = ver + (c16 && c16.rootN16 || 0) * 1e-3;   /* and when this piece of ground has been built anew */
    if (g.ver !== ver16) { g.ver = ver16; for (const it of g.items) gcValid82(it); }
    for (const it of g.items) {
      if (!it.ok) continue; const ex = it.x - fx, ez = it.z - fz, far = GC82[it.k].far * q;
      if (ex * ex + ez * ez > far * far) continue;
      /* lead 119.2: the follow camera passes through bushes now, so a bush the lens is inside is not drawn (no wall of leaves over the screen) */
      if (!eyes && !bmOn && it.k !== 'rock' && ex * ex + ez * ez < (it.s * .75 + .45) * (it.s * .75 + .45) && camEy < it.y + 1.6 * it.sy + .3) continue;
      /* v83.1: wildflowers thin out as the colony spreads (the island looks a little emptier each season) */
      if (it.k === 'flw' && typeof LOOK831 !== 'undefined' && hash81(it.cx, it.cz, 833) < LOOK831.k * .75) continue;
      ib82Add(it.m, it.x, it.y, it.z, it.yaw, it.s, it.sy, it.s, 1, 1, 1, it.sun, it.bl);
    }
  }
}
{ const old = drawTreesI; drawTreesI = function (far, sk, amb, fogNear, fogFar, fogCol) {
  const r = old.apply(this, arguments);
  if (IB.ext && sk) try { IB82.st = { inst: 0, verts: 0 }; if (VALE63.made) scatterBuild82(); scatterDraw82(); ib82Flush(sk, amb, fogNear, fogFar, fogCol); } catch (err) { logErr?.(err && err.message, 'look82'); for (const k in IB82.q) IB82.q[k].n = 0; }
  return r;
}; }
/* ---------- 5. the round house (refs 01, 02; owner: tall grassy domes, a round room with two posts under a cone of rafters) ----------
   Blocks still give collision, rooms and light: a round room (cells within 3.2 of the centre), dry stone walls, a
   stepped ceiling that clears the rafter cone, earth above it shaped like the dome, two posts. What you see is drawn:
   outside in the house buffer (js9h), inside in its own firelit pass. New campaigns only; older saves keep v81 houses. */
const RIN82 = 3.2, RL82 = 3.42, YW82 = 3, YC82 = 4.8, RE82 = 5.1, YE82 = 4.0, YA82 = 5.5;   /* YA82 was 7: Jessie said yes to a low earth roof, 23 Dec 2026 (055zzzzz7) */
const inside82 = (u, v) => Math.hypot(u - MID81, v - MID81) <= RIN82;
const coneY82 = r => YW82 + Math.max(0, Math.min(1, (RL82 - r) / (RL82 - .42))) * (YC82 - YW82);
const domeY82 = r => YE82 + (YA82 - YE82) * Math.pow(Math.max(0, 1 - (r / RE82) ** 2), .6);
function ceil82(u, v) { const dx = Math.max(0, Math.abs(u - MID81) - .5), dz = Math.max(0, Math.abs(v - MID81) - .5); return Math.max(YW82, Math.ceil(coneY82(Math.hypot(dx, dz)) - 1e-6)); }
// The enlarged valley can fall away under a heritage home. Its roof and
// floor are already gameplay cells, so groundY would measure the building.
// Work up from real soil below the floor, using each saved house's own datum.
function seatVale16(h){
  if(!h?.style82||h.removed||!Number.isInteger(h.y))return 0;
  const cx=h.x+MID81,cz=h.z+MID81,g=h.y;
  let filled=0;
  for(let v=-9;v<=10;v++)for(let u=-9;u<=9;u++){
    const x=cx+u,z=cz+v;
    if(x<1||x>=SX-1||z<1||z>=SZ-1)continue;
    const radius=Math.hypot(u,v),lane=v>=4&&Math.abs(u)<=1;
    // Carry the turf bank and the last stepping stone. Step back into
    // the hill outside the wall. Never level the entire valley.
    const edge=lane?8:7.45;
    if(radius>edge+2.2)continue;
    const top=g-Math.max(0,Math.ceil(radius-edge)),col=x+z*SX;
    if(top<2||terrainHeights[col]>g||roadT[col]&&radius>edge)continue;
    let y=top;
    // A flat site can have a two-cell crust saved over an empty column.
    // Start below the crust if it is unsupported, without cutting real soil.
    while(y>top-3&&y>1&&NATB.has(get(x,y,z)))y--;
    if(y===top-3&&NATB.has(get(x,y,z)))y=top;
    while(y>0&&(get(x,y,z)===AIR||get(x,y,z)===WATER||get(x,y,z)===BID.cpath))y--;
    if(y<=0||!NATB.has(get(x,y,z)))continue;
    let changed=false;
    for(let j=y+1;j<=top;j++){
      const b=get(x,j,z);
      if(b===BID.cpath||NATB.has(b))continue;
      if(pcell.has(IDX(x,j,z)))break;
      setBlock(x,j,z,j===top?(lane?DIRT:GRASS):j===top-1?DIRT:STONE);
      changed=true;filled++;
    }
    if((changed||terrainHeights[col]<top)&&get(x,top,z)!==AIR&&get(x,top,z)!==WATER){
      terrainHeights[col]=top;GRD.h.set(col,top);
      markBox(x-1,0,z-1,x+1,g,z+1);
    }
  }
  return filled;
}
HH.on('extLoad:after',function(){
  for(const h of VALE63.structures||[])if(h.style82&&h.seated16!==2&&!h.removed){seatVale16(h);h.seated16=2}
  WALK111.patches.clear();
},{id:'vale16/terrace',owner:'codex',order:191000});
/* the top solid cell of the roof over a cell whose ceiling is at c. Not above the drawn earth, so nobody stands on air */
const roofTop82 = (u, v, c) => Math.max(c, Math.round(domeY82(Math.hypot(u - MID81, v - MID81)) - 1));
function rebuildHouse82(h, broken) {
  // The two northern homes back onto the ridge, the potter sits halfway
  // down and the hearth opens on the common. Only set levels at creation.
  const rank=VALE63.structures.indexOf(h);
  const rise=h.style82||rank<1||rank>3?0:rank===1?1:2;
  const g=Math.min(SY-10,h.y+rise);
  for (const [X, y, Z] of h.blocks || []) if (inB(X, y, Z)) setBlock(X, y, Z, AIR);
  for (const p of props.slice()) if (p.x >= h.x - 1 && p.x < h.x + h.W + 1 && p.z >= h.z - 1 && p.z < h.z + h.D + 1 && Math.abs(p.y - (h.y + 1)) < 2) removeProp(p, false);
  const cx = h.x + h.W / 2, cz = h.z + h.D / 2, x0 = Math.round(cx - N81 / 2), z0 = Math.round(cz - N81 / 2);
  Object.assign(h, { x: x0, z: z0, W: N81, D: N81, blocks: [], style81: 'isl', style82: 'round', broken81: broken });
  h.y=g;h.seated16=2;
  seatVale16(h);
  // Give the lane solid stone treads. The same stepped cells are used by
  // the player, villagers, the route solver and the rendered entrance.
  if(rise)for(let d=8;d<=8+rise;d++)for(let dx=-1;dx<=1;dx++){
    const x=x0+MID81+dx,z=z0+MID81+d,y=g-(d-8);
    if(!inB(x,y,z)||pcell.has(IDX(x,y,z))||terrainHeights[x+z*SX]!==y||!NATB.has(get(x,y,z)))continue;
    setBlock(x,y,z,BID.cpath);
  }
  const put = (u, y, v, b) => { const X = x0 + u, Z = z0 + v; if (!inB(X, y, Z)) return; setBlock(X, y, Z, b); h.blocks.push([X, y, Z, b]); };
  const touches = (u, v) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => inside82(u + a, v + c));
  const roofTop = roofTop82;
  for (let v = -2; v <= N81 + 1; v++) for (let u = -2; u <= N81 + 1; u++) {
    const X = x0 + u, Z = z0 + v; if (X < 2 || Z < 2 || X >= SX - 2 || Z >= SZ - 2) continue;
    const d = Math.hypot(u - MID81, v - MID81), inside = inside82(u, v), door = u === MID81 && v === N81 - 1, lane = u === MID81 && v >= N81 - 1;
    if (d > BERMR81 + .8 && !lane) continue;
    for (let y = g + 1; y <= g + 8 && y < SY; y++) if (!pcell.has(IDX(X, y, Z))) setBlock(X, y, Z, AIR);
    if (inside) {
      put(u, g, v, BID.cpath); if (broken === 2 || (broken === 1 && v <= 3)) continue;
      const c = ceil82(u, v); put(u, g + c, v, (u + v) % 2 ? BID.slate : BID.beam); for (let y = c + 1; y <= roofTop(u, v, c); y++) put(u, g + y, v, BID.dirt);
      continue;
    }
    if (door) { put(u, g, v, BID.cpath); if (broken !== 2) { put(u, g + 3, v, BID.cobble); for (let y = 4; y <= roofTop(u, v, 3); y++) put(u, g + y, v, BID.dirt); } continue; }
    if (lane) { put(u, g, v, BID.cpath); continue; }
    if (d <= WALLR81) {
      const face = touches(u, v), top = broken === 2 ? ((u * 7 + v * 3) % 3 === 0 ? g : (u + v) % 2 ? g + 1 : g + 2) : g + 3;
      for (let y = g + 1; y <= top; y++) put(u, y, v, face && y <= g + 2 ? (y === g + 2 ? BID.cl_red : BID.plaster) : BID.cobble);
      if (broken !== 2 && !(broken === 1 && v <= 3)) for (let y = 4; y <= roofTop(u, v, 3); y++) put(u, g + y, v, BID.dirt);
      continue;
    }
    if (d <= WALLR81 + .6) { put(u, g + 1, v, BID.dirt); put(u, g + 2, v, BID.grass); }
    else if (d <= BERMR81 + .5) put(u, g + 1, v, BID.grass);
  }
  if (!broken) for (const u of [MID81 - 2, MID81 + 2]) for (let y = 1; y < ceil82(u, MID81); y++) put(u, g + y, MID81, BID.beam);
  const add = (id, u, v, rot) => { const t = PROP_TYPES[id], x = x0 + u, z = z0 + v; if (canPlaceProp(t, x, g + 1, z, rot || 0) === null) return addProp(id, x, g + 1, z, rot || 0, {}); return null; };
  if (broken === 2) add('vale_record', 4, 4);
  else if (broken === 1) add('jars81', 5, 4);
  else { add('door', 4, 8); add('hearth', 4, 4); add('bed', 1, 3); add('bed', 7, 3); add('bed', 3, 1, 1); add('bed', 5, 6, 1); add('jars81', 5, 1); }
}
{ const old = rebuildHouse81; rebuildHouse81 = function (h, broken) { if (V82.v81) return old.apply(this, arguments); return rebuildHouse82(h, broken); }; }
const intact82 = h => !!(h && h.style82 && !h.broken81 && !h.removed);
// The stair is outside the house demolition list. Share this exact selection
// between the skin mask and the mesh, including partial stairs on old saves.
// Cells stay solid. Never cover a replacement, a building or an occupied site.
function valeSteps16(h,visit){
  if(!h?.style82||h.removed)return;
  for(let d=8;d<=10;d++)for(let u=-1;u<=2;u++){ // the third cell to the east is only laid before Lisuna's own door (055zzzzzzzm)
    const x=h.x+MID81+u,z=h.z+MID81+d,y=h.y+8-d;
    if(inB(x,y,z)&&get(x,y,z)===BID.cpath&&!pcell.has(IDX(x,y,z)))visit(x,y,z,u,d);
  }
}
/* the lowest of them where the ground runs on level before it: that is no step, it is ground with flat stones trodden into it */
function valeLow16(x,y,z){return inB(x,y,z+1)&&terrainHeights[x+(z+1)*SX]>=y&&get(x,y,z+1)!==BID.cpath;}
/* The blocks under the drawn house are hidden; inside an intact round house everything but the floor is drawn. */
{ const old = islHideCells81; islHideCells81 = function (h) {
  if (!h?.style82 || h.removed) return old.apply(this, arguments);
  const out = []; for (const [x, y, z, b] of h.blocks) if ((b !== BID.cpath || h.broken81 && inside82(x - h.x, z - h.z)) && get(x, y, z) === b) out.push(IDX(x, y, z));
  valeSteps16(h,(x,y,z)=>{if(!valeLow16(x,y,z))out.push(IDX(x,y,z));});   /* under the flat stones the ground is drawn (055zzzzzzzs, 30 Dec 2026: there was a hole there, black at its edges, with a slab as thin as paper over it) */
  return out;
}; }
/* the island look for beds inside a round house: the mat, skins and pillow are drawn in the firelit pass */
const ISLLOOK82 = { bed: Object.assign({}, PROP_TYPES.bed, { label: 'Sleeping mat', parts: [] }), vale_clue: Object.assign({}, PROP_TYPES.vale_clue, { parts: [] }), vale_record: Object.assign({}, PROP_TYPES.vale_record, { parts: [] }) };
function inRoom82(p) { const h = islStructure81(p); return h?.style82 && !h.removed && Math.hypot(p.cx - (h.x + MID81 + .5), p.cz - (h.z + MID81 + .5)) < RL82 ? h : null; }
{ const old = islandLook81; islandLook81 = function () { old.apply(this, arguments); for (const p of props) if (ISLLOOK82[p.tid] && inRoom82(p)) p.t = ISLLOOK82[p.tid]; }; }
/* Clues seeded after house construction keep their identity and interaction;
   the room pass draws a weathered tablet instead of the generic evidence cube. */
{ const old = addProp; addProp = function () { const p = old.apply(this, arguments); if (p && ISLLOOK82[p.tid] && inRoom82(p)) p.t = ISLLOOK82[p.tid]; return p; }; }
{ const old = setHomeLight70; setHomeLight70 = function (h, on) {
  const r = old.apply(this, arguments);
  for (const p of props) if (p.tid === 'hearth' && islStructure81(p)) p.t = p.t.emit ? ISLLOOK81.hearth : Object.assign({}, ISLLOOK81.hearth, { emit: 0, light: 0, warm: false, parts: [] });
  return r;
}; }
/* A sink that writes into an existing house-buffer array (10 floats a vertex, js9h layout). */
const hsInto82 = V => ({ V, v(x, y, z, nx, ny, nz, c) { V.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], 0); } });
const GRASS82 = [[.21, .3, .13], [.3, .37, .17], [.2, .27, .12], [.44, .42, .24], [.15, .21, .1]];
const grassCol82 = seed => (p, n) => { const a = fbm82(p[0] * .7 + seed, p[1] * .7, p[2] * .7), b = vn82(p[0] * 3.1, p[1] * 3.1 + seed, p[2] * 3.1); let c = mix82(GRASS82[0], GRASS82[1], a); if (b > .66) c = mix82(c, GRASS82[3], (b - .66) * 2.2); if (b < .25) c = mix82(c, GRASS82[4], (.25 - b) * 3); return c; };
function tufts82(s, n, at, seed, o) {
  for (let i = 0; i < n; i++) {
    const p = at(i); if (!p) continue; const k = seed * 31 + i, tip = mix82([.44, .54, .25], [.66, .6, .34], hash81(k, 3, 1)), nb = 3 + Math.floor(hash81(k, 5, 2) * 3);
    for (let j = 0; j < nb; j++) { const a = j * 2.39996 + hash81(k, j, 3) * 2; blade82(s, { p: [p[0] + Math.cos(a) * .03, p[1] - .02, p[2] + Math.sin(a) * .03], d: nrm82([Math.cos(a) * .5, 1, Math.sin(a) * .5]), len: (o?.len || .26) * (.7 + hash81(k, j, 4) * .6), w: .024, droop: .3, seg: 2, c0: [.22, .32, .13], c1: tip, upN: .8 }); }
    if (o?.flowers && hash81(k, 9, 9) < o.flowers) { const c = hash81(k, 7, 7) < .55 ? [.94, .92, .86] : [.93, .78, .22]; blade82(s, { p, d: [0, 1, 0], len: .2, w: .008, seg: 1, c0: [.22, .32, .13], c1: [.3, .42, .18] }); lump82(s, { x: p[0], y: p[1] + .2, z: p[2], rx: .04, ry: .025, rz: .04, seg: 6, ring: 2, col: () => c }); }
  }
}
// The turf grid used to stop in midair at its outer edge and on both sides of
// the cut at the door. Stitch that exact rim to basalt keyed into the slope.
// Baked into the house buffer. No additional passes or per-frame work.
function valeBank16(s,h,grid,seed){
  const cx=h.x+MID81+.5,cz=h.z+MID81+.5,g=h.y;
  const earth=[.215,.169,.128],dark=[.155,.142,.133],moss=[.23,.255,.164];
  const rim=grid.map(row=>row[row.length-1]);
  // Finish the circuit under the entry. The walking surface remains the lane.
  for(let i=1;i<10;i++){
    const a=i*.1-.5;
    rim.push([cx+Math.sin(a)*6.98,g+.989,cz+Math.cos(a)*6.98]);
  }
  const n=rim.length,base=[],shoulder=[],toe=[],floor=[cx,g+.976,cz],H16=typeof HH==='undefined'?null:HH.homes16;
  for(let i=0;i<n;i++){
    const p=rim[i],u=(p[0]-cx)/6.98,v=(p[2]-cz)/6.98;
    let ground=g+.5;
    // Sample on both sides of the seam. Ignore the overlying sod, roof and props.
    for(const r of [6.82,7.22,7.72,8.16]){
      const X=cx+u*r,Z=cz+v*r,x=Math.floor(X),z=Math.floor(Z);
      if(x<1||x>=SX-1||z<1||z>=SZ-1)continue;
      const y=terrainPoint111(X,Z);
      if(Number.isFinite(y))ground=Math.min(ground,y);
      let j=g;
      while(j>0&&!NATB.has(get(x,j,z))&&get(x,j,z)!==BID.cpath)j--;
      ground=Math.min(ground,j+1);
    }
    // Carry a ragged, grass-covered shoulder over the hard edge of the
    // terrace. Taper into the path before the first stone, below its tread.
    const lane=v>0&&Math.abs(u)<.22,noise=hash81(seed,i,72);
    const run=lane?.14:.14+.29*noise;
    shoulder.push([p[0]+u*run,lane?g+.98:g+1.005+.1*noise,p[2]+v*run]);
    base.push([p[0]+u*.24,Math.min(g-.36,ground-.7),p[2]+v*.24]);
    /* claudeA 23 Dec 2026: where the ground is near, the sod runs down to it. It used to end in the air as a dark rim */
    let foot=null;if(H16){const land=HH.underBank16&&HH.underBank16.raw||terrainPoint111,near=land(cx+u*7.5,cz+v*7.5),drop=g+1-near;
      /* before the door the trodden earth runs down as a ramp where it is less than a step's height of stairs; 055zzzzzzzs stands people on the same numbers */
      if(Number.isFinite(near)&&drop<(lane?.95:1.3)){const r=7.25+Math.max(0,drop)*(lane?1.7:1.15)+(lane?0:.2*noise),y=land(cx+u*r,cz+v*r);if(Number.isFinite(y)&&y<g+1.2)foot=[cx+u*r,y-.08,cz+v*r]}}
    toe.push(foot);
  }
  function tri(a,b,c,color){
    const norm=nrm82(cross82([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]));
    for(const p of [a,b,c])s.v(p[0],p[1],p[2],norm[0],norm[1],norm[2],color);
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n,p=rim[i],q=rim[j],a=base[i],b=base[j];
    if(HH.yard16&&HH.yard16.on&&toe[i]&&toe[j])continue;   /* the land itself lies there (055zzzzzzzzj) */
    const grass=scl82(moss,.96+.33*hash81(i,seed,19));
    tri(p,shoulder[i],q,grass);tri(q,shoulder[i],shoulder[j],grass);
    const ta=toe[i]||a,tb=toe[j]||b,sod=toe[i]&&toe[j]&&!(p[2]-cz>0&&Math.abs(p[0]-cx)<1.5);
    /* 30 Dec 2026: the sod goes over the edge in a round, and not in a crease with another green below it: three strips between shoulder and foot, their light turning from flat to the lie of the slope */
    if(sod){const ring=(k,t)=>{const S0=shoulder[k],F=k===i?ta:tb,e=.12*Math.sin(t*Math.PI)*Math.min(1.4,S0[1]-F[1]),x=S0[0]+(F[0]-S0[0])*t,z=S0[2]+(F[2]-S0[2])*t,d=Math.hypot(F[0]-S0[0],F[2]-S0[2])||1,l=Math.max(0,S0[1]-F[1])/d*Math.min(1,.25+t*1.1),o=[x-cx,z-cz],ol=Math.hypot(o[0],o[1])||1,n=nrm82([o[0]/ol*l,1,o[1]/ol*l]);return{p:[x,S0[1]+(F[1]-S0[1])*(t*.72+t*t*.28)+e*(1-t),z],n,c:scl82(moss,(.96+.33*hash81(k,seed,19))*(1-.16*t)*(.92+.16*hash81(k*3+(t*8|0),seed,23)))}};
      let A=ring(i,0),B=ring(j,0);for(const t of [.3,.64,1]){const C=ring(i,t),D=ring(j,t);for(const q of [A,C,B,B,C,D])s.v(q.p[0],q.p[1],q.p[2],q.n[0],q.n[1],q.n[2],q.c);A=C;B=D}continue}
    tri(shoulder[i],ta,shoulder[j],earth);tri(shoulder[j],ta,tb,earth);if(toe[i]&&toe[j])continue;
    // A sealed earthen plinth. Drop both corners below the lower contact,
    // including at changes in the natural ground triangles.
    const low=Math.min(a[1],b[1]),l=[a[0],low,a[2]],r=[b[0],low,b[2]];
    tri(floor,p,q,earth);tri(p,l,q,dark);tri(l,r,q,dark);
    const dx=q[0]-p[0],dz=q[2]-p[2],w=Math.hypot(dx,dz),nx=-dz/w,nz=dx/w;
    // Staggered rough stone faces. A dark continuous core remains in the joints.
    const edge=(u,d,out)=>[p[0]+dx*u+nx*out,g+1-d,p[2]+dz*u+nz*out];
    const ledge=Math.min(7,g+1-low);
    // Lava blocks key into both the battered face and the sod. The marks
    // on the stone are the same baked lichen and pores as the house wall.
    if(ledge>1.55&&!H16&&!(nz>.9&&Math.abs(nx)<.18)){
      const f=hash81(i,seed,107),id=seed+i*7;
      const pos=edge(.35+.35*f,.055+.15*f,.29);
      lump82(s,{x:pos[0],y:pos[1],z:pos[2],rx:.42+.18*f,ry:.19+.17*f,rz:.36,
        yaw:Math.atan2(nx,nz),seg:6,ring:3,sq:.62,rough:.33,seed:id,col:stoneCol82(BASALT82[i%6],id,.85)});
    }
    for(let k=0;k*.43<ledge;k++){
      const rand=hash81(i+seed,k,87),d=k*.43;
      const start=k%2?.24+.15*rand:.015,end=k%2?1.28:1.02;
      const reach=.32+.15*rand+.17*d/ledge;
      if(H16){const m=edge((start+end)/2,d+.215,reach-.16),q=seed+i*3.1+k*11.7;H16.block(s,m[0],m[1],m[2],Math.atan2(nx,nz),(end-start)*w/2-.006,.21+rand*.012,.27,q,H16.tone(q,k));continue;}
      const A=edge(start,d+.025,reach),B=edge(end,d+.02,reach);
      const C=edge(end-.035,d+.397,reach+.05),D=edge(start+.02,d+.42,reach+.05);
      const crest=edge((start+end)*.5,d+.13+rand*.09,reach+.09+rand*.045);
      const col=BASALT82[(i+3*k+seed)%BASALT82.length];
      tri(A,crest,B,k===0&&rand<.4?moss:col);tri(B,crest,C,col);
      tri(C,crest,D,scl82(col,.7));tri(D,crest,A,scl82(col,.86));
    }
  }
  // An overlapping stack of split basalt flakes per solid metre. Shorter
  // upper lips reveal the worn nose of each lower course. Joined centres
  // seal the riser even where adjacent slabs are very different widths.
  valeSteps16(h,(x,y,z,u,d)=>{
    const id=seed+13*d+u;
    if(valeLow16(x,y,z)&&typeof HH!=='undefined'&&HH.homes16){
      const a=naturalCornerY(x,z,y+1),b=naturalCornerY(x+1,z,y+1),c=naturalCornerY(x,z+1,y+1),e=naturalCornerY(x+1,z+1,y+1);
      const west=get(x-1,y,z)!==BID.cpath,east=get(x+1,y,z)!==BID.cpath;
      for(let j=0;j<2;j++){
        const f=hash81(id,j,41),q=hash81(id,j,42),w=hash81(id,j,43);
        if(j&&(west||east)&&f<.45)continue;   /* the front row has gaps at its ends */
        const px=.5+(f-.5)*.12+(j?(q-.5)*.3:0),pz=j?.80+q*.1:.33+q*.05,u1=Math.max(0,Math.min(1,px)),v1=Math.min(1,pz);
        const top=(a*(1-u1)+b*u1)*(1-v1)+(c*(1-u1)+e*u1)*v1+.025+.03*w,hw=j?.27+.13*w:.42+.05*w,hd=j?.17+.06*f:.25+.04*f;
        HH.homes16.block(s,x+px,top-.15,z+pz,(q-.5)*.22,hw,.15,hd,id*2.7+j*5+7,HH.homes16.tone(id+j,j+3),{jag:.26,bev:.2});
      }
      return;
    }
    const ring=(level,reach,bevel,k)=>{
      const left=x-(u===-1?.08+.13*hash81(id,1,5):.012)+bevel;
      const right=x+1+(u===1?.1+.16*hash81(id,2,6):.012)-bevel;
      const back=z-.06+bevel,front=z+1+reach-bevel;
      const nick=.09+.14*hash81(id,k,4);
      const tilt=k?(hash81(id,k,5)-.5)*.075:0;
      const flake=(hash81(id,k,6)-.5)*.18;
      return [[left,level,back],[left,level,front-nick],[left+nick,level-tilt,front+flake],
        [right-nick,level+tilt,front-flake],[right,level,front-nick],[right,level,back]];
    };
    const join=(upper,lower,col)=>{
      for(let i=0;i<6;i++){
        const j=(i+1)%6;
        tri(upper[i],lower[i],upper[j],col);tri(lower[i],lower[j],upper[j],col);
      }
    };
    let last=null;
    for(let k=0;k<3;k++){
      const f=hash81(id,k,17),col=BASALT82[Math.floor(f*6)];
      const top=y+1.02-k*.35,reach=.01+.225*k+f*.075;
      const lip=ring(top,reach,.042,k),mid=ring(top-.062,reach,0,k),foot=ring(top-(k===2?.62:.31)/* the lowest goes into the earth (30 Dec 2026: it hung over it) */,reach-.035,.04,k);
      if(last)join(last,lip,dark);
      else for(let j=1;j<5;j++)tri(lip[0],lip[j],lip[j+1],scl82(col,1.16));
      join(lip,mid,scl82(col,1.08));join(mid,foot,col);last=foot;
    }
    // Sink the outside ends into rubble. Follow the actual three-cell
    // landing on flat sites and the single-file stair on the steep bank.
    for(const side of [-1,1]){
      if(u+side>=-1&&u+side<=2&&get(x+side,y,z)===BID.cpath)continue;
      for(let j=0;j<3;j++){
        const k=id*3+side+j*19,f=hash81(id,j,side);
        if(typeof HH!=='undefined'&&HH.homes16){HH.homes16.block(s,x+.5+side*(.62+.14*f),y+.8-.34*j,z+.56+.31*j,(f-.5)*.5,.3+.14*f,.21+.05*f,.36+.1*f,k+31,HH.homes16.tone(k,j),{jag:.2,bev:.2});continue;}
        lump82(s,{x:x+.5+side*(.58+.16*f),y:y+.82-.34*j,z:z+.58+.31*j,
          rx:.34+.17*f,ry:.24+.15*f,rz:.51,seg:6,ring:3,yaw:f*.45,sq:.58,rough:.31,
          seed:k,col:stoneCol82(BASALT82[Math.floor(f*6)],k)});
      }
    }
    for(let j=1;j<5;j++)tri(last[0],last[j+1],last[j],dark);
  });
  return {rim,base};
}
function valeWall16(s,cx,g,cz,R,wallAt){
  const intervals=64,step=Math.PI*2/intervals,r=R-.09,earth=[.175,.15,.125];
  for(let k=0;k<intervals;k++){
    const a=k*step,b=a+step,mid=(a+b)*.5;
    const nx=Math.sin(mid),nz=Math.cos(mid);
    const vertex=(t,y)=>s.v(cx+Math.sin(t)*r,y,cz+Math.cos(t)*r,nx,0,nz,earth);
    for(let j=1;j<=3;j++){
      if(j<3&&Math.abs(Math.atan2(nx,nz))<.2||!wallAt(mid,g+j+.5))continue;
      const lo=g+j-.015,hi=g+j+1.015;
      vertex(a,lo);vertex(b,lo);vertex(b,hi);
      vertex(a,lo);vertex(b,hi);vertex(a,hi);
    }
  }
}
function islMesh82(h) {
  const V = [], s = hsInto82(V), g = h.y, cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, R = 4.75, broken = h.broken81 || 0, sd = (h.x * 7 + h.z * 13) % 97;
  const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), inDoor = a => Math.abs(ang(a)) < .21;
  /* A round skin covers a stepped voxel shell. One radius sometimes lands
     beyond that shell and used to punch visual holes through intact walls. */
  const shell = new Set(h.blocks.map(([x, y, z]) => IDX(x, y, z)));
  const wallAt = (a, y) => {
    for (const r of [R - .5, R - .85, R - 1.1, R - .3]) {
      const x = Math.floor(cx + Math.sin(a) * r), z = Math.floor(cz + Math.cos(a) * r);
      if (shell.has(IDX(x, Math.floor(y), z)) && get(x, Math.floor(y), z) !== AIR) return true;
    }
    return false;
  };
  const Y16 = typeof HH !== 'undefined' && HH.yard16 && HH.yard16.on ? HH.yard16 : null;   /* 055zzzzzzzzj: the bank is land now and is drawn with the ground; a: which way, for the slope beside the door */
  const bankY = (rr, a) => { const y = 1.4 * Math.pow(Math.max(0, Math.min(1, 1 - (rr - (R - .15)) / 2.3)), 1.4); return g + 1.02 + (Y16 && a !== undefined ? Math.min(y, Y16.side(Math.atan2(Math.sin(a), Math.cos(a)), rr)) : y); };
  const cut = a => Math.abs(ang(a)) < .5;
  // Back each surviving course separately. A missing lower stone must
  // neither expose the sky above a lintel nor seal a player-made breach.
  valeWall16(s,cx,g,cz,R,wallAt);
  /* claudeA 23 Dec 2026: 055zzzzz7 lays the wall in broken basalt, with the slabs, beam ends, sod and grass of a low roof. Without it, the old field stones */
  const H16 = HH.homes16, E16 = HH.each16 && HH.each16.on && !h.room16 ? HH.each16 : null, c16 = { cx, cz, g, R, sd, wallAt, bankY, cut, broken, each: E16 ? E16.of(h) : null };   /* each: who lives in it, and what that does to its walls and its roof (055zzzzzzzzp) */
  if (H16) { H16.wall(s, c16); H16.eave(s, c16); }
  /* big field stones in rough courses, lichen on their tops (ref 02, the house close-up) */
  for (let k = 0; k < (H16 ? 0 : 5); k++) {
    let a = hash81(h.x, k, 1) * .4;
    while (a < 6.2832) {
      const u = hash81(Math.floor(a * 100), k, h.z), rx = .3 + u * .2, ry = (.22 + hash81(k, Math.floor(a * 50), 3) * .07) * (k < 2 ? 1.12 : 1), y = g + 1.32 + k * .5 + (k === 4 ? .12 : 0) + (hash81(k, Math.floor(a * 50), 9) - .5) * .1;
      const step = rx * 1.9 / R; a += step;
      if (y + ry < bankY(R) + .06 && !cut(a)) continue;
      if (inDoor(a) && y < g + 3.25) continue;
      if (y > g + 3.9 || !wallAt(a, Math.min(y, g + 3.5))) continue;
      const base = BASALT82[Math.floor(hash81(Math.floor(a * 77), k, h.z) * 6)];
      lump82(s, { x: cx + Math.sin(a) * (R + (u - .5) * .08), y, z: cz + Math.cos(a) * (R + (u - .5) * .08), rx: rx*1.14, ry: ry*1.1, rz: .29, yaw: a, seg: 8, ring: 4, rough: .18, sq: .49, seed: sd + k * 9 + a, col: stoneCol82(base, sd + k + a) });
      if (hash81(Math.floor(a * 31), k, 5) < .45 && y + ry + .12 < g + 3.8) { const a2 = a + step * .5; lump82(s, { x: cx + Math.sin(a2) * (R - .02), y: y + ry + .03, z: cz + Math.cos(a2) * (R - .02), rx: .1 + u * .06, ry: .055, rz: .14, yaw: a2, seg: 6, ring: 3, rough: .3, sq: .7, seed: sd + a2, col: stoneCol82(BASALT82[(k + 3) % 6], sd + a2, .5) }); }
    }
  }
  /* capstones under the eave */
  if (!H16) for (let i = 0; i < 30; i++) { const a = (i + .5) / 30 * 6.2832; if (!wallAt(a, g + 3.5)) continue; lump82(s, { x: cx + Math.sin(a) * (R - .1), y: g + 3.98, z: cz + Math.cos(a) * (R - .1), rx: .55, ry: .1, rz: .42, yaw: a, seg: 7, ring: 3, rough: .18, seed: sd + i, col: stoneCol82(BASALT82[i % 6], sd + i, .7) }); }
  /* the door: jambs, a long lintel stone, a threshold, stepping stones out along the lane */
  if (!H16) for (const sgn of [-1, 1]) { const a = sgn * .27; for (let j = 0; j < 3; j++) { const hy = [.38, .36, .3][j], y = g + 1 + [.38, 1.12, 1.78][j]; lump82(s, { x: cx + Math.sin(a) * (R + .06), y, z: cz + Math.cos(a) * (R + .06), rx: .28 - j * .02, ry: hy, rz: .34, yaw: -a + Math.PI / 2 + (j - 1) * .08, seg: 9, ring: 5, rough: .18, sq: .5, seed: sd + sgn * 3 + j, col: stoneCol82(BASALT82[(j + 1) % 6], sd + sgn + j) }); } }
  if (!H16 && broken !== 2) lump82(s, { x: cx, y: g + 3.3, z: cz + R + .1, rx: 1.12, ry: .19, rz: .38, seg: 12, ring: 5, rough: .12, sq: .45, seed: sd + 5, col: stoneCol82(BASALT82[3], sd + 5) });
  lump82(s, { x: cx, y: g + 1.03, z: cz + R + .15, rx: .72, ry: .07, rz: .42, seg: 8, ring: 3, rough: .15, seed: sd + 6, col: stoneCol82(BASALT82[2], sd + 6, .3) });
  /* claudeA 30 Dec 2026: they lay at one height whatever the ground did, and the outer ones hung in the air over a slope. Beyond the bank each lies on the land there is, tilted as it is */
  for (let j = 0; j < 4; j++) { const x = cx + (hash81(j, h.x, 1) - .5) * .25, z = cz + R + .95 + j * .72, land = HH.underBank16 && HH.underBank16.raw || terrainPoint111; let y = g + 1.02, dx = 0, dz = 0;
    if (z - cz > 7.05) { const c = land(x, z), e = land(x + .3, z), w = land(x - .3, z), n = land(x, z - .3), t = land(x, z + .3); if (c === null || c > g + 1.6 || c < g - 3) continue; y = c + .015; if (e !== null && w !== null) dx = (e - w) / .6; if (n !== null && t !== null) dz = (t - n) / .6; }
    const from = V.length; lump82(s, { x, y, z, rx: .32 + hash81(j, 2, h.z) * .1, ry: .05, rz: .26, yaw: hash81(j, 3, 4) * 3, seg: 8, ring: 3, rough: .2, seed: sd + 20 + j, col: stoneCol82(BASALT82[(j + 2) % 6], sd + j, .5) });
    if (dx || dz) for (let k = from; k < V.length; k += 10) V[k + 1] += (V[k] - x) * dx + (V[k + 2] - z) * dz; }
  /* the cut through the bank to the door, lined with low stone */
  if (H16?.cheeks) H16.cheeks(s, c16); else for (const sgn of [-1, 1]) for (let j = 0; j < 4; j++) { const z = cz + R + .3 + j * .5, x = cx + sgn * .92; lump82(s, { x, y: g + 1.25, z, rx: .24, ry: .26, rz: .28, seg: 7, ring: 4, rough: .25, seed: sd + j * 13 + sgn, col: stoneCol82(BASALT82[(j + 2) % 6], sd + j) }); lump82(s, { x, y: g + 1.72, z: z + .1, rx: .2, ry: .19, rz: .26, seg: 7, ring: 3, rough: .25, seed: sd + j * 7 + sgn, col: stoneCol82(BASALT82[j % 6], sd + j + 1) }); }
  /* the living roof: an earth dome under grass, tufts and flowers (refs 01, 02) */
  let roof16 = null;
  if (broken !== 2) {
    let present = 0, total = 0; for (const [x, y, z, b] of h.blocks) if (y >= g + 4 && (b === BID.dirt || b === BID.slate || b === BID.beam)) { total++; if (get(x, y, z) === b) present++; }
    if (total && present / total > .85) {
      const RN = 15, SG = 48, gc = E16 ? E16.turf(c16.each, grassCol82(sd)) : grassCol82(sd), pt = (i, k) => { const t = i / RN, r = (RE82 - .02) * (1 - t), a = k / SG * 6.2832, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; return [x, g + (i === 0 ? YE82 - .14 : domeY82(r)) + (fbm82(x * .6, 3, z * .6) - .5) * .26 * (1 - t * .3) + (vn82(x * 1.7, 1, z * 1.7) - .5) * .1 - (E16 ? E16.sag(c16.each, x, z) : 0), z]; };
      const G = []; for (let i = 0; i <= RN; i++) { const row = []; for (let k = 0; k < SG; k++) row.push(pt(i, k)); G.push(row); }
      for (let i = 0; i < RN; i++) for (let k = 0; k < SG; k++) { if (broken === 1 && Math.cos((k + .5) / SG * 6.2832) < 0) continue; const q = [G[i][k], G[i + 1][k], G[i + 1][(k + 1) % SG], G[i][k], G[i + 1][(k + 1) % SG], G[i][(k + 1) % SG]]; const n = nrm82(cross82([q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]])), nn = n[1] < 0 ? [-n[0], -n[1], -n[2]] : n; for (let j = 0; j < 6; j++) { const p = q[j], ii = j === 1 || j === 2 || j === 4 ? i + 1 : i; s.v(p[0], p[1], p[2], nn[0], nn[1], nn[2], ii === 0 ? mix82(gc(p, nn), [.2, .17, .12], .3) : gc(p, nn)); } }
      if (H16) H16.sod(s, c16, SG, k => broken === 1 && Math.cos((k + .5) / SG * 6.2832) < 0 ? null : G[0][k]);
      for (let i = 0; i < (H16 ? 0 : 16); i++) { const r = (RE82 - .4) * Math.sqrt(hash81(i, sd, 41)), a = hash81(sd, i, 42) * 6.2832, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (broken === 1 && z < cz) continue; lump82(s, { x, y: g + domeY82(r) + .05, z, rx: .26 + hash81(i, 1, sd) * .2, ry: .16, rz: .24, yaw: a, seg: 7, ring: 4, rough: .5, seed: sd + i, col: (p, n) => mix82(grassCol82(sd + i)(p, n), [.42, .44, .22], Math.max(0, n[1]) * .3) }); }
      /* Turf trails over the eave in uneven strands rather than a cut rim. */
      for (let i = 0; i < (H16 ? 0 : 192); i++) {
        const a = (i + hash81(i, sd, 81) * .8) / 192 * Math.PI * 2, r = RE82 - .045;
        const x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (broken === 1 && z < cz) continue;
        blade82(s, { p: [x, g + YE82 + .06, z], d: [Math.sin(a) * .35, -.15, Math.cos(a) * .35], len: .38 + hash81(i, sd, 82) * .42, w: .035 + hash81(i, sd, 83) * .035, droop: .7, seg: 3, c0: [.3, .36, .17], c1: [.38, .35, .19] });
      }
      roof16 = (r, x, z) => g + domeY82(r) + (fbm82(x * .6, 3, z * .6) - .5) * .22 - (E16 ? E16.sag(c16.each, x, z) : 0);
      if (!H16) tufts82(s, 360, i => { const r = RE82 * Math.sqrt(hash81(i, sd, 11)) * .97, a = hash81(sd, i, 12) * 6.2832, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; return broken === 1 && z < cz ? null : [x, g + domeY82(r) + (fbm82(x * .6, 3, z * .6) - .5) * .22, z]; }, sd, { len: .36, flowers: .2 });
    } else for (const [x, y, z, b] of h.blocks) if (b === BID.dirt && get(x, y, z) === b && get(x, y + 1, z) !== b) lump82(s, { x: x + .5, y: y + .62, z: z + .5, rx: .72, ry: .42, rz: .72, seg: 8, ring: 4, rough: .3, seed: x * 7 + z, col: grassCol82(sd) });
  }
  /* earth banked up the wall all round, open at the door */
  { const gc = grassCol82(sd + 3), A0 = .5, NA = 48, NR = 8, G = [];
    for (let k = 0; k <= NA; k++) { const a = A0 + k / NA * (6.2832 - 2 * A0), row = []; for (let i = 0; i <= NR; i++) { const rr = R - .12 + i / NR * 2.35, x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr; row.push([x, bankY(rr) + (fbm82(x * .8, 7, z * .8) - .5) * .16 * Math.sin(i / NR * Math.PI), z]); } G.push(row); }
    if (!Y16) for (let k = 0; k < NA; k++) for (let i = 0; i < NR; i++) { const q = [G[k][i], G[k + 1][i], G[k + 1][i + 1], G[k][i], G[k + 1][i + 1], G[k][i + 1]]; let n = nrm82(cross82([q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]])); if (n[1] < 0) n = [-n[0], -n[1], -n[2]]; for (const p of q) s.v(p[0], p[1], p[2], n[0], n[1], n[2], i >= NR - 1 ? mix82(gc(p, n), [.34, .27, .19], .25) : gc(p, n)); }
    if (!Y16) for (const sgn of [-1, 1]) { const a = sgn * A0; for (let i = 0; i < NR; i++) { const r0 = R - .12 + i / NR * 2.35, r1 = R - .12 + (i + 1) / NR * 2.35, n = [Math.cos(a) * sgn, 0, -Math.sin(a) * sgn], P = (r, y) => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]; for (const q of [P(r0, g + 1), P(r1, g + 1), P(r1, bankY(r1)), P(r0, g + 1), P(r1, bankY(r1)), P(r0, bankY(r0))]) s.v(q[0], q[1], q[2], n[0], n[1], n[2], [.3, .23, .16]); } }
    valeBank16(s,h,G,sd);
    if (E16 && broken) E16.outside(s, c16, h, grassCol82(sd));
    if (H16) { H16.grass(h, c16, roof16, bankY); if (E16 && broken) E16.grow(h); } else tufts82(s, 140, i => { const a = A0 + hash81(i, sd, 21) * (6.2832 - 2 * A0), rr = R + hash81(sd, i, 22) * 2.1, x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr; return [x, bankY(rr), z]; }, sd + 7, { len: .28, flowers: .18 });
    for (let i = 0; i < 9; i++) { const a = A0 + hash81(i, sd, 31) * (6.2832 - 2 * A0), rr = R + .9 + hash81(sd, i, 32) * 1.3; const lx = cx + Math.sin(a) * rr, lz = cz + Math.cos(a) * rr, ly = Y16 ? Y16.bank(lx, lz) : bankY(rr); lump82(s, { x: lx, y: (ly > 0 ? ly : bankY(rr, a)) + .04, z: lz, rx: .22 + hash81(i, 3, sd) * .2, ry: .14, rz: .2, seg: 8, ring: 4, rough: .25, seed: sd + i * 3, col: stoneCol82(BASALT82[i % 6], sd + i) }); }
  }
  /* where the roof drips: small gravel the rain has washed clean, in a broken line under the eave (docs/research/YARDS.md). Half in the earth and no higher than two fingers, so nothing to stumble over */
  if (Y16 && broken !== 2) for (let i = 0; i < 74; i++) { const q = hash81(i, sd, 91), a = .6 + (i + q) / 74 * 5.083; if (vn82(Math.sin(a) * 2.3 + sd, 2, Math.cos(a) * 2.3) < .36 || broken === 1 && Math.cos(a) < 0) continue; const rr = RE82 + .03 + hash81(sd, i, 92) * .2 + (q > .85 ? .22 : 0), x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr, y = Y16.bank(x, z), k = .022 + .034 * hash81(i, 5, sd) ** 2; if (!(y > 0)) continue; lump82(s, { x, y: y + k * .15, z, rx: k * 1.3, ry: k * .8, rz: k, yaw: q * 9, seg: 5, ring: 2, rough: .3, seed: sd + i, col: stoneCol82(BASALT82[i % 6], sd + i, .2) }); }
  /* things left at the door: a rush basket, a net bag on a peg, clay pots (ref 02) */
  if (broken !== 2 && !H16?.drawDoor) {
    const bz = cz + R + 2.35;
    tube82(s, [{ p: [cx + 1.25, g + 1.0, bz], r: .19 }, { p: [cx + 1.25, g + 1.18, bz], r: .22 }, { p: [cx + 1.25, g + 1.36, bz], r: .23 }], { seg: 12, cap: false, col: (p, n, t, a) => (Math.floor(t * 6) + Math.floor(a * 3.8)) % 2 ? [.6, .5, .3] : [.5, .4, .24] });
    lump82(s, { x: cx + 1.25, y: g + 1.02, z: bz, rx: .19, ry: .02, rz: .19, seg: 10, ring: 2, col: () => [.45, .36, .22] });
    for (const [dx, dz, r, hh] of [[-1.2, 0, .17, .26], [-1.5, .32, .13, .2]]) tube82(s, [{ p: [cx + dx, g + 1.0, bz + dz], r: r * .55 }, { p: [cx + dx, g + 1.0 + hh * .45, bz + dz], r }, { p: [cx + dx, g + 1.0 + hh * .85, bz + dz], r: r * .6 }, { p: [cx + dx, g + 1.0 + hh, bz + dz], r: r * .55 }], { seg: 12, col: (p, n, t) => t > .55 && t < .7 ? [.38, .18, .1] : scl82([.58, .34, .21], .9 + vn82(p[0] * 9, p[1] * 9, p[2] * 9) * .2) });
    const nx = cx + 1.3, nz = cz + R + .42;
    tube82(s, [{ p: [nx, g + 2.62, nz], r: .015 }, { p: [nx, g + 2.48, nz + .04], r: .012 }], { seg: 4, col: () => [.3, .22, .14] });
    lump82(s, { x: nx, y: g + 2.18, z: nz + .06, rx: .16, ry: .3, rz: .07, seg: 10, ring: 6, rough: .15, seed: 5, col: (p) => (Math.abs(Math.sin(p[0] * 40 + p[1] * 40)) < .25 || Math.abs(Math.sin(p[0] * 40 - p[1] * 40)) < .25) ? [.42, .34, .22] : [.68, .58, .4] });
  }
  /* the island's things around the house (rounded, from v81), in this buffer */
  for (const p of props) { const f = ROUND81[p.tid]; if (!f || Math.hypot(p.cx - cx, p.cz - cz) > 13) continue; const own = islStructure81(p); if (p.tid === 'hearth' && !own) continue; if (own && own.style82 && !own.removed && Math.hypot(p.cx - (own.x + MID81 + .5), p.cz - (own.z + MID81 + .5)) < RL82 + (p.tid === 'jars81' && HH.rooms16?.takes(own) ? .3 : 0)) continue; f(V, p); }   /* what stands in a room, jars against the inside of its wall too, belongs to that room (055zzzzzzh), whichever house is being made: until 28 Dec 2026 only this one's was left out, and a neighbour's pale round jars were drawn once more inside the clay pots of the room */
  return V;
}
{ const old = islMesh81; islMesh81 = function (h) { if (h && h.style82) return islMesh82(h); return old.apply(this, arguments); }; }
/* ---------- the round room, firelit (ref 02, the interior) ---------- */
const ST82 = { prog: null, M: new Map() };
function stProg82() {
  if (ST82.prog) return ST82.prog;
  ST82.prog = mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute vec3 aL;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vC,vL;varying float vS,vD;
void main(){vec3 n=normalize(aNor);vec3 V=uCam-aPos;if(dot(n,V)<0.)n=-n;vS=clamp(.68+.18*n.y+.16*max(dot(n,normalize(vec3(.5,.7,.35))),0.),.46,1.1);vD=length(V);vC=aCol;vL=aL;gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uFlick;varying vec3 vC,vL;varying float vS,vD;${FOGF}
void main(){vec3 c;if(vL.x<-.5)c=vC*(.82+.3*uFlick);else{vec3 lit=(max(uSkyCol*uSkyLevel*vL.x,vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*(vL.y*vL.y*1.25+vL.z*uFlick))*vS;c=vC*lit;}gl_FragColor=vec4(post(c,vD),1.);}`);
  return ST82.prog;
}
const EMBER82 = Object.assign([1, .56, .2], { em: 1 }), EMBER82b = Object.assign([.95, .32, .1], { em: 1 }), SKY82 = Object.assign([.6, .66, .74], { sky: 1 });
function roomProps82(h) { const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5; return props.filter(p => islStructure81(p) === h && Math.hypot(p.cx - cx, p.cz - cz) < RL82 + .2); }
function interior82(h) {
  const g = h.y, cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, sd = (h.x * 7 + h.z * 13) % 97, P = roomProps82(h), hearth = P.find(p => p.tid === 'hearth'), lit = !!(hearth && hearth.t.emit);
  const fire = hearth ? [hearth.cx, g + 1.35, hearth.cz] : null, heat0 = lit ? 1.35 : .95;
  const s = sink82('st', (x, y, z, nx, ny, nz, c) => {
    if (c.em) return [-1, 0, 0]; if (c.sky) return [1, 0, 0];
    const dl = .55 * Math.exp(-Math.hypot(x - cx, y - (g + 2), z - (cz + RL82)) / 2.2) + .3 * Math.exp(-Math.hypot(x - cx, y - (g + YC82), z - cz) / 1.6);
    const X = clamp(Math.floor(x + nx * .3), 0, SX - 1), Y = clamp(Math.floor(y + ny * .3), 0, SY - 1), Z = clamp(Math.floor(z + nz * .3), 0, SZ - 1);
    return [Math.max(sunFrac(X, Y, Z), dl), blight[IDX(X, Y, Z)] / 10, fire ? heat0 * Math.exp(-Math.hypot(x - fire[0], y - fire[1], z - fire[2]) / 3.0) : 0];
  });
  const door = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .17, ring = (r, a, y) => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r];
  const quad = (a, b, c, d, n, ca, cb, cc, cd) => { for (const [p, q] of [[a, ca], [b, cb], [c, cc], [a, ca], [c, cc], [d, cd]]) s.v(p[0], p[1], p[2], n[0], n[1], n[2], q); };
  /* the floor: trodden earth, ash grey round the hearth */
  { const NR = 7, NA = 40; for (let i = 0; i < NR; i++) for (let k = 0; k < NA; k++) { const r0 = i / NR * (RL82 + .05), r1 = (i + 1) / NR * (RL82 + .05), a0 = k / NA * 6.2832, a1 = (k + 1) / NA * 6.2832, y = g + 1.012;
    const col = p => { const r = Math.hypot(p[0] - cx, p[2] - cz); let c = scl82([.4, .31, .23], .82 + fbm82(p[0] * 2, 1, p[2] * 2) * .36); if (r < 1) c = mix82(c, [.3, .28, .26], (1 - r) * .8); return c; };
    const A = ring(r0, a0, y), B = ring(r1, a0, y), C2 = ring(r1, a1, y), D = ring(r0, a1, y); quad(A, B, C2, D, [0, 1, 0], col(A), col(B), col(C2), col(D)); } }
  /* the wall: clay plaster, an ochre band with a row of pale triangles, smoke darkening toward the rafters */
  const NA = 64, rows = [1, 1.72, 2.28, 3.02];
  const wallCol = (y, p) => { const k = .86 + fbm82(p[0] * 1.8, p[1] * 1.8, p[2] * 1.8) * .26; if (y >= 1.72 && y <= 2.28) return scl82([.5, .19, .11], k); const c = scl82([.6, .48, .35], k); return y > 2.28 ? mix82(c, [.25, .2, .17], (y - 2.28) / .74 * .65) : c; };
  for (let k = 0; k < NA; k++) { const a0 = k / NA * 6.2832, a1 = (k + 1) / NA * 6.2832, am = (a0 + a1) / 2; if (door(am)) continue; const n = [-Math.sin(am), 0, -Math.cos(am)];
    for (let j = 0; j < rows.length - 1; j++) { const y0 = rows[j], y1 = rows[j + 1], A = ring(RL82, a0, g + y0), B = ring(RL82, a1, g + y0), C2 = ring(RL82, a1, g + y1), D = ring(RL82, a0, g + y1), c0 = wallCol(y0 + .001, A), c1 = wallCol(y1 - .001, D); quad(A, B, C2, D, n, c0, wallCol(y0 + .001, B), wallCol(y1 - .001, C2), c1); } }
  for (let k = 0; k < 30; k++) { const a = (k + .5) / 30 * 6.2832; if (door(a) || door(a - .1) || door(a + .1)) continue; const w = 6.2832 / 30 * .36, r = RL82 - .01, n = [-Math.sin(a), 0, -Math.cos(a)];
    const L = ring(r, a - w, g + 1.79), Rr = ring(r, a + w, g + 1.79), T = ring(r, a, g + 2.21); for (const p of [L, Rr, T]) s.v(p[0], p[1], p[2], n[0], n[1], n[2], [.8, .68, .5]);
    const a2 = a + 6.2832 / 60, L2 = ring(r, a2 - w * .45, g + 2.21), R2 = ring(r, a2 + w * .45, g + 2.21), B2 = ring(r, a2, g + 1.98); for (const p of [L2, R2, B2]) s.v(p[0], p[1], p[2], n[0], n[1], n[2], [.2, .1, .07]); }
  for (const sgn of [-1, 1]) tube82(s, [{ p: ring(RL82 - .04, sgn * .18, g + 1), r: .06 }, { p: ring(RL82 - .04, sgn * .18, g + 3.02), r: .055 }], { seg: 6, col: (p) => scl82([.34, .24, .15], .85 + vn82(p[1] * 5, 1, 2) * .3) });
  /* the roof from inside: a cone of reed matting on rafters, purlin rings, the smoke hole at the top */
  { const NR = 9, NA2 = 64, dr = .42 - RL82, dy = YC82 - YW82, nl = Math.hypot(dr, dy);
    for (let i = 0; i < NR; i++) for (let k = 0; k < NA2; k++) { const t0 = i / NR, t1 = (i + 1) / NR, a0 = k / NA2 * 6.2832, a1 = (k + 1) / NA2 * 6.2832, am = (a0 + a1) / 2;
      const P2 = (t, a) => ring(RL82 + dr * t, a, g + YW82 + dy * t), n = [-Math.sin(am) * dy / nl, -Math.abs(dr) / nl, -Math.cos(am) * dy / nl];
      const col = (t, a) => { const st = vn82(a * 26, t * 4, sd), c = scl82([.52, .4, .23], .78 + st * .38); return mix82(c, [.16, .12, .1], Math.pow(t, 1.4) * .75); };
      quad(P2(t0, a0), P2(t1, a0), P2(t1, a1), P2(t0, a1), n, col(t0, a0), col(t1, a0), col(t1, a1), col(t0, a1)); }
    const off = .05, inN = (a) => [-Math.sin(a) * dy / nl * off, -Math.abs(dr) / nl * off, -Math.cos(a) * dy / nl * off];
    for (let k = 0; k < 18; k++) { const a = k / 18 * 6.2832 + .09, o = inN(a), A = ring(RL82 - .02, a, g + YW82 - .02), B = ring(.46, a, g + YC82 - .03); tube82(s, [{ p: [A[0] + o[0], A[1] + o[1], A[2] + o[2]], r: .05 }, { p: [B[0] + o[0], B[1] + o[1], B[2] + o[2]], r: .035 }], { seg: 5, col: (p, nn, t) => mix82([.3, .2, .13], [.12, .09, .07], t * .8) }); }
    for (const t of [.33, .66]) { const pts = []; for (let k = 0; k <= 36; k++) { const a = k / 36 * 6.2832, o = inN(a), p = ring(RL82 + dr * t, a, g + YW82 + dy * t); pts.push({ p: [p[0] + o[0] * 1.6, p[1] + o[1] * 1.6, p[2] + o[2] * 1.6], r: .035 }); } tube82(s, pts, { seg: 5, col: () => scl82([.28, .19, .12], 1 - t * .4) }); }
    const hole = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.2832; hole.push({ p: ring(.44, a, g + YC82 - .02), r: .05 }); } tube82(s, hole, { seg: 5, col: () => [.1, .08, .07] });
    for (let k = 0; k < 16; k++) { const a0 = k / 16 * 6.2832, a1 = (k + 1) / 16 * 6.2832, y = g + YC82 + .28, c = [cx, y, cz]; for (const p of [c, ring(.46, a0, y), ring(.46, a1, y)]) s.v(p[0], p[1], p[2], 0, -1, 0, SKY82); } }
  /* two posts under the roof */
  for (const sgn of [-1, 1]) { const x = cx + sgn * 2, top = g + coneY82(2) + .06; tube82(s, [{ p: [x, g + 1, cz], r: .13 }, { p: [x, g + 2, cz + .01], r: .115 }, { p: [x, top, cz], r: .1 }], { seg: 9, col: (p, n, t) => mix82(scl82([.38, .27, .17], .85 + vn82(p[1] * 3, p[0] * 9, p[2] * 9) * .3), [.14, .1, .08], Math.max(0, t - .55) * 1.6) }); }
  /* the hearth: a ring of stones, ash, burning wood, a clay pot on three stones */
  if (hearth) {
    const hx = hearth.cx, hz = hearth.cz;
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.2832; lump82(s, { x: hx + Math.sin(a) * .5, y: g + 1.08, z: hz + Math.cos(a) * .5, rx: .15, ry: .11, rz: .12, yaw: -a, seg: 7, ring: 3, rough: .3, seed: sd + i, col: (p, n) => scl82(stoneCol82(BASALT82[i % 6], sd + i, 0)(p, n), n[1] > .3 ? .8 : .55) }); }
    lump82(s, { x: hx, y: g + 1.02, z: hz, rx: .4, ry: .03, rz: .4, seg: 10, ring: 3, col: (p) => mix82([.33, .31, .29], [.2, .19, .18], vn82(p[0] * 9, 1, p[2] * 9)) });
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .4, d = [Math.sin(a), 0, Math.cos(a)]; tube82(s, [{ p: [hx - d[0] * .3, g + 1.06, hz - d[2] * .3], r: .05 }, { p: [hx + d[0] * .3, g + 1.13, hz + d[2] * .3], r: .045 }], { seg: 6, col: (p, n, t) => t > .45 && t < .6 ? EMBER82b : [.14, .1, .08] }); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .06 + hash81(i, sd, 3) * .17; lump82(s, { x: hx + Math.sin(a) * r, y: g + 1.05, z: hz + Math.cos(a) * r, rx: .05, ry: .03, rz: .05, seg: 5, ring: 2, col: () => !lit && i % 3 ? [.2, .17, .15] : i % 2 ? EMBER82 : EMBER82b }); }
    const px = hx + .78, pz = hz - .2;
    for (let i = 0; i < 3; i++) { const a = i * 2.094; lump82(s, { x: px + Math.sin(a) * .15, y: g + 1.06, z: pz + Math.cos(a) * .15, rx: .07, ry: .06, rz: .07, seg: 6, ring: 3, rough: .3, seed: i, col: stoneCol82(BASALT82[i], i, 0) }); }
    tube82(s, [{ p: [px, g + 1.1, pz], r: .1 }, { p: [px, g + 1.22, pz], r: .19 }, { p: [px, g + 1.36, pz], r: .16 }, { p: [px, g + 1.42, pz], r: .14 }], { seg: 12, col: (p, n, t) => mix82([.5, .3, .19], [.16, .12, .1], Math.max(0, .5 - t)) });
  }
  /* sleeping places: a rush mat, a goatskin, a rolled skin for the head (ref 02) */
  for (const p of P) {
    if (p.tid !== 'bed') continue;
    const along = p.rot & 1 ? [1, 0, 0] : [0, 0, 1], side = p.rot & 1 ? [0, 0, 1] : [1, 0, 0], toC = Math.sign((cx - p.cx) * along[0] + (cz - p.cz) * along[2]) || 1, y = g + 1.02;
    const at = (u, v, yy) => [p.cx + along[0] * u + side[0] * v, yy, p.cz + along[2] * u + side[2] * v];
    for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) { const u0 = -.98 + i * .196, u1 = u0 + .196, v0 = -.46 + j * .184, v1 = v0 + .184, c = (i + j) % 2 ? [.6, .5, .31] : [.5, .4, .24]; quad(at(u0, v0, y), at(u1, v0, y), at(u1, v1, y), at(u0, v1, y), [0, 1, 0], c, c, c, c); }
    const yaw = Math.atan2(along[0], along[2]), fur = hash81(p.id, 3, 5) < .5 ? [[.6, .5, .38], [.78, .7, .56]] : [[.36, .28, .2], [.52, .42, .3]];
    lump82(s, { x: p.cx + along[0] * toC * .12, y: y + .03, z: p.cz + along[2] * toC * .12, rx: .4, ry: .07, rz: .78, yaw, seg: 12, ring: 5, rough: .12, seed: p.id, flat: .2, col: (q) => mix82(fur[0], fur[1], vn82(q[0] * 5, q[1] * 5, q[2] * 5)) });
    const hp = at(-toC * .78, 0, y + .09); tube82(s, [{ p: [hp[0] - side[0] * .32, hp[1], hp[2] - side[2] * .32], r: .08 }, { p: [hp[0] + side[0] * .32, hp[1], hp[2] + side[2] * .32], r: .085 }], { seg: 9, cap: true, col: () => fur[1] });
  }
  for (const p of P) if (p.tid === 'vale_clue') {
    lump82(s, { x: p.cx, y: g + 1.045, z: p.cz, rx: .28, ry: .035, rz: .25, seg: 8, ring: 3, rough: .18, seed: p.id, col: () => [.32, .22, .14] });
    lump82(s, { x: p.cx, y: g + 1.09, z: p.cz, rx: .21, ry: .025, rz: .17, seg: 8, ring: 3, rough: .12, sq: .5, seed: p.id, col: stoneCol82([.6, .54, .42], p.id, .1) });
  }
  /* storage along the wall: tall clay jars with a burnished band, rush baskets */
  { const occupied = (x, z) => { const pc = pcell.get(IDX(Math.floor(x), g + 1, Math.floor(z))); return (pc && pc.tid === 'bed') || Math.abs(Math.abs(x - cx) - 2) < .45 && Math.abs(z - cz) < .45; };
    const spots = [-.62, .62, 1.45, -1.45, 2.3, -2.3, 2.85, -2.85, 1.05, -1.05]; let n = 0;
    for (const a of spots) { const r = RL82 - .36, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (occupied(x, z) || n > 6) continue; n++;
      if (n % 3 === 0) { tube82(s, [{ p: [x, g + 1.01, z], r: .18 }, { p: [x, g + 1.22, z], r: .2 }, { p: [x, g + 1.4, z], r: .21 }], { seg: 12, col: (q, nn, t, aa) => (Math.floor(t * 7) + Math.floor(aa * 4)) % 2 ? [.58, .48, .29] : [.47, .37, .22] }); continue; }
      const H = .5 + hash81(n, sd, 1) * .25, R0 = .18 + hash81(sd, n, 2) * .06; const pts = [[0, .5], [.25, .95], [.55, 1], [.82, .72], [.92, .5], [1, .55]].map(([t, k]) => ({ p: [x, g + 1.01 + H * t, z], r: R0 * k }));
      tube82(s, pts, { seg: 14, col: (q, nn, t, aa) => { const c = scl82([.6, .35, .21], .86 + vn82(q[0] * 8, q[1] * 8, q[2] * 8) * .24); return t > .45 && t < .62 && Math.sin(aa * 9 + t * 40) > 0 ? [.32, .14, .09] : c; } }); } }
  /* a rush mat by the fire */
  { const y = g + 1.016, x0 = cx - 1.45, z0 = cz + .6; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const c = (i + j) % 2 ? [.58, .48, .3] : [.48, .38, .23]; quad([x0 + i * .18, y, z0 + j * .18], [x0 + i * .18 + .18, y, z0 + j * .18], [x0 + i * .18 + .18, y, z0 + j * .18 + .18], [x0 + i * .18, y, z0 + j * .18 + .18], [0, 1, 0], c, c, c, c); } }
  return new Float32Array(s.V);
}
function interiorSig82(h) { let k = 2166136261; for (const [x, y, z] of h.blocks) k = Math.imul(k ^ get(x, y, z), 16777619); for (const p of roomProps82(h)) k = Math.imul(k ^ (p.id * 8 + p.rot * 2 + (p.t.emit ? 1 : 0) + 1), 16777619); return k >>> 0; }
/* Damaged and empty houses use the same rounded art language, with the real
   remaining wall cells deciding height. No invented furnishings or repairs. */
function ruinInterior82(h) {
  const g = h.y, cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, sd = h.x * 7 + h.z * 13;
  const cells = new Set(h.blocks.map(([x, y, z]) => IDX(x, y, z)));
  const present = (a, y) => [3.5, 3.8, 4.15, 4.4].some(r => {
    const x = Math.floor(cx + Math.sin(a) * r), z = Math.floor(cz + Math.cos(a) * r), Y = Math.floor(g + y);
    return cells.has(IDX(x, Y, z)) && get(x, Y, z) !== AIR;
  });
  const s = sink82('st', (x, y, z, nx, ny, nz) => {
    const X = clamp(Math.floor(x + nx * .2), 0, SX - 1), Y = clamp(Math.floor(y + ny * .2), 0, SY - 1), Z = clamp(Math.floor(z + nz * .2), 0, SZ - 1);
    /* Open ruins receive broad skylight; a voxel sample must not paint
       alternating black columns across a continuous curved wall. */
    const open = h.broken81 === 2 ? .72 : .5 + Math.max(0, (cz - z) / (RL82 * 2) + .25) * .3;
    return [open + sunFrac(X, Y, Z) * .12, blight[IDX(X, Y, Z)] / 10 * .25, 0];
  });
  const ring = (r, a, y) => [cx + Math.sin(a) * r, g + y, cz + Math.cos(a) * r];
  const tri = (A, B, C, n, col) => { if (n[1] === 1) { const x = Math.floor((A[0] + B[0] + C[0]) / 3), z = Math.floor((A[2] + B[2] + C[2]) / 3); if (cells.has(IDX(x, g, z)) && get(x, g, z) === AIR) return; } for (const p of [A, B, C]) s.v(...p, ...n, typeof col === 'function' ? col(p) : col); };
  /* A trodden earth disk covers the square collision floor, including exposed
     cell corners at a collapsed wall. Its slight height variation is smooth. */
  for (let i = 0; i < 24; i++) for (let k = 0; k < 96; k++) {
    const a = k / 96 * Math.PI * 2, b = (k + 1) / 96 * Math.PI * 2, r0 = i / 24 * 4.1, r1 = (i + 1) / 24 * 4.1;
    const P = (r, a) => { const p = ring(r, a, 1.025); p[1] += (vn82(p[0] * .7, 3, p[2] * .7) - .5) * .018; return p; };
    const col = p => scl82([.4, .31, .23], .8 + fbm82(p[0] * 2, 1, p[2] * 2) * .4);
    const A = P(r0, a), B = P(r1, a), C = P(r1, b), D = P(r0, b);
    tri(A, B, C, [0, 1, 0], col); tri(A, C, D, [0, 1, 0], col);
  }
  /* Curved clay and ochre follow surviving stone, with irregular exposed tops. */
  for (let k = 0; k < 72; k++) {
    const a = k / 72 * Math.PI * 2, b = (k + 1) / 72 * Math.PI * 2, am = (a + b) / 2;
    if (Math.abs(Math.atan2(Math.sin(am), Math.cos(am))) < .18) continue;
    const n = [-Math.sin(am), 0, -Math.cos(am)];
    for (const [lo, hi] of [[1, 1.7], [1.7, 2], [2, 2.3], [2.3, 3.02]]) {
      const mid = (lo + hi) / 2; if (!present(am, mid)) continue;
      const top = hi - (present(am, hi + .15) ? 0 : hash81(k, sd, 9) * .1);
      const A = ring(RL82, a, lo), B = ring(RL82, b, lo), C = ring(RL82, b, top), D = ring(RL82, a, top);
      const col = p => scl82(mid > 1.7 && mid < 2.3 ? [.46, .2, .13] : [.53, .43, .32], .85 + fbm82(p[0] * 2, p[1] * 2, p[2] * 2) * .25);
      tri(A, B, C, n, col); tri(A, C, D, n, col);
      if (!present(am, hi + .15)) lump82(s, { x: cx + Math.sin(am) * (RL82 + .65), y: g + top, z: cz + Math.cos(am) * (RL82 + .65), rx: .26, ry: .11, rz: .7, yaw: am, seg: 10, ring: 4, rough: .23, seed: sd + k, col: stoneCol82(BASALT82[k % 6], sd + k) });
    }
  }
  /* Worn painted triangles and rounded exposed masonry break up the band. */
  for (let k = 0; k < 30; k++) {
    const a = (k + .5) / 30 * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3 || !present(a, 2)) continue;
    const w = .07, n = [-Math.sin(a), 0, -Math.cos(a)], r = RL82 - .014;
    tri(ring(r, a - w, 1.8), ring(r, a + w, 1.8), ring(r, a, 2.18), n, scl82([.72, .61, .45], .85 + hash81(k, sd, 8) * .15));
  }
  for (let k = 0; k < 72; k++) {
    const a = (k + .5) / 72 * Math.PI * 2, da = Math.PI * 2 / 72;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3) continue;
    for (const y of [1.3, 1.8, 2.3, 2.8]) if (present(a, y) && (!present(a - da, y) || !present(a + da, y))) {
      lump82(s, { x: cx + Math.sin(a) * (RL82 + .65), y: g + y, z: cz + Math.cos(a) * (RL82 + .65), rx: .26, ry: .28, rz: .7, yaw: a, seg: 10, ring: 5, rough: .25, seed: sd + k + y, col: stoneCol82(BASALT82[k % 6], sd + k, .3) });
    }
  }
  /* Only the shuttered house retains the southern half of its roof. */
  if (h.broken81 === 1) for (let k = 0; k < 48; k++) {
    const a = k / 48 * Math.PI * 2, b = (k + 1) / 48 * Math.PI * 2, am = (a + b) / 2;
    if (Math.cos(am) < 0) continue;
    const A = ring(RL82, a, YW82), B = ring(RL82, b, YW82), C = ring(.42, b, YC82), D = ring(.42, a, YC82);
    const n = nrm82([-Math.sin(am), -1, -Math.cos(am)]);
    tri(A, B, C, n, [.36, .27, .17]); tri(A, C, D, n, [.36, .27, .17]);
    if (k % 3 === 0) tube82(s, [{ p: A.map((v, i) => v + n[i] * .04), r: .055 }, { p: D.map((v, i) => v + n[i] * .04), r: .035 }], { seg: 7, col: () => [.24, .17, .11] });
  }
  /* Real jars and work props retain their original IDs, stock and interactions. */
  const V = [];
  for (const p of roomProps82(h)) {
    if (ROUND81[p.tid]) ROUND81[p.tid](V, p);
    if (p.tid === 'vale_clue' || p.tid === 'vale_record') {
      lump82(s, { x: p.cx, y: g + 1.075, z: p.cz, rx: .29, ry: .06, rz: .24, seg: 10, ring: 4, rough: .2, seed: p.id, col: stoneCol82(BASALT82[3], p.id, .4) });
      lump82(s, { x: p.cx, y: g + 1.145, z: p.cz, rx: .21, ry: .022, rz: .17, seg: 10, ring: 3, rough: .1, sq: .6, seed: p.id, col: () => [.65, .57, .41] });
    }
  }
  for (let i = 0; i < V.length; i += 10) s.v(V[i], V[i + 1], V[i + 2], V[i + 3], V[i + 4], V[i + 5], V.slice(i + 6, i + 9));
  return new Float32Array(s.V);
}

function drawInteriors82(sk, amb, fogNear, fogFar, fogCol) {
  const now = performance.now() / 1000; let pr = null;
  (VALE63.structures || []).forEach((h, i) => {
    if (!h?.style82 || h.removed || HH.rooms16?.takes(h)) return; const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, dx = cx - camEx, dz = cz - camEz;   /* whole houses: 055zzzzzzh */
    if (dx * dx + dz * dz > 34 * 34 || !frusSphere(cx, h.y + 3, cz, 5)) return;
    let m = ST82.M.get(i); const sig = interiorSig82(h);
    if (!m || m.sig !== sig || (m.wv !== worldVer && now - m.t > 5)) {
      const V = h.broken81 ? ruinInterior82(h) : interior82(h); if (!m) { m = { buf: gl.createBuffer() }; ST82.M.set(i, m); }
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); Object.assign(m, { n: V.length / 12, sig, wv: worldVer, t: now });
    }
    if (!pr) { pr = stProg82(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aL); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); setFogU(pr, fogNear, fogFar, fogCol); gl.uniform1f(pr.u.uFlick, .88 + .12 * Math.sin(now * 11.3) * Math.sin(now * 6.1 + 1.3)); gl.disable(gl.CULL_FACE); }
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(pr.a.aL, 3, gl.FLOAT, false, 48, 36);
    gl.drawArrays(gl.TRIANGLES, 0, m.n); ST82.drawn = (ST82.drawn || 0) + m.n;
  });
  if (pr) { gl.enable(gl.CULL_FACE); gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12); }
}
{ const old = drawHouses; drawHouses = function (sk, amb, fogNear, fogFar, fogCol) { const r = old.apply(this, arguments); try { if (sk && VALE63.made) drawInteriors82(sk, amb, fogNear, fogFar, fogCol); } catch (err) { logErr?.(err && err.message, 'room82'); } return r; }; }
/* ---------- 6. the grinding stone (owner: the back and forth quern only, ref 02) ---------- */
PROP_TYPES.quern81.label = 'Grinding stone';
TASK81.quern.act = 'Grinding toasted barley on the grinding stone';
WORKACT81['Lina Fen'] = 'Grinding herbs on the grinding stone';
/* The saddle stone is ankle high, not a full-cell wall. Align a worker close
   enough to reach it after the ordinary routine path has arrived. */
PROP_TYPES.quern81.block = false;
{ const old = stepTarget81; stepTarget81 = function (e, s, kind, R) {
  const tg = old.apply(this, arguments); if (s.task !== 'quern' || kind !== 'work') return tg;
  const p = propById(s.prop); if (!p) return tg;
  const d = Math.hypot(s.x - p.cx, s.z - p.cz) || 1;
  return { ...tg, x: p.cx + (s.x - p.cx) / d * .64, z: p.cz + (s.z - p.cz) / d * .64 };
}; }
{  civicCase=HH.host("civicCase",civicCase,"civicCase#50");
HH.on("civicCase:filter",function(r,e,dt){
  if (e.v?.cur === 'isl81' && e.working81 && e.v.pose68 === 'i_quern') {
    const s = islWorkSpot81(e); if (s?.task === 'quern') {
      const tg = stepTarget81(e, s, 'work', e.v.rt81), d = Math.hypot(e.x - tg.x, e.z - tg.z);
      if (d < 1.25) { const k = Math.min(1, dt * 8); e.x += (tg.x - e.x) * k; e.z += (tg.z - e.z) * k; }
    }
  }
  return r;
},{id:"civicCase@v101:17839",owner:"lead",order:17839,stage:"civicCase#50",direct:null}); }
function quernAxis82(p) {
  if (p.qax82 && p.qax82.v === worldVer) return p.qax82;
  let u = [1, 0];
  for (const h of VALE63.structures || []) for (const s of Object.values(h?.work81 || {})) if (s.prop === p.id) { const L = Math.hypot(s.fx - s.x, s.fz - s.z) || 1; u = [(s.fx - s.x) / L, (s.fz - s.z) / L]; }
  return p.qax82 = { u, v: worldVer, yaw: Math.atan2(-u[1], u[0]) };
}
const quernPhase82 = (k, now) => now * 4.49 + k * 1.3;
ROUND81.quern81 = (V, p) => {
  const s = hsInto82(V), A = quernAxis82(p), [ux, uz] = A.u, x = p.cx + ux * .08, z = p.cz + uz * .08;
  lump82(s, { x, y: p.y + .1, z, rx: .42, ry: .12, rz: .24, yaw: A.yaw, seg: 12, ring: 5, rough: .14, flat: .55, seed: p.id, col: stoneCol82(BASALT82[3], p.id, .35) });
  lump82(s, { x, y: p.y + .205, z, rx: .32, ry: .025, rz: .16, yaw: A.yaw, seg: 10, ring: 3, col: (q) => mix82([.5, .47, .43], [.82, .76, .62], vn82(q[0] * 7, 1, q[2] * 7) * .6) });
  lump82(s, { x: x + ux * .5, y: p.y + .03, z: z + uz * .5, rx: .2, ry: .05, rz: .16, yaw: A.yaw, seg: 8, ring: 3, rough: .3, seed: 3, col: () => IC81.flour });
  const bx = x - uz * .45, bz = z + ux * .45; tube82(s, [{ p: [bx, p.y + .01, bz], r: .1 }, { p: [bx, p.y + .09, bz], r: .15 }, { p: [bx, p.y + .13, bz], r: .14 }], { seg: 12, col: (q, n, t) => t > .8 ? [.66, .58, .4] : [.56, .33, .2] });
};
function islDynamic82(far) {
  const now = performance.now() / 1000, F2 = (far + 10) * (far + 10);
  for (const p of props) {
    if (p.tid !== 'quern81') continue; const dx = p.cx - camEx, dz = p.cz - camEz; if (dx * dx + dz * dz > F2) continue;
    const A = quernAxis82(p), [ux, uz] = A.u, w = villagers().find(e => e.v.cur === 'isl81' && e.working81 && e.v.pose68 === 'i_quern' && Math.hypot(e.x - p.cx, e.z - p.cz) < 1.6);
    const off = w ? Math.sin(quernPhase82(uid68(w) % 3, now)) * .13 - .02 : -.16; p.qa81 = off;
    const c = BASALT82[1]; ibAdd('made16hand', p.cx + ux * (.08 + off), (p.gy16 ?? p.y) + .268, p.cz + uz * (.08 + off), A.yaw, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0);
  }
  for (const e of villagers()) {
    if (!e.carry81 || e.hidden) continue; const dx = e.x - camEx, dz = e.z - camEz; if (dx * dx + dz * dz > F2) continue;
    if (HH.work16 && HH.work16.stone) HH.work16.stone(e);   /* 055zzzzzzzzm: between the hands */
  }
}
islDynamic81 = islDynamic82;
/* kneeling at the near end, both hands on the hand stone, the whole body rocking into each push */
ACTpose('i_quern', (A, w, t, D, o, a) => {
  kneel81(A, w, D); const ph = quernPhase82((a && a.v) || 0, performance.now() / 1000), push = (1 + Math.sin(ph)) / 2;
  lArms(A, o, w, [.95 + .42 * push, .8 - .62 * push, .05, .22]); lwA(A.T1, 0, -.45 - .32 * push, w); lwA(A.H1, 0, -.3 + .12 * push, w);
});
/* ---------- 7. the goat pen at Sela's hearth (ref 02) ---------- */
islProp81('wattle82', 'Wattle pen', 1, 1, 1, { block: true }, []);
ROUND81.wattle82 = (V, p) => {
  const pen = V82.pen; if (!pen) return; const s = hsInto82(V), a = Math.atan2(p.cx - pen.x, p.cz - pen.z), t = [Math.cos(a), -Math.sin(a)], y = p.y;
  const wood = q => scl82([.42, .32, .2], .8 + vn82(q[0] * 6, q[1] * 6, q[2] * 6) * .35);
  for (const sg of [-1, 1]) tube82(s, [{ p: [p.cx + t[0] * .5 * sg, y - .05, p.cz + t[1] * .5 * sg], r: .045 }, { p: [p.cx + t[0] * .5 * sg, y + 1.08, p.cz + t[1] * .5 * sg], r: .038 }], { seg: 5, col: wood });
  for (let j = 0; j < 6; j++) { const yy = y + .14 + j * .16, w = (j % 2 ? .035 : -.035), nx = Math.sin(a), nz = Math.cos(a); tube82(s, [{ p: [p.cx - t[0] * .56, yy, p.cz - t[1] * .56], r: .028 }, { p: [p.cx + nx * w, yy + .01, p.cz + nz * w], r: .03 }, { p: [p.cx + t[0] * .56, yy, p.cz + t[1] * .56], r: .028 }], { seg: 5, col: q => scl82([.52, .42, .27], .82 + vn82(q[0] * 9, q[1] * 9, j) * .3) }); }
};
function makePen82() {
  const S = VALE63.structures || [], h = S[2]; if (!h?.style81) return;
  const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, hx = town.hall ? town.hall.cx : cx, hz = town.hall ? town.hall.cz : cz + 1, L = Math.hypot(cx - hx, cz - hz) || 1, base = Math.atan2((cx - hx) / L, (cz - hz) / L);
  for (const off of [.75, -.75, 1.25, -1.25, .35, -.35, 1.8, -1.8]) {
    const a = base + off, X = Math.floor(cx + Math.sin(a) * 10.5), Z = Math.floor(cz + Math.cos(a) * 10.5), px = X + .5, pz = Z + .5, g0 = groundY(X, Z), ga = Math.atan2(cx - px, cz - pz);
    if (g0 < SEA + 1) continue; let ok = true; const cells = [];
    for (let dz = -3; dz <= 3 && ok; dz++) for (let dx = -3; dx <= 3; dx++) {
      const x = X + dx, z = Z + dz, rr = Math.hypot(x + .5 - px, z + .5 - pz); if (rr > 2.95) continue; const g = groundY(x, z), i = x + z * SX;
      if (Math.abs(g - g0) > 1 || lotAt[i] || roadG[i] || get(x, g + 1, z) !== AIR || pcell.has(IDX(x, g + 1, z)) || S.some(o => o?.style81 && Math.hypot(x + .5 - (o.x + MID81 + .5), z + .5 - (o.z + MID81 + .5)) < BERMR81 + 1.5)) { ok = false; break; }
      if (rr >= 1.9) { const d = Math.atan2(Math.sin(Math.atan2(x + .5 - px, z + .5 - pz) - ga), Math.cos(Math.atan2(x + .5 - px, z + .5 - pz) - ga)); if (Math.abs(d) > .42) cells.push([x, g, z]); }
    }
    if (!ok || cells.length < 10) continue;
    V82.pen = { x: px, z: pz, r: 2.4, ga, ids: [] };
    for (const [x, g, z] of cells) { const p = canPlaceProp(PROP_TYPES.wattle82, x, g + 1, z, 0) === null ? addProp('wattle82', x, g + 1, z, 0, {}) : null; if (p) V82.pen.ids.push(p.id); }
    return;
  }
}
function penGoats82() { const pen = V82.pen; return pen ? ents.filter(g => !g.dead && g.type === 'goat72' && (g.penHome82 || Math.hypot(g.x - pen.x, g.z - pen.z) < pen.r + .5)) : []; }
{ let t = 0;  HH.on("tick:filter",function(r,dt){ t -= dt; if (t > 0 || !running || !V82.pen) return r; t = 4;
  try {
    const pen = V82.pen; if (Math.hypot(P.x - pen.x, P.z - pen.z) > 70) return r;
    const oren = villagers().find(v => v.v.name === 'Oren Clay'), out = oren && oren.v.cur === 'isl81' && oren.working81, mine = penGoats82();
    for (const g of mine) if (!g.penHome82) { g.penHome82 = 1; g.pen82 = 1; }
    if (!out && mine.length < 3) { const a = Math.random() * 6.283, x = pen.x + Math.cos(a) * .9, z = pen.z + Math.sin(a) * .9, y = groundY(Math.floor(x), Math.floor(z)) + 1; const g = spawnMob('goat72', x, y + .02, z); if (g) Object.assign(g, { penHome82: 1, pen82: 1, q72: 1, coat82: 1 + (Math.floor(Math.random() * 4)) }); }
  } catch (err) { logErr?.(err && err.message, 'pen82'); }
  return r;
},{id:"tick@v101:17910",owner:"lead",order:17910,stage:"tick#25",direct:null}); }
/* Oren takes the penned goats out to pasture; they come home to the pen when he stops. */
{ const old = herdTick81; herdTick81 = function (e, s, dt) { if (e?.v?.name === 'Oren Clay') for (const g of penGoats82()) if (!g.herd81) { g.herd81 = uid68(e); g.pen82 = 0; } return old.apply(this, arguments); }; }
{ const old = brain72; brain72 = function (e, dt) {
  const pen = V82.pen;
  if (!pen || e.type !== 'goat72' || e.herd81 || !e.penHome82 || e.hurt > 0) return old.apply(this, arguments);
  e.dirx = e.dirz = e.wantSp = 0; e.t = (e.t || 0) + dt; const d = Math.hypot(e.x - pen.x, e.z - pen.z);
  if (!e.pen82) {
    /* home through the gate: walk round the outside of the ring until the gate is ahead, then in */
    const ga = pen.ga, gx = pen.x + Math.sin(ga) * (pen.r + 1.4), gz = pen.z + Math.cos(ga) * (pen.r + 1.4), a = Math.atan2(e.x - pen.x, e.z - pen.z), off = Math.atan2(Math.sin(ga - a), Math.cos(ga - a));
    if (d < pen.r - .7) e.pen82 = 1;
    else if (Math.hypot(e.x - gx, e.z - gz) < 1.3 || (d < pen.r + .5 && Math.abs(off) < .4)) steer(e, pen.x, pen.z, 1.5, dt);
    else if (Math.abs(off) < .5 || d > pen.r + 5) steer(e, gx, gz, 1.9, dt);
    else { const a2 = a + Math.sign(off) * Math.min(.8, Math.abs(off)), rr = pen.r + 1.5; steer(e, pen.x + Math.sin(a2) * rr, pen.z + Math.cos(a2) * rr, 1.9, dt); }
    return;
  }
  if (d > pen.r - .8) { steer(e, pen.x, pen.z, .9, dt); return; }
  e.stT = (e.stT || 0) - dt; if (e.stT <= 0) { e.stT = 2 + Math.random() * 4; const a = Math.random() * 6.283; e.wx = Math.random() < .5 ? Math.cos(a) : 0; e.wz = e.wx ? Math.sin(a) : 0; e.graze72 = Math.random() < .5 ? 3 : 0; }
  if (e.graze72 > 0) e.graze72 -= dt; if (e.wx || e.wz) steer(e, e.x + e.wx, e.z + e.wz, .5, dt);
}; }
/* ---------- 8. animals from the owner's sheets (refs 03 wolf, 04 lizard); the goat is GOAT16 (055zzzzzzzx), the black bull BULL16 (055zzzzzzzy) ---------- */
{ const old = buildFauna72; buildFauna72 = function (type) {
  if (FMESH[type]) return FMESH[type];
  const make = {
    wolf72: () => { const M = quadMesh72({ len: 1.05, girth: .2, belly: .55, neck: .2, neckR: .14, head: .34, headR: .12, snoutR: .062, ear: .15, earR: .06, leg: .5, legR: .052, tail: .5, tailBush: 1 });
      M.ruff = E72([0, 0, 0], [.21, .22, .2], 12, 7); M.saddle = E72([0, .72, .05], [.17, .08, .42], 12, 6); M.chestP = E72([0, .5, -.38], [.15, .17, .16], 10, 6); M.muzzle = E72([0, 0, 0], [.055, .05, .1], 9, 5); M.tip = E72([0, 0, 0], [.05, .09, .05], 8, 5); M._x = 'wolf'; return M; },
    lizard72: () => { const M = quadMesh72({ len: 1.0, girth: .16, belly: .17, neck: .14, neckR: .11, head: .38, headR: .12, snoutR: .085, ear: 0, earR: 0, leg: .22, legR: .055, tail: 0 });
      M.tailseg = L72([{ t: .02, rx: .12, rz: .1 }, { t: -.35, rx: .09, rz: .08 }, { t: -.75, rx: .05, rz: .045 }, { t: -1.15, rx: .008, rz: .008 }], 'y', 9);
      M.spike = L72([{ t: 0, rx: .018, rz: .03 }, { t: .07, rx: .003, rz: .004 }], 'y', 5); M.fleck = E72([0, 0, 0], [.03, .012, .03], 6, 3); M.bellyL = E72([0, .1, 0], [.13, .06, .4], 10, 5); M._x = 'lizard'; return M; }
  }[type];
  if (!make) return old.apply(this, arguments);
  return FMESH[type] = { parts: make(), shape: type === 'lizard72' ? 'lizard' : 'quad' };
}; }
Object.assign(FCOAT72, { rabbit: [[.66, .55, .41], [.4, .32, .23]], deer: [[.55, .37, .22], [.3, .2, .12]], aurochs72: [[.08, .07, .065], [.04, .035, .032]], wolf72: [[.47, .44, .4], [.25, .23, .21]], lizard72: [[.24, .19, .14], [.62, .3, .1]] });
function drawQuad82(B, M, coat, dk, e, step, walk, down, t) {
  const o = M._o, TAU = 6.2832, X = M._x;
  const body = B;
  const pale = X === 'wolf' ? [.72, .68, .6] : coat;
  hm(body, null, M.barrel, coat, .3); hm(body, null, M.chest, coat, .3); if (M.chestP) hm(body, null, M.chestP, pale, .2); hm(body, null, M.rump, coat, .3);
  if (X === 'wolf') hm(body, null, M.saddle, dk, .2);
  const lx = o.girth * .78, lz = o.len * .32, half = o.leg * .5, hoofC = X === 'wolf' ? [.18, .16, .15] : [dk[0] * .6, dk[1] * .6, dk[2] * .6], legC = X === 'wolf' ? mix82(coat, pale, .5) : coat;
  const offs = [[-lx, -lz, 0], [lx, -lz, .5], [-lx, lz, .5], [lx, lz, 0]];
  for (let i = 0; i < 4; i++) { const sw = down ? (i < 2 ? .6 : -.5) : Math.sin((step + offs[i][2]) * TAU) * .5 * walk, kn = down ? .4 : Math.max(0, Math.cos((step + offs[i][2]) * TAU)) * .6 * walk; legSwing72(body, M, offs[i][0], o.leg, offs[i][1], half, sw, kn, legC, hoofC); }
  if (M.tail) { const sw = Math.sin(t * 1.6) * (o.tailBush ? .15 : .5) * (down ? .1 : 1), T = mM(body, mT(0, o.belly * .9, o.len * .46), mRx(X === 'wolf' ? -.45 : -2.3), mRz(sw)); hm(T, null, M.tail, o.tailBush ? mix82(coat, dk, .4) : coat, .2); if (M.tip) hm(mM(T, mT(0, -o.tail * .95, 0)), null, M.tip, X === 'wolf' ? [.12, .11, .1] : dk, .2); if (X === 'aurochs') hm(mM(T, mT(0, -o.tail, 0)), null, M.tuft, [.05, .04, .04], .1); }
  const grazeV = (e.graze72 || 0) > 0 ? -.5 : 0, na = -.5 + grazeV + (down ? .3 : 0) + Math.sin(t * .6) * .03;
  const N = mM(body, mT(0, o.belly * 1.05, -o.len * .42), mRx(na)); hm(N, null, M.neck, coat, .3);
  if (X === 'wolf') hm(mM(N, mT(0, o.neck * .35, 0)), null, M.ruff, mix82(coat, pale, .3), .2);
  const Hd = mM(N, mT(0, o.neck, 0), mRx(-na - .3 + grazeV * .5)); hm(Hd, null, M.head, coat, .3);
  if (X === 'wolf') hm(mM(Hd, mT(0, -o.headR * .35, -o.head * .7)), null, M.muzzle, pale, .2);
  for (const sd of [-1, 1]) {
    hm(mM(Hd, mT(sd * o.headR * .5, o.headR * .35, -o.head * .35)), null, M.eye, X === 'wolf' ? [.72, .55, .18] : [.05, .04, .035], 1.1);
    if (M.ear) { const ew = Math.sin(t * .9 + sd) * .1; hm(mM(Hd, mT(sd * o.headR * .55, o.headR * .72, o.head * .08), mRz(-sd * (X === 'wolf' ? .12 : .3)), mRx(-.2 + ew)), null, M.ear, coat, .2); }
    if (X === 'aurochs') { const Hn = mM(Hd, mT(sd * o.headR * .62, o.headR * .78, -o.head * .05), mRz(-sd * 1.5708)); hm(Hn, null, sd > 0 ? M.hornR : M.hornL, [.8, .74, .6], .35); }
  }
}
{ const old = drawQuad72; drawQuad72 = function (B, M) { if (M && M._x) return drawQuad82.apply(this, arguments); return old.apply(this, arguments); }; }
{ const old = drawLizard72; drawLizard72 = function (B, M, coat, dk, e, step, walk, t) {
  if (!M || M._x !== 'lizard') return old.apply(this, arguments);
  const body = B; hm(body, null, M.barrel, coat, .25); hm(body, null, M.bellyL, [.42, .34, .24], .2);
  for (let i = 0; i < 9; i++) hm(mM(body, mT(0, .17 + .15 + (i < 4 ? .01 : 0), -.42 + i * .1)), null, M.spike, [.16, .12, .09], .2);
  for (let i = 0; i < 16; i++) { const z = -.42 + hash81(i, 1, 2) * .86, sdd = hash81(i, 3, 4) < .5 ? -1 : 1, x = sdd * .12 * hash81(i, 5, 6); hm(mM(body, mT(x, .17 + .135 - Math.abs(x) * .4, z)), null, M.fleck, [.78, .4, .1], .2); }
  const offs = [[-.2, -.3, 0], [.2, -.3, .5], [-.2, .3, .5], [.2, .3, 0]], hoofC = [.12, .09, .07];
  for (let i = 0; i < 4; i++) { const sw = Math.sin((step + offs[i][2]) * 6.28) * .5 * Math.max(.3, walk); legSwing72(mM(body, mRz(offs[i][0] < 0 ? .75 : -.75)), M, offs[i][0] * .7, .12, offs[i][1], .1, sw, .5, coat, hoofC); }
  const N = mM(body, mT(0, .17, -.46), mRx(-.08)); hm(N, null, M.neck, coat, .25); const Hd = mM(N, mT(0, .1, -.02), mRx(-.05)); hm(Hd, null, M.head, coat, .25);
  for (const sd of [-1, 1]) hm(mM(Hd, mT(sd * .1, .06, -.12)), null, M.eye, [.62, .28, .1], 1);
  const sway = Math.sin(t * 2 + step * 6) * .3; hm(mM(body, mT(0, .17, .48), mRy(sway), mRx(-1.5708)), null, M.tailseg, coat, .2);
}; }
/* ---------- 9. new campaigns get it all; the pen and the look survive save and load ---------- */
{ const old = makeVale63; makeVale63 = function () {
  const was = VALE63.made, r = old.apply(this, arguments);
  if (was || !VALE63.made) return r;
  try { makePen82(); islandLook81(); } catch (err) { logErr?.(err && err.message, 'vale82'); }
  HS.sig = ''; return r;
}; }
{ const save = extSave, load = extLoad, reset = extReset;
  HH.on("extSave:filter",function(d){ d.look82 = { pen: V82.pen }; return d; },{id:"extSave@v101:18013",owner:"lead",order:18013,stage:"extSave#24",direct:0});
  HH.on("extLoad:filter",function(__hhResult,d){ V82.pen = d?.look82?.pen || null; SC82.key = ''; ST82.M.clear(); islandLook81(); },{id:"extLoad@v101:18014",owner:"lead",order:18014,stage:"extLoad#48",direct:1});
  extReset = function () { reset(); V82.pen = null; SC82.key = ''; ST82.M.clear(); };
}


const ORIG_WEAR_PALETTE=Object.freeze({hide:[.52,.365,.245],paleHide:[.77,.665,.53],darkHide:[.31,.205,.135],rush:[.59,.48,.295],palm:[.68,.56,.33],clay:[.44,.28,.19],bone:[.78,.72,.59],ochre:[.56,.18,.11]});const ORIG_WEAR_ROLES=Object.freeze({'Willa Reed':'keeper','Lina Fen':'keeper','Sela Reed':'keeper','Asha Wren':'keeper','Oren Clay':'herder','Soren Moss':'veesatan'});const originalWearClamp=(a,b,x)=>Math.max(a,Math.min(b,x));function originalWearPerson(dn){if(!dn)return false;if(dn.charlabOriginal||dn.islandBorn115)return true;/* v115 claudeB: the island's children wear the island's dress *//* v105 claudeB: ?charlab subjects */const uid=Number(dn.uid);if(!Number.isFinite(uid))return false;if(typeof ORIGINAL68!=='undefined'&&ORIGINAL68.people?.some(q=>Number(q.id)===uid))return true;if(typeof SAGA69!=='undefined'&&SAGA69.actors?.some(q=>Number(q.id)===uid&&q.original))return true;return false;}
function originalWearName(dn){const uid=Number(dn?.uid);if(!uid)return null;const q=typeof SAGA69!=='undefined'?SAGA69.actors?.find(q=>Number(q.id)===uid&&q.original):null;const old=typeof ORIGINAL68!=='undefined'?ORIGINAL68.people?.find(q=>Number(q.id)===uid):null;return q?.original||old?.original||null;}
function originalWearRole(dn){return dn.hhOriginalRole||ORIG_WEAR_ROLES[originalWearName(dn)]||'walker';}
function originalWearMarried(v){if(v?.originalWardrobe?.married!==undefined)return!!v.originalWardrobe.married;if(v?.married===true||v?.isMarried===true||v?.wed===true)return true;if(v?.maritalStatus==='married')return true;return false;}
function originalWearPlainOutfits(){const clean={top:'bare',topC:2,sleeves:'short',bottom:'none',botC:2,shoes:'bare',shoeC:2,head:'none',headC:2,belt:false,apron:false,cloak:false,accC:2};return{everyday:{...clean},work:{...clean},feast:{...clean},sleep:{...clean},cold:{...clean}};}
function originalGarmentsFitted(dn,out,kid){const G=[];const P=ORIG_WEAR_PALETTE;const female=(dn.frame??.5)<.5;const role=originalWearRole(dn);const married=dn.hhOriginalMarried===true;const herder=role==='herder';const keeper=role==='keeper';const older=Number(dn.hhOriginalAge||30)>=60;const colorVariation=((Number(dn.uid)||3)%5)*.015;const shade=(c,k=0)=>c.map((n,j)=>originalWearClamp(0,1,n*(1+colorVariation+k+(j===1?.012:0))));const vertex=(i)=>{if(i==null||!MB?.pos)return[0,0,0];return[MB.pos[i*3],MB.pos[i*3+1],MB.pos[i*3+2]];};const grain=(i,base,fiber)=>{if(i==null)return base;const[x,y,z]=vertex(i);const stripe=Math.sin((x+z*.33)*22+y*(fiber?31:10))*.5+
Math.sin(y*(fiber?58:23)+x*14)*.21;return shade(base,originalWearClamp(-.13,.12,stripe*(fiber?.11:.07)));};const rushColor=keeper?P.palm:P.rush;/* v105 claudeB: under the leather skirt the old rush wrap is a hide loincloth; shins get crossed leather wraps */G.push({k:'island-legwrap',off:.006,hem:.01,col:P.darkHide,colorAt:i=>{const t=MB.lt[i]/1e4,x=MB.pos[i*3],z=MB.pos[i*3+2];return sc3(P.darkHide,Math.sin(t*38+Math.atan2(z,x)*2)>.55?.72:1.06)},f:(g,t)=>g===8&&!kid?Math.min(t-.42,.93-t):-1});G.push({k:'island-fiber',off:.007,hem:.02,col:shade(P.hide),colorAt:i=>grain(i,P.hide,false),f:(g,t,y,J,i)=>{if(g===1)return.15;if(g===0)return(J.hpL[1]+1.00-y)*.24;if(g===7){const hem=keeper?.36:herder?.41:.34;const x=vertex(i)[0],ripple=.013*Math.sin(x*8+i*.017);return hem+ripple-t;}
return-1;}});G.push({k:'island-tie',off:.010,hem:0,col:P.darkHide,colorAt:i=>grain(i,P.darkHide,false),f:(g,t,y,J)=>{const cy=J.hpL[1]+.85;return g===0||g===1?.13-Math.abs(y-cy):-1;}});if(female||kid){const pale=married&&female&&!kid;G.push({k:'island-chest',off:.009,hem:.0,col:shade(pale?P.paleHide:P.hide),colorAt:i=>grain(i,pale?P.paleHide:P.hide,false),f:(g,t,y,J)=>{if(g!==0)return-1;const cy=J.shL[1]-(kid?1.36:1.57);const half=kid?.73:(pale?.53:.40);return half-Math.abs(y-cy);}});}
G.push({k:'island-hide',off:.013,hem:.02,col:shade(P.hide),colorAt:i=>grain(i,P.hide,false),f:(g,t,y,J,i)=>{const[x,_,z]=vertex(i);/* v105 claudeB: a sleeveless leather tunic from the collarbone to the hip, under the tamarco (no bare chest) */if(!kid&&(g===0||g===1)){const top2=J.neck[1]-.18,bot2=J.hpL[1]+.55;return g===1?.2:Math.min(top2-y,y-bot2,.3)}const top=J.neck[1]+.08,bottom=J.shL[1]-(herder?2.65:1.62);if(g===0){const high=top-y,low=y-bottom;const front=z>J.shL[2];const mid=front?(-.72+(J.shL[1]-y)*.40):-.71;const width=front?.57:(herder?1.30:1.03);return Math.min(high,low,width-Math.abs(x-mid));}
if(g===4&&x<0){return Math.min(.47-t,J.shL[1]+.02-y);}
if(herder&&g===1)return.3;return-1;}});if(keeper||older){G.push({k:'island-ornament',off:.014,col:P.bone,f:(g,t,y,J)=>g===2?.06-Math.abs(y-(J.neck[1]+.03)):-1});}
G.push({k:'shoe',off:.0055,hem:.013,col:shade(P.hide),colorAt:i=>grain(i,P.hide,false),f:(g,t)=>g===9?1:g===8?(t-.94):-1});return G;}
function originalHeadDress(M,D,dn,age){if(!originalWearPerson(dn)||(age??30)<13)return;const role=originalWearRole(dn),P=ORIG_WEAR_PALETTE;const crown=(role==='herder');if(crown){hSph(M,2,d=>headFn(d,D,dn,1.085),()=>P.hide,{ring:9,seg:18,mask:d=>d[1]>.39,nfn:d=>d});}
if(role==='keeper'||role==='veesatan'){hSph(M,2,d=>headFn(d,D,dn,1.095),()=>P.ochre,{ring:18,seg:26,mask:d=>d[1]>.37&&d[1]<.51,nfn:d=>d});}}
{const _dnaOfOriginal=dnaOf;dnaOf=function(e){const dn=_dnaOfOriginal.apply(this,arguments);if(!dn||!e?.v)return dn;const recognized=originalWearPerson(dn);if(!recognized)return dn;const role=e.v.originalWardrobe?.role||ORIG_WEAR_ROLES[originalWearName(dn)]||'walker';const married=originalWearMarried(e.v);const age=Number(e.v.age??30);if(dn.hhOriginalWear!==true||dn.hhOriginalMarried!==married||dn.hhOriginalRole!==role||dn.hhOriginalAge!==age){dn.hhOriginalWear=true;dn.hhOriginalMarried=married;dn.hhOriginalRole=role;dn.hhOriginalAge=age;dn._v=(dn._v||0)+1;}
return dn;};}
{const _garmentsOriginal=mbGarments;mbGarments=function(dn,out,kid){return originalWearPerson(dn)&&!(typeof dressContext83==='function'&&dressContext83(dn))?originalGarmentsFitted(dn,out,kid):_garmentsOriginal.apply(this,arguments);};}
{/* HH-TODO: Original called 2 times or captured for deferred use (v101:18036). */ const _buildOriginal=buildHuman;buildHuman=function(dn,age,ok){if(!originalWearPerson(dn)||(typeof dressContext83==='function'&&dressContext83(dn)))return _buildOriginal.apply(this,arguments);const old=dn.out;dn.out=originalWearPlainOutfits();try{return _buildOriginal.call(this,dn,age,ok)}
finally{dn.out=old}};}


const DRESS83={duration:12,craftTime:16,scan:0,plan:0};const DRESS_FREE83=new Set(['work','idle','social','park','isl81','dress83','commons63']);const MAKERS83={'Nessa Clay':'hide','Sela Reed':'rush','Mira Vale':'rush'};const DRESS_NAMES83={rush:'rush plaiting and ties',hide:'cutting and joining hide',settler:'settler cuts and dress customs'};function dressState83(){return campaignOn70()?(CAMP70.dress83||=({version:2,next:1,people:{},pieces:{},tasks:{},events:[]})):null}
function originalUid83(id){return originalWearPerson({uid:Number(id)})}
function dressId83(e){return e===P?Number(playerDNA().uid):Number(e?.v?.dna?.uid||e?.cdna?.uid||0)}
function dressOriginalName83(e){const id=typeof e==='number'?e:dressId83(e);if(!originalUid83(id))return null;return originalWearName({uid:id})||e?.v?.name||null}
function dressPerson83(e){const R=dressState83(),id=typeof e==='number'?e:dressId83(e);return R&&id?(R.people[id]||=({skills:{},seen:{},wearing:null,plan:'auto',lastTry:-1})):null}
function dressName83(id){const e=entity71(id);return e===P?FAM.me:e?.v?.name||e?.turnedName||med71()?.people[id]?.identity?.name||knownName69(id)||'an absent maker'}
function dressEvent83(kind,who,text,other=0){const R=dressState83();if(!R)return;R.events.push({id:R.next++,kind,who,other,day:dayCount,text});if(R.events.length>100)R.events.shift();if(kind!=='observed'&&who===dressId83(P))campaignEvent70('dress83',text,who)}
function dressSettlerSource83(e){const p=dressPerson83(e);if(!p)return null;if(p.customs?.settler)return p.customs.settler;if(p.skills.settler?.source==='lesson')return p.skills.settler;if(typeof e==='number')return null;const id=dressId83(e),canonical=dressOriginalName83(e),home=typeof CLOTHING83!=='undefined'&&CLOTHING83.upbringing[canonical];if(originalUid83(id)){if(!home)return null;p.customs||={};return p.customs.settler={source:'family upbringing',person:id,detail:home,day:dayCount,custom:'settler dress'}}
if(e?.v?.native63)return null;const t=e===P?(tongues72()?.people[dressId83(P)]||playerTongue72()):tongueOf72(e);const dn=e===P?FAM.dna:e?.v?.dna;if(t?.first!=='castilian'||!dn?.out||!Object.values(dn.out).some(o=>o.top&&o.top!=='bare'))return null;p.customs||={};return p.customs.settler={source:'upbringing',person:dressId83(e),day:dayCount,custom:'settler dress'};}
function dressKnows83(e,k){const id=typeof e==='number'?e:dressId83(e),p=dressState83()?.people[id],skill=p?.skills[k];if(k==='settler')return!!dressSettlerSource83(e);return originalUid83(id)||!!(skill&&originalUid83(skill.teacher))}
function dressTrained83(e){return dressKnows83(e,'rush')&&dressKnows83(e,'hide')}
function dressBlendReady83(e){return dressTrained83(e)&&dressKnows83(e,'settler')}
function dressLabel83(g){return g.route==='copy'?'Rough imitation':g.route==='blended'?'Tailored bicultural clothing':'Taught island clothing'}
function dressSafe83(e){return e===P?!P.dead&&!P.riding&&!BODY63.carry&&!CB.swing&&!CB.grap&&!CB.choke&&!fightActive75(CB.engaged):!!(e?.v&&!e.dead&&!e.hidden&&!e.v.sleeping&&!(e.v.sick>0)&&!e.ko72&&!e.onHorse72&&!e.v.captive&&!e.carried63&&!e.hold63&&safePerson68(e))}
function dressNear83(a,b,r=3.3){if(!a||!b)return false;if(a===P&&IN.on)return nearStoryActor69(b);return!a.hidden&&!b.hidden&&Math.hypot(a.x-b.x,a.z-b.z)<=r&&Math.abs(a.y-b.y)<1.8&&lawLOS(a.x,a.y+1,a.z,b.x,b.y+1,b.z)}
function dressTaskFor83(id){return Object.values(dressState83()?.tasks||{}).find(t=>t.status==='active'&&(t.learner===id||t.teacher===id))}
function dressObserve83(learner,original){if(!dressState83()||!originalUid83(dressId83(original))||!dressSafe83(learner)||!dressSafe83(original)||!dressNear83(learner,original,6))return false;const p=dressPerson83(learner),id=dressId83(original);if(!p.seen[id]){p.seen[id]={day:dayCount,name:original.v.name};dressEvent83('observed',dressId83(learner),dressName83(dressId83(learner))+' watched '+original.v.name+'’s island dress.',id)}return true}
function dressTeacher83(e,k){return!!(e?.v&&(k==='settler'?dressKnows83(e,k):originalUid83(dressId83(e))&&MAKERS83[dressOriginalName83(e)]===k))}
function dressRefusal83(teacher,learner,k,near=true){if(!dressTeacher83(teacher,k))return'This person cannot teach that practice.';if(teacher===learner)return'Ask another person to show you.';if(k==='settler'&&(prejOf72(teacher)?.prej||0)>=60&&(originalUid83(dressId83(learner))||learner?.v?.native63))return'They refuse to share their dress customs with an islander.';if(!dressSafe83(teacher)||!dressSafe83(learner))return'Not while someone is asleep, hurt, held or fighting.';if(gameHour()<7||gameHour()>=19)return'Come back in daylight.';if(near&&!dressNear83(learner,teacher))return'Stay beside the maker for the lesson.';if(dressKnows83(learner,k))return'You already learned this technique.';if(teacher.v.cur&&!DRESS_FREE83.has(teacher.v.cur))return'Let the teacher finish their current duty first.';if(dressTaskFor83(dressId83(teacher))||dressTaskFor83(dressId83(learner))||teacher.v.cur==='lesson72'&&ACT.cur?.lesson72)return'Finish the current work first.';if(learner===P){if(regard72()?.betrayed.length||standing72()<REGARD72.shut)return'“You used what we gave you against us. No.”';if(friendOf(teacher)<5)return'“Keep faith with this hearth before asking for its craft.”'}
else{if((prejOf72(learner)?.prej||0)>=60)return learner.v.name+' refuses to learn from an island maker.';if(nrel(teacher,learner)<0)return teacher.v.name+' does not trust them enough to teach.'}
return'';}
function dressStock83(source){return source==='bag'?inv:town.stock}
function dressMaterial83(kind,source,choice='auto'){if(kind==='lesson')return'practice';if(choice==='plant'||choice==='hide')return choice;const stock=dressStock83(source),ids=kind==='copy'?['pelt1_72','pelt2_72','pelt3_72']:['pelt2_72','pelt3_72'];return ids.some(id=>(stock[id]||0)>=(source==='shared'?2:1))?'hide':'plant';}
function dressNeeds83(kind,k,source,choice='auto'){const stock=dressStock83(source),good=['pelt2_72','pelt3_72'],any=['pelt1_72',...good],pick=A=>A.find(id=>(stock[id]||0)>=1)||A[0];if(kind==='lesson')return k==='rush'?{fiber:1}:k==='settler'?{cl_white:1}:{[pick(any)]:1};const material=dressMaterial83(kind,source,choice);if(material==='plant')return kind==='blend'?{fiber:6,cl_white:6,rope:2}:kind==='copy'?{fiber:6,cl_white:3,rope:1}:{fiber:10,rope:2};return kind==='copy'?{fiber:3,cl_white:2,[pick(any)]:1}:kind==='blend'?{fiber:4,cl_white:4,rope:1,[pick(good)]:1}:{fiber:6,rope:1,[pick(good)]:1};}
function dressNeedsText83(need){return Object.entries(need).map(([id,n])=>n+' '+(ITEMS[id]?.label||id)).join(', ')}
function dressReserve83(need,source){const stock=dressStock83(source);if(Object.entries(need).some(([id,n])=>(stock[id]||0)<n))return false;for(const[id,n]of Object.entries(need)){if(source==='bag'){stock[id]-=n;if(!stock[id])delete stock[id]}else stockAdd(id,-n)}if(source==='bag'){refreshHotbar();onInvChange()}return true}
function dressReturnMaterials83(t){if(t.materialsReturned)return false;t.materialsReturned=true;for(const[id,n]of Object.entries(t.needs||{})){if(t.source==='shared')stockAdd(id,n);else if(dressId83(P)===t.learner&&!P.dead)giveItem(id,n,true);else spawnDrop(id,n,t.at.x,t.at.y,t.at.z,{kind:'dress83'})}return true}
function dressRefund83(t){if(t.refunded||t.committed)return;t.refunded=true;dressReturnMaterials83(t)}
function dressRelease83(t){for(const id of[t.learner,t.teacher]){const e=entity71(id);if(e?.v&&e.v.cur==='dress83'){e.v.cur=null;e.v.gk=null;e.v.path=null;e.v.pose68=null}}}
function dressCancel83(id,why='The work stopped.'){const t=dressState83()?.tasks[id];if(!t||t.status!=='active')return false;t.status='cancelled';t.reason=why;dressRefund83(t);dressRelease83(t);if(ACT.cur?.dress83===id){ACT.cur=null;actUI()}if(t.learner===dressId83(P))toast('dress83',why+' Reserved materials were returned.',3200);return true}
function dressCommit83(id){const R=dressState83(),t=R?.tasks[id];if(!t||t.status!=='active'||t.committed||t.remaining>.001)return false;const learner=entity71(t.learner),teacher=t.teacher&&entity71(t.teacher);if(!dressSafe83(learner)||(t.kind==='lesson'&&(!dressSafe83(teacher)||!dressNear83(learner,teacher))))return dressCancel83(id,'The maker and learner must remain together.');t.remaining=0;t.committed=true;t.status='done';const p=dressPerson83(t.learner);if(t.kind==='lesson'){if(t.skill==='hide'){t.practiceReturned=true;dressReturnMaterials83(t)}
p.skills[t.skill]={source:'lesson',teacher:t.teacher,teacherName:teacher.v.name,day:dayCount,task:t.id};if(learner===P)addFriend(teacher,1);else addNrel(teacher,learner,2);remember68(teacher,'dress-lesson83','Taught '+dressName83(t.learner)+' '+DRESS_NAMES83[t.skill]+'.',t.learner);if(learner!==P)remember68(learner,'dress-lesson83','Learned '+DRESS_NAMES83[t.skill]+' from '+teacher.v.name+'.',t.teacher);dressEvent83('taught',t.learner,dressName83(t.learner)+' learned '+DRESS_NAMES83[t.skill]+' from '+teacher.v.name+'.',t.teacher);}else{const piece={id:'garment83-'+R.next++,owner:t.learner,maker:t.learner,route:t.kind==='copy'?'copy':t.kind==='blend'?'blended':'taught',material:t.material,cut:t.cut,day:dayCount,materials:{...t.needs},teachers:copy69(p.skills),customs:{island:originalUid83(t.learner)?{source:'original hearth',person:t.learner}:{source:'lessons',teachers:[p.skills.rush?.teacher,p.skills.hide?.teacher]},settler:copy69(dressSettlerSource83(learner))},observed:copy69(p.seen),seenBy:{}};R.pieces[piece.id]=piece;p.wearing=piece.id;dressEvent83(piece.route==='copy'?'copied':'made',t.learner,dressName83(t.learner)+(piece.route==='copy'?' made a rough imitation from settler cloth and '+(t.material==='plant'?'plant weave.':'hide and rush.'):piece.route==='blended'?' made fitted bicultural clothing, combining known settler cuts with island hide and rush craft.':' made island clothing using the techniques they were taught.'));}
dressRelease83(t);if(learner===P)toast('dress83',t.kind==='lesson'?(typeof CLOTHING83!=='undefined'?CLOTHING83.lessons[t.skill].finish:'You learned '+DRESS_NAMES83[t.skill]+'.'):t.kind==='copy'?'The outline is borrowed. The uneven joins still need teaching.':t.kind==='blend'?'Cloth and '+(t.material==='plant'?'plant weave':'hide and rush')+' meet in clean joins. Both traditions remain visible.':t.material==='plant'?'The woven wrap and its joins move as you were shown.':'The hide and rush fit together as you were shown.',5000);return true;}
function dressAct83(t){startAct({dress83:t.id,name:t.kind==='lesson'?'Learning '+DRESS_NAMES83[t.skill]:t.kind==='copy'?'Making an island-inspired imitation':t.kind==='blend'?'Tailoring bicultural clothes':'Making island clothes',icon:'',dur:Math.max(.001,t.remaining),tick:()=>{if(ACT.cur?.dress83===t.id)t.remaining=Math.max(0,ACT.cur.dur-ACT.cur.t)},end:()=>dressCommit83(t.id)})}
function dressStart83(learner,kind,teacher=null,k=null,materialChoice='auto'){const R=dressState83(),id=dressId83(learner);if(!R||!id||(!['lesson','proper','copy','blend'].includes(kind)||!['auto','plant','hide'].includes(materialChoice))||!dressSafe83(learner)||dressTaskFor83(id)||(learner===P&&ACT.cur))return false;let why='';if(kind==='lesson')why=dressRefusal83(teacher,learner,k);else if(kind==='proper'&&!dressTrained83(learner))why='Learn rush plaiting and hide joining from the original makers first.';else if(kind==='blend'&&!dressBlendReady83(learner))why='Learn the island techniques and settler dress customs before combining them.';else if(kind==='copy'&&(dressTrained83(learner)||!Object.keys(dressPerson83(learner).seen).length))why='An untaught copy needs a design you have actually seen.';if(why){if(learner===P)toast('dress83',why,4200);return false}
const source=learner===P?'bag':'shared',material=dressMaterial83(kind,source,materialChoice==='auto'?dressPerson83(learner).materialPlan||'auto':materialChoice),needs=dressNeeds83(kind,k,source,material);const dn=learner===P?FAM.dna:learner.v.dna,cut=kind==='proper'?'wrap':dressPerson83(learner).nextCut||((dn.frame??.5)<.5?'skirt':'breeches');if(!dressReserve83(needs,source)){dressPerson83(learner).blocked='Needs '+dressNeedsText83(needs);if(learner===P)toast('dress83','In your Bag: '+dressNeedsText83(needs)+'.',4500);return false}
for(const old of Object.values(R.tasks).filter(t=>t.status!=='active').slice(0,-64))delete R.tasks[old.id];const t={id:'work83-'+R.next++,kind,material,cut,skill:k,learner:id,teacher:teacher?dressId83(teacher):0,status:'active',remaining:kind==='lesson'?DRESS83.duration:DRESS83.craftTime,needs,source,at:{x:learner.x,y:learner.y,z:learner.z},day:dayCount,committed:false,refunded:false};R.tasks[t.id]=t;dressPerson83(learner).blocked='';dressPerson83(learner).seeking=null;for(const e of[learner,teacher])if(e?.v){leaveService66(e);e.v.cur='dress83';e.v.path=null;e.v.gk=null;e.vx=e.vz=e.dirx=e.dirz=e.wantSp=0}
if(learner!==P&&teacher&&canHear72(teacher)&&typeof CLOTHING83!=='undefined')npcSay(teacher,CLOTHING83.lessons[k].work,3500);if(learner===P){if(CINE69.scene)endStoryScene69(false);closePanel();dressAct83(t)}
return t.id;}
function dressEquip83(e,id){const R=dressState83(),p=dressPerson83(e),piece=R?.pieces[id];if(!p)return false;if(id===null){p.wearing=null;return true}if(!piece||piece.owner!==dressId83(e)||piece.route==='taught'&&!dressTrained83(e)||piece.route==='blended'&&!dressBlendReady83(e))return false;p.wearing=id;return true}
function dressContext83(dn){if(!dn)return null;const R=dressState83(),id=Number(dn.uid),p=R?.people[id],piece=p&&R.pieces[p.wearing];if(!piece||piece.owner!==id||!['copy','taught','blended'].includes(piece.route))return null;if(piece.route==='taught'&&!dressTrained83(id)||piece.route==='blended'&&!dressBlendReady83(id))return null;return piece}
function dressStamp83(dn,age){if(!dn)return dn;const piece=dressContext83(dn),key=piece?piece.id+':'+piece.route+':'+age:'';if((dn.hhDress83||'')!==key){dn.hhDress83=key;dn._v=(dn._v||0)+1}if(piece&&!originalWearPerson(dn)){dn.hhOriginalAge=Number(age||30);dn.hhOriginalRole='walker';dn.hhOriginalMarried=false}return dn}
function dressCopyGarments83(dn,out,kid,base){return dressSurface83(dn,kid,base,true)}
function dressBlendedGarments83(dn,out,kid,base){return dressSurface83(dn,kid,base,false)}
{const old=dnaOf;dnaOf=function(e){return dressStamp83(old.apply(this,arguments),e?.v?.age||30)}}
{const old=playerDNA;playerDNA=function(){return dressStamp83(old.apply(this,arguments),FAM.age||30)}}
{const old=mbGarments;mbGarments=function(dn,out,kid){const p=dressContext83(dn);if(!p)return old.apply(this,arguments);if(p.route==='taught'){const G=originalGarmentsFitted(dn,out,kid);return dressNativeMaterial83(dn,kid,G,p)}if(p.route==='blended')return dressBlendedGarments83(dn,out,kid,old.apply(this,arguments));return dressCopyGarments83(dn,out,kid,old.apply(this,arguments))}}
{/* HH-TODO: Original called 2 times or captured for deferred use (v101:18087). */ const old=buildHuman;buildHuman=function(dn,age,ok){const p=dressContext83(dn);if(!p)return old.apply(this,arguments);const saved=dn.out;dn.out=dressOutfits83(p,saved,dn);try{return old.call(this,dn,age,ok)}finally{dn.out=saved}}}
function dressReact83(wearer){const p=dressPerson83(wearer),piece=dressState83()?.pieces[p?.wearing];if(!piece)return;for(const o of villagers()){if(o===wearer||!dressSafe83(o)||!dressNear83(wearer,o,7)||Object.hasOwn(piece.seenBy,dressId83(o)))continue;piece.seenBy[dressId83(o)]=dayCount;const original=originalUid83(dressId83(o));let delta=0,line='';if(original){delta=piece.route==='copy'?-3:1;line=piece.route==='copy'?'“The outline is familiar. The joins are wrong. This work needs teaching.”':piece.route==='blended'?'“You brought two ways together with care. I can see whose hands taught yours.”':'“I can see whose hands taught yours.”'}else if(piece.route!=='copy'&&(prejOf72(o)?.prej||0)>=60){delta=-1;line='“Going native, then.”'}if(delta){if(wearer===P)addFriend(o,delta);else addNrel(o,wearer,delta);remember68(o,'dress-seen83-'+piece.id,(piece.route==='copy'?'Saw a poorly made imitation on ':piece.route==='blended'?'Saw carefully made bicultural dress on ':'Saw taught island dress on ')+dressName83(piece.owner)+'.',piece.owner);if(canHear72(o))npcSay(o,line,4200)}}}
function dressNPCPlan83(e){const p=dressPerson83(e);if(!p||!dressSafe83(e)||dressTaskFor83(dressId83(e))||p.plan==='none'||!CAMP70.complete||gameHour()<9||gameHour()>=17)return;if(originalUid83(dressId83(e))&&p.plan!=='blend')return;if(e.v.cur&&!DRESS_FREE83.has(e.v.cur)||p.plan==='auto'&&e.v.job&&!['tailor','tanner'].includes(e.v.job.k))return;const plan=p.plan==='auto'?((prejOf72(e)?.prej||0)>=50?'copy':'learn'):p.plan;const worn=dressState83().pieces[p.wearing];if(worn?.route==='blended'||worn?.route==='taught'&&plan!=='blend')return;if((plan==='learn'||plan==='blend')&&(!dressTrained83(e)||plan==='blend'&&!dressKnows83(e,'settler'))){const k=!dressKnows83(e,'rush')?'rush':!dressKnows83(e,'hide')?'hide':'settler',teachers=villagers().filter(t=>t!==e&&dressTeacher83(t,k)&&!dressRefusal83(t,e,k,false));teachers.sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z));const teacher=teachers[0];if(!teacher){p.seeking=null;p.blocked='No willing teacher is available.';return}
if(!dressNear83(e,teacher)){p.seeking=dressId83(teacher);return}
p.seeking=null;const needs=dressNeeds83('lesson',k,'shared');if(Object.entries(needs).some(([id,n])=>(town.stock[id]||0)<n+(id==='fiber'?6:k==='hide'?0:1))){p.blocked='Waiting for surplus practice materials.';return}dressStart83(e,'lesson',teacher,k);return;}
p.seeking=null;if(worn?.route==='copy'&&plan==='copy'||p.lastTry===dayCount)return;if(plan==='copy'&&!Object.keys(p.seen).length){p.blocked='Has not seen the originals’ clothing.';return}
if(p.plan==='auto'&&!p.wearing&&person68(e)?.interest!=='craft'&&!['tailor','tanner'].includes(e.v.job?.k)&&dressId83(e)%3!==0)return;const kind=plan==='blend'?'blend':dressTrained83(e)?'proper':'copy',needs=dressNeeds83(kind,null,'shared',p.materialPlan||'auto');if(Object.entries(needs).some(([id,n])=>(town.stock[id]||0)<n+(id==='fiber'?6:id==='cl_white'?2:1))){p.blocked='Waiting for surplus making materials.';return}
if(dressStart83(e,kind))p.lastTry=dayCount;}
function dressTick83(dt){const R=dressState83();if(!R||!running||paused||inMenu||SURV63.pending)return;for(const t of Object.values(R.tasks)){if(t.status!=='active')continue;const learner=entity71(t.learner),teacher=t.teacher&&entity71(t.teacher);if(t.source==='bag'&&t.learner!==dressId83(P)||!dressSafe83(learner)||(t.kind==='lesson'&&(!dressSafe83(teacher)||!dressNear83(learner,teacher)))){dressCancel83(t.id,'The work was interrupted.');continue}
if(learner===P){if(!ACT.cur)dressAct83(t);if(ACT.cur?.dress83===t.id)t.remaining=Math.max(0,ACT.cur.dur-ACT.cur.t)}else{t.remaining=Math.max(0,t.remaining-dt);if(t.remaining<=0)dressCommit83(t.id)}}
DRESS83.scan+=dt;if(DRESS83.scan>=6){DRESS83.scan=0;const originals=villagers().filter(o=>originalUid83(dressId83(o)));for(const learner of[P,...villagers()]){if(!dressSafe83(learner))continue;for(const o of originals)if(o!==learner)dressObserve83(learner,o);dressReact83(learner)}}
DRESS83.plan+=dt;if(DRESS83.plan>=5){DRESS83.plan=0;for(const e of villagers())dressNPCPlan83(e)}}
{HH.on("tick:filter",function(r,dt){dressTick83(dt);return r},{id:"tick@v101:18099",owner:"lead",order:18099,stage:"tick#25",direct:null})}
{const old=stopAct;stopAct=function(done){const id=ACT.cur?.dress83;if(id&&!done)dressCancel83(id,'You stopped working.');return old.apply(this,arguments)}}
{HH.on("civicWant:filter",function(base,e){const id=dressId83(e),p=dressState83()?.people[id],t=dressTaskFor83(id),free=base===undefined||DRESS_FREE83.has(base);if(t&&!free)dressCancel83(t.id,'Other duties interrupted the garment work.');if(free&&dressSafe83(e)&&(t||p?.seeking)&&gameHour()>=7&&gameHour()<19)return'dress83';return base},{id:"civicWant@v101:18101",owner:"lead",order:18101,stage:"civicWant#49",direct:null})}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:18102). */ const old=civicCase;civicCase=function(e,dt){if(e.v.cur!=='dress83')return old.apply(this,arguments);const id=dressId83(e),t=dressTaskFor83(id),p=dressPerson83(e);if(t){e.dirx=e.dirz=e.wantSp=0;e.v.pose68=t.kind==='lesson'?(t.teacher===id?'w_teach':t.skill==='hide'?'i_scrape':'i_weave'):'i_weave';const partner=entity71(t.teacher===id?t.learner:t.teacher);if(partner)faceTo(e,partner.x-e.x,partner.z-e.z,10,dt);e.v.act=t.kind==='lesson'?'Sharing the island’s garment craft':'Making clothes';return true}const target=entity71(p?.seeking);if(target&&dressSafe83(target)){e.v.act='Walking to an original maker';goTo(e,'dress83-'+p.seeking,()=>({goal:nearGoal(target.x,target.z,target.y,1.8),gx:target.x,gy:target.y,gz:target.z}),dt);return true}if(p)p.seeking=null;e.v.cur=null;return false}}
{const old=lifeAct;lifeAct=function(e,o,mvf){const r=old.apply(this,arguments),pose=e.v?.pose68;if(e.v?.cur==='dress83'&&dressTaskFor83(dressId83(e))&&mvf<=.15&&!o.carry63&&(!o.fight||o.fight.st==='idle')&&ACTS[pose])return{...r,u:pose,uw:1,ut:performance.now()/1000,ud:999,v:uid68(e)%3};return r}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:18104). */ const old=humanDraw;humanDraw=function(e){const n=HU.q.length,r=old.apply(this,arguments);if(HU.q.length>n&&e.v?.cur==='dress83'&&dressTaskFor83(dressId83(e))){const q=HU.q[HU.q.length-1];if(q.e===e&&!q.o.carry63&&Math.hypot(e.vx||0,e.vz||0)<.4){if(q.o.fight?.st==='idle')q.o.fight=null;if(!q.o.fight)q.o.act=lifeAct(e,q.o,q.mvf)}}return r}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:18105). */ const save=extSave,load=extLoad,reset=extReset;HH.on("extSave:before",function(){const t=ACT.cur?.dress83&&dressState83()?.tasks[ACT.cur.dress83];if(t?.status==='active')t.remaining=Math.max(0,ACT.cur.dur-ACT.cur.t);},{id:"extSave@v101:18105",owner:"lead",order:-18105,stage:"extSave#24",direct:null});extLoad=function(){if(ACT.cur?.dress83){ACT.cur=null;actUI()}const r=load.apply(this,arguments);DRESS83.scan=DRESS83.plan=0;return r};extReset=function(){if(ACT.cur?.dress83)ACT.cur=null;DRESS83.scan=DRESS83.plan=0;return reset.apply(this,arguments)}}
function dressHistory83(g){if(!g)return'Wearing the usual clothes.';const teachers=[...new Set(['rush','hide'].map(k=>g.teachers[k]).filter(Boolean).map(s=>s.teacherName||dressName83(s.teacher)))];if(g.route==='copy')return'Rough imitation made by '+dressName83(g.maker)+', after seeing '+Object.values(g.observed).map(s=>s.name).join(', ')+'. Its joins were never taught.';return dressLabel83(g)+' made by '+dressName83(g.maker)+'. Island craft '+(g.customs?.island?.source==='original hearth'?'learned at their original hearth':'taught by '+teachers.join(' and '))+'.'+(g.route==='blended'?' Settler dress customs '+(String(g.customs?.settler?.source||'').includes('upbringing')?'known from their upbringing'+(g.customs.settler.detail?': '+g.customs.settler.detail:'.'):'taught by '+(g.customs?.settler?.teacherName||dressName83(g.customs?.settler?.teacher))+'.'):'');}
function dressPlanTalk83(who){const p=dressPerson83(who),set=(plan)=>{if(plan==='learn'||plan==='blend'){if((prejOf72(who)?.prej||0)>=60)return playStoryScene69({id:'dress83-plan-refuse-'+dressId83(who),actor:who,title:who.v.name,line:'“I have nothing to learn from them.”',choices:[{id:'leave',text:'Leave it there',run:()=>endStoryScene69()}]})}p.plan=plan;p.seeking=null;p.blocked='';dressPanel83(who)};return playStoryScene69({id:'dress83-plan-'+dressId83(who),actor:who,title:who.v.name+' · making plans',line:'“What kind of work did you have in mind?”',choices:[{id:'learn',text:'Learn proper island dress from the originals',run:()=>set('learn')},{id:'blend',text:'Learn both ways and make well-fitted bicultural clothes',run:()=>set('blend')},{id:'copy',text:'Try remaking what you have seen without lessons',run:()=>set('copy')},{id:'none',text:'Keep your clothing as it is',run:()=>set('none')}]})}
function dressPanel83(who=P){const R=dressState83();if(!R)return false;const p=dressPerson83(who),id=dressId83(who),own=Object.values(R.pieces).filter(q=>q.owner===id),t=dressTaskFor83(id),mine=who===P;const skills=['rush','hide','settler'].map(k=>DRESS_NAMES83[k]+': '+(dressKnows83(who,k)?p.skills[k]?'learned from '+dressName83(p.skills[k].teacher):'known from home':'not learned')).join(' · '),history=dressHistory83(R.pieces[p.wearing]);if(!mine){if(!nearStoryActor69(who))return false;const choices=[];if(dressTeacher83(who,'settler')&&!dressKnows83(P,'settler'))choices.push({id:'settler',text:'Ask to learn settler cuts and dress customs',run:()=>dressLearn83(who,'settler')});choices.push({id:'lore',text:'The story and meaning of these clothes',run:()=>dressLoreMenu83(who)});choices.push({id:'cut',text:'Talk about the cut of their next garment',run:()=>dressCutTalk83(who)});choices.push({id:'plans',text:'Talk about learning and making clothes',run:()=>dressPlanTalk83(who)});if(t)choices.push({id:'stop',text:'Stop the work and return the materials',run:()=>{dressCancel83(t.id);dressPanel83(who)}});choices.push({id:'leave',text:'Another time',run:()=>endStoryScene69()});return playStoryScene69({id:'dress83-person-'+id,actor:who,title:who.v.name+' · clothing',line:history+(p.blocked?' '+p.blocked:''),choices});}
const body='<p>'+htmlText67(skills)+'</p><p>'+htmlText67(history)+'</p><p>'+htmlText67(p.blocked||'Workmanship stays with the garment. Deliberate bicultural dress is its own skilled practice; a rough copy stays rough after later lessons.')+'</p>',buttons=[];if(!t){if(dressTrained83(P))buttons.push(['dressMake83','Make island clothes · '+dressNeedsText83(dressNeeds83('proper',null,'bag',p.materialPlan||'auto')),()=>dressStart83(P,'proper')]);else if(Object.keys(p.seen).length)buttons.push(['dressCopy83','Try an untaught copy · '+dressNeedsText83(dressNeeds83('copy',null,'bag',p.materialPlan||'auto')),()=>dressStart83(P,'copy')]);if(dressBlendReady83(P))buttons.push(['dressBlend83','Tailor bicultural clothes · '+dressNeedsText83(dressNeeds83('blend',null,'bag',p.materialPlan||'auto')),()=>dressStart83(P,'blend')]);buttons.push(['dressMaterial83','Next material: '+(p.materialPlan||'use available stock')+' · change',()=>{p.materialPlan=p.materialPlan==='plant'?'hide':'plant';dressPanel83()}]);buttons.push(['dressCut83','Next mixed cut: '+(p.nextCut||((FAM.dna.frame??.5)<.5?'skirt':'breeches'))+' · change',()=>{p.nextCut=(p.nextCut||((FAM.dna.frame??.5)<.5?'skirt':'breeches'))==='skirt'?'breeches':'skirt';dressPanel83()}]);for(const g of own)buttons.push(['dressWear83-'+g.id,(p.wearing===g.id?'Put away ':'Wear ')+dressLabel83(g).toLowerCase()+' · day '+g.day,()=>{dressEquip83(P,p.wearing===g.id?null:g.id);dressPanel83()}]);}
if(t)buttons.push(['dressCancel83','Stop and return reserved materials',()=>{dressCancel83(t.id);dressPanel83()}]);buttons.push(['dressBack83','Back',closePanel]);return panel70('Clothes and making',body,buttons);}
function dressLearn83(teacher,k){const why=dressRefusal83(teacher,P,k);if(why)return playStoryScene69({id:'dress83-refusal-'+dressId83(teacher),actor:teacher,title:teacher.v.name,line:why,choices:[{id:'leave',text:'Another time',run:()=>endStoryScene69()}]});return typeof dressLessonIntro83==='function'?dressLessonIntro83(teacher,k):dressStart83(P,'lesson',teacher,k)}
function dressTalk83(e){const k=MAKERS83[dressOriginalName83(e)],choices=[];if(k)choices.push({id:'learn',text:'Learn '+DRESS_NAMES83[k],run:()=>dressLearn83(e,k)});if(dressTeacher83(e,'settler')&&!dressKnows83(P,'settler'))choices.push({id:'settler',text:'Learn settler cuts and dress customs',run:()=>dressLearn83(e,'settler')});choices.push({id:'look',text:'Study how their clothes are put together',run:()=>{dressObserve83(P,e);playStoryScene69({id:'dress83-observe-'+dressId83(e),actor:e,title:e.v.name,line:'“The rush is worked before it is tied. Hide is cut for the person who will wear it. Looking is a beginning.”',choices:[{id:'craft',text:'Think about making clothes',run:()=>dressPanel83()},{id:'leave',text:'Leave it there',run:()=>endStoryScene69(false)}]})}});choices.push({id:'lore',text:'Ask why the clothing is made and worn this way',run:()=>dressLoreMenu83(e)});choices.push({id:'plans',text:'Talk about making and combining clothes',run:()=>dressPanel83(e)});choices.push({id:'leave',text:'Another time',run:()=>endStoryScene69(false)});return playStoryScene69({id:'dress83-maker-'+dressId83(e),actor:e,title:e.v.name+' · island dress',line:k?'“If you want to wear our work, learn what holds it together.”':'“Nessa knows the hide. Sela and Mira know the rush. Ask the people who make it.”',choices})}
{HH.on("actionsFor:filter",function(a){if(!campaignOn70()||bmOn)return a;const e=tgtEnt;if(e?.v&&safeSceneActor69(e)){if(originalUid83(dressId83(e)))a.push({n:'Ask about island clothing',ic:'',fn:()=>dressTalk83(e)});else a.push({n:'Ask about making clothes',ic:'',fn:()=>dressPanel83(e)})}return a},{id:"actionsFor@v101:18113",owner:"lead",order:18113,stage:"actionsFor#40",direct:null})}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:18114). */ const old=drawViewModel;drawViewModel=function(){if(ACT.cur?.dress83)return;return old.apply(this,arguments)}}
{const old=statusScreen72;statusScreen72=function(){const r=old.apply(this,arguments);if(campaignOn70()){const p=scr.querySelector('.panel');if(p&&!p.querySelector('#dressStatus83')){const b=document.createElement('button');b.className='btn';b.id='dressStatus83';b.textContent='Clothes and making';b.onclick=()=>dressPanel83();p.appendChild(b)}}return r}}


const DRESSART83={ctx:null,version:2};const DRESS_PALETTE83={linen:[.81,.755,.635],wine:[.36,.105,.105],gold:[.61,.43,.19],hide:[.70,.57,.40],rush:[.65,.535,.325],leather:[.28,.175,.105],cord:[.41,.28,.145]};function dressOutfits83(piece,saved,dn){if(piece.route==='taught')return originalWearPlainOutfits();const female=piece.cut?piece.cut==='skirt':(dn.frame??.5)<.5;return Object.fromEntries(Object.entries(saved||originalWearPlainOutfits()).map(([k,o])=>[k,{...o,top:female?'kirtle':'tunic',sleeves:'long',bottom:female?'none':'trousers',head:'none',shoes:piece.material==='plant'?'shoes':'boots',belt:false,apron:false,cloak:false}]));}
function dressSurface83(dn,kid,base,rough){const piece=dressContext83(dn),plant=piece?.material==='plant',P=plant?{...DRESS_PALETTE83,hide:[.65,.55,.33],leather:[.40,.32,.20]}:DRESS_PALETTE83,N=originalGarmentsFitted(dn,{},kid),H=N.find(g=>g.k==='island-hide'),T=N.find(g=>g.k==='island-tie'),female=piece?.cut?piece.cut==='skirt':(dn.frame??.5)<.5;const vertex=i=>i==null?[0,0,0]:[MB.pos[i*3],MB.pos[i*3+1],MB.pos[i*3+2]];const hide=(g,t,y,J,i)=>{const[x]=vertex(i),h=H.f(g,t,y,J,i);return Math.min(h,g===0?y-J.shL[1]+(rough?1.45:.86):1,rough?.28-x:-.08-x)};const fiber=(g,t,y,J,i)=>(g===0||g===1)?(rough?.10:.07)-Math.abs(y-J.hpL[1]-.86):-1;const vest=(g,t,y,J,i)=>{if(g!==0&&g!==1)return-1;const[x,,z]=vertex(i),front=z>J.shL[2],low=y-(J.hpL[1]+.48),top=J.shL[1]-(female?.72:.22)-y;const opening=front?Math.abs(x)-(female?.10:.12+Math.max(0,y-J.hpL[1]-1.4)*.23):1;return Math.min(low,top,opening,-hide(g,t,y,J,i));};const weave=(i,col,dense)=>{const[x,y,z]=vertex(i),v=.026*Math.sin((x+z*.28)*(dense?43:13)+y*(dense?11:6));return col.map(n=>clamp(n+v,0,1))};const brocade=i=>{const[x,y,z]=vertex(i),vine=Math.sin(x*13+y*6)*Math.cos(y*17-z*4);return vine>.94?sc3(P.wine,1.11):weave(i,P.wine,false)};const prefix=rough?'imitation':'blended';const result=base.filter(q=>['top','bot','under','shoe'].includes(q.k)).map(q=>({...q,off:q.k==='bot'?.033:q.k==='top'?.012:q.k==='shoe'?.012:q.off,col:q.k==='top'?P.linen:q.k==='shoe'?P.leather:P.wine,acc:P.gold,colorAt:i=>{const[x,y,z]=vertex(i);if(q.k==='top')return weave(i,rough&&Math.sin(y*11+x*9)>.4?[.70,.65,.54]:P.linen,true);if(q.k==='bot')return Math.sin(x*22+z*18)>.90?sc3(P.gold,.88):P.wine;return q.k==='shoe'?weave(i,P.leather,false):P.linen},f:(g,t,y,J,i)=>{let n=q.f(g,t,y,J,i);if(q.k==='bot'&&g===8)n=Math.min(n,.52-t);if(q.k==='shoe'&&g===8)n=t-(plant?.94:.43);if(q.k==='top')n=Math.min(n,-hide(g,t,y,J,i),-vest(g,t,y,J,i));if(['top','bot','under'].includes(q.k))n=Math.min(n,-fiber(g,t,y,J,i));return n}}));result.push({k:prefix+'-vest83',off:.015,hem:.016,col:P.wine,colorAt:brocade,f:vest});result.push({k:prefix+'-rush83',off:rough?.023:.010,hem:rough?.025:.012,col:P.rush,colorAt:i=>weave(i,rough?[.55,.46,.28]:P.rush,true),f:fiber});result.push({...H,k:prefix+(plant?'-plant-wrap83':'-hide83'),off:rough?.028:.016,col:P.hide,colorAt:i=>{const[x,y]=vertex(i);return rough&&Math.sin(x*16+y*7)>.3?[.74,.66,.51]:weave(i,P.hide,plant)},f:hide});result.push({...T,k:prefix+'-tie83',off:.023,col:rough?[.34,.20,.12]:P.wine,colorAt:i=>weave(i,rough?P.leather:P.wine,true),f:(g,t,y,J)=>g===0||g===1?.23-Math.abs(y-J.hpL[1]-.88):-1});if(!rough)result.push({k:'blended-join83',off:.019,hem:.002,col:P.gold,f:(g,t,y,J,i)=>g===0?Math.min(.025-Math.abs(vest(g,t,y,J,i)),y-J.hpL[1]-.55):-1});return result;}
{const old=hTube;hTube=function(M,b,rings,colFn,o){const c=DRESSART83.ctx;if(!c||b!==0||rings.length!==4||o?.seg!==16||rings[3].y>=-.08)return old.apply(this,arguments);const P=c.material==='plant'?{...DRESS_PALETTE83,hide:[.65,.55,.33]}:DRESS_PALETTE83,rough=c.route==='copy',count=rough?14:12;for(let j=0;j<count;j++){const a0=j/count*Math.PI*2,a1=(j+1)/count*Math.PI*2,woven=rough?j%4<2:[7,8].includes(j),hide=rough?j%5===0:[2,3].includes(j),kind=hide?(c.material==='plant'?'rush':'hide'):woven?'rush':'cloth';const length=kind==='cloth'?1:rough?.55+.10*(j%3):kind==='hide'?.82:.78;const R=rings.map((r,k)=>({...r,y:r.y*(k?length:1),rx:r.rx+(rough&&k?.009*(j%3):0),rz:r.rz+(rough&&k?.007*(j%2):0)}));old(M,b,R,(i,a)=>{const folds=.94+.045*Math.sin(a*36)+.02*Math.cos(i*2+a*13),base=kind==='hide'?P.hide:kind==='rush'?P.rush:Math.sin(a*9)>.975?P.gold:P.wine;return base.map(v=>clamp(v*folds,0,1));},{...o,seg:Math.max(3,Math.round(4*(HU.res||1))),a0,a1});if(kind==='rush'){const hem=R[3],strands=rough?13:10;for(let q=0;q<strands;q++){const a=a0+(a1-a0)*(q+.5)/strands,da=(a1-a0)/strands*.32,len=(rough?.035+.065*(.5+.5*Math.sin(q*2.3+j)):.047+.009*Math.sin(q*1.7))*(c.cut==='skirt'?1.25:1);const pt=(ang,y)=>[Math.cos(ang)*hem.rx,y,Math.sin(ang)*hem.rz],Q=[pt(a-da,hem.y+.004),pt(a-da*.7,hem.y-len),pt(a+da*.7,hem.y-len),pt(a+da,hem.y+.004)],normal=[Math.cos(a),0,Math.sin(a)],col=sc3(P.rush,.88+.08*Math.sin(q));hQuad(M,0,Q,Q.map(()=>normal),Q.map(()=>col));hQuad(M,0,Q.slice().reverse(),Q.map(()=>normal.map(v=>-v)),Q.map(()=>sc3(col,.86)));}}}}}
/* v105 claudeB: an Original's own dress is the tamarco look (CHARACTER PHASE 105), not the rush skirt */
function dressDetails83(M,D,dn,age){const g=dressContext83(dn);if(!g){if(originalWearPerson(dn))originalLook105(M,D,dn,age);return}if(g.route==='taught'){dressOriginalWrap83(M,D,dn);return;}
const rough=g.route==='copy',P=DRESS_PALETTE83,K=D.headH/.235;const beadN=rough?13:7,neckY=D.torso*.85,front=-(D.chD||.11)-.014;for(let j=0;j<beadN;j++){const t=j/(beadN-1),x=(t-.5)*.14*K,y=neckY-.035*K*Math.sin(t*Math.PI);hEll(M,1,[x,y,front],[.006*K,.007*K,.005*K],j%2?P.leather:P.gold,{seg:6,ring:3});}
hEll(M,1,[0,neckY-.066*K,front-.003],[.010*K,.017*K,.006*K],[.81,.735,.57],{seg:7,ring:4});const n=rough?6:4;for(let j=0;j<n;j++){const y=D.torso*(.32+j*.105),r=.0024*K,half=(rough?.019:.014)*K,z=front-.005;for(const sd of[-1,1])hEll(M,1,[sd*half,y,z],[r,r*1.15,r],P.gold,{seg:5,ring:3});const y2=y+(rough?.014:.009)*K;const Q=[[-half,y-r,z],[half,y2-r,z],[half,y2+r,z],[-half,y+r,z]],N=Q.map(()=>[0,0,-1]);hQuad(M,1,Q,N,Q.map(()=>P.cord));}
if(rough&&(g.cut?g.cut==='breeches':(dn.frame??.5)>=.5)&&(age??30)>=13){const y=D.headH*.83;hEll(M,2,[0,y,0],[.18*K,.009*K,.165*K],[.20,.145,.095],{seg:24,ring:4});hTube(M,2,[{y:y+.002*K,rx:.112*K,rz:.116*K},{y:y+.075*K,rx:.097*K,rz:.101*K}],()=>P.leather,{seg:18,capTop:true});for(let f=0;f<3;f++){const col=f===1?[.79,.72,.57]:[.43,.12,.09],start=[-.11*K,y+.048*K,.018*K],end=[(-.23-.045*f)*K,y+(.15+.045*f)*K,.04*K];for(let j=0;j<7;j++){const t=j/7,u=(j+1)/7,w=.013*K*Math.sin((t+.07)*Math.PI),w2=.013*K*Math.sin((u+.07)*Math.PI);const at=v=>[start[0]+(end[0]-start[0])*v,start[1]+(end[1]-start[1])*Math.sin(v*Math.PI*.65),start[2]+(end[2]-start[2])*v];const a=at(t),b=at(u),Q=[[a[0],a[1]-w,a[2]],[b[0],b[1]-w2,b[2]],[b[0],b[1]+w2,b[2]],[a[0],a[1]+w,a[2]]];hQuad(M,2,Q,Q.map(()=>[0,0,-1]),Q.map(()=>col));hQuad(M,2,Q.slice().reverse(),Q.map(()=>[0,0,1]),Q.map(()=>col));}}}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:18125). */ const old=buildHuman;buildHuman=function(dn){const prev=DRESSART83.ctx;DRESSART83.ctx=dressContext83(dn);try{return old.apply(this,arguments)}finally{DRESSART83.ctx=prev}}}
function dressNativeMaterial83(dn,kid,G,piece){if(piece.material!=='plant')return G;return G.map(q=>q.k==='island-hide'||q.k==='island-chest'?{...q,k:q.k==='island-hide'?'island-plant-wrap83':'island-plant-chest83',col:[.64,.54,.32],colorAt:i=>{const y=MB.pos[i*3+1],v=.022*Math.sin(y*31);return[.64+v,.54+v,.32+v]}}:q.k==='shoe'?{...q,col:[.40,.32,.20],colorAt:()=>[.40,.32,.20]}:q)}
function dressOriginalWrap83(M,D,dn){const prev=HFX,col=originalWearRole(dn)==='keeper'?ORIG_WEAR_PALETTE.palm:ORIG_WEAR_PALETTE.rush;const hem=-D.thigh*.88,rx=D.hipH+.038,rz=D.waD*1.12+.035;try{HFX={D,k:'skirt'};hTube(M,0,[{y:.08,rx:D.waH+.014,rz:D.waD+.014},{y:-.04,rx:D.hipH+.025,rz:D.waD*1.1+.025},{y:hem,rx,rz}],(i,a)=>sc3(col,.92+.055*Math.sin(a*43)),{seg:42});const N=Math.max(24,Math.round(54*Math.min(HU.res||1,1.3)));for(let j=0;j<N;j++){const a=j/N*Math.PI*2,da=Math.PI/N*.32,len=.045+.012*Math.sin(j*2.3),pt=(ang,y)=>[Math.cos(ang)*rx,y,Math.sin(ang)*rz],Q=[pt(a-da,hem+.004),pt(a-da*.7,hem-len),pt(a+da*.7,hem-len),pt(a+da,hem+.004)],n=[Math.cos(a),0,Math.sin(a)],c=sc3(col,.89+.07*Math.cos(j));hQuad(M,0,Q,Q.map(()=>n),Q.map(()=>c));hQuad(M,0,Q.slice().reverse(),Q.map(()=>n.map(v=>-v)),Q.map(()=>sc3(c,.85)))}}finally{HFX=prev}}
{/* HH-TODO: Original called 2 times or captured for deferred use (v101:18128). */ const old=drawHumanMesh;drawHumanMesh=function(dn){const piece=dressContext83(dn);if(piece||originalWearPerson(dn)){const args=Array.from(arguments);args[11]={...(args[11]||{}),longSkirt:!!(piece&&piece.route!=='taught'&&(piece.cut?piece.cut==='skirt':(dn.frame??.5)<.5))||(!piece&&(dn.frame??.5)<.5)};/* v105 claudeB: an Original woman's leather skirt reaches the calf */return old.apply(this,args)}return old.apply(this,arguments)}}


function dressLoreTopics83(e){const original=originalUid83(dressId83(e)),taught=dressTrained83(e),piece=dressState83()?.pieces[dressPerson83(e)?.wearing];let ids=original?(CLOTHING83.preferences[e.v.name]||CLOTHING83.preferences.default):taught?['bicultural','teaching','settler','imitation']:['settler'];if(!original&&piece?.route==='copy')ids=ids.concat('imitation');return[...new Set(ids)].map(id=>CLOTHING83.topics.find(t=>t.id===id)).filter(Boolean);}
function dressLoreMenu83(e){if(!nearStoryActor69(e))return false;return playStoryScene69({id:'dress83-lore-'+dressId83(e),actor:e,title:e.v.name+' · the work clothes carry',line:'“Ask about the work, and about the life it has to fit.”',choices:dressLoreTopics83(e).map(t=>({id:t.id,text:t.title,run:()=>dressLorePage83(e,t.id,0)}))});}
function dressLorePage83(e,id,page=0){const topic=dressLoreTopics83(e).find(t=>t.id===id);if(!topic||!nearStoryActor69(e))return false;const original=originalUid83(dressId83(e)),lines=topic.voices[e.v.name]||topic.voices.default;let line=lines[Math.min(page,lines.length-1)];if(!original&&id!=='settler')line=id==='imitation'&&!dressTrained83(e)?'“I tried to remake the shape. I did not sit with their makers. The joins are my work.”':'“This is how it was explained to me.” '+line;if(e.v.name==='Oren Clay'&&id==='scarcity'&&page===0){const n=ents.filter(g=>g.type==='goat72'&&!g.dead&&!g.carcass72&&g.penHome82).length;line=line.replace(/”$/,'')+(n?' There '+(n===1?'is one living goat':'are '+n+' living goats')+' in the herd I tend.':' The pen has no living goats in my care just now.')+'”';}
const p=dressPerson83(P);p.lore||={};p.lore[id]={speaker:dressId83(e),name:e.v.name,day:dayCount,page:Math.max(page,p.lore[id]?.page||0),source:'heard'};const choices=[];if(page+1<lines.length)choices.push({id:'next',text:'Listen',run:()=>dressLorePage83(e,id,page+1)});else if(topic.intent==='plant')choices.push({id:'plant',text:'Plan to weave the next garment from plants',run:()=>{p.materialPlan='plant';p.plans||=[];p.plans.push({day:dayCount,kind:'plant garment',source:dressId83(e)});p.plans=p.plans.slice(-20);playStoryScene69({id:'dress83-plant-plan-'+dressId83(e),actor:e,title:e.v.name,line:'“Then count the fiber and cloth you actually have. A plan is where the work begins.”',choices:[{id:'making',text:'Look at the materials for making',run:()=>dressPanel83()},{id:'back',text:'Keep talking',run:()=>dressLoreMenu83(e)}]})}});choices.push({id:'topics',text:'Ask about something else',run:()=>dressLoreMenu83(e)});choices.push({id:'leave',text:'Let them return to their work',run:()=>endStoryScene69()});return playStoryScene69({id:'dress83-lore-'+id+'-'+page+'-'+dressId83(e),actor:e,title:e.v.name+' · '+topic.title,line,choices});}
function dressLessonIntro83(e,k){const why=dressRefusal83(e,P,k);if(why)return playStoryScene69({id:'dress83-lesson-refuse-'+dressId83(e),actor:e,title:e.v.name,line:why,choices:[{id:'leave',text:'Another time',run:()=>endStoryScene69()}]});const intro=CLOTHING83.lessons[k];if(!intro)return false;return playStoryScene69({id:'dress83-lesson-intro-'+k+'-'+dressId83(e),actor:e,title:e.v.name+' · '+DRESS_NAMES83[k],line:intro.intro,choices:[{id:'begin',text:'Bring the practice material and work beside them',run:()=>{if(dressStart83(P,'lesson',e,k))return;playStoryScene69({id:'dress83-practice-missing-'+dressId83(e),actor:e,title:e.v.name,line:dressPerson83(P).blocked||'The work cannot begin just now.',choices:[{id:'back',text:'Review the lesson',run:()=>dressLessonIntro83(e,k)},{id:'leave',text:'Come back prepared',run:()=>endStoryScene69()}]})}},{id:'meaning',text:'Ask about the work before beginning',run:()=>dressLoreMenu83(e)},{id:'leave',text:'Another time',run:()=>endStoryScene69()}]});}
function dressCutTalk83(e){const p=dressPerson83(e),choose=cut=>{if(friendOf(e)<-10)return playStoryScene69({id:'dress83-cut-refuse-'+dressId83(e),actor:e,title:e.v.name,line:'“I will choose my own clothes.”',choices:[{id:'leave',text:'Leave it there',run:()=>endStoryScene69()}]});p.nextCut=cut;dressPanel83(e)};return playStoryScene69({id:'dress83-cut-'+dressId83(e),actor:e,title:e.v.name+' · a cut for the next garment',line:'“The cut has to fit the life. It does not choose the life for us.”',choices:[{id:'skirt',text:'Suggest the long-skirt cut',run:()=>choose('skirt')},{id:'breeches',text:'Suggest the breeches cut',run:()=>choose('breeches')},{id:'leave',text:'Leave their preference as it is',run:()=>endStoryScene69()}]})}


const LEGACY_TALK83=openTalk;function smallScene83(e,id,fn){if(!e?.v||!safeSceneActor69(e))return false;if(!openConv78(e))return false;runEntry78({id,key:'direct83-'+id,cat:SOC[id]?.cat||'Friendly',n:SOC[id]?.n||id,fn});return true;}
{const old=openSocial;openSocial=function(e){if(e?.v)return openConv78(e);return old.apply(this,arguments)}}
{const old=openTalk;openTalk=function(e){if(e?.v&&!CONV78.collect){if(e.v.report)return witnessScene83(e,old);return openConv78(e);}return old.apply(this,arguments)}}
{const old=runSocial;runSocial=function(e,id,quiet){if(!CONV78.hosting&&!CONV78.collect&&!SOCIAL76.capture&&!['attack','shove','pick','rob'].includes(id)&&e?.v){let result='';smallScene83(e,id,()=>result=old.call(this,e,id,quiet));return result}return old.apply(this,arguments)}}
{const old=socialAction76;socialAction76=function(e,id){if(!CONV78.hosting&&!CONV78.collect&&e?.v){if(id==='more')return openConv78(e);if(id==='date')return old.apply(this,arguments);return smallScene83(e,id,()=>old.call(this,e,id))}return old.apply(this,arguments)}}
{const old=homeCamera65;homeCamera65=function(sc,asp){const e=CINE69.scene?.actor,n=e&&sc.npcs?.find(n=>n.e===e);if(IN.on&&n&&lisScene78()){const dx=IN.px-n.x,dz=IN.pz-n.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d;camEx=clamp(n.x+nx*1.7+nz*.28,.35,sc.W-.35);camEz=clamp(n.z+nz*1.7-nx*.28,.35,sc.D-.35);camEy=1.45;n.yaw=Math.atan2(-(camEx-n.x),-(camEz-n.z));const tx=n.x,ty=1.25,tz=n.z,yaw=Math.atan2(-(tx-camEx),-(tz-camEz)),pitch=Math.atan2(ty-camEy,Math.hypot(tx-camEx,tz-camEz));persp(mInP,42*Math.PI/180,asp,.06,120);viewM(mInV,camEx,camEy,camEz,yaw,pitch);mmul(mIn,mInP,mInV);return true;}return old.apply(this,arguments)}}
async function freshLoad836(){const core=['./','./index.html','./manifest.json','./mh-data.js','./hollow-hearth.js','./sw.js'];try{if(navigator.serviceWorker){for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister()}}catch(_){}
try{if(window.caches){for(const k of await caches.keys())if(k.startsWith('hollow-hearth-v')||k.startsWith('esmaru-v'))await caches.delete(k)}}catch(_){}
try{await Promise.all(core.map(u=>fetch(u,{cache:'reload'}).catch(()=>null)))}catch(_){}
location.replace(location.pathname+'?fresh='+Date.now());}
{const old=titleScreen;titleScreen=function(){const r=old.apply(this,arguments),p=scr.querySelector('.panel');if(p&&!p.querySelector('#release836')){const el=document.createElement('p');el.className='small';el.id='release836';el.textContent='Version v'+(RELEASE83.label||RELEASE83.version)+' · build '+RELEASE83.source;const b=document.createElement('button');b.className='btn sm';b.id='fresh836';b.textContent='Update to the latest files';b.onclick=e=>{e.stopPropagation();b.disabled=true;b.textContent='Updating files…';freshLoad836()};const h=p.querySelector('h1');if(h)h.after(el);else p.prepend(el);p.appendChild(b)}return r}}
{HH.on("openPause:filter",function(r){const p=scr.querySelector('.panel');if(p){const el=document.createElement('p');el.className='small';el.id='release83';el.textContent='Esmaru: Those Who Come Home v'+(RELEASE83.label||RELEASE83.version)+' · build '+RELEASE83.source;p.appendChild(el)}return r},{id:"openPause@v101:18151",owner:"lead",order:18151,stage:"openPause#44",direct:null})}
function releaseReport83(){return{...RELEASE83,protocol:location.protocol,campaign:campaignOn70(),houses:VALE63.structures.map(h=>({name:h.name,style:h.style82||h.style81||'legacy',x:h.x,y:h.y,z:h.z,removed:!!h.removed})),originals:villagers().filter(e=>originalUid83(dressId83(e))).map(e=>({id:dressId83(e),name:e.v.name,age:e.v.age,island:originalWearPerson(dnaOf(e)),garments:mbGarments(dnaOf(e),dnaOf(e).out.everyday,false).map(q=>q.k),equipped:dressContext83(dnaOf(e))?.route||'original'})),makeHuman:{head:!!HMH.ok,body:!!HMB.ok},saveError:window.hhSaveError83||null}}
{const s=document.createElement('style');s.textContent='body.scene69 #pie,body.scene69 #soc,body.scene69 #dlg,body.scene69 #inTop,body.scene69 #inA{display:none!important}';document.head.appendChild(s)}
function witnessScene83(e,legacy){legacy(e);const panel=scr.querySelector('.panel'),handler=scr.onclick;if(!panel||!handler)return false;const line=panel.querySelector('.say')?.textContent||'They are on their way to report what they witnessed.';const buttons=Array.from(panel.querySelectorAll('button[data-a]')).filter(b=>b.dataset.a!=='close');const choices=buttons.map(b=>({id:b.dataset.a,text:b.textContent,run:()=>{const say=npcSay;let reply='';npcSay=function(w,text){if(w===e){reply=String(text);return}return say.apply(this,arguments)};try{handler({target:b})}finally{npcSay=say}
if(!reply){if(e.v.report)witnessScene83(e,legacy);else endStoryScene69();return}CINE69.openWitness83=e;try{playStoryScene69({id:'witness83-reply-'+uid68(e),witness83:true,actor:e,title:e.v.name,line:reply,choices:[{id:'leave',text:'Leave them to their decision',run:()=>endStoryScene69()}]})}finally{CINE69.openWitness83=null}}}));CINE69.openWitness83=e;try{return playStoryScene69({id:'witness83-'+uid68(e),witness83:true,actor:e,title:e.v.name,line,choices})}finally{CINE69.openWitness83=null}}
{const old=openConv78;openConv78=function(e){if(e?.v?.report&&!CINE69.openWitness83)return witnessScene83(e,LEGACY_TALK83);return old.apply(this,arguments)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:18157). */ const old=drawViewModel;drawViewModel=function(){if(lisScene78()&&CINE69.scene?.actor&&!CONV78.shot)return;return old.apply(this,arguments)}}
{const old=thirdPerson63;thirdPerson63=function(){if(lisScene78()&&CINE69.scene?.actor&&!IN.on)return!!CONV78.shot;return old.apply(this,arguments)}}
{const old=camFovY;camFovY=function(){if(lisScene78()&&CINE69.scene?.actor&&!IN.on&&!CONV78.shot)return 36*Math.PI/180;return old.apply(this,arguments)}}
const INCONV83={building:false,npc:null};function indoorCall83(n,fn){const prev=INCONV83.npc;INCONV83.npc=n;try{return fn?.()}finally{INCONV83.npc=prev}}
function spokenDialog83(e,d,index=0,call=fn=>fn?.()){if(!safeSceneActor69(e))return false;const lines=Array.isArray(d.lines)?d.lines:[d.lines],last=index>=lines.length-1;const invoke=fn=>()=>{closePanel();return call(fn)};const choices=!last?[{id:'continue',text:'Listen',run:()=>spokenDialog83(e,d,index+1,call)}]:d.choices?.length?d.choices.map((c,i)=>({id:'service83-'+i,text:stripHtml78(c.t),run:invoke(c.fn)})):[{id:'finish',text:'Let them return to their work',run:invoke(d.done)}];closeDlg();return playStoryScene69({id:'spoken83-'+uid68(e),actor:e,title:d.name||e.v.name,gesture:'listen',line:String(lines[index]||''),choices});}
function indoorDialog83(n,d,index=0){const actual=IN.sc?.npcs.find(q=>q.e===n?.e);if(!IN.on||!actual)return false;return spokenDialog83(actual.e,d,index,fn=>indoorCall83(actual,fn));}
{const old=talkTo;talkTo=function(n){if(!IN.on||!n?.e?.v||!safeSceneActor69(n.e))return old.apply(this,arguments);const building=INCONV83.building;INCONV83.building=true;let r;try{r=old.apply(this,arguments)}finally{INCONV83.building=building}
if(DLG){const d=DLG;return indoorDialog83(n,d)}return r;}}
{const old=say;say=function(name,lines,choices,done){if(IN.on&&!INCONV83.building){const n=INCONV83.npc||IN.sc?.npcs.find(n=>name===n.e.v.name||String(name).startsWith(n.e.v.name+' ·'));if(n&&safeSceneActor69(n.e))return indoorDialog83(n,{name,lines,choices,done});}return old.apply(this,arguments);}}
{const old=socialExchange76;socialExchange76=function(e,words,reply,id){if(!CONV78.hosting&&!SOCIAL76.capture&&!CONV78.collect&&safeSceneActor69(e)){socialCancel76();const r=spokenDialog83(e,{name:e.v.name,lines:[reply],choices:[{t:'Keep talking',fn:()=>openConv78(e)},{t:'Leave them be',fn:null}]});const said=$('#scene69 .said78');if(said)said.textContent=quote78(words);return r;}return old.apply(this,arguments);}}
{const old=requestSay66;requestSay66=function(e,lines,choices){if(safeSceneActor69(e))return spokenDialog83(e,{name:e.v.name,lines,choices});return old.apply(this,arguments)}}


const DIALOGUE83={version:1,next:1,pairs:{},active:null,pending:new Set(),epoch:0};const DIALOGUE_LIMIT83={pairs:128,chars:65536,directEvents:12,ambientEvents:2};function dialogueSaved83(){return{version:1,next:DIALOGUE83.next,pairs:DIALOGUE83.pairs}}
function dialogueId83(e){return e===P?Number(playerDNA().uid):Number(uid68(e))}
function dialoguePair83(a,b,create=true){const key=dialogueId83(a)+'>'+dialogueId83(b);if(!DIALOGUE83.pairs[key]&&create)DIALOGUE83.pairs[key]={turns:0,cruel:0,respect:0,events:[],seq:0,direct:a===P||b===P,last:null};return DIALOGUE83.pairs[key]||null}
function dialoguePick83(pool,a,b,salt=''){if(!pool?.length)return'';const q=dialoguePair83(a,b,false),n=hash72(dialogueId83(a)+'>'+dialogueId83(b)+':'+salt);return pool[(n+(q?.turns||0))%pool.length]}
function dialogueFacts83(e){const f=feel(e),pair=dialoguePair83(P,e,false),last=pair?.last||pair?.events.at(-1),v=e.v;const tag=f.fear>=55?'fear':f.anger>=15?'anger':f.hurt>=25?'hurt':v.grief&&dayCount-v.grief<4||v.lossFamily66&&dayCount-v.lossFamily66<4?'grief':v.sick>0?'ill':v.cur&&/^(work|w_|i_|isl81|gather|farm|dress83)/.test(v.cur)?'work':friendOf(e)>=10?'friend':'ordinary';return{tag,traits:traitsOf(e),friend:friendOf(e),lastAction:last?.action||null,lastCruel:!!last&&last.mode==='cruel',turns:pair?.turns||0,day:dayCount,directHarm:['insult','mock','shove','attack','rob','theft','cheat','pester'].includes(f.why)};}
function dialogueTrait83(e){return['hotheaded','timid','shy','grumpy','kind'].find(k=>hasT(e,k))||'ordinary'}
function dialogueOriginalVoice83(e){if(!originalUid83(dialogueId83(e)))return null;return SAGA69.actors.find(a=>a.id===dialogueId83(e))?.original||e.v.name}
function dialogueOpening83(e,f=dialogueFacts83(e)){const voice=dialogueOriginalVoice83(e);if(voice&&['ordinary','friend'].includes(f.tag)&&f.turns%3===1)return dialoguePick83(DIALOGUE_TEXT83.voice[voice],P,e,'voice');return dialoguePick83(DIALOGUE_TEXT83.opener[f.tag]||DIALOGUE_TEXT83.opener.ordinary,P,e,'open');}
function dialogueOptions83(e,f){const T=DIALOGUE_TEXT83.player,pick=(pool,salt)=>dialoguePick83(pool,P,e,salt);const respect=pick(T.respect[f.tag]||T.respect.ordinary,'respect'),cruel=pick(T.cruel[f.tag]||T.cruel.ordinary,'cruel');const out=[{mode:'respect',action:'chat',words:respect},{mode:'challenge',action:'day',words:pick(T.challenge,'challenge')},{mode:'cruel',action:'insult',words:cruel}];if(f.lastCruel||f.directHarm&&['anger','hurt','fear'].includes(f.tag)){out[0]={mode:'apology',action:'apologize',words:pick(T.apology,'apology')};if(f.lastCruel)out[2]={mode:'cruel',action:'mock',words:pick(T.doubleDown,'double')};}
return out;}
function dialogueReply83(e,id,r,f){const active=DIALOGUE83.active,T=DIALOGUE_TEXT83.reply;if(!active){if(!r.ok||!['greet','chat'].includes(id))return r.say;if(id==='chat'&&originalUid83(dialogueId83(e))&&r.say===ordinaryLine69(e))return r.say;if(f.tag==='ordinary')return r.say;return dialoguePick83(T.respect[f.tag]||T.respect.ordinary,P,e,'social-'+id);}
const mode=active.mode;if(mode==='apology')return dialoguePick83(r.ok?T.apologyYes:T.apologyNo,P,e,'apology-reply');if(mode==='cruel')return dialoguePick83(T.cruel[dialogueTrait83(e)]||T.cruel.ordinary,P,e,'cruel-reply');if(!r.ok)return r.say||dialoguePick83(T.refuse,P,e,'refuse');if(mode==='challenge')return dialoguePick83(T.challenge[dialogueTrait83(e)]||T.challenge.ordinary,P,e,'challenge-reply');return dialoguePick83(T.respect[f.tag]||T.respect.ordinary,P,e,'respect-reply');}
for(const id of['greet','chat','day','compliment','joke','insult','mock','apologize']){const old=SOC[id].run;SOC[id].run=function(e){const f=dialogueFacts83(e),r=old.apply(this,arguments)||{};return{...r,say:dialogueReply83(e,id,r,f)}};}
function dialogueWitnesses83(e){return villagers().filter(o=>o!==e&&!o.dead&&!o.v.sleeping&&!o.v.captive&&(IN.on?IN.sc?.npcs.some(n=>n.e===o&&indoorHear69(n,6)):!o.hidden&&Math.hypot(o.x-e.x,o.z-e.z)<6&&Math.hypot(o.x-P.x,o.z-P.z)<6&&lawLOS(o.x,o.y+1,o.z,P.x,P.y+P.eye,P.z)))}
function dialogueTrim83(){const pairs=DIALOGUE83.pairs,L=DIALOGUE_LIMIT83;for(const p of Object.values(pairs)){p.direct=!!p.direct||p.events.some(e=>e.source==='direct conversation');const e=p.events.at(-1);p.last||=e?{id:e.id,mode:e.mode,action:e.action||null,day:e.day}:null;p.events=p.events.slice(-(p.direct?L.directEvents:L.ambientEvents));}
const keys=Object.keys(pairs);if(keys.length>L.pairs)for(const k of keys.sort((a,b)=>Number(pairs[a].direct)-Number(pairs[b].direct)||pairs[a].seq-pairs[b].seq).slice(0,keys.length-L.pairs))delete pairs[k];let size=JSON.stringify(dialogueSaved83()).length;if(size>L.chars){const old=Object.values(pairs).flatMap(p=>p.events.map(e=>({p,e}))).sort((a,b)=>Number(a.p.direct)-Number(b.p.direct)||Number(a.e.id.split('-')[1])-Number(b.e.id.split('-')[1]));for(const{p,e}of old){if(size<=L.chars-256)break;p.events.splice(p.events.indexOf(e),1);size-=JSON.stringify(e).length+1}}}
function dialogueRecord83(a,b,data){const pair=dialoguePair83(a,b),event={id:'speech83-'+DIALOGUE83.next++,speaker:dialogueId83(a),listener:dialogueId83(b),day:dayCount,...data};pair.turns++;pair.seq=DIALOGUE83.next;pair.direct||=a===P||b===P;pair.last={id:event.id,mode:event.mode,action:event.action||null,day:event.day};if(data.mode==='cruel')pair.cruel++;if(data.mode==='respect')pair.respect++;pair.events.push(event);dialogueTrim83();return event;}
function dialogueChoose83(e,option,by,epoch){if(DIALOGUE83.epoch!==epoch||Number(playerDNA().uid)!==by||P.dead||!villagers().includes(e)||!safeSceneActor69(e))return false;const context=dialogueFacts83(e),prev=DIALOGUE83.active,cap=SOCIAL76.capture,menu=inMenu,pa=paused,host=CONV78.hosting,exchange=socialExchange76,heard={e,line:''};DIALOGUE83.active=option;SOCIAL76.capture=heard;CONV78.hosting=true;inMenu=false;let reply,spoken;socialExchange76=function(other,words,response){if(other===e){spoken=response;return}return exchange.apply(this,arguments)};try{const result=runSocial(e,option.action);reply=spoken||result||heard.line||DIALOGUE_TEXT83.reply.refuse[0]}finally{socialExchange76=exchange;DIALOGUE83.active=prev;SOCIAL76.capture=cap;CONV78.hosting=host;inMenu=menu;paused=pa}
const witnesses=dialogueWitnesses83(e),event=dialogueRecord83(P,e,{mode:option.mode,action:option.action,words:option.words,reply:String(reply),context:context.tag,source:'direct conversation',witnesses:witnesses.map(dialogueId83)});remember68(e,'dialogue83-'+event.id,(option.mode==='cruel'?'Was deliberately hurt by ':option.mode==='apology'?'Heard an apology from ':'Spoke with ')+(FAM.me||'the newcomer')+'.',by);if(option.mode==='cruel')for(const o of witnesses)remember68(o,'heard83-'+event.id,'Heard '+(FAM.me||'the newcomer')+' speak cruelly to '+e.v.name+'.',by);if(P.dead||e.dead||e.flee||e.brawl||CB.engaged===e){endStoryScene69(true);return true}
return dialogueScene83(e,String(reply),option.words);}
function dialogueScene83(e,reply='',said=''){if(P.dead||!running||!villagers().includes(e)||!safeSceneActor69(e))return false;const epoch=DIALOGUE83.epoch,by=Number(playerDNA().uid),facts=dialogueFacts83(e),options=dialogueOptions83(e,facts);const r=playStoryScene69({id:'dialogue83-'+uid68(e),actor:e,title:e.v.name,gesture:facts.tag==='fear'?'restless':'listen',line:quote78(reply||dialogueOpening83(e,facts)),choices:[...options.map((o,i)=>({id:'words83-'+i,text:quote78(o.words),major:o.mode==='cruel',run:()=>dialogueChoose83(e,o,by,epoch)})),{id:'other',text:'Something else',run:()=>openConv78(e)}]});const line=$('#scene69 .said78');if(line&&said)line.textContent=quote78(said);if(said)replyShots78();return r;}
{const old=gatherEntries78;gatherEntries78=function(e){const out=old.apply(this,arguments);if(safeSceneActor69(e))out.push({key:'dialogue83',id:'dialogue83',cat:'Story',n:'Speak freely',fn:()=>dialogueScene83(e)});return out}}
{const old=score78;score78=function(x,e){return x.id==='dialogue83'?9:old.apply(this,arguments)}}
function dialogueAmbientSafe83(a,b){return a?.v&&b?.v&&villagers().includes(a)&&villagers().includes(b)&&!a.dead&&!b.dead&&!a.hidden&&!b.hidden&&!a.v.sleeping&&!b.v.sleeping&&!a.v.captive&&!b.v.captive&&!a.flee&&!b.flee&&!a.brawl&&!b.brawl&&Math.hypot(a.x-b.x,a.z-b.z)<3.5&&Math.abs(a.y-b.y)<1.8&&lawLOS(a.x,a.y+1,a.z,b.x,b.y+1,b.z)}
function dialogueAmbient83(a,b,argue){if(!dialogueAmbientSafe83(a,b))return'';const T=DIALOGUE_TEXT83,tag=argue?'argument':a.v.sick>0?'ill':a.v.grief&&dayCount-a.v.grief<4?'grief':nrel(a,b)>=20?'friend':person68(a)?.interest||'ordinary';const line=dialoguePick83(T.ambient[tag]||T.ambient.ordinary,a,b,'ambient');dialogueRecord83(a,b,{mode:argue?'argument':'ordinary',words:line,source:'local conversation',context:tag});const key=pair68(a,b);if(!DIALOGUE83.pending.has(key)){DIALOGUE83.pending.add(key);const seed=SEED,epoch=DIALOGUE83.epoch;setTimeout(()=>{DIALOGUE83.pending.delete(key);if(DIALOGUE83.epoch!==epoch||SEED!==seed||inMenu||!dialogueAmbientSafe83(a,b)||a.v.chatT<performance.now()||b.v.chatT<performance.now()||a.v.chatWith!==b.v.name||b.v.chatWith!==a.v.name)return;const reply=dialoguePick83(T.ambientAnswer[argue?'argument':['ill','grief'].includes(tag)?'care':'ordinary'],b,a,'ambient-answer');dialogueRecord83(b,a,{mode:argue?'argument':'ordinary',words:reply,source:'local conversation',context:tag});npcSay(b,reply,3200);},2000);}return line;}
{const save=extSave,load=extLoad,reset=extReset;HH.on("extSave:filter",function(d){d.dialogue83=dialogueSaved83();return d},{id:"extSave@v101:18195",owner:"lead",order:18195,stage:"extSave#24",direct:0});extLoad=HH.host("extLoad",extLoad,"extLoad#51");
HH.on("extLoad:filter",function(r,d){DIALOGUE83.next=d?.dialogue83?.next||1;DIALOGUE83.pairs=d?.dialogue83?.pairs||{};DIALOGUE83.active=null;DIALOGUE83.pending.clear();DIALOGUE83.epoch++;dialogueTrim83();return r},{id:"extLoad@v101:18195",owner:"lead",order:18195,stage:"extLoad#51",direct:1});extReset=function(){reset();DIALOGUE83.next=1;DIALOGUE83.pairs={};DIALOGUE83.active=null;DIALOGUE83.pending.clear();DIALOGUE83.epoch++};}

