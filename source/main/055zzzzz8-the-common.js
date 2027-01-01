/* ===================== [THE COMMON 16] BEGIN · owner claudeA · HH.common16 =====================
   Jessie, 23 Dec 2026, yes to the plan's first point: "the settlers' barrel, crate, torch, flag and well stand in the common before any ship
   arrives. Ralena's supper has an iron and glass lantern, and the spring has no water."

   What it does
     before the ships  while the player is Lisuna in her own days, the founding kit of 002 (barrel, torch, second fire, the flag), the crate
                       of 000, the written records of 011 and the crew's camp by
                       the landing (beds, timber, cargo) are not there: not drawn, not in the way, no light. They come back when her
                       act ends. (The burial ground stands in her days too: it is the Keilan's own, 055zzzzzz-himal.) Later, when she is played inside Mateo's story (055zzzzo), the settlers have come and their
                       things stand.
     the spring        the well the campaign puts in the village (placeWell70) was a masonry well with a roof, there from the first day. It is
                       the Keilan's spring now, for her and for Mateo: a dark pool under a basalt ledge, with water running into it. A well the
                       player builds is still a well.
     hearth stones     the village fire and the big fire stood in rings of white cubes. Broken stones now, with ash, charcoal and leaning logs.
     field stones      the vale's loose rocks (012 rock82) were smooth eggs. They are cut by the planes stone breaks along.
     the lamp          a small clay cup with fat and a wick, in place of the iron and glass lantern in Lisuna's home and on her mother's table.

   Research (docs/VILLAGE-REALISM.md): the spring and the cup lamp are [G]. No source was found that says how a home on these islands was lit.
   Two leads, seen only in search summaries and not confirmed, are written down there.
   Saves: only what is drawn changes. The props and blocks keep their places, so old saves load as they were. */
const COMMON16 = { hidden: null, err: null, list: [], ver: -1, st: { spring: 0, fires: 0 } };
HH.common16 = (() => {
  const C = COMMON16;
  /* ---------- a stone broken along planes, its edges worn ---------- */
  function rock(s, o) {
    const S = o.seg || 13, R = o.ring || 8, sd = Math.floor((o.seed || 0) * 17) + 5, K = o.cuts || 11, N = [], D = [], h = (a, b) => hash81(a, b, sd);
    for (let k = 0; k < K; k++) { const y = h(k, 1) * 2 - 1, a = h(k, 2) * 6.2832, r = Math.sqrt(1 - y * y); N.push([r * Math.cos(a), y, r * Math.sin(a)]); D.push(.54 + h(k, 3) * .46); }
    const pw = o.edge || 13, cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), tl = o.tilt || 0, ct = Math.cos(tl), st = Math.sin(tl), G = [];
    for (let r = 0; r <= R; r++) { const th = r / R * Math.PI, row = []; for (let k = 0; k < S; k++) { const ph = k / S * 6.2832, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; let q = Math.pow(1, pw);
      for (let i = 0; i < K; i++) { const t = (d[0] * N[i][0] + d[1] * N[i][1] + d[2] * N[i][2]) / D[i]; if (t > 0) q += Math.pow(t, pw); }
      const m = Math.pow(q, -1 / pw) * (1 + (vn82(d[0] * 3 + sd, d[1] * 3, d[2] * 3) - .5) * .12) * 1.12; let x = d[0] * m * o.rx, y = d[1] * m * o.ry, z = d[2] * m * o.rz; const y1 = y * ct - z * st; z = y * st + z * ct; y = y1; row.push([o.x + x * cy + z * sy, o.y + y, o.z - x * sy + z * cy]); } G.push(row); }
    const nm = (r, k) => { const a = G[Math.max(0, r - 1)][k], b = G[Math.min(R, r + 1)][k], c = G[r][(k + S - 1) % S], d = G[r][(k + 1) % S]; let n = cross82([d[0] - c[0], d[1] - c[1], d[2] - c[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]]); const p = G[r][k], u = [p[0] - o.x, p[1] - o.y, p[2] - o.z]; if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-12) return nrm82(u); if (n[0] * u[0] + n[1] * u[1] + n[2] * u[2] < 0) n = [-n[0], -n[1], -n[2]]; return nrm82(n); };
    const M = G.map((row, r) => row.map((p, k) => { const n = nm(r, k); return [p, n, o.col(p, n)]; })), v = q => s.v(q[0][0], q[0][1], q[0][2], q[1][0], q[1][1], q[1][2], q[2]);
    for (let r = 0; r < R; r++) for (let k = 0; k < S; k++) { const j = (k + 1) % S, a = M[r][k], b = M[r][j], c = M[r + 1][j], d = M[r + 1][k]; if (r) { v(a); v(b); v(c); } if (r < R - 1) { v(a); v(c); v(d); } }
  }
  const tone = (seed, k) => scl82(BASALT82[Math.floor(hash81(k, Math.floor(seed * 7), 41) * 6) % 6], .8 + hash81(Math.floor(seed * 7), k, 42) * .4);
  const burnt = (seed, k) => { const b = tone(seed, k); return (p, n) => { const r = Math.hypot(p[0], p[2]), t = Math.max(0, Math.min(1, (1.02 - r) * 2.4)); return mix82(b, [.05, .045, .042], t * .85); }; };
  /* the ring round the fire: baked as one shape, 1 m to its middle */
  ib82Def('rock82hearth', s => { let a = 0, i = 0; while (a < 6.1) { const w = .2 + hash81(i, 3, 91) * .16, da = w * 1.75 / .98; a += da / 2; rock(s, { x: Math.cos(a) * .98, y: .07 + hash81(i, 4, 92) * .05, z: Math.sin(a) * .98, rx: .2, ry: .15 + hash81(i, 5, 93) * .09, rz: w, yaw: -a, tilt: (hash81(i, 6, 94) - .5) * .4, seed: i * 3.1 + 2, seg: 11, ring: 7, col: burnt(3, i) }); a += da / 2 + .03; i++; } }, { yaw: false });
  /* ash, charcoal and the logs leaning together */
  ib82Def('fire16bed', s => {
    const seg = 26, rg = 5, P = (r, k) => { const a = k / seg * 6.2832, q = r / rg * (.92 + (vn82(Math.cos(a) * 2, 5, Math.sin(a) * 2) - .5) * .2); return [Math.cos(a) * q, .02 + (1 - q) * .09 + (vn82(Math.cos(a) * q * 5, 1, Math.sin(a) * q * 5) - .5) * .05, Math.sin(a) * q]; }, ash = p => { const r = Math.hypot(p[0], p[2]), n = vn82(p[0] * 9, 2, p[2] * 9); return mix82(mix82([.055, .05, .048], [.36, .34, .32], n * n * 1.1), [.2, .17, .14], Math.max(0, r - .62) * 2); };
    for (let r = 0; r < rg; r++) for (let k = 0; k < seg; k++) { const q = [P(r, k), P(r + 1, k), P(r + 1, k + 1), P(r, k + 1)]; for (const i of [0, 1, 2, 0, 2, 3]) s.v(q[i][0], q[i][1], q[i][2], 0, 1, 0, ash(q[i])); }
    for (let i = 0; i < 7; i++) { const a = i * .9 + hash81(i, 1, 95) * .4, r0 = .78 + hash81(i, 2, 95) * .12, k = .055 + hash81(i, 3, 95) * .03, lean = .42 + hash81(i, 4, 95) * .32, top = [Math.cos(a + 2.7) * .12, lean, Math.sin(a + 2.7) * .12], m = [Math.cos(a) * r0 * .5, .06 + lean * .4, Math.sin(a) * r0 * .5]; tube82(s, [{ p: [Math.cos(a) * r0, .06, Math.sin(a) * r0], r: k }, { p: m, r: k * .95 }, { p: top, r: k * .7 }], { seg: 7, cap: true, col: p => { const r = Math.hypot(p[0], p[2]); return mix82([.05, .042, .038], [.27, .19, .12], Math.max(0, Math.min(1, (r - .34) * 2.4))); } }); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = Math.sqrt(hash81(i, 5, 96)) * .6; rock(s, { x: Math.cos(a) * r, y: .1, z: Math.sin(a) * r, rx: .06, ry: .035, rz: .045, yaw: i, seed: i + 60, seg: 6, ring: 4, col: () => i % 5 ? [.045, .04, .038] : [.42, .4, .38] }); }
  }, { yaw: false });
  /* the spring: a ledge of broken basalt at the back, low stones round the pool */
  const mossy = (seed, k) => { const b = stoneCol82(tone(seed, k), seed + k, .5); return (p, n) => { const c = b(p, n), g = Math.max(0, n[1]) * Math.max(0, 1 - Math.hypot(p[0], p[2] + .35) * .7) + Math.max(0, .5 - p[1]) * .5, m = Math.max(0, Math.min(1, (vn82(p[0] * 3, p[1] * 3, p[2] * 3) + g - .85) * 2.2)); return mix82(c, [.13, .19, .06], m * .8); }; };
  ib82Def('rock82spring', s => {
    const B = [[-.95, .22, -.95, .52, .42, .42, .3], [-.1, .28, -1.12, .56, .5, .4, -.1], [.85, .2, -.98, .5, .4, .44, -.4], [-.5, .72, -1.2, .5, .28, .36, .2], [.42, .76, -1.18, .54, .3, .36, -.15], [-.05, .97, -1.34, .5, .2, .34, .05], [-1.3, .1, -.4, .34, .26, .42, .9], [1.3, .1, -.42, .32, .24, .4, -.8]];
    B.forEach((q, i) => rock(s, { x: q[0], y: q[1], z: q[2], rx: q[3], ry: q[4], rz: q[5], yaw: q[6], tilt: (hash81(i, 1, 97) - .5) * .24, seed: i * 5.3 + 1, seg: 14, ring: 9, edge: 11, col: mossy(5, i) }));
    for (let i = 0; i < 11; i++) { const a = -.35 + i / 10 * (3.1416 + .7), w = .17 + hash81(i, 2, 98) * .13, r = 1.17 + hash81(i, 3, 98) * .12; rock(s, { x: Math.cos(a) * r, y: .02 + hash81(i, 4, 98) * .04, z: Math.sin(a) * r, rx: .17 + hash81(i, 5, 98) * .07, ry: .13 + hash81(i, 6, 98) * .07, rz: w * 1.15, yaw: -a, seed: i * 2.7 + 40, seg: 11, ring: 7, col: mossy(9, i + 20) }); }
  }, { yaw: false });
  for (let v = 0; v < 3; v++) { const o = IB82.M['rock82' + v]; if (o) ib82Def('rock82' + v, s => rock(s, { x: 0, y: 0, z: 0, rx: .7, ry: .43 - v * .06, rz: .56 + v * .07, seg: 17, ring: 10, cuts: 10, seed: v * 3.7 + 1, col: stoneCol82(scl82(BASALT82[v * 2], .60), v * 3.7, .34) /* a stone of the field is the basalt the ground is made of: with the colour of a dressed wall and a crust of lichen all over it lay on the dark earth like a white rag (31 Dec 2026) */ }), { yaw: false }); }

  /* ---------- the water in the pool ---------- */
  let W = null;
  function water() {
    if (W) return W; const V = [], seg = 40, rg = 6, q = (r, k) => { const a = k / seg * 6.2832, d = r / rg; return [Math.cos(a) * d * 1.2, .085, Math.sin(a) * d * 1.14 - .06, 0]; };
    for (let r = 0; r < rg; r++) for (let k = 0; k < seg; k++) for (const p of [q(r, k), q(r + 1, k), q(r + 1, k + 1), q(r, k), q(r + 1, k + 1), q(r, k + 1)]) V.push(...p);
    /* the thread of water down the ledge: x across, y down its length */
    const T = [[.02, .98, -.98], [.03, .86, -.8], [.05, .6, -.72], [.03, .34, -.68], [.05, .08, -.62]];
    for (let i = 0; i < 4; i++) { const a = T[i], b = T[i + 1], w0 = .035 + i * .008, w1 = .043 + i * .008, L = [a[0] - w0, a[1], a[2], 1], R = [a[0] + w0, a[1], a[2], 2], l = [b[0] - w1, b[1], b[2], 1], r = [b[0] + w1, b[1], b[2], 2]; for (const p of [L, l, r, L, r, R]) V.push(...p); }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    const pr = mkProg('precision highp float;attribute vec4 aPos;uniform mat4 uVP;uniform vec4 uAt;varying vec3 vW,vL;varying float vK;void main(){float c=cos(uAt.w),s=sin(uAt.w);vec3 p=vec3(aPos.x*c+aPos.z*s,aPos.y,-aPos.x*s+aPos.z*c)+uAt.xyz;vW=p;vL=aPos.xyz;vK=aPos.w;gl_Position=uVP*vec4(p,1.);}',
      `precision highp float;varying vec3 vW,vL;varying float vK;uniform vec3 uCam,uTop,uHor,uSun,uSunC;uniform float uT,uLv;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 V=normalize(uCam-vW);if(vK>.5){float x=vK-1.5,y=vL.y*7.+uT*5.5,t=n(vec2(x*5.+sin(vL.y*9.)*.4,y))*.6+n(vec2(x*11.,y*2.3))*.4;if(t<.36+abs(x)*.5)discard;gl_FragColor=vec4(mix(uHor,vec3(1.),.35)*uLv*(.28+.5*t),1.);return;}
 vec2 d=vL.xz-vec2(.05,-.62);float r=length(d);vec2 u=d/max(r,.02);float a=exp(-r*1.9)*.2;float w=(cos(r*31.-uT*7.5)+.6*cos(r*19.-uT*5.3))*a;
 vec2 g=u*w+vec2(n(vL.xz*5.+uT*.35)-.5,n(vL.zx*5.-uT*.3)-.5)*.07;vec3 N=normalize(vec3(-g.x,1.,-g.y));float ce=max(dot(V,N),.03);vec3 R=reflect(-V,N);R.y=abs(R.y);
 float F=.02+.98*pow(1.-ce,5.),e=length(vL.xz*vec2(.83,.88));vec2 b=vL.xz+N.xz*.35;float pb=n(b*9.)*.6+n(b*23.)*.4;vec3 bed=mix(vec3(.075,.07,.055),vec3(.16,.15,.12),pb*pb)*mix(.35,1.,smoothstep(.35,1.,e));
 /* the ledge stands behind the pool, so what the water mirrors there is dark rock */
 float rk=smoothstep(.1,.75,-R.z)*(1.-smoothstep(.45,.95,R.y));vec3 sky=mix(mix(uHor,uTop,smoothstep(-.02,.55,R.y)),vec3(.06,.06,.055),rk*.8);
 vec3 c=mix(bed*uLv,sky*mix(.35,1.,uLv),F);float s=pow(max(dot(R,uSun),0.),420.);c+=uSunC*s*2.2*step(.05,uSun.y)*(1.-rk);c+=vec3(.5)*uLv*smoothstep(.34,.05,r)*smoothstep(.62,.8,n(vL.xz*26.+vec2(uT*1.7,-uT*2.1)));
 gl_FragColor=vec4(c,1.);}`);
    return W = { pr, buf, n: V.length / 4 };
  }
  function drawWater(p) {
    const w = water(), u = w.pr.u, sk = skyState(), L = sunAt(); if (!w.pr.p) return;
    gl.useProgram(w.pr.p); enableAttrs(w.pr.a.aPos); gl.bindBuffer(gl.ARRAY_BUFFER, w.buf); gl.vertexAttribPointer(w.pr.a.aPos, 4, gl.FLOAT, false, 16, 0);
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform4f(u.uAt, p.cx, p.y, p.cz, p.yaw16 || 0); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3fv(u.uTop, sk.top); gl.uniform3fv(u.uHor, sk.hor); gl.uniform3fv(u.uSunC, sk.sc); gl.uniform3f(u.uSun, L[0], L[1], L[2]);
    gl.uniform1f(u.uT, performance.now() / 1000 % 1e4); gl.uniform1f(u.uLv, sk.lvl * (.35 + .65 * (p._sun16 ?? 1)));
    const cull = gl.isEnabled(gl.CULL_FACE); if (cull) gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, w.n); if (cull) gl.enable(gl.CULL_FACE);
  }
  /* where the sun stands: the same line across the sky as 031's */
  const SD = [0, 1, 0], sunAt = () => { const a = phaseOf(tod) * 6.28318, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(c, s, .3); SD[0] = c / l; SD[1] = s / l; SD[2] = .3 / l; return SD; };

  /* ---------- what stands where ---------- */
  const white = c => c === K.stone || c === K.stoneD, HALL = PROP_TYPES.hall, BON = PROP_TYPES.bonfire;
  HALL.parts = HALL.parts.filter(q => !white(q[6])); BON.parts = BON.parts.filter(q => !white(q[6]) && q[6] !== K.wood && q[6] !== K.woodD);
  const flagless = t => Object.assign({}, t, { n: 'Village Hearth', parts: t.parts.filter(q => q[7] || q[1] < .25 && q[4] < .2) }), SPRING = Object.assign({}, PROP_TYPES.well, { n: 'Spring', desc: 'Water that comes out of the rock. The Keilan drank here long before anyone cut a well.', parts: [] });
  const before = () => !!HH.islandNight?.active && !HH.whoWakes16?.awake;
  /* the crew's own camp by the landing (seven beds, Gil's timber, the canoe's cargo) is laid when the world is made: nobody has landed yet in her act */
  const camp = p => p.tid === 'shorecache18' || p.tid === 'timber70' || p.tid === 'bed' && !p.lot && !islStructure81(p) && outdoors837(p);
  const founding = p => { const c = spawn.cx, z = spawn.cz; return p.tid === 'barrel' && p.x === c + 2 && p.z === z + 1 || p.tid === 'torch' && p.x === c - 1 && p.z === z + 2 || p.tid === 'bonfire' && p.x === c + 3 && p.z === z + 6 || p.tid === 'graveyard' && Math.hypot(p.x - c - 8, p.z - z - 8) < 3 || p.tid === 'vale_record' || p.tid === 'vale_clue' || camp(p); };
  function solid(p, on) { for (const [x, z] of propCells(p.t, p.x, p.z, p.rot)) for (let k = 0; k < p.t.hc; k++) { const i = IDX(x, p.y + k, z); if (on) { pcell.set(i, p); if (p.t.block) psolid[i] = 1; } else { pcell.delete(i); psolid[i] = 0; } } }
  const bare = t => Object.assign({}, t, { parts: [], emit: 0, light: 0, warm: false });
  function hide() {
    if (C.hidden) return; C.hidden = { props: [] };
    for (const p of props) { if (p.tid === 'hall') { C.hidden.props.push({ p, t: p.t, hall: true }); p.t = flagless(p.t); continue; } if (!founding(p)) continue; const h = { p, t: p.t, L: lights.get(p.lightKey) }; solid(p, false); if (h.L) { lights.delete(p.lightKey); relight(h.L.x, h.L.y, h.L.z, h.L.r); } p.t = bare(p.t); C.hidden.props.push(h); }
    CEM63.dirty = true; syncCemetery63(); worldVer++;
  }
  function back() {
    const H = C.hidden; if (!H) return; C.hidden = null;
    for (const h of H.props) { if (!props.includes(h.p)) continue; h.p.t = h.t; if (h.hall) continue; solid(h.p, true); if (h.L) { lights.set(h.p.lightKey, h.L); relight(h.L.x, h.L.y, h.L.z, h.L.r); } }
    CEM63.dirty = true; syncCemetery63(); worldVer++;
  }
  function list() {
    if (C.ver === worldVer) return C.list; C.ver = worldVer; C.list.length = 0; let sp = null; const h = town.hall, Y = HH.yardBook16;
    for (const p of props) { if ((p.tid === 'hall' || p.tid === 'bonfire') && p.t.parts.length) C.list.push(p); if (p.tid === 'well' && Y && Y.springOf && Y.springOf(p) !== null) { /* laid from the Build Book (055zzzzzzzzt3) */ p.t = SPRING; p.yaw16 = Y.springOf(p); C.list.push(p); continue; } if (p.tid === 'well' && h && campaignOn70() && Math.hypot(p.cx - h.cx, p.cz - h.cz) < 18 && (!sp || p.id < sp.id)) sp = p; }
    if (sp) { sp.t = SPRING; if (sp.yaw16 === undefined) sp.yaw16 = Math.atan2(h.cx - sp.cx, h.cz - sp.cz); C.list.push(sp); }
    for (const p of C.list) { p._sun16 = sunFrac(Math.floor(p.cx), p.y + 2, Math.floor(p.cz)); p._bl16 = blight[IDX(clamp(Math.floor(p.cx), 0, SX - 1), clamp(p.y, 0, SY - 1), clamp(Math.floor(p.cz), 0, SZ - 1))] / 10; } return C.list;
  }
  function draw() {
    if (C.hidden && !before()) back(); else if (!C.hidden && before()) hide();
    else if (C.hidden) for (const h of C.hidden.props) if (!h.hall && h.p.t.parts.length) { h.t = h.p.t; h.p.t = bare(h.t); }   // 013 rolls the beds up while she plays: keep that for later, still out of sight
    const fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz; let ns = 0, nf = 0;
    for (const p of list()) { const d = Math.hypot(p.cx - fx, p.cz - fz); if (d > 90 || !frusSphere(p.cx, p.y + .5, p.cz, 2.2)) continue;
      if (p.t === SPRING) { ns++; if (HH.spring16 && HH.spring16.on && HH.spring16.draw(p)) continue; /* 055zzzzzzzzi draws it now; what follows is the first one (?spring=off) */ ib82Add('rock82spring', p.cx, p.y, p.cz, p.yaw16, 1, 1, 1, 1, 1, 1, p._sun16, p._bl16); if (d < 60) drawWater(p);
        if (d < 40) for (let i = 0; i < 9; i++) { const a = i < 6 ? 2.75 + i * .75 : i * 2.1, r = 1.35 + hash81(i, 7, 99) * .35, c = Math.cos(p.yaw16), s = Math.sin(p.yaw16), lx = Math.cos(a) * r, lz = -Math.abs(Math.sin(a) * r) * (i < 6 ? 1 : -.2) - .1; ibAdd(i % 3 ? 'edgef116' + i % 3 : 'edgeg116' + i % 3, p.cx + lx * c + lz * s, p.y - .02, p.cz - lx * s + lz * c, i * 1.7, .75, .8, .75, 1, 1, 1, 1, 0, p._sun16, p._bl16); }
      } else { nf++; const y = p.visualYaw1 ?? p.rot * Math.PI / 2; ib82Add('rock82hearth', p.cx, p.y, p.cz, y, 1, 1, 1, 1, 1, 1, p._sun16, p._bl16); ib82Add('fire16bed', p.cx, p.y, p.cz, y, 1, 1, 1, 1, 1, 1, p._sun16, p._bl16); } }
    C.st.spring = ns; C.st.fires = nf;
  }
  return { rock, draw, hide, back, before, list };
})();
{ const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); if (!IN.on) try { HH.common16.draw(); } catch (e) { COMMON16.err = e && e.message; } return r; }; }
/* the places of her days are chosen when the act begins: clear the common first, so a later visit chooses the same ones */
if (HH.islandNight) { const old = HH.islandNight.begin; HH.islandNight.begin = function () { if (!HH.whoWakes16?.awake) try { HH.common16.hide(); } catch (e) { COMMON16.err = e && e.message; } return old.apply(this, arguments); }; }
HH.on('startGame:before', () => { COMMON16.hidden = null; COMMON16.ver = -1; }, { id: 'common16/reset', owner: 'claudeA', order: 1192 });
/* a clay cup, fat, and a wick: 14 cm across */
C117_BUILD.aulin16 = d => { const clay = [.36, .235, .16]; mbCyl(d, [0, 0, 0], [0, .012, 0], .042, .046, 16, clay, true); mbCyl(d, [0, .012, 0], [0, .052, 0], .046, .072, 16, c117J(clay, .1, 3)); mbCyl(d, [0, .052, 0], [0, .04, 0], .072, .062, 16, [.3, .19, .13]); mbCyl(d, [0, .036, 0], [0, .041, 0], .062, .062, 16, [.30, .24, .13], true); mbCyl(d, [.03, .04, 0], [.056, .062, 0], .006, .005, 6, [.1, .08, .07], true); };
/* the lamp and its flame, standing at x, y, z */
/* a fat lamp's flame, two and a half fingers high: blue and nearly clear round the wick, white-yellow in the belly, orange where it thins out. Shells inside one another, added up, so the middle is the brightest */
C117_BUILD.fatflame16 = d => { for (const [r, h, k] of [[.0105, .056, .30], [.0078, .046, .42], [.005, .034, .60]]) mbGrid(d, 10, 9, (u, v) => { const a = u * 6.2832, w = r * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(.999, v + .02), .58)), .9); return [Math.cos(a) * w, v * h, Math.sin(a) * w]; }, (u, v) => { const b = Math.max(0, 1 - v / .22), t = Math.max(0, (v - .5) / .5); return [k * (1 - .82 * b), k * (.70 - .48 * b - .34 * t), k * (.30 + .22 * b - .26 * t)]; }); };
function aulin16(x, y, z, yaw, s, fl, warm) { const k = s || 1, a = yaw || 0, f = fl || 1, t = performance.now() / 1000; c117Put('aulin16', c117TRS(x, y, z, a, 0, 0, k)); const fx = x + Math.cos(a) * .056 * k, fz = z - Math.sin(a) * .056 * k, w = .05 * Math.sin(t * 9.1 + x) + .03 * Math.sin(t * 23.7); c117Put('fatflame16', c117TRS(fx, y + .058 * k, fz, 0, w, w * .7, [k * f, k * f * (1 + w * 1.4), k * f]), { add: true, a: 1 }); const far = Math.min(.14, (Math.hypot(camEx - fx, camEy - y, camEz - fz) - 1.8) * .05); if (far > .01) c117Put('glowS', c117TRS(fx, y + .084 * k, fz, 0, 0, 0, .8 * k * f), { add: true, tint: warm || K117.flame, a: far }); } // from close by, a ball round a flame is seen for what it is
window.COMMON16 = COMMON16;
/* ===================== [THE COMMON 16] END ===================== */
