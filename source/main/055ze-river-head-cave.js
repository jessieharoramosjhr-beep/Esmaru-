/* ===================== [RIVER HEAD CAVE v1.13.3] =====================
   Asked for in play: "a time cave at the end of the river that has a water fall that flows up".
   The river no longer rises from nothing in a meadow. At its head (the first water of riverPts, inland) the valley ends in a
   half-ring of basalt cliff, the way the island barrancos end (Masca on Tenerife, the heads of the La Gomera barrancos, the
   nacientes of La Palma where the water comes out of the rock). A time cave opens in the headwall, level with a pool, and
   beside it a fall of water runs the wrong way: it lifts off the pool, climbs the rock, goes over the lip and on into the air
   as mist. Drops round its foot fall upward too.
   - The cave is a fifth time cave (TC112.caves, with sea:true so 054k draws its rock as it draws the sea caves, and
     river:true so it gets no crabs, seals, limpets or a washed-up log).
   - Story hook for the Pale Ones: the six Castilians left behind about 1445 (docs/THE-CALLING.md) followed the river to its end and went in; one came back.
   - New worlds only (terrain version 5, the same switch as [RIVER VALLEY v1.13.2]): an older save keeps its island.
   - The village's levelling (expandVale63) and the valley relax (rvRelax113) leave the cliff and the pool alone (rhFixed113).
   window.__rh113() reports where it went or why it did not. */
const RH113 = { cave: null, keep: new Set(), diag: '', err: [], buf: null, n: 0, key: '', fx: [], lt: 0, snd: null, pbuf: null };
function rhErr113(w, e) { const m = w + ': ' + ((e && e.message) || e); if (RH113.err.length < 6) RH113.err.push(m); try { logErr(m, 'riverhead113'); } catch (_) {} }
/* the cells the cave owns: never levelled or relaxed by the village's ground work */
function rhFixed113(j) { return RH113.keep.size > 0 && RH113.keep.has(j); }

function rhPlace113() {
  RH113.cave = null; RH113.keep = new Set(); RH113.diag = ''; RH113.key = '';
  if (typeof rvOn113 !== 'function' || !rvOn113()) { RH113.diag = 'off (terrain version)'; return; }
  const P = riverPts(); if (!P || P.length < 6) { RH113.diag = 'no river'; return; }
  const wetAt = (x, z) => { if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) return false; const th = terrainHeights[x + z * SX]; return world[IDX(x, th + 1, z)] === WATER || world[IDX(x, th, z)] === WATER; };
  let i0 = -1; for (let i = 0; i < P.length - 3; i++) if (wetAt(Math.floor(P[i][0]), Math.floor(P[i][1]))) { i0 = i; break; }
  if (i0 < 0) { RH113.diag = 'no water on the river line'; return; }
  /* clear of the founding village's levelled ground (buildRuins, expandVale63 and its 5 m blend ring) */
  const sp = (typeof spawn !== 'undefined' && spawn && Number.isFinite(spawn.cx)) ? spawn : null, M = 5 + 2;
  const inVB = (a, b) => !!sp && a >= sp.cx - 23 - M && a <= sp.cx + 25 + M && b >= sp.cz - 18 - M && b <= sp.cz + 25 + M;
  const g = SEA + 1, len = 8, tried = [];
  /* the river's head is always close to the village (the river rises in the middle of the island, where the village is). The
     cave goes into the rock at the head of the pool if it can; otherwise into the side of the head that faces away from the
     village, or a few metres down the river; never down the river's own course */
  let pick = null;
  for (let i = i0; i <= Math.min(i0 + 3, P.length - 3) && !pick; i++) {
    const hx = P[i][0], hz = P[i][1], fx = P[i + 2][0] - hx, fz = P[i + 2][1] - hz, fl = Math.hypot(fx, fz) || 1, ux = -fx / fl, uz = -fz / fl, cx0 = Math.floor(hx), cz0 = Math.floor(hz);
    if (!wetAt(cx0, cz0)) continue;
    const ds = [0, 1, 2, 3].map(d => ({ d, v: TC_D112[d][0] * ux + TC_D112[d][1] * uz })).filter(o => o.v > -.3).sort((a, b) => b.v - a.v);
    for (const { d } of ds) { const [dx, dz] = TC_D112[d]; let k1 = 0; while (k1 < 12 && wetAt(cx0 + dx * k1, cz0 + dz * k1)) k1++;
      const x = cx0 + dx * (k1 + 2), z = cz0 + dz * (k1 + 2); let why = '';
      for (let k = -4; k <= len + 2 && !why; k++) for (let s = -5; s <= 5 && !why; s++) { const [a, b] = tcCell112(x, z, d, k, s); if (a < 4 || b < 4 || a >= SX - 4 || b >= SZ - 4) why = 'edge'; else if (inVB(a, b)) why = 'village'; }
      for (let k = 0; k <= len && !why; k++) { const [a, b] = tcCell112(x, z, d, k, 0); if (wetAt(a, b)) why = 'water'; }
      if (!why && TC112.caves.some(o => Math.hypot(o.x - x, o.z - z) < 30)) why = 'seacave';
      tried.push(i + '/' + d + ':' + (why || 'ok')); if (!why) { pick = { x, z, d, dx, dz, hx, hz }; break; } } }
  if (!pick) { RH113.diag = 'no room: ' + tried.join(' '); return; }
  const { x, z, d, dx, dz, hx, hz } = pick;
  const fallS = (tcHash112(x, z, 47) < .5 ? -1 : 1) * 4;
  const keep = RH113.keep, H = (a, b) => terrainHeights[a + b * SX];
  const setCol = (a, b, top, mat) => { const j = a + b * SX, h0 = H(a, b);
    if (top > h0) { if (world[IDX(a, h0, b)] === GRASS) world[IDX(a, h0, b)] = DIRT; for (let y = h0 + 1; y <= top; y++) world[IDX(a, y, b)] = mat; }
    else for (let y = top + 1; y <= h0; y++) world[IDX(a, y, b)] = AIR;
    terrainHeights[j] = top; keep.add(j); };
  /* the face: straight across the mouth and the fall (|s| <= 4.5), then curving forward round the pool on both sides; its
     line is broken a little column by column, as basalt falls away in prisms */
  const kf = {}; for (let s = -15; s <= 15; s++) { const as = Math.abs(s); kf[s] = as <= 4.5 ? 0 : -((as - 4.5) * (as - 4.5)) / 3 + (as > 5 ? Math.round((tcHash112(s, x + z, 41) - .5) * 1.4) : 0); }
  /* which ground was river before anything moved: the flanks never close over the river's own channel */
  const wet0 = new Set(); for (let k = -6; k <= 22; k++) for (let s = -15; s <= 15; s++) { const [a, b] = tcCell112(x, z, d, k, s); if (wetAt(a, b)) wet0.add(a + b * SX); }
  const nearWet0 = (a, b) => wet0.has(a + b * SX) || wet0.has(a + 1 + b * SX) || wet0.has(a - 1 + b * SX) || wet0.has(a + (b + 1) * SX) || wet0.has(a + (b - 1) * SX);
  /* the pool at the foot of the wall: river water, a block deep; on the far side from the fall a flat rock ledge to walk in on */
  const ledge = -Math.sign(fallS);
  for (let k = -4; k <= -1; k++) for (let s = -4; s <= 4; s++) { const [a, b] = tcCell112(x, z, d, k, s);
    if (s * ledge >= 2) { const h0 = H(a, b); if (h0 !== g) { if (h0 < g) for (let y = h0 + 1; y <= g; y++) world[IDX(a, y, b)] = STONE; else for (let y = g + 1; y <= h0; y++) world[IDX(a, y, b)] = AIR; terrainHeights[a + b * SX] = g; } world[IDX(a, g, b)] = STONE; keep.add(a + b * SX); continue; }
    const h0 = H(a, b); for (let y = SEA + 1; y <= Math.max(h0, SEA + 1); y++) world[IDX(a, y, b)] = AIR;
    for (let y = Math.max(1, h0 + 1); y <= SEA - 2; y++) world[IDX(a, y, b)] = STONE;
    world[IDX(a, SEA, b)] = WATER; world[IDX(a, SEA - 1, b)] = SAND; terrainHeights[a + b * SX] = SEA - 1; keep.add(a + b * SX); }
  /* the wall's height, cell by cell */
  const T = new Map(), back = new Map();
  for (let k = -4; k <= 21; k++) for (let s = -14; s <= 14; s++) {
    const [a, b] = tcCell112(x, z, d, k, s); if (inVB(a, b) || !inB(a, 0, b)) continue; const as = Math.abs(s), j = a + b * SX;
    if (k < Math.max(kf[s], -3.5) || (k < 0 && Math.abs(s) <= 4)) continue;
    const L = 1 - smooth(9, 14, as), Bk = 1 - smooth(9, 20, k), F = as > 4.5 ? .45 + .55 * smooth(-3.5, 1.5, k) : 1, A = L * Bk * F; if (A < .03) continue;
    const n = (tcHash112(a, b, 43) - .5) * 1.4 + (tcHash112(a >> 1, b >> 1, 44) - .5) * 1.2;
    const top = Math.min(SY - 8, Math.round(g + (9.5 + tcHash112(x, z, 45) * 1.5) * A + n * (A > .6 ? 1 : .5)));
    if (A > .6) keep.add(j); if (top <= H(a, b)) continue;
    if (k < 0 && nearWet0(a, b)) continue;   /* the river keeps its channel past the flanks */
    T.set(j, top); back.set(j, k - kf[s]); }
  /* no face steeper than the island draws as one surface (RL113.K, 3 m a cell, about 70 degrees): a steep continuous face of
     rock, as the island's other cliffs, not a sheer wall of blocks */
  const K = (typeof RL113 !== 'undefined' && RL113.K) || 3, cur = (j) => T.has(j) ? T.get(j) : (terrainHeights[j] < SEA ? SEA - 1 : terrainHeights[j]);
  for (let it = 0; it < 40; it++) { let ch = 0;
    for (const [j, t] of T) { const a = j % SX, b = (j / SX) | 0; let m = t; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = (a + p) + (b + q) * SX; m = Math.min(m, (wet0.has(i) && !T.has(i) ? SEA - 1 : cur(i)) + K); }
      m = Math.max(m, terrainHeights[j]); if (m < t) { T.set(j, m); ch++; } }
    if (!ch) break; }
  /* the rock straight over the mouth: one block more than the slope gives (g + 4 over the first cell, g + 7 over the second), so
     the mouth has two blocks of roof. With only the slope it was a slot open to the sky with a one-block slab hung over it; a
     sheer face any taller read as a dark slab. These columns are the tunnel's own and are drawn by the cave's smooth rock */
  /* the columns either side of the mouth stand as high, on a one-block step of rock out of the pool, so the face over the mouth is
     one even slope (a notch the width of the mouth sat in its own shadow and read as a black slab) */
  for (const [k, want0, w] of [[-1, g + 1, 2], [0, g + 5, 1], [1, g + 7, 1]]) for (let s = -w; s <= w; s++) { if (k === -1 && Math.abs(s) < 2) continue;   /* g + 5 over the mouth itself: the game clears three blocks of headroom (tcCheck112), which left a one-block roof */ const [a, b] = tcCell112(x, z, d, k, s), j = a + b * SX; const want = Math.max(T.has(j) ? T.get(j) : H(a, b), want0); if (want > H(a, b)) { T.set(j, want); back.set(j, k); } }
  const raised = [];
  for (const [j, t] of T) { const a = j % SX, b = (j / SX) | 0; if (t <= H(a, b)) continue; for (let y = H(a, b) + 1; y <= t; y++) if (world[IDX(a, y, b)] === WATER) world[IDX(a, y, b)] = STONE; setCol(a, b, t, STONE); raised.push([a, b, back.get(j)]); }
  /* the top: grass set back from the lip and wherever the ground is no longer steep; bare rock on every face, five deep as
     the island's own (055za) */
  for (const [a, b, bk] of raised) { const h = H(a, b); let drop = 0; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) drop = Math.max(drop, h - H(a + p, b + q));
    const grass = drop < 3 && bk > 1.2; world[IDX(a, h, b)] = grass ? GRASS : STONE; if (grass && h - 1 > 0 && world[IDX(a, h - 1, b)] === STONE) world[IDX(a, h - 1, b)] = DIRT;
    for (let y = h + 1; y <= Math.min(SY - 1, h + 14); y++) { const w = world[IDX(a, y, b)]; if (w !== AIR && w !== LEAVES && w !== LOG) world[IDX(a, y, b)] = AIR; } }
  /* trees: none left rooted in the new rock or the pool */
  for (let t = treeCanopies.length - 1; t >= 0; t--) { const T = treeCanopies[t], tx = Math.floor(T.x), tz = Math.floor(T.z); if (keep.has(tx + tz * SX)) tcFell112(tx, tz, tx + 1, tz + 1, 1e9); }
  for (const j of keep) { try { recalcCol(j % SX, (j / SX) | 0); } catch (_) {} }
  const c = { x, z, d, g, len, wide: true, sea: true, river: true, fallS };
  const pts = [tcCell112(x, z, d, -1, -2), tcCell112(x, z, d, len + 1, 2)]; tcFell112(Math.min(pts[0][0], pts[1][0]), Math.min(pts[0][1], pts[1][1]), Math.max(pts[0][0], pts[1][0]) + 1, Math.max(pts[0][1], pts[1][1]) + 1, g + 14);
  tcCarve112(c);
  for (let k = 0; k <= len; k++) for (let s = -2; s <= 2; s++) { const [a, b] = tcCell112(x, z, d, k, s); keep.add(a + b * SX); }
  TC112.caves.push(c); Object.assign(c, { id: TC112.caves.length - 1, dx, dz, mx: x + .5, mz: z + .5, yaw: Math.atan2(dx, dz), armed: true });
  c.fallTop = 0; for (let k = 0; k <= 8; k++) { const [fa, fb] = tcCell112(x, z, d, k, fallS); c.fallTop = Math.max(c.fallTop, H(fa, fb) + 1); }
  RH113.cave = c; RH113.diag = 'placed ' + x + ',' + z + ' facing ' + d + ' (' + tried.join(' ') + ')' + ', head ' + hx.toFixed(1) + ',' + hz.toFixed(1) + ', wall ' + (c.fallTop - g) + ' m';
}
if (typeof tcPlace112 === 'function') { const old = tcPlace112; tcPlace112 = function () { const r = old.apply(this, arguments); try { rhPlace113(); } catch (e) { rhErr113('place', e); RH113.cave = null; } return r; }; }
/* the towns and camps keep 45 m from a sea cave; this one is a short walk from the village by design */
if (typeof tcKeepOut112 === 'function') { tcKeepOut112 = function (x, z, r) { try { return TC112.caves.some(c => Math.hypot(c.mx - x, c.mz - z) < (c.river ? Math.min(r || 45, 20) : (r || 45))); } catch (_) { return false; } }; }

/* ---------- the fall that flows up ---------- */
function rhProg113() { if (RH113.prog) return RH113.prog;
  RH113.prog = mkProg(`attribute vec3 aPos;attribute vec3 aU;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vU,vV;varying float vD;void main(){vU=aU;vV=uCam-aPos;vD=length(vV);gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;uniform vec3 uSkyCol,uSun,uN;uniform float uSkyLevel,uAmb,uT,uTop,uDay;varying vec3 vU,vV;varying float vD;${FOGF}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 lv=max(uSkyCol*uSkyLevel,vec3(.8,.88,1.)*uAmb);vec3 V=normalize(vV);float a,al;vec3 col,n;
 if(vU.z>.5){ /* the pool at its foot: rings running in toward the fall, foam drawn after them */
  float r=length(vU.xy);if(r>1.)discard;float an=atan(vU.y,vU.x);
  float rip=.5+.5*sin(r*15.+uT*5.5+n2(vec2(an*2.5,r*3.))*4.);
  float fo=smoothstep(.45,.95,n2(vec2(an*3.+uT*.15,r*6.+uT*2.))*.55+rip*.45)*(1.-smoothstep(.2,1.,r));
  al=clamp(fo*.7+(1.-smoothstep(0.,.4,r))*.45,0.,1.)*(1.-smoothstep(.85,1.,r));
  n=normalize(vec3(0.,1.,0.)+vec3(cos(an),0.,sin(an))*cos(r*15.+uT*5.5)*.12);col=vec3(.9,.93,.94);
 }else{ /* the sheet: streaks and lumps of white water climbing at a few metres a second, thinner and broken where it leaves the rock */
  a=vU.x;float m=vU.y;float over=clamp((m-uTop)/2.6,0.,1.);
  float n1=n2(vec2(a*4.5+1.7,(m-uT*2.3)*.55)),n3=n2(vec2(a*13.+7.,(m-uT*3.)*1.7)),n4=n2(vec2(a*37.+3.,(m-uT*3.7)*4.6));
  float edge=1.-smoothstep(.5-.3*over,1.,abs(a)+(n1-.5)*.55);
  float foam=clamp(smoothstep(.42,.78,n3*.55+n1*.45)+exp(-m*1.6)*.7,0.,1.);
  float holes=smoothstep(.25+.35*(1.-over),.6+.3*(1.-over),n3*.5+n4*.5);
  al=edge*smoothstep(0.,.12,m)*mix(.3,.88,foam)*(1.-over*.85)*(1.-holes*(.25+.7*over));
  n=normalize(uN+vec3(uN.z,0.,-uN.x)*(n3-.5)*.9+vec3(0.,1.,0.)*(n4-.5)*.5);
  col=mix(vec3(.46,.53,.55),vec3(.93,.95,.96),foam);}
 if(al<.01)discard;
 vec3 Hh=normalize(uSun+V);float sp=pow(max(dot(n,Hh),0.),70.)*uDay*1.6;
 float dif=.55+.45*max(dot(n,uSun),0.)*uDay;
 vec3 c=col*(.25+.75*lv)*dif+vec3(1.,.97,.9)*sp;
 gl_FragColor=vec4(post(c,vD),clamp(al+sp*.3,0.,1.));}`);
  return RH113.prog; }
/* where things stand, in the cave's own frame: k along it (negative out over the pool), s across, y up */
const rhW113 = (c, k, s, y) => scW112(c, k, s, y);
function rhMesh113(c) { const V = [], wl = SEA + .9, gr = (k, ss) => { const p = rhW113(c, k, ss, 0); let y = wl; try { y = scGround112(p[0], p[2], wl); } catch (_) {} return Math.max(wl, Number.isFinite(y) ? y : wl); };
  /* the line up the middle of the face: from the pool, up the rock (hugging the drawn ground) to where it stops being steep */
  const ks = []; let kLip = null; for (let k = -1.4; k <= 9; k += .1) { const y = gr(k, c.fallS); ks.push([k, y]); const n = ks.length; if (n > 3 && y > wl + 3 && (y - ks[n - 2][1]) / .1 < .7) { kLip = k; break; } }
  if (kLip === null) kLip = ks[ks.length - 1][0];
  const rows = []; let m = 0; for (let i = 0; i < ks.length; i++) { if (i) m += Math.hypot(ks[i][0] - ks[i - 1][0], ks[i][1] - ks[i - 1][1]); rows.push({ k: ks[i][0], m, air: 0 }); }
  const mLip = m, yLip = ks[ks.length - 1][1]; for (let t = .15; t <= 2.8; t += .15) rows.push({ k: kLip + .18 * t * t, m: mLip + t, air: t, y: yLip + .15 + t });
  const NA = 8, pos = (r, a) => { const hw = Math.min(1.25, .8 + .45 * Math.exp(-r.m / .6)) + .3 * Math.min(1, r.air / 2.8), ss = c.fallS + a * hw;
    if (r.air) { const p = rhW113(c, r.k, ss, r.y); return p; }
    const y0 = gr(r.k, ss), y1 = gr(r.k + .12, ss), dy = (y1 - y0) / .12, l = Math.hypot(1, dy), off = .13 + .25 * Math.exp(-r.m / .35);
    const kk = r.k - dy / l * off, yy = (y0 <= wl + .02 ? wl + .03 : y0 + off / l);
    return rhW113(c, kk, ss, yy); };
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < NA; j++) { const a0 = -1 + 2 * j / NA, a1 = -1 + 2 * (j + 1) / NA, r0 = rows[i], r1 = rows[i + 1];
    const p00 = pos(r0, a0), p10 = pos(r0, a1), p01 = pos(r1, a0), p11 = pos(r1, a1);
    V.push(...p00, a0, r0.m, 0, ...p10, a1, r0.m, 0, ...p11, a1, r1.m, 0, ...p00, a0, r0.m, 0, ...p11, a1, r1.m, 0, ...p01, a0, r1.m, 0); }
  /* the foot: a disc of stirred water on the pool, centred a little out from the rock */
  const ctr = rhW113(c, -1.6, c.fallS, SEA + .935), R = 1.6, q = (u, v) => [ctr[0] + u * R, ctr[1], ctr[2] + v * R];
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) V.push(...q(u, v), u, v, 1);
  c.fallLip = rhW113(c, kLip, c.fallS, yLip); c.fallLipK = kLip;
  return { arr: new Float32Array(V), mTop: mLip }; }
/* drops round its foot that fall upward, and the mist going up off the top */
function rhFx113(c, dt, near) { const F = RH113.fx, top = c.fallTop;
  if (near) { const nD = Math.min(30, Math.floor(dt * 70 + Math.random())), nM = Math.min(10, Math.floor(dt * 14 + Math.random()));
    for (let i = 0; i < nD; i++) { const a = (Math.random() - .5) * 2.4, p = rhW113(c, -.6 - Math.random() * 1.8, c.fallS + a, SEA + .95);
      F.push({ x: p[0], y: p[1], z: p[2], vx: (Math.random() - .5) * .3, vy: .4 + Math.random() * 1.2, vz: (Math.random() - .5) * .3, ay: 3.2 + Math.random() * 2.5, t: 0, life: .9 + Math.random() * 1.4, s: .025 + Math.random() * .035, a: .7, kind: 0 }); }
    for (let i = 0; i < nM; i++) { const a = (Math.random() - .5) * 1.8, L = c.fallLip || rhW113(c, 2, c.fallS, top), p = [L[0] + (c.dx ? 0 : a) + c.dx * Math.random() * .8, L[1] + 1.2 + Math.random() * 1.5, L[2] + (c.dx ? a : 0) + c.dz * Math.random() * .8];
      F.push({ x: p[0], y: p[1], z: p[2], vx: (Math.random() - .5) * .4 + c.dx * .3, vy: 1 + Math.random() * 1.4, vz: (Math.random() - .5) * .4 + c.dz * .3, ay: -.2, t: 0, life: 2.2 + Math.random() * 1.8, s: .35 + Math.random() * .4, a: .22, kind: 1 }); } }
  for (const f of F) { f.t += dt; f.vy += f.ay * dt; const dr = Math.pow(f.kind ? .6 : .8, dt); f.vx *= dr; f.vz *= dr; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.kind) f.s += dt * .45; }
  RH113.fx = F.filter(f => f.t < f.life && f.y < top + 10); if (RH113.fx.length > 900) RH113.fx.splice(0, RH113.fx.length - 900); }
function rhSound113(dist) { if (typeof AC === 'undefined' || !AC || !master || !noiseBuffer) return; let S0 = RH113.snd;
  if (!S0) { if (dist > 45) return; try { const src = AC.createBufferSource(), bp = AC.createBiquadFilter(), lp = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = noiseBuffer; src.loop = true;
      bp.type = 'bandpass'; bp.frequency.value = 850; bp.Q.value = .5; lp.type = 'lowpass'; lp.frequency.value = 2600; g.gain.value = 0; src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(master); src.start(); S0 = RH113.snd = { src, g, bp, lp }; } catch (e) { rhErr113('sound', e); RH113.snd = { g: null }; return; } }
  if (!S0.g) return;
  // The fall loses treble behind the shoulder of the cave. Below the
  // valley there are metres of rock between the ear and the open pool.
  const c=RH113.cave, depth=c ? (camEx-c.mx)*c.dx+(camEz-c.mz)*c.dz : 0;
  const side=c ? Math.abs(c.dx ? camEz-c.mz : camEx-c.mx) : 99;
  const cover=camEy<SEA-2 ? 1 : c && side<3 && camEy<c.g+5
    ? .78*Math.min(1,Math.max(0,depth/5)) : 0;
  S0.lp.frequency.setTargetAtTime(2600-2110*cover,AC.currentTime,.24);
  const want = (1-.9*cover) * ( (S.volume > 0 && !TC112.vis && !inMenu) ? Math.min(.16, .55 / (1 + dist * dist / 40)) : 0);
  try { S0.g.gain.setTargetAtTime(want, AC.currentTime, .3); S0.bp.frequency.setTargetAtTime(780 + 160 * Math.sin(AC.currentTime * .7), AC.currentTime, .5); } catch (_) {} }
function rhDraw113(sk, amb, fn, ff, fc) { const c = RH113.cave, now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - (RH113.lt || now))); RH113.lt = now;
  if (!c || c.closed) { rhSound113(1e9); return; }
  const dist = Math.hypot(c.mx - camEx, c.mz - camEz); rhSound113(dist); if (dist > Math.min(ff + 25, 170)) { RH113.fx.length = 0; return; }
  const key = c.fallTop + ':' + SEED; if (RH113.key !== key || !RH113.buf) { const m = rhMesh113(c); if (!RH113.buf) RH113.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, RH113.buf); gl.bufferData(gl.ARRAY_BUFFER, m.arr, gl.STATIC_DRAW); RH113.n = m.arr.length / 6; RH113.mTop = m.mTop; RH113.key = key; }
  const blendWas = gl.isEnabled(gl.BLEND), s0 = sunDir(), sl = Math.hypot(s0[0], s0[1], s0[2]) || 1, day = clamp(skyDay() * 1.3, 0, 1);
  { const pr = rhProg113(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aU); gl.bindBuffer(gl.ARRAY_BUFFER, RH113.buf);
    gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(pr.a.aU, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb);
    gl.uniform1f(pr.u.uT, now % 1000); gl.uniform1f(pr.u.uTop, RH113.mTop); gl.uniform1f(pr.u.uDay, day * clamp((s0[1] / sl + .05) * 4, 0, 1)); gl.uniform3f(pr.u.uSun, s0[0] / sl, s0[1] / sl, s0[2] / sl); gl.uniform3f(pr.u.uN, -c.dx, 0, -c.dz); setFogU(pr, fn, ff, fc);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, RH113.n); }
  rhFx113(c, dt, dist < 70); if (HH.deep16 && HH.deep16.k > .5) RH113.fx.length = 0;   /* its spray hung as black specks before the eye of whoever was down in the river tube (1 Jan 2027) */
  if (RH113.fx.length) { const pr = scSprayProg112(), A = []; for (const f of RH113.fx) A.push(f.x, f.y, f.z, f.s, Math.min(1, (1 - f.t / f.life) * 1.8, f.t * 4) * f.a);
    const arr = new Float32Array(A); if (!RH113.pbuf) RH113.pbuf = gl.createBuffer(); gl.useProgram(pr.p); enableAttrs(pr.a.aP, pr.a.aA); gl.bindBuffer(gl.ARRAY_BUFFER, RH113.pbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(pr.a.aP, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(pr.a.aA, 1, gl.FLOAT, false, 20, 16); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform1f(pr.u.uPx, gl.drawingBufferHeight * .75);
    const k = .35 + .65 * Math.max(sk.lvl, amb); gl.uniform3f(pr.u.uCol, .9 * k, .93 * k, .95 * k); gl.drawArrays(gl.POINTS, 0, arr.length / 5); }
  gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!blendWas) gl.disable(gl.BLEND); }
{ const old = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (RH113.cave && !TC112.vis && !IN.on && sk) { try { rhDraw113(sk, amb, fogNear, fogFar, fogCol); } catch (e) { rhErr113('draw', e); } }
    else if (RH113.snd) rhSound113(1e9);
    return old.apply(this, arguments); }; }
window.__rh113 = () => ({ diag: RH113.diag, err: RH113.err, cave: RH113.cave && { x: RH113.cave.x, z: RH113.cave.z, d: RH113.cave.d, mx: RH113.cave.mx, mz: RH113.cave.mz, dx: RH113.cave.dx, dz: RH113.cave.dz, fallS: RH113.cave.fallS, fallTop: RH113.cave.fallTop, kF: RH113.cave.kF, closed: !!RH113.cave.closed }, keep: RH113.keep.size });
/* ===================== [RIVER HEAD CAVE v1.13.3] END ===================== */

// Finish the river aperture while the rock builder still has its own light
// field. The two side cuts meet the sloping valley outside the cave mask.
// Depth k goes into the wall. All dimensions use the carved cell frame.
function* rhLip113(c,rm) {
  const {min,max,abs,floor,sin}=Math;
  const rand=(i,j)=>hash3(i,j,c.id,SEED);
  const g=c.g, V=rm.V;
  // This is freshwater basalt. The coastal sand/ash material made a
  // continuous orange ring around the room at exactly eye height.
  for(let i=0;i<V.length;i+=12){
    const dx=V[i]-c.mx,dz=V[i+2]-c.mz;
    const d=dx*c.dx+dz*c.dz,y=V[i+1]-g;
    if(d<-.8||y>4.2)continue;
    V[i+11]=1;
    V[i+6]*=.69+.31*min(1,max(0,(y-.84)*1.88));
    if(!(i%12288))yield;
  }
  function block(k,s,h,w,t,l,a,shade,cut) {
    const p=rhW113(c,k,s,g+h);
    rm.mat=1;
    scBlock112(rm,p[0],p[1],p[2],c.dx?l:w,t,c.dx?w:l,a,shade,.31,4,cut);
  }
  // Join the headwall to the water with continuous irregular beds.
  // The lower lip returns under the floor. Full inner clearance at foot
  // and shoulder height, with the higher middle of the carved arch above.
  rm.mat=1;
  const start=V.length;
  const point=(i,j)=>{
    const s=i*.16,edge=abs(s),h=1+(edge<=1.44+1e-6?2.19-.46*(edge/1.46)**2:0);
    const y=j<0?.998+j*.48:j===0?1:h+(j-1)*.27;
    const k=-.53+max(0,y-3.45)*.49+.15*sin(.97*s+1.4*y);
    const r=.23*scFbm112(s*1.8,y*3.2,16)+.036*Math.sin(y*5+s*.84)+.046*rand(i,j);
    return rhW113(c,k-r,s,g+y+.065*(rand(i,9)-.5));
  };
  const normal=[-c.dx,0,-c.dz],light=[.98,.98,.98,.98];
  for(let i=-13;i<13;i++) {
    if(!(i%4))yield;
    for(let j=-5;j<18;j++){
      if(!j && i>=-9 && i<9)continue;
      const a=point(i,j),b=point(i+1,j),d=point(i,j+1),e=point(i+1,j+1);
      rm.quad(a,b,e,d,light,normal);
      if((j===1||j===-1)&&i>=-9&&i<9){
        const l=j===1?a:d,r=j===1?b:e;
        const back=p=>[p[0]+1.42*c.dx,p[1]+(j===1?.93:-.16),p[2]+1.42*c.dz];
        rm.quad(l,r,back(r),back(l),light,[0,j===1?-1:1,0]);
      }
    }
  }
  const skin=V.length;
  for(let side=-1;side<=1;side+=2){
    yield;
    block(-.08,side*2.06,1.13,.62,1.87,.65,.033*side,.9,0);
    for(let i=0;i<7;i++) {
      const h=.12+i*.54, w=.31+.21*rand(i,side);
      block(-.51,side*(1.43+w+.09*rand(i,5)),h,w,.25+rand(i,8)*.31,.34+rand(i,9)*.24,
        .24*(rand(i,4)-.5),min(.96,.71+.16*h),3);
    }
  }
  for(let i=start;i<V.length;i+=12) {
    // Open to the sky on the outer face. Keep the entrance's own
    // hemisphere in the recess, and damp mineral colour at the foot.
    if(i<skin && abs(V[i+4])<.88){
      V[i+3]=.36*V[i+3]-.64*c.dx;
      V[i+4]*=.36;
      V[i+5]=.36*V[i+5]-.64*c.dz;
    }
    const k=(V[i]-c.mx)*c.dx+(V[i+2]-c.mz)*c.dz;
    const t=min(1,max(0,(-k-.23)*2));
    V[i+7]*=1-t;V[i+8]+=t*(1-V[i+8]);V[i+9]*=1-t;
    V[i+6]*=.74+.34*min(1,max(0,(V[i+1]-g-.74)*1.9));
  }
  // Take the *outermost* vertex in each damp pocket. A fern attached to
  // the old wall ends up inside the shoulder when the two meshes overlap.
  const pockets=new Map();
  for(let i=start;i<V.length;i+=12) {
    if(!(i%12288))yield;
    const x=V[i],y=V[i+1],z=V[i+2];
    const offset=abs((c.dx?z-c.mz:x-c.mx)-c.fallS);
    if(offset<1.28||offset>2.33||y<g+1.27||y>g+3.93)continue;
    if((V[i+3]*c.dx+V[i+5]*c.dz)>-.49)continue;
    const id=floor(offset*3)+8*floor(y*3);
    const d=(x-c.mx)*c.dx+(z-c.mz)*c.dz;
    if(d<-.48 && (!pockets.has(id)||pockets.get(id).d>d))
      pockets.set(id,{x,y,z,d,f:.7+rand(id,32)*.57});
  }
  c.spray16=Array.from(pockets.values());
  // Break the smooth, circular section along natural wall cells. Give
  // each cleft a shallow heel, an exposed face and a narrower cooled cap.
  for(let i=0;i<c.len*2;i++){
    yield;
    for(const side of [-1,1]){
      const k=i*.5;
      const cell=tcCell112(c.x,c.z,c.d,Math.round(k),2*side);
      const wide=world[IDX(cell[0],g+2,cell[1])]===AIR;
      const offset=wide?2.39:1.45;
      for(let j=0;j<4;j++){
        const h=1.05+.46*j+.17*rand(i,j),r=.12+.17*rand(i,side*j);
        block(k,side*(offset+.088),h,r,.24+.2*rand(i,j),.31+.14*rand(i,11),
          .32*(rand(i,j+13)-.5),.73+rand(i,2)*.25,3);
      }
    }
  }
  // Chips in the inside corners and in the strand line under the arch.
  for(let i=0;i<106;i++){
    if(!(i%12))yield;
    const k=rand(i,3)*(c.len-.4),w=.03+.155*rand(i,5)**3;
    const s=(i%2?1:-1)*(.92+.57*rand(i,6));
    block(k,s,.994,w,.58*w,w*.81,rand(i,4)*6.28,.58+.21*rand(i,7),3);
  }
  rm.mat=0;
}
