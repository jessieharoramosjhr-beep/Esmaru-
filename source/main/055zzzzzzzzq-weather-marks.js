/* ===================== [WEATHER MARKS 16] BEGIN · owner claude1 · HH.marks16 =====================
   Jessie, 30 Dec 2026: "The weather. The sounds. Like, it should be amazing, all of it." and "Yes that works" to the order in which weather that leaves marks comes after the houses.
   What was wrong: rain was a few thick white bars one could count, snow was white cubes, and nothing they fell on changed. A storm left the village as dry as before.

   What it does
     rain         thin streaks, as long as a drop falls while a film is open, thinner than a hair with the distance and never a bar. They take the colour of the sky, so they show against dark ground and
                  trees and hardly against the sky; near a fire they are lit by it. None falls under a roof or inside a crown;
     snow         soft flakes of a few millimetres that sway as they sink. Those close to the eye are out of focus;
     the ground   small crowns where drops hit bare earth and stone; drops from the eaves and from the trees, which go on for a while after the rain;
     wet          everything it falls on gets darker and a little shining: first single dark drops, then all of it; the lee of a wall, the ground under a roof or a crown stay dry longest. Puddles stand in the
                  hollows of the trodden earth and carry the sky and rings. It dries from the high places down, in two hours of a hot windy noon and in most of a winter's day;
     snow lies    above the line where the year has laid it (WEB16's snow), on what looks up.
   One system: the weather, the heat, the wind and the sun are WEB16's (055zzd); this only keeps how wet the top hair's breadth of each 8 m of land is, which the field did not know (its water is the soil's).
   The darkening and the shine are in the light that every surface shares (L116WET in 031), puddles in the ground (pud16 in 038). Research and links: docs/research/WEATHER-MARKS.md.
   Cost: rain is two draws of still buffers moved on the card, nothing is made per frame; wet surfaces cost one test of a number while it is dry. ?marks=off turns it off. */
HH.marks16 = (() => {
  const Q = typeof location !== 'undefined' ? location.search : '', M = { on: !/[?&]marks=off/.test(Q), falls: false, err: null, film: 0, rain: 0, pools: 0, snow: 0, line: 0, run: 0, streaks: 0, flakes: 0, live: 0, hits: 0, drips: 0, roofs: 0, hold: null };
  if (!M.on || typeof WEB16 === 'undefined' || !L116.ok && L116.ok !== undefined && !L116.mk0) return M;
  const { min, max, abs, sin, cos, floor, hypot, sqrt, random } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, W = WEB16.W, F = WEB16.F, N = WEB16.N, CELL = WEB16.CELL, GX = WEB16.GX, GZ = WEB16.GZ;
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 300); console.warn('marks16', w, e); } };
  M.falls = !!IB.ext;

  /* ---------- how wet the top of the land is, cell by cell; a cell is brought up to date when somebody is near it ---------- */
  const film = new Float32Array(N), pool = new Float32Array(N), when = new Float64Array(N).fill(-1); M.filmOf = film; M.poolOf = pool;
  const now = () => HH.wounds16.now(), hour = () => { const h = (phaseOf(tod) * 24 + 6) % 24; return h; };
  function cell(i, t, fall) {
    const old = when[i], dh = old < 0 || t < old ? -1 : min(48, (t - old) * 24); when[i] = t; const r = max(F.rain[i] || 0, fall);
    if (dh < 0) { film[i] = cl(max(r > .05 ? 1 : 0, (F.rainDay[i] || 0) * .5), 0, 1); pool[i] = cl(max(F.puddle[i] || 0, film[i] * .5 - .1), 0, 1); return; }
    if (dh === 0) return; const T = WEB16.tempAt(i), sun = cl(sin((hour() - 6) / 12 * Math.PI), 0, 1), damp = W.reg === 'front' || W.reg === 'still' ? .3 : 1, dry = (.03 + sun * .30 + max(0, T - 14) * .013 + W.spd * .10 + W.calima * .4) * damp * dh;
    if (r > .04) { film[i] = min(1, film[i] + r * 7 * dh); pool[i] = min(1, pool[i] + max(0, r - .12) * 1.5 * dh); }
    else { film[i] = max(0, film[i] - dry); pool[i] = max(0, pool[i] - dry * .22 - .035 * dh); const fog = WEB16.fogDripAt(i); if (fog > .15) film[i] = max(film[i], min(.45, fog * .8)); }
  }
  M.cell = cell;
  const mixAt = (A, x, z) => { const u = cl(x / CELL - .5, 0, GX - 1.001), v = cl(z / CELL - .5, 0, GZ - 1.001), a = floor(u), b = floor(v), p = u - a, q = v - b, i = a + b * GX; return (A[i] * (1 - p) + A[i + 1] * p) * (1 - q) + (A[i + GX] * (1 - p) + A[i + GX + 1] * p) * q; };
  M.at = (x, z) => ({ film: +mixAt(film, x, z).toFixed(3), pools: +mixAt(pool, x, z).toFixed(3) });
  /* tests and the studio hold a weather still; null lets go */
  M.set = (f, p, r, s) => { M.hold = f === null || f === undefined ? null : [f, p, r || 0, s || 0]; };

  /* ---------- roofs near the eye, and the height above which snow lies ---------- */
  const ROOF = new Float32Array(16), WX4 = new Float32Array(4), WXD = new Float32Array(4); let tS = 0, tL = 0, tC = -1, roofD = 99, roofI = null;
  function roofs(x, z) {
    ROOF.fill(0); let n = 0; roofD = 99; roofI = null; const H = VLIGHT16.homes; for (let k = 0; k < 4; k++) { let b = null, bd = 60 * 60; for (const h of H) { if (h.open || h._m16 === tS) continue; const d = (h.x - x) ** 2 + (h.z - z) ** 2; if (d < bd) { bd = d; b = h; } } if (!b) break; b._m16 = tS; if (k === 0) { roofD = sqrt(bd); roofI = b; } ROOF[n * 4] = b.x; ROOF[n * 4 + 1] = b.z; ROOF[n * 4 + 2] = 4.3; ROOF[n * 4 + 3] = b.g + 4.2; n++; } M.roofs = n;
  }
  function snowLine() { let lo = 0; for (let i = 0; i < N; i++) if (F.land[i] && F.snow[i] > .22) { const x = min(SX - 1, (i % GX) * CELL + 4), z = min(SZ - 1, floor(i / GX) * CELL + 4), y = terrainHeights[x + z * SX] + 1; if (!lo || y < lo) lo = y; } M.line = lo; }
  HH.on('tick:after', dt => {
    if (!running || !F.built) return; try {
      const t = performance.now(); if (t - tS < 250) return; tS = t; const d = now(), x = IN.on ? P.x : camEx, z = IN.on ? P.z : camEz, a = floor(cl(x / CELL - .5, 0, GX - 2)), b = floor(cl(z / CELL - .5, 0, GZ - 2)), r = WX.r || 0;
      for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) cell(a + u + (b + v) * GX, d, r);
      M.film = mixAt(film, x, z); M.pools = mixAt(pool, x, z); M.snow = mixAt(F.snow, x, z); M.rain = r; const h = M.hold; if (h) { M.film = h[0]; M.pools = h[1]; M.rain = h[2]; M.snow = h[3]; }
      /* what roofs and leaves hold runs off for about an hour of the day after the rain */
      const gh = tC < 0 ? 0 : cl((d - tC) * 24, 0, 6); tC = d; M.run = M.rain > .05 ? min(1, M.run + M.rain * gh * 5) : max(0, M.run - gh * (.35 + M.run * .8)); if (h && h[2] > .05) M.run = 1;
      roofs(x, z); if (t - tL > 4000) { tL = t; snowLine(); }
    } catch (e) { bad('wet', e); } }, { id: 'claude1/marks16-wet', owner: 'claude1', order: 160900 });
  /* the numbers go to every lit surface with the rest of the light */
  { const old = TLIGHT16.send; TLIGHT16.send = function (u) { old(u); if (u.uWx) { gl.uniform4fv(u.uWx, WX4); gl.uniform4fv(u.uWxD, WXD); const h = u['uWxH[0]'] || u.uWxH; if (h) gl.uniform4fv(h, ROOF); } }; }
  let wx = -.7, wz = .7; HH.on('render:before', () => {
    const a = W.dirFrom; if (Number.isFinite(a)) { wx = -sin(a); wz = cos(a); } const off = IN.on || !running; WX4[0] = off ? 0 : M.film; WX4[1] = off ? 0 : min(1, M.rain * 1.4); WX4[2] = off ? 0 : M.pools; WX4[3] = off ? 0 : M.snow; WXD[0] = wx; WXD[1] = wz; WXD[2] = off || !M.line ? 999 : M.line; WXD[3] = performance.now() / 1000 % 1800; }, { id: 'claude1/marks16-send', owner: 'claude1', order: 7 });

  /* ---------- where rain cannot fall: the tops of everything, one byte a metre ---------- */
  let topT = null, topV = -1, topAt = 0; const TOP = new Uint8Array(SX * SZ);
  function tops() {
    const t = performance.now(); if (topT && (topV === TLIGHT16.M.made || t - topAt < 1500)) return; const O = TLIGHT16.tops(); topV = TLIGHT16.M.made; topAt = t; const k = 255 / SY; for (let i = 0; i < TOP.length; i++) TOP[i] = O[i] * k;
    /* the two ruins are open to the sky: one all of it, the other over its back half */
    for (const h of VLIGHT16.homes) if (h.open) for (let z = floor(h.z - 5); z <= h.z + 5; z++) for (let x = floor(h.x - 5); x <= h.x + 5; x++) if (hypot(x + .5 - h.x, z + .5 - h.z) < 5.4 && (h.open >= 2 || z + .5 < h.z)) TOP[x + z * SX] = (h.g + .6) * k;
    const un = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const was = gl.getParameter(gl.TEXTURE_BINDING_2D), first = !topT; if (first) topT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, topT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (first) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, SX, SZ, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, TOP); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SX, SZ, gl.LUMINANCE, gl.UNSIGNED_BYTE, TOP);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.bindTexture(gl.TEXTURE_2D, was); gl.activeTexture(un);
  }

  /* ---------- what falls: a box of drops that goes with the eye. Each drop keeps its place in the world while the box moves; only the way fallen is counted here ---------- */
  const VS = `attribute vec2 aQ;attribute vec4 iR;uniform mat4 uVP;uniform vec3 uCam,uMv,uBx,uWd;uniform vec4 uK;/* snow, points a radian, how long the film is open, streaks in one */uniform float uT;varying vec2 vQ;varying vec4 vI;varying highp vec3 vW;varying float vS;
void main(){float k=.80+.45*iR.w,v=mix(8.4,1.15,uK.x)*k;vec3 p=mod(iR.xyz*uBx+vec3(uMv.x,-uMv.y*k,uMv.z)-uCam,uBx)-.5*uBx;if(uK.x>.5)p.xz+=vec2(sin(uT*(1.1+iR.w)+iR.x*40.),cos(uT*(.9+iR.z)+iR.y*40.))*.22;
 float d=max(length(p),.05);vec3 e=p/d;float al,wd,ln;vec3 a,b;vS=iR.w*17.+iR.x*31.;
 if(uK.x<.5){a=normalize(vec3(uWd.x,-v,uWd.z));ln=v*uK.z*(uK.w>1.5?4.:1.);b=normalize(cross(a,e)+vec3(1e-5,0.,0.));float real=mix(.0016,.0036,iR.w*iR.w);wd=uK.w>1.5?.42:max(real,1.2*d/uK.y);al=uK.w>1.5?1.:real/wd;p+=a*ln*(aQ.y-.5)+b*wd*.5*aQ.x;vI.y=uK.w>1.5?max(.0040,1.15*d/uK.y)/.42:1.;al*=uK.w>1.5?min(.8,.0040/(1.15*d/uK.y)):1.;}
 else{b=normalize(vec3(e.z,0.,-e.x)+vec3(1e-5,0.,0.));a=cross(b,e);float real=mix(.009,.026,iR.w*iR.w);wd=max(real,1.9*d/uK.y)+max(0.,1.4-d)*.022;al=min(1.,real*real/(wd*wd)*1.7);p+=(b*aQ.x+a*(aQ.y*2.-1.))*wd*.5;vI.y=max(0.,1.4-d);}
 vec3 g=abs(p)/(.5*uBx);al*=(1.-smoothstep(.80,1.,max(g.x,g.z)))*(1.-smoothstep(.86,1.,g.y))*smoothstep(.45,1.1,d);if(uK.w>1.5)al*=smoothstep(3.2,5.2,d);
 vQ=aQ;vW=uCam+p;vI.x=al;vI.z=iR.x;vI.w=d;gl_Position=uVP*vec4(vW,1.);}`;
  const FS = `precision highp float;uniform sampler2D uTop;uniform vec4 uK,uFa,uFb;uniform vec3 uSky,uFc,uFd;uniform vec2 uTs;varying vec2 vQ;varying vec4 vI;varying highp vec3 vW;varying float vS;
float h1(float p){return fract(sin(p*127.1)*43758.5453);}
void main(){if(texture2D(uTop,vW.xz*uTs.x).r*uTs.y>vW.y-.08)discard;float a;
 if(uK.x<.5){if(uK.w>1.5){/* far off: some streaks in one leaf, each at a height of its own */float x=(vQ.x*.5+.5)*uK.w,c=floor(x),s=vS+c*3.7,y=vQ.y*4.-h1(s)*3.,w=vI.y*uK.w;a=smoothstep(w*.5+.02,w*.5-.02,abs(fract(x)-.5+(h1(s+1.)-.5)*(1.-w)))*smoothstep(0.,.12,y)*smoothstep(1.,.86,y)*step(.18,h1(s+2.));}
  else a=(1.-smoothstep(.35,1.,abs(vQ.x)))*smoothstep(0.,.14,vQ.y)*smoothstep(1.,.80,vQ.y)*(.72+.28*sin(vQ.y*(9.+9.*vI.z)+vS));/* a drop trembles as it falls */}
 else{vec2 q=vec2(vQ.x,vQ.y*2.-1.);float r=length(q),t=atan(q.y,q.x);a=(1.-smoothstep(mix(.42,.1,min(1.,vI.y*2.)),1.,r+.14*sin(t*3.+vS)*(1.-min(1.,vI.y*2.))))*.96;}
 vec3 c=uSky;if(uFa.w>0.){vec3 d=uFa.xyz-vW;float r=length(d);c+=uFc*max(0.,1.-r/uFa.w)/(.5+r*r*.35);}if(uFb.w>0.){vec3 d=uFb.xyz-vW;float r=length(d);c+=uFd*max(0.,1.-r/uFb.w)/(.5+r*r*.35);}
 a*=vI.x;gl_FragColor=vec4(c*a,a);}`;
  const low = () => (S.quality ?? 1) === 0 || S.phone1202 === true, NMAX = 2600; let PR = null, QB = null, RB = null, mx = 0, my = 0, mz = 0, lastT = 0; const FIRE = [0, 0, 0, 0, 0, 0, 0, 0], FC = [0, 0, 0, 0, 0, 0], SK = [1, 1, 1];
  M.again = (v, f) => { PR = mkProg(v || VS, f || FS); return !!PR.p; };   /* the makers' bench tries another text without a new start */
  function make() {
    PR = mkProg(VS, FS); QB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, 1, 1, -1, 0, 1, 1, -1, 1]), gl.STATIC_DRAW);
    const R = new Float32Array(NMAX * 4); for (let i = 0; i < R.length; i++) R[i] = random(); RB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, RB); gl.bufferData(gl.ARRAY_BUFFER, R, gl.STATIC_DRAW);
  }
  /* the two lights nearest to the eye shine on what falls past them */
  function lit() { let n = 0; for (let i = 0; i < L116.NL && n < 2; i++) { const o = i * 4, r = L116.pl[o + 3]; if (!(r > 0) || hypot(L116.pl[o] - camEx, L116.pl[o + 2] - camEz) > 16) continue; for (let k = 0; k < 4; k++) FIRE[n * 4 + k] = L116.pl[o + k]; for (let k = 0; k < 3; k++) FC[n * 3 + k] = L116.pc[o + k] * .55; n++; } for (; n < 2; n++) FIRE[n * 4 + 3] = 0; }
  function fall(dt) {
    const r = M.rain, s = M.hold ? M.snow > 0 && !r ? .9 : 0 : WX.s || 0, snow = s > r, amt = max(r, s); M.streaks = M.flakes = 0; if (amt < .02) { mx = my = mz = 0; return; } if (!PR) make(); if (!PR.p) return; tops();
    const w = windNow(), sp = (snow ? 1.1 : 4.6) * w, vx = wx * sp, vz = wz * sp; mx += vx * dt; mz += vz * dt; my += (snow ? 1.15 : 8.4) * dt; const u = PR.u, a = PR.a, ext = IB.ext, sk = skyState(), lv = min(1.1, .10 + sk.lvl * .95), q = low();
    for (let k = 0; k < 3; k++) SK[k] = (sk.hor[k] * .75 + .22) * lv; lit();
    gl.useProgram(PR.p); enableAttrs(a.aQ, a.iR); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.vertexAttribPointer(a.aQ, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, RB); gl.vertexAttribPointer(a.iR, 4, gl.FLOAT, false, 0, 0); ext.vertexAttribDivisorANGLE(a.iR, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, topT); gl.uniform1i(u.uTop, 0); gl.uniform2f(u.uTs, 1 / SX, SY); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3f(u.uMv, mx, my, mz); gl.uniform3f(u.uWd, vx, 0, vz); gl.uniform3fv(u.uSky, SK); gl.uniform1f(u.uT, WXD[3]);
    gl.uniform4f(u.uFa, FIRE[0], FIRE[1], FIRE[2], FIRE[3]); gl.uniform4f(u.uFb, FIRE[4], FIRE[5], FIRE[6], FIRE[7]); gl.uniform3f(u.uFc, FC[0], FC[1], FC[2]); gl.uniform3f(u.uFd, FC[3], FC[4], FC[5]);
    const cull = gl.isEnabled(gl.CULL_FACE), bl = gl.isEnabled(gl.BLEND), px = gl.drawingBufferHeight * .5 * abs(mProj[5]); if (cull) gl.disable(gl.CULL_FACE); if (!bl) gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const draw = (n, bx, by, many) => { gl.uniform3f(u.uBx, bx, by, bx); gl.uniform4f(u.uK, snow ? 1 : 0, px, .024, many); ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); };
    if (snow) { const n = floor((q ? 700 : 1500) * s), f = floor((q ? 500 : 1100) * s); draw(n, 9, 7, 1); draw(f, 30, 15, 1); M.flakes = n + f; }
    else { const n = floor((q ? 900 : 2600) * r), f = floor((q ? 600 : 1800) * r); draw(n, 9, 7, 1); draw(f, 34, 16, 5); M.streaks = n + f * 5; }
    ext.vertexAttribDivisorANGLE(a.iR, 0); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!bl) gl.disable(gl.BLEND); if (cull) gl.enable(gl.CULL_FACE);
  }

  /* ---------- where drops strike, and what drips from eaves and leaves ---------- */
  const NP = 72, PX = new Float32Array(NP * 6), OUT = new Float32Array(NP * 8);   /* x, y, z, age, kind (0 none, 1 a crown, 2 a falling drop), ground under it */
  const VS2 = `attribute vec2 aQ;attribute vec4 iP,iA;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vQ;varying vec4 vA;void main(){vec3 V=uCam-iP.xyz,R=normalize(vec3(V.z,0.,-V.x)+vec3(1e-4,0.,0.));vQ=aQ;vA=iA;gl_Position=uVP*vec4(iP.xyz+R*aQ.x*iP.w*(iA.y>1.5?.10:1.)+vec3(0.,aQ.y*iP.w*(iA.y>1.5?2.6:1.),0.),1.);}`;
  const FS2 = `precision mediump float;varying vec2 vQ;varying vec4 vA;uniform vec3 uSky;float h1(float p){return fract(sin(p*127.1)*43758.5453);}void main(){float t=vA.x,a=0.;
 if(vA.y>1.5)a=(1.-smoothstep(.3,1.,abs(vQ.x)))*smoothstep(0.,.2,vQ.y)*smoothstep(1.,.5,vQ.y)*.8;
 else{vec2 q=vec2(vQ.x,(vQ.y-.10)*3.4);a=smoothstep(.13,0.,abs(length(q)-.16-.62*t))*(1.-t)*.55;for(int i=0;i<5;i++){float s=vA.z+float(i)*2.3,x=(h1(s)-.5)*1.7*t,y=.08+(.45+.55*h1(s+1.))*3.2*t*(1.-t);a=max(a,(1.-smoothstep(.03,.085,length(vQ-vec2(x,y))))*(1.-t*.6));}}
 a*=vA.w;gl_FragColor=vec4(uSky*a,a);}`;
  /* how worn the earth is, 0 to 1: the same map the ground is drawn from (055zzv), between its points as the card reads it */
  M.trod = (x, z) => { const D = HH.worn16 && HH.worn16.data; if (!D) return 0; const N = sqrt(D.length / 2) | 0, R = N / SX, u = cl(x * R - .5, 0, N - 1.01), v = cl(z * R - .5, 0, N - 1.01), a = floor(u), b = floor(v), p = u - a, q = v - b, i = (a + b * N) * 2, k = i + N * 2; return ((D[i] * (1 - p) + D[i + 2] * p) * (1 - q) + (D[k] * (1 - p) + D[k + 2] * p) * q) / 255; };
  let P2 = null, B2 = null, acc = 0, dacc = 0, nextTick = 0; const bare = (x, z) => cl((M.trod(x, z) - .1) * 1.6, 0, 1);
  function put(x, y, z, kind, g) { for (let i = 0; i < NP; i++) { const o = i * 6; if (PX[o + 4]) continue; PX[o] = x; PX[o + 1] = y; PX[o + 2] = z; PX[o + 3] = 0; PX[o + 4] = kind; PX[o + 5] = g; return true; } return false; }
  function strikes(dt) {
    const q = low(), r = M.snow > M.rain ? 0 : M.rain; if (HH.rooms16?.inside) { dacc = 0; } acc = min(6, acc + dt * r * (q ? 70 : 230)); while (acc >= 1) { acc--; const a = P.yaw + (random() - .5) * 2.1, d = 1.1 + 6.4 * sqrt(random()), x = camEx - sin(a) * d, z = camEz - cos(a) * d; let y = null; try { y = terrainSupport111(x, z, .02); } catch (_) {} if (y == null || y < SEA + .3) continue; const X = floor(x), Z = floor(z); if (TOP[X + Z * SX] * SY / 255 > y + 1.1) continue; if (random() > .25 + bare(x, z)) continue; if (put(x, y + .004, z, 1, y)) M.hits++; }
    /* the eaves: the nearest roof lets go of what it holds; the trees near by do the same, in bigger drops */
    if (M.run > .02) { dacc = min(3, dacc + dt * M.run * (q ? 5 : 16)); while (dacc >= 1) { dacc--; let x, z, y;
      if (roofI && roofD < 14 && random() < .7) { const to = Math.atan2(camEx - roofI.x, camEz - roofI.z), a = to + (random() - .5) * 2.4; x = roofI.x + sin(a) * (5.12 + random() * .1); z = roofI.z + cos(a) * (5.12 + random() * .1); y = roofI.g + 3.95; }
      else { const t = treeCanopies[floor(random() * treeCanopies.length)]; if (!t || t.felled || t._fell || hypot(t.x - camEx, t.z - camEz) > 11) continue; const a = random() * 6.283, d = sqrt(random()) * 2.1; x = t.x + sin(a) * d; z = t.z + cos(a) * d; y = t.y + treeTall(t) - .3 + random() * .5; }
      let g = null; try { g = terrainSupport111(x, z, .02); } catch (_) {} if (g == null || g > y - .5) continue; if (put(x, min(y, g + 9), z, 2, g)) M.drips++; } }
    let n = 0; for (let i = 0; i < NP; i++) { const o = i * 6, k = PX[o + 4]; if (!k) continue; const t = PX[o + 3] += dt; let y = PX[o + 1];
      if (k === 2) { y -= 4.4 * t * t; if (y <= PX[o + 5]) { PX[o + 4] = 1; PX[o + 1] = PX[o + 5] + .004; PX[o + 3] = 0; plink(PX[o], PX[o + 1], PX[o + 2]); continue; } } else if (t > .17) { PX[o + 4] = 0; continue; }
      const p = n++ * 8, d = hypot(PX[o] - camEx, y - camEy, PX[o + 2] - camEz); OUT[p] = PX[o]; OUT[p + 1] = y; OUT[p + 2] = PX[o + 2]; OUT[p + 3] = k === 2 ? .035 + min(.09, t * .12) : .030 + .022 * ((i * 7 % 10) / 10); OUT[p + 4] = k === 2 ? 0 : t / .17; OUT[p + 5] = k; OUT[p + 6] = i * 1.7 + PX[o] % 5; OUT[p + 7] = .85 * (1 - cl((d - 6) / 7, 0, 1)); }
    M.live = n; if (!n) return; if (!P2) { P2 = mkProg(VS2, FS2); B2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B2); gl.bufferData(gl.ARRAY_BUFFER, OUT.byteLength, gl.DYNAMIC_DRAW); if (!QB) make(); } if (!P2.p) return;
    const u = P2.u, a = P2.a, ext = IB.ext; if (M.rain < .02) { const sk = skyState(), lv = min(1.1, .10 + sk.lvl * .95); for (let k = 0; k < 3; k++) SK[k] = (sk.hor[k] * .75 + .22) * lv; } gl.useProgram(P2.p); enableAttrs(a.aQ, a.iP, a.iA); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.vertexAttribPointer(a.aQ, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, B2); gl.bufferSubData(gl.ARRAY_BUFFER, 0, OUT); gl.vertexAttribPointer(a.iP, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(a.iA, 4, gl.FLOAT, false, 32, 16); ext.vertexAttribDivisorANGLE(a.iP, 1); ext.vertexAttribDivisorANGLE(a.iA, 1);
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3fv(u.uSky, SK); const cull = gl.isEnabled(gl.CULL_FACE), bl = gl.isEnabled(gl.BLEND); if (cull) gl.disable(gl.CULL_FACE); if (!bl) gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); ext.vertexAttribDivisorANGLE(a.iP, 0); ext.vertexAttribDivisorANGLE(a.iA, 0); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!bl) gl.disable(gl.BLEND); if (cull) gl.enable(gl.CULL_FACE);
  }
  /* a drop from the eave on wet gravel: a short dull tick; into standing water it rings */
  function plink(x, y, z) {
    if (!AC || !noiseBuffer || S.volume <= 0 || IN.on) return; const t = AC.currentTime; if (t < nextTick) return; const d = hypot(x - camEx, y - camEy, z - camEz); if (d > 9) return; nextTick = t + .06 + random() * .12; const v = (1 - d / 9) ** 2 * (HH.rooms16?.inside ? .35 : 1), wet = M.pools > .5 && random() < .4, g = AC.createGain(), p = AC.createStereoPanner ? AC.createStereoPanner() : null, dx = x - camEx, dz = z - camEz, l = hypot(dx, dz) || 1; if (p) p.pan.value = cl((dx * cos(P.yaw) - dz * sin(P.yaw)) / l * .8, -1, 1);
    g.gain.setValueAtTime(0, t); if (wet) { const o = AC.createOscillator(), f = 700 + random() * 1300; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .05); g.gain.linearRampToValueAtTime(v * .03, t + .003); g.gain.exponentialRampToValueAtTime(1e-4, t + .06); o.connect(g); o.start(t); o.stop(t + .08); } else { const s = AC.createBufferSource(), b = AC.createBiquadFilter(); s.buffer = noiseBuffer; b.type = 'bandpass'; b.frequency.value = 900 + random() * 1700; b.Q.value = 2.2; g.gain.linearRampToValueAtTime(v * .10, t + .001); g.gain.exponentialRampToValueAtTime(1e-4, t + .025 + random() * .02); s.connect(b); b.connect(g); s.start(t, random() * 1.5, .06); }
    if (p) { g.connect(p); p.connect(master); } else g.connect(master);
  }
  /* ---------- what the rain falls on is heard: leaves, bare earth, standing water ----------
     Three short loops of single drops, made once at the first rain, a few hundred drops a quarter of a second so that no picture waits for them. [S] drops on leaves are heard at .6 to 1.2 and 4.4 to 5.6 kHz;
     a drop in water rings because it shuts in a bubble of air, the smaller the higher. They hang on the hiss of the rain (SND.rainHi), so walls, the volume of nature and the end of the rain hold for them too */
  const SR = 22050, KIND = [{ s: 5.3, n: 2600 }, { s: 4.1, n: 1400 }, { s: 6.7, n: 330 }], SD = { k: 0, n: 0, d: null, buf: [], g: [], ac: null, trees: 0, bare: 0 }; M.sound = SD;
  function ring(d, at, f, ms, a, up) { const n = (ms * 5 * SR / 1000) | 0, L = d.length, dec = Math.exp(-1000 / (ms * SR)); let w = 6.28318 * f / SR, x = 0, y = a; const inc = 1 + (up || 0) / n; for (let i = 0; i < n; i++) { const c = 1 - w * w * .5 + w * w * w * w / 24, q = w - w * w * w / 6, X = x * c + y * q; y = (y * c - x * q) * dec; x = X * dec; d[(at + i) % L] += x; w *= inc; } }
  function bake() {
    if (SD.k >= 3) return; const K = KIND[SD.k]; if (!SD.d) { SD.d = new Float32Array((K.s * SR) | 0); SD.n = 0; } const d = SD.d, e = min(K.n, SD.n + 220);
    for (; SD.n < e; SD.n++) { const at = (random() * d.length) | 0, r = random();
      if (SD.k === 0) { const a = .04 + r * r * r; ring(d, at, 600 + random() * 600, 2.5 + random() * 3, a * .8); ring(d, at, 4400 + random() * 1200, .7 + random() * .9, a); }
      else if (SD.k === 1) { const a = .05 + r * r * r; ring(d, at, 170 + random() * 360, 3 + random() * 4, a); ring(d, at, 1800 + random() * 1500, .5 + random() * .5, a * .35); }
      else { const a = .05 + r * r; ring(d, at, 1100 + 5600 * random() * random(), 4 + random() * 9, a, .25); } }
    if (SD.n < K.n) return; let q = 0; for (let i = 0; i < d.length; i++) q += d[i] * d[i]; const k = .1 / (sqrt(q / d.length) || 1); for (let i = 0; i < d.length; i++) d[i] = cl(d[i] * k, -1, 1); SD.buf[SD.k++] = d; SD.d = null;
  }
  function voice() {
    if (SD.k < 3 || !AC || !SND.on || !SND.rainHi || S.volume <= 0) return; if (SD.ac !== AC) { SD.ac = AC; SD.g = SD.buf.map(d => { const b = AC.createBuffer(1, d.length, SR), s = AC.createBufferSource(), g = AC.createGain(); b.getChannelData(0).set(d); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(SND.rainHi); s.start(0, random() * 3); return g; }); }
    let t = 0; const x = camEx, z = camEz; if (M.rain > .02) for (const c of treeCanopies) { if (!c || c.felled || c._fell) continue; const d = hypot(c.x - x, c.z - z); if (d < 11) t += 1 - d / 11; } SD.trees = min(1, t * .8); SD.bare = bare(x, z);
    const at = AC.currentTime, v = [1.0 + 4.2 * SD.trees, .5 + 1.8 * SD.bare, 2.6 * M.pools * (.35 + .65 * SD.bare)]; for (let i = 0; i < 3; i++) SD.g[i].gain.setTargetAtTime(v[i], at, .5);
  }
  let vT = 0; HH.on('tick:after', () => { const t = performance.now(); if (t - vT < 260 || !running || WX.r < .02 && !(M.hold && M.rain)) return; vT = t; try { if (SD.k < 3) bake(); else voice(); } catch (e) { bad('sound', e); } }, { id: 'claude1/marks16-sound', owner: 'claude1', order: 160910 });

  /* ---------- a foot in a puddle: the same hollows as the shader's (pud16 in 038) ---------- */
  const hs = (x, y) => { x = x * .1031 % 1; y = y * .1030 % 1; const k = x * (y + 33.33) + y * (x + 33.33); x += k; y += k; return (x + y) * x % 1; };
  const ns = (x, y) => { const i = floor(x), j = floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b; };
  M.puddle = (x, z) => { if (M.pools < .03) return 0; const g = terrainSupport111(x, z, .02); if (g == null || g < SEA + 1.4 || roofI && hypot(x - roofI.x, z - roofI.z) < 4.8) return 0; const a = (terrainSupport111(x + 1, z, .02) ?? g) - (terrainSupport111(x - 1, z, .02) ?? g), b = (terrainSupport111(x, z + 1, .02) ?? g) - (terrainSupport111(x, z - 1, .02) ?? g), s = (a * a + b * b) / 4, fl = 1 - cl((s / (1 + s) - .003) / .021, 0, 1); if (fl < .02) return 0;
    const t = cl((M.trod(x, z) - .12) / .48, 0, 1), m = t * t * (3 - 2 * t), n = ns(x * .62 + 31, z * .62 + 31) * .56 + ns(x * 1.9 + 7, z * 1.9 + 7) * .30 + ns(x * 6.3, z * 6.3) * .14; return max(0, .17 + M.pools * .25 * (.42 + .58 * m) - n + (fl - 1) * .2); };
  M.steps = 0; { const was = sfx.step; if (was) sfx.step = function () { let d = 0; try { d = P.onGround !== false && !P.headWater ? M.puddle(P.x, P.z) : 0; if (d > .004) { M.steps++; noiseHit(.15, .05 + min(.07, d), 1100, 'bandpass'); noiseHit(.06, .035, 3200, 'highpass'); const y = P.y + .01; for (let i = 0; i < 6; i++) put(P.x + (random() - .5) * .5, y, P.z + (random() - .5) * .5, 1, y); return; }
    } catch (_) {} const r = was.apply(this, arguments); try { if (M.film > .55 && !HH.rooms16?.inside && !IN.on && M.trod(P.x, P.z) > .3) noiseHit(.09, .028, 420, 'lowpass'); } catch (_) {} return r; }; }
  HH.on('drawAmbient:after', () => { if (IN.on || bmOn || !IB.ext || !running && !M.hold || L116.refl) return; /* not in the water's mirror */ try { const t = performance.now(), dt = cl((t - lastT) / 1000, 0, .05); lastT = t; if (P.headWater) return; fall(dt); strikes(dt); } catch (e) { bad('draw', e); } finally { try { restoreProgE(); } catch (_) {} } }, { id: 'claude1/marks16-draw', owner: 'claude1', order: 620 });
  /* another world begins dry or wet by its own weather */
  HH.on('startGame:before', () => { when.fill(-1); film.fill(0); pool.fill(0); PX.fill(0); M.run = 0; tC = -1; topV = -1; }, { id: 'claude1/marks16-world', owner: 'claude1' });
  return M;
})();
/* ===================== [WEATHER MARKS 16] END ===================== */
