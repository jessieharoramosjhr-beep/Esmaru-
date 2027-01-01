/* ===================== [FLORA v119] END ===================== */

/* ===================== [FIRE v119] BEGIN · claudeA · FIRE THAT BURNS LIKE FIRE =====================
   Visuals agent claudeA, 26 November 2026. Replaces the v84 ellipsoid flames and embers and the v89 coals and smoke
   (those functions now forward here) with a small physical fire for every hearth, torch, campfire and burning house:
   1. Height from Heskestad's correlation (L = 0.235 Q^0.4 - 1.02 D, with a heat release Q for each kind of fire) and
      puffing at f = 1.68 / sqrt(D): a campfire breathes about twice a second, a torch five times, a burning house once.
   2. Flame tongues are born on the fuel bed, accelerate on buoyancy as they rise, stretch and narrow, are pinched in
      toward the axis on each puff, wander on turbulence, lean with the wind and away from anyone walking past, and cool
      from white-yellow at the core through orange to red tips (incandescent soot), with a little blue at the base.
   3. Sparks: hot motes ride the plume and fall back as they cool; logs pop now and then and throw a burst. Smoke leaves
      the flame tips dark and lit warm from below, then greys, spreads and drifts downwind. Rain shrinks the fire and
      raises white steam. Coal beds glow through black char along cracks that breathe.
   4. Light: the v116 fire lights follow the flame (brighter and yellower on a puff, deeper orange as it falls, moving
      with the lean), and a soft glow halo sits on every fire.
   Drawn in its own instanced pass after the world, premultiplied: flames add light, smoke and the ink line occlude.
   Settings > Living fire turns it off. Events: 'hh:firepop' {x, y, z, n} for crackle sounds. Debug: window.FIRE119. */
const FX119 = { sims: new Map(), q: null, buf: null, qb: null, prog: null, n: 0, st: { tongues: 0, sparks: 0, smoke: 0, sims: 0 }, lt: 0 };
const KIND119 = { tongue: 0, ember: 1, smoke: 2, glow: 3, coal: 4, steam: 5 };
function fireSpec119(F) {
  const torch = F.kind === 'torch', big = F.kind === 'big';
  const D = torch ? .1 : big ? 2.2 : Math.min(.85, Math.max(.32, F.s * 1.15)), Q = torch ? 5 : big ? 1500 : 30 + 140 * (D - .3);
  const L = Math.max(torch ? .22 : .3, .235 * Math.pow(Q, .4) - 1.02 * D);
  return { D, Q, L, f: 1.68 / Math.sqrt(D), torch, big };
}
function sim119(F) {
  let s = FX119.sims.get(F.id);
  if (!s) { const sp = fireSpec119(F); s = { id: F.id, x: F.x, y: F.y, z: F.z, ...sp, ph: Math.random() * 6.28, t: [], sp: [], sm: [], acc: 0, sacc: 0, macc: 0, pop: 1 + Math.random() * 3, heat: 1, cx: 0, cz: 0, seen: 0 }; FX119.sims.set(F.id, s); }
  s.x = F.x; s.y = F.y; s.z = F.z; s.kind = F.kind; return s;
}
const rnd119 = () => Math.random();
function stepFire119(s, dt, d2, wx, wz, rain, pu) {
  const q = (S.quality ?? 1) === 0 ? .55 : (S.quality ?? 1) === 1 ? .8 : 1, far = d2 > 30 * 30, Lr = s.L * (1 - .42 * rain);
  s.ph += 6.2832 * s.f * dt; const puff = .5 + .5 * Math.sin(s.ph), pinch = Math.max(0, Math.sin(s.ph - 1.2));
  /* air pushed by walkers near the fire */
  let ax = 0, az = 0; for (let k = 0; k < 4; k++) { const px = pu[k * 2], pz = pu[k * 2 + 1]; if (px > 9e4) continue; const dx = s.x - px, dz = s.z - pz, d = Math.hypot(dx, dz); if (d < 2.4 && d > .05) { const f = (2.4 - d) / 2.4; ax += dx / d * f * 1.6; az += dz / d * f * 1.6; } }
  /* flame tongues */
  const rate = (s.big ? 40 : s.torch ? 11 : 15 + s.D * 10) * (.55 + .9 * puff) * q * (far ? .35 : 1) * (1 - .35 * rain);
  s.acc += rate * dt;
  while (s.acc >= 1) { s.acc--; if (FX119.st.tongues > 520) break; const a = rnd119() * 6.2832, r = Math.sqrt(rnd119()) * s.D * (s.torch ? .3 : .38);
    const life = (.38 + rnd119() * .32) * Math.sqrt(Lr / .6) * (s.big ? 1.2 : 1), v0 = Lr / life * (.45 + rnd119() * .25);
    s.t.push({ x: s.x + Math.cos(a) * r, y: s.y, z: s.z + Math.sin(a) * r, vx: 0, vy: v0, vz: 0, a: 0, life, w0: s.D * (s.torch ? .75 : .2 + rnd119() * .2), h0: Lr * (.38 + rnd119() * .34), T0: .82 + rnd119() * .18, seed: rnd119() * 50 }); }
  const buoy = s.big ? 3.2 : 2.3, turb = s.big ? 2.6 : 1.7, T = performance.now() / 1000;
  let hs = 0, cx = 0, cz = 0;
  for (let i = s.t.length - 1; i >= 0; i--) { const t = s.t[i]; t.a += dt; const k = t.a / t.life; if (k >= 1) { if (rnd119() < (s.torch ? .25 : .5) * (1 + rain)) s.sm.push({ x: t.x, y: t.y + t.h0, z: t.z, vx: t.vx * .4, vy: .6, vz: t.vz * .4, a: 0, life: 2.6 + rnd119() * 2.4, s0: s.D * .35 + .08, seed: rnd119() * 50, warm: 1 }); s.t.splice(i, 1); continue; }
    const temp = Math.max(0, 1 - Math.pow(k, 1.3)); t.vy += buoy * temp * dt;
    const nx = Math.sin(T * 3.1 + t.seed * 1.7) + Math.sin(T * 5.3 + t.seed * .7) * .5, nz = Math.cos(T * 2.7 + t.seed * 2.3) + Math.cos(T * 4.9 + t.seed) * .5;
    t.vx += (nx * turb * k + (s.x - t.x) * 6 * pinch + wx * 2.2 + ax) * dt; t.vz += (nz * turb * k + (s.z - t.z) * 6 * pinch + wz * 2.2 + az) * dt;
    t.vx *= 1 - 1.8 * dt; t.vz *= 1 - 1.8 * dt;
    t.x += t.vx * dt; t.y += t.vy * dt * .35; t.z += t.vz * dt;
    t.T = t.T0 * temp; t.w = t.w0 * (1 - .55 * k) * (.85 + .3 * pinch); t.h = t.h0 * (1 + 1.1 * k); t.f = Math.min(1, k * 8) * (1 - Math.pow(k, 3));
    hs += t.T * t.h; cx += (t.x - s.x) * t.T; cz += (t.z - s.z) * t.T; }
  s.heat = s.heat * .8 + .2 * hs / Math.max(.001, Lr * (s.big ? 9 : s.torch ? 2.2 : 4.5)); s.cx = cx / Math.max(.001, hs) * Lr; s.cz = cz / Math.max(.001, hs) * Lr; s.puff = puff;
  if (far) { s.sp.length = 0; s.sm.length = Math.min(s.sm.length, 6); }
  /* sparks: steady motes and the odd pop of a log */
  if (!far) { s.sacc += (s.big ? 28 : s.torch ? 1.2 : 3.5 + s.D * 4) * q * dt * (1 - .6 * rain);
    s.pop -= dt; let burst = 0; if (s.pop <= 0 && !s.torch) { s.pop = 1.5 + rnd119() * (s.big ? 1.5 : 5); burst = s.big ? 18 : 7 + Math.floor(rnd119() * 7); emit84('hh:firepop', { x: s.x, y: s.y, z: s.z, n: burst }); }
    const spawn = (b) => { if (FX119.st.sparks > 420) return; const a = rnd119() * 6.2832, l = b ? 1.4 + rnd119() * 2.2 : .3 + rnd119() * .5;
      s.sp.push({ x: s.x + (rnd119() - .5) * s.D * .5, y: s.y + Lr * .2, z: s.z + (rnd119() - .5) * s.D * .5, vx: Math.cos(a) * l, vy: (b ? 2.2 : 1.6) + rnd119() * (s.big ? 4 : 2.2), vz: Math.sin(a) * l, a: 0, life: .9 + rnd119() * 1.6, T0: .85 + rnd119() * .15, seed: rnd119() * 50 }); };
    while (s.sacc >= 1) { s.sacc--; spawn(false); } for (let i = 0; i < burst; i++) spawn(true); }
  for (let i = s.sp.length - 1; i >= 0; i--) { const p = s.sp[i]; p.a += dt; const k = p.a / p.life; if (k >= 1) { s.sp.splice(i, 1); continue; }
    const temp = 1 - k; p.vy += (3.2 * temp * temp - 9.81 * k * .55) * dt; p.vx += (wx * 3 + Math.sin(T * 7 + p.seed) * 1.2) * dt; p.vz += (wz * 3 + Math.cos(T * 6 + p.seed) * 1.2) * dt;
    const dr = 1 - 1.6 * dt; p.vx *= dr; p.vy *= dr; p.vz *= dr; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.T = p.T0 * temp;
    if (p.y < s.y - .3) s.sp.splice(i, 1); }
  /* smoke and steam */
  s.macc += (s.big ? 6 : s.torch ? .9 : 1.6) * (1 + rain * 2.5) * dt * q;
  while (s.macc >= 1) { s.macc--; s.sm.push({ x: s.x + (rnd119() - .5) * s.D * .4, y: s.y + Lr * .85, z: s.z + (rnd119() - .5) * s.D * .4, vx: 0, vy: .7, vz: 0, a: 0, life: (s.big ? 6 : 3.4) + rnd119() * 2, s0: s.D * (s.big ? .45 : .4) + .1, seed: rnd119() * 50, warm: 1, steam: rain > .2 && rnd119() < rain * .7 }); }
  for (let i = s.sm.length - 1; i >= 0; i--) { const m = s.sm[i]; m.a += dt; const k = m.a / m.life; if (k >= 1 || s.sm.length > (s.big ? 90 : 26)) { s.sm.splice(i, 1); continue; }
    const hgt = Math.max(0, m.y - s.y); m.vy = Math.max(.25, m.vy + (.3 - k * .5) * dt); m.vx += (wx * (.8 + hgt * .35) - m.vx) * dt * .8 + Math.sin(T * .8 + m.seed) * .15 * dt; m.vz += (wz * (.8 + hgt * .35) - m.vz) * dt * .8 + Math.cos(T * .7 + m.seed) * .15 * dt;
    m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.warm = Math.max(0, 1 - hgt / (Lr * 1.8)); m.sz = m.s0 * (1 + k * 3.2); m.op = Math.sin(Math.PI * Math.min(1, k * 1.6 + .05)) * (1 - k) * (m.steam ? .55 : .42); }
}
/* gather the frame's instances: [x y z w | axis xyz h | T fade seed kind] */
function push119(d, o, x, y, z, w, ax, ay, az, h, T, f, seed, kind) { d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = w; d[o + 4] = ax; d[o + 5] = ay; d[o + 6] = az; d[o + 7] = h; d[o + 8] = T; d[o + 9] = f; d[o + 10] = seed; d[o + 11] = kind; }
function build119() {
  let n = 0; for (const s of FX119.sims.values()) n += s.t.length + s.sp.length + s.sm.length + 2;
  if (!FX119.q || FX119.q.length < n * 12) FX119.q = new Float32Array(Math.max(n, 256) * 12 * 2);
  const d = FX119.q; let o = 0;
  const sims = [...FX119.sims.values()].filter(s => s.seen);
  for (const s of sims) for (const m of s.sm) { push119(d, o, m.x, m.y, m.z, m.sz, 0, 1, 0, m.sz * 2, m.warm, m.op, m.seed, m.steam ? 5 : 2); o += 12; }
  for (const s of sims) { const g = (s.big ? 4.2 : s.torch ? .9 : 1.6 + s.D) * (.85 + .25 * (s.puff || .5));
    push119(d, o, s.x + s.cx * .3, s.y + s.L * .35, s.z + s.cz * .3, g, 0, 1, 0, g * 2, 1, Math.min(1.2, .55 + s.heat * .5), 0, 3); o += 12;
    if (!s.torch) { push119(d, o, s.x, s.y + .02, s.z, s.D * .62, 0, 1, 0, 0, 1, 1, (s.x * 7.1 + s.z * 3.3) % 50, 4); o += 12; } }
  for (const s of sims) for (const t of s.t) { const l = Math.hypot(t.vx * .6, t.vy, t.vz * .6) || 1; push119(d, o, t.x, t.y, t.z, t.w, t.vx * .6 / l, t.vy / l, t.vz * .6 / l, t.h, t.T, t.f, t.seed, 0); o += 12; }
  for (const s of sims) for (const p of s.sp) { const v = Math.hypot(p.vx, p.vy, p.vz) || 1; push119(d, o, p.x, p.y, p.z, .018 + p.T * .02, p.vx / v, p.vy / v, p.vz / v, .05 + v * .05, p.T, 1, p.seed, 1); o += 12; }
  FX119.n = o / 12; return FX119.n;
}
function prog119() {
  if (FX119.prog) return FX119.prog;
  const vs = `attribute vec2 aQ;attribute vec4 iP;attribute vec4 iD;attribute vec4 iC;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vUV;varying vec4 vC;varying float vD;
void main(){vec3 up=normalize(iD.xyz+vec3(0.,.0001,0.));float w=iP.w,h=iD.w,k=iC.w;vec3 P;vec2 uv=aQ;
if(k>3.5&&k<4.5){float a=iC.z*1.7;vec3 R=vec3(cos(a),0.,sin(a)),F=vec3(-sin(a),0.,cos(a));P=iP.xyz+R*aQ.x*w+F*(aQ.y*2.-1.)*w;uv=vec2(aQ.x,aQ.y*2.-1.);}
else{vec3 V=normalize(uCam-iP.xyz);if(k>1.5){up=vec3(0.,1.,0.);}vec3 R=cross(up,V);float lr=length(R);R=lr<.001?vec3(1.,0.,0.):R/lr;if(k>1.5){up=normalize(cross(V,R));}
float yo=(k>.5)?aQ.y-.5:aQ.y;P=iP.xyz+R*aQ.x*w+up*yo*h;uv=vec2(aQ.x,yo);}
vUV=uv;vC=iC;vD=length(uCam-P);gl_Position=uVP*vec4(P,1.);}`;
  const fs = `precision mediump float;uniform float uTime,uInk,uSky,uStep;varying vec2 vUV;varying vec4 vC;varying float vD;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.07+3.1)*.3+vn(p*4.3+7.7)*.15;}
vec3 ramp(float t){t=clamp(t,0.,1.);vec3 c=mix(vec3(.22,.02,.0),vec3(.85,.16,.02),smoothstep(0.,.32,t));c=mix(c,vec3(1.,.5,.07),smoothstep(.28,.58,t));c=mix(c,vec3(1.,.82,.32),smoothstep(.52,.8,t));return mix(c,vec3(1.,.97,.86),smoothstep(.8,1.,t));}
void main(){float k=vC.w,fd=1.-smoothstep(45.,80.,vD);vec2 uv=vUV;vec4 o=vec4(0.);
if(k<.5){float y=uv.y,sd=vC.z,n=fbm(vec2(uv.x*1.8+sd*13.,y*2.8-uTime*3.4-sd*7.)),n2=vn(vec2(uv.x*5.+sd,y*7.-uTime*6.));
float prof=pow(max(0.,sin(3.1416*pow(clamp(y,0.,1.),.55))),.85)*(1.-y*.3);float e=abs(uv.x)+(n-.5)*.62*y+(n2-.5)*.12;
float m=(1.-smoothstep(prof*.78,prof,e))*smoothstep(1.,.5+n*.38,y)*smoothstep(0.,.06,y);float core=1.-smoothstep(prof*.18,prof*.66,e);
float t=vC.x*(.36+.5*core)*(1.-y*.55)+(n-.5)*.18;vec3 col=ramp(t);float blue=smoothstep(.14,.0,y)*(1.-core)*smoothstep(.2,.7,abs(uv.x)/max(prof,.05))*.55;col=mix(col,vec3(.3,.5,1.),blue);
float I=m*vC.y*(.42+.6*core);float ring=(smoothstep(prof*.74,prof*.84,e)-smoothstep(prof*.9,prof*1.02,e))*step(.1,y)*step(y,.9);float ia=uInk*ring*vC.y*.45*m;
o=vec4(col*I*1.05*(1.-ia)+vec3(.24,.03,.01)*ia,ia);}
else if(k<1.5){float y=uv.y,m=(1.-smoothstep(.15,1.,abs(uv.x)))*smoothstep(-.5,-.1,y)*smoothstep(.5,.25,y);o=vec4(ramp(vC.x*1.05)*m*(.4+1.6*(y+.5))*1.8,0.);}
else if(k<2.5||k>4.5){vec2 p=vec2(uv.x,uv.y*2.);float r=length(p),n=fbm(p*1.8+vec2(vC.z,vC.z*.7-uTime*.25));float m=smoothstep(1.,.25,r+(n-.5)*.7);float a=m*vC.y;
vec3 sm=k>4.5?vec3(.86,.88,.9)*(.45+.55*uSky):mix(vec3(.24,.22,.21),vec3(.46,.45,.44),n)*(.35+.65*uSky);vec3 col=mix(sm,vec3(1.,.42,.12)*.9,vC.x*vC.x*.7*(k>4.5?.3:1.));o=vec4(col*a,a);}
else if(k<3.5){vec2 p=vec2(uv.x,uv.y*2.);float r=length(p);float m=exp(-r*r*3.2)*vC.y;o=vec4(vec3(1.,.48,.14)*m*.42,0.);}
else{float r=length(uv);vec2 g=uv*4.2+vC.z;vec2 i=floor(g),f=fract(g);float md=8.,md2=8.;vec2 id=vec2(0.);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(float(x),float(y));vec2 c=b+vec2(h1(i+b),h1(i+b+9.1))-f;float d=dot(c,c);if(d<md){md2=md;md=d;id=i+b;}else if(d<md2)md2=d;}
float crack=1.-smoothstep(.0,.12,sqrt(md2)-sqrt(md));float pul=.6+.4*sin(uTime*(1.1+h1(id)*1.7)+h1(id)*6.28);float m=1.-smoothstep(.72,1.,r+(vn(uv*3.)-.5)*.3);
float hot=crack*pul+.18*pul*(1.-r);vec3 col=ramp(.3+.45*hot);float dark=m*(1.-crack)*.62;o=vec4(col*hot*m*1.3*(1.-dark)+vec3(.03,.02,.02)*dark,dark);}
gl_FragColor=o*fd;}`;
  FX119.prog = mkProg(vs, fs);
  FX119.qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, FX119.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, 1, 1, -1, 0, 1, 1, -1, 1]), gl.STATIC_DRAW);
  FX119.buf = gl.createBuffer(); return FX119.prog;
}
function draw119() {
  if (!FX119.n || !IB.ext) return; const pr = prog119(); if (!pr || !pr.p) return; const ext = IB.ext, A = pr.a;
  gl.useProgram(pr.p); enableAttrs(A.aQ, A.iP, A.iD, A.iC);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); const now = performance.now() / 1000;
  gl.uniform1f(pr.u.uTime, now % 600); if (pr.u.uInk) gl.uniform1f(pr.u.uInk, S.drawn84 === 'off' || S.drawn84 === false ? 0 : 1); if (pr.u.uSky) { const sk = skyState(); gl.uniform1f(pr.u.uSky, Math.min(1, sk.lvl || 1)); }
  gl.bindBuffer(gl.ARRAY_BUFFER, FX119.qb); gl.vertexAttribPointer(A.aQ, 2, gl.FLOAT, false, 8, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, FX119.buf); gl.bufferData(gl.ARRAY_BUFFER, FX119.q.subarray(0, FX119.n * 12), gl.STREAM_DRAW);
  gl.vertexAttribPointer(A.iP, 4, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(A.iD, 4, gl.FLOAT, false, 48, 16); gl.vertexAttribPointer(A.iC, 4, gl.FLOAT, false, 48, 32);
  ext.vertexAttribDivisorANGLE(A.iP, 1); ext.vertexAttribDivisorANGLE(A.iD, 1); ext.vertexAttribDivisorANGLE(A.iC, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
  ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, FX119.n);
  ext.vertexAttribDivisorANGLE(A.iP, 0); ext.vertexAttribDivisorANGLE(A.iD, 0); ext.vertexAttribDivisorANGLE(A.iC, 0);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(true); gl.enable(gl.CULL_FACE);
  try { restoreProgE(); } catch (_) {}
}
function tickFire119() {
  const now = performance.now() / 1000, dt = Math.min(.05, now - (FX119.lt || now)); FX119.lt = now;
  if (S.flames84 === false || IN.on || CAS.on || !running) { FX119.sims.clear(); FX119.n = 0; return; }
  VX84.fireT -= dt; if (VX84.fireT <= 0) { VX84.fireT = .5; VX84.fires = vx84FireSources(); }
  const live = new Set(), w = windNow(), wx = w * .5 * .83, wz = w * .5 * .55, rain = Math.min(1, WX.r || 0); let pu; try { pu = pushers89(); } catch (_) { pu = new Float32Array(8).fill(1e5); }
  FX119.st.tongues = 0; FX119.st.sparks = 0; let near = 0;
  for (const s of FX119.sims.values()) { FX119.st.tongues += s.t.length; FX119.st.sparks += s.sp.length; }
  for (const F of VX84.fires) { const dx = F.x - camEx, dz = F.z - camEz, d2 = dx * dx + dz * dz; if (d2 > 60 * 60) continue; if (d2 < 144) near++; const s = sim119(F); live.add(F.id); s.seen = 1; stepFire119(s, dt, d2, wx, wz, rain, pu); }
  for (const [id] of FX119.sims) if (!live.has(id)) FX119.sims.delete(id);
  FX119.st.sims = FX119.sims.size; FX119.st.smoke = 0; for (const s of FX119.sims.values()) FX119.st.smoke += s.sm.length;
  build119();
  if (now - VX84.fireEvT > 1) { VX84.fireEvT = now; emit84('hh:fire', { near, count: VX84.fires.length }); }
}
/* the lights follow the flame */
/* 27 Dec: the list of sources is kept for .4 s, so each frame starts from the fire's own strength (own119). It used to multiply the last frame's, and a fire near you flashed white. */
HH.on('light116:lights', function (list) { try { for (const L of list) { const O = L && L.own119; if (O) { L.i = O.i; L.r = O.r; L.x = O.x; L.y = O.y; L.z = O.z; L.c = O.c; L.ph = O.ph; } if (!L || !(L.c && L.c[1] < .45)) continue; let best = null, bd = .9; for (const s of FX119.sims.values()) { const d = Math.hypot(s.x - L.x, s.z - L.z); if (d < bd) { bd = d; best = s; } }
  if (!best) continue; const h = Math.min(1.5, Math.max(.4, best.heat)), pf = best.puff ?? .5; if (!O) L.own119 = { i: L.i, r: L.r, x: L.x, y: L.y, z: L.z, c: L.c, ph: L.ph, lit: [1, 0, 0] }; L.i = (L.i || 1) * (1 + .55 * h); L.r = (L.r || 6) * 1.3; L.x += best.cx * .5; L.z += best.cz * .5; L.y = best.y + best.L * (.35 + .15 * pf); L.c = L.own119.lit; L.c[1] = .34 + .2 * pf * h; L.c[2] = .09 + .1 * pf * h; L.ph = 0; } } catch (_) {} return list; }, { id: 'claudeA-fire119-light', owner: 'claudeA', order: 1190 });
HH.on('drawAmbient:after', function () { try { if (!IN.on && !CAS.on && S.flames84 !== false) draw119(); } catch (e) { FX119.err = String(e && e.message); try { restoreProgE(); } catch (_) {} } }, { id: 'claudeA-fire119-draw', owner: 'claudeA', order: 1190 });
HH.on('startGame:before', function () { FX119.sims.clear(); FX119.n = 0; }, { id: 'claudeA-fire119-reset', owner: 'claudeA', order: 1190 });
window.FIRE119 = { FX: FX119, stats: () => Object.assign({ n: FX119.n, err: FX119.err || null }, FX119.st), spec: k => fireSpec119({ kind: k, s: .5 }),
  test(kind, d, sz) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), x = P.x + fx * (d || 3), z = P.z + fz * (d || 3), y = (surfY(x, z) ?? P.y); FX119.extra.push({ id: 'qa119-' + FX119.extra.length, x, y: y + .05, z, s: sz || .55, kind: kind || 'fire' }); VX84.fireT = 0; return FX119.extra.length; },
  clear() { FX119.extra = []; VX84.fireT = 0; } };
/* sources added for showcase shots */
FX119.extra = [];
{ const old = vx84FireSources; vx84FireSources = function () { const out = old.apply(this, arguments); for (const e of FX119.extra) out.push(e); return out; }; }
/* ===================== [FIRE v119] END ===================== */

/* ===================== [ISLAND VOICES v118.9] BEGIN ===================== */
/* owner codex. Solo review: authored cast dialogue; shared triangle UI, existing quest commits preserved. */
(function () {
 if (HH.voices1189) return;
 const DATA = {
 "orig.willa-reed": {
  "name": "Willa Reed",
  "topic": "a place to build",
  "open": "You have brought iron, coin and a name on paper. Tell me which of those will keep a door shut tonight.",
  "repaired": "The catch holds. Good. Now leave time to learn what this house holds.",
  "dark": "A house is not empty because the keeper will not open it to you.",
  "heir": "You have inherited a name. You will have to earn your own place at the fire.",
  "ask1": "How do I ask for a place here?",
  "reply1": "Ask who uses it. Ask who returns to it. Then hear the answer, even if the answer costs you something.",
  "ask2": "What work would make a difference?",
  "reply2": "A sound door first. Wood for the night light next. A fine speech will burn for less time than either.",
  "ask3": "The charter says I can take it.",
  "reply3": "Then your charter has travelled farther than its manners. There are names on this land older than the ink."
 },
 "crew.gil": {
  "name": "Gil",
  "topic": "what the landing will cost",
  "open": "Three logs are nine coins. After that we can discuss what you think my friendship is worth.",
  "repaired": "You bought the wood and used it. A rare thing, a buyer who finishes the job.",
  "dark": "You can frighten a village. It is harder to make a ship return with its hold full.",
  "heir": "New face, old purse. I hope you inherited a better way of counting than your predecessor.",
  "ask1": "What will you need to stay?",
  "reply1": "My share paid, and a reason to believe the next ship will find us alive. You know the first part already.",
  "ask2": "How do we make this place pay?",
  "reply2": "Food before a market. A dry store before a second cargo. Trade what you can replace, or you are selling next winter.",
  "ask3": "You owe me loyalty.",
  "reply3": "I owe you exactly what we agreed. Anything beyond that needs a price or a better reason."
 },
 "orig.ivo-reed": {
  "name": "Ivo Reed",
  "topic": "keeping the lane safe",
  "open": "Feet first. Look where you will stand when the other person moves.",
  "repaired": "A repaired latch is useful. So is someone who can stay upright beside it.",
  "dark": "A staff at the door is a warning. It is not an invitation to test the people behind it.",
  "heir": "Your predecessor stood in this lane. You do not inherit the lesson. Again.",
  "ask1": "Why test me?",
  "reply1": "At night somebody will ask you to stand between them and a door. I want to know whether you understand what that asks.",
  "ask2": "Teach me something I can use.",
  "reply2": "Strike in reach. Leave room to move. Block the blow you can see, and keep enough breath for the one after it.",
  "ask3": "I have a sword. I do not need lessons.",
  "reply3": "Then you have a way to make a mistake permanent. You still need your feet."
 },
 "orig.toma-fen": {
  "name": "Toma Fen",
  "topic": "the bowl in his hands",
  "open": "Hold that bowl underneath. Wet clay remembers a careless thumb.",
  "repaired": "",
  "dark": "If you want every vessel in this house, you will have to carry the water yourself.",
  "heir": "Your hands are different. Good. Let us see what they make.",
  "ask1": "Who is the bowl for?",
  "reply1": "A household, not a shelf. If it cracks, somebody eats with their hands until I can fire another.",
  "ask2": "Could you help supply a new town?",
  "reply2": "Give me clean water, fuel I am allowed to burn and time. Then ask how many pots. People always ask that part first.",
  "ask3": "We could make them faster.",
  "reply3": "We could break them faster too. Sit down once and finish one before you improve the work."
 },
 "orig.nessa-clay": {
  "name": "Nessa Clay",
  "topic": "what people choose to tell her",
  "open": "You are looking at the knot. Good. Most people look at the skin and miss what keeps it together.",
  "repaired": "",
  "dark": "You can make a person stay in a room. That does not make their words yours.",
  "heir": "A child can inherit a coat. Its pockets still need checking.",
  "ask1": "What should I know before I ask questions?",
  "reply1": "That hearing a thing is not permission to repeat it. Ask whether the person who told you will be safe after you speak.",
  "ask2": "Can you teach me your work?",
  "reply2": "Start by holding the hide flat. Patience is easier to see in hands than in promises.",
  "ask3": "You know more than you are telling me.",
  "reply3": "Of course. So do you. We could begin by admitting that instead of calling it friendship."
 },
 "orig.lina-fen": {
  "name": "Lina Fen",
  "topic": "healing without promises",
  "open": "Cloth first. Clean water. Then tell me what hurts, rather than what you hope I can call it.",
  "repaired": "",
  "dark": "A frightened patient breathes badly. Take your hand off the doorway.",
  "heir": "If you have come for your predecessor’s cure, I still cannot promise one. Sit down.",
  "ask1": "What can I do for someone sick?",
  "reply1": "Give them water. Keep the cloth clean. Let them sleep apart if they can. Staying beside a patient is work, even when it looks like waiting.",
  "ask2": "What supplies do you need?",
  "reply2": "Things people stop counting when a ship is late: clean cloth, food they can swallow, somebody to carry water.",
  "ask3": "There must be a cure somewhere.",
  "reply3": "There may be. Certainty is not a medicine. I will not sell you a bottle of it."
 },
 "orig.amara-vale": {
  "name": "Amara Vale",
  "topic": "the place at supper",
  "open": "There is room if you bring something useful. Mind the bowl beside you. That place is kept.",
  "repaired": "",
  "dark": "Taking a chair does not make you the host.",
  "heir": "You may sit. An old absence does not mean there is no room for a new person.",
  "ask1": "Who is the empty place for?",
  "reply1": "Someone we have not learned to stop setting a place for. You may ask about the living first. It is kinder.",
  "ask2": "What should I bring to supper?",
  "reply2": "Enough that the last person gets a real portion. Sit until everybody has eaten, then tell me how generous you were.",
  "ask3": "An empty place wastes food.",
  "reply3": "Only if the food matters more to you than the person who keeps the place."
 },
 "orig.soren-moss": {
  "name": "Soren Moss",
  "topic": "what a guide promises",
  "open": "A path can carry you somewhere. A guide must also think about bringing you back.",
  "repaired": "",
  "dark": "I know paths where a column of soldiers becomes a line of lost men. That is a description of the ground.",
  "heir": "You have come with somebody else’s questions in your face. Ask your own.",
  "ask1": "Will you show me the island?",
  "reply1": "Learn the path to the next hearth before you ask for the hollow. When I guide you, another household waits for us both.",
  "ask2": "How do I travel safely?",
  "reply2": "Watch the fog. Keep a way back in sight. A voice using your language has not promised to be your friend.",
  "ask3": "I can find my own way.",
  "reply3": "Then you need no promise from me. Leave word where you went, for the person who will have to look."
 },
 "orig.dara-wren": {
  "name": "Dara Wren",
  "topic": "what she actually witnessed",
  "open": "Ask what I saw. If you ask what happened, you will get more certainty than I have.",
  "repaired": "",
  "dark": "Being told to say a thing does not put it in my memory.",
  "heir": "I remember your predecessor. I will tell you which parts I saw myself.",
  "ask1": "What makes a statement worth trusting?",
  "reply1": "A place. A time. Who stood close enough to hear. Start with those and leave room for what you do not know.",
  "ask2": "Can your account help settle a dispute?",
  "reply2": "If you keep my words whole. Do not take the useful half and write my name beneath it.",
  "ask3": "Say what will calm everybody down.",
  "reply3": "That would be a different statement. Find somebody else to sign it."
 },
 "orig.oren-clay": {
  "name": "Oren Clay",
  "topic": "what it means to carry someone",
  "open": "Set the weight close to your body. You will hurt your back trying to look strong.",
  "repaired": "",
  "dark": "Being able to lift somebody does not tell you where they ought to be taken.",
  "heir": "Somebody carried you once. Remember that when you decide whose hands are worth paying.",
  "ask1": "Who taught you to carry like that?",
  "reply1": "Oswin needed help coming home. Some lessons stay in the arms after there is nobody left to carry.",
  "ask2": "Could you help move supplies?",
  "reply2": "Tell me where they belong, and who said they could be moved. Weight is the simple part.",
  "ask3": "I decide where things belong now.",
  "reply3": "Then I will ask you twice before I pick up a person."
 },
 "orig.mira-vale": {
  "name": "Mira Vale",
  "topic": "the names in the count",
  "open": "Say the name back to me. Not close enough. The name.",
  "repaired": "",
  "dark": "Your clerk may shorten a name. The person does not become smaller.",
  "heir": "A family book can survive a person. That is why I want it right.",
  "ask1": "Why do the names matter so much?",
  "reply1": "Because a number can be fed and still be left out of the room. A name tells you whom to look for when somebody is missing.",
  "ask2": "Will you check the settlement account?",
  "reply2": "Read each name aloud. Count the people who are out working too. Then we can argue about the total.",
  "ask3": "The Crown only needs a total.",
  "reply3": "Then write a total for the Crown. Do not mistake its need for the whole truth."
 },
 "orig.tobin-moss": {
  "name": "Tobin Moss",
  "topic": "what a sound roof needs",
  "open": "Look up. There, the dark patch. Water has better patience than either of us.",
  "repaired": "",
  "dark": "A roof does not care whose seal is on the house. It still needs mending.",
  "heir": "If the roof is older than you, we have both done something right. Mind the beam.",
  "ask1": "Why do you keep watching the roof?",
  "reply1": "Because when I stop, somebody else wakes up wet. Also because it gives me somewhere useful to look.",
  "ask2": "Could you help with a new building?",
  "reply2": "A beam that fits, dry earth and somebody willing to pass things up. Make the first house sound before you name the second street.",
  "ask3": "You could put another room above it.",
  "reply3": "Some rooms ought to be asked about before they are opened. We are talking about the roof."
 },
 "orig.asha-wren": {
  "name": "Asha Wren",
  "topic": "the unfinished song",
  "open": "You stopped before the last note. Most people fill a silence just to prove they are still there.",
  "repaired": "",
  "dark": "You may order a song. You cannot order what people hear in it.",
  "heir": "You know the tune? Then somebody kept singing. That is something.",
  "ask1": "Why leave the song unfinished?",
  "reply1": "Because the person who answers has not answered. A song can keep a place open more quietly than a bowl.",
  "ask2": "What can a new town learn from it?",
  "reply2": "That people need room to answer. If every voice is yours, you have built an echo, not a town.",
  "ask3": "Sing something the settlers understand.",
  "reply3": "They understand a lullaby before they understand its words. Let them listen for once."
 },
 "orig.kellan-fen": {
  "name": "Kellan Fen",
  "topic": "the people behind the tally",
  "open": "I have counted the mouths. That is not the same as knowing who gets the last bowl.",
  "repaired": "",
  "dark": "A captive is still a mouth. Do not subtract one because you do not like feeding them.",
  "heir": "Another name for the tally. I would rather count a birth than an inheritance.",
  "ask1": "Why do your numbers differ from the account?",
  "reply1": "Because an account can be correct about what it measured and wrong about what mattered. Ask who was left outside it.",
  "ask2": "How much should we store?",
  "reply2": "For the people here, the people working out of sight and the days when nobody can gather. Count those before you count a profit.",
  "ask3": "We cannot afford to feed everyone.",
  "reply3": "Then stop inviting more mouths until you can. A smaller promise is easier to keep than an empty bowl."
 },
 "orig.bram-vale": {
  "name": "Bram Vale",
  "topic": "where a new road should go",
  "open": "A road always goes somewhere for somebody. Ask which somebody before you bring the stones.",
  "repaired": "",
  "dark": "A straight road is useful to a patrol. That does not make it useful to every household it passes.",
  "heir": "You will want a road of your own. That is what the last one said.",
  "ask1": "What makes a road belong here?",
  "reply1": "It reaches water, work and the people who use it. It leaves the graves alone. Straight is not the only sort of good.",
  "ask2": "Will you help lay one?",
  "reply2": "Walk it first, carrying a load. If it only makes sense from the end where you stand, choose another line.",
  "ask3": "The shortest route cuts through that grove.",
  "reply3": "Short for your cart. Long for the people who will have to remember what you cut."
 },
 "crew.fray-tomas": {
  "name": "Fray Tomás",
  "topic": "what belongs in the record",
  "open": "Let me write the name before we settle on the flattering version of events.",
  "repaired": "",
  "dark": "A seal will make this legible to the Crown. It cannot make every sentence true.",
  "heir": "The first book ends. The names in it have not finished having consequences.",
  "ask1": "Can a record protect people?",
  "reply1": "If it names them as people and leaves their testimony intact. Paper also protects the person allowed to decide what it says.",
  "ask2": "Write what we actually do.",
  "reply2": "Then bring me witnesses when it is inconvenient, and let me record a refusal without calling it disorder.",
  "ask3": "Write the account the Crown expects.",
  "reply3": "I can choose the words. You should still know which ones you asked me to leave out."
 },
 "crew.battista": {
  "name": "Battista",
  "topic": "why a ship would return",
  "open": "Ships return for a cargo. Give me a cargo that will still be worth loading after winter.",
  "repaired": "",
  "dark": "Fear moves a cargo once. A harbour needs reasons for people to come back.",
  "heir": "New signature? Fine. Show me the stores before we discuss the future.",
  "ask1": "What does a settlement need first?",
  "reply1": "A landing that can unload, stores that stay dry, food while people work. A market comes after there is something to put on it.",
  "ask2": "What can we trade without starving?",
  "reply2": "A surplus. Not seed. Not tomorrow’s firewood. If you cannot name what replaces a cargo, you have not found a surplus.",
  "ask3": "Send more settlers anyway.",
  "reply3": "I can send a ship full of hungry people. I am asking whether you want a town or a disaster with a quay."
 },
 "crew.ines": {
  "name": "Inés",
  "topic": "a town people can live in",
  "open": "Beds, water, somewhere to put the food. Pick one and finish it. I cannot cook a blueprint.",
  "repaired": "",
  "dark": "A household still needs a roof even when its keeper is afraid of you.",
  "heir": "You have inherited buildings. Now find out who has been keeping them alive.",
  "ask1": "What should I build first?",
  "reply1": "What people need before they can build the next thing. A sound room, water, food. Put them close enough that a tired person can reach all three.",
  "ask2": "How do I know a building is finished?",
  "reply2": "Move somebody into it. Watch where they sleep, how they fetch water and where the smoke goes. Then answer your own question.",
  "ask3": "I want something impressive.",
  "reply3": "Then impress me with a house that is dry inside."
 },
 "crew.arkaitz": {
  "name": "Arkaitz",
  "topic": "what the watch is for",
  "open": "Know the exits before you choose where to stand. Put the people behind you, not the trouble.",
  "repaired": "",
  "dark": "An order tells me where to stand. It does not stop a hungry soldier making a bad decision.",
  "heir": "I will take your measure in the lane. Your family name does not hold a shield.",
  "ask1": "When will you draw a weapon?",
  "reply1": "When somebody is hurting people. A man refusing your price is not the same thing.",
  "ask2": "How do we keep a new street safe?",
  "reply2": "Leave room to pass. Keep the doors clear. Give the watch a place to turn without climbing somebody’s garden.",
  "ask3": "You will follow my orders.",
  "reply3": "Say them plainly, then. Men remember a clear order when they would rather remember an excuse."
 },
 "crew.samuel": {
  "name": "Samuel",
  "topic": "the sickness and the cost of certainty",
  "open": "Show me the wound before you tell me what caused it. People are much better at stories than diagnosis.",
  "repaired": "",
  "dark": "A patient held against her will is still a patient. Get me clean water.",
  "heir": "There are questions your predecessor left unanswered. Your body is not the answer to any of them.",
  "ask1": "Can you promise to keep us alive?",
  "reply1": "No. I can promise to look carefully and tell you when I do not know. It is less comforting and more useful.",
  "ask2": "What can I bring to help?",
  "reply2": "Cloth, water, food, a room where a sick person can rest. Medicine has an unglamorous appetite.",
  "ask3": "Keep the sickness out of the account.",
  "reply3": "Then the next person who opens it will repeat our mistakes. I would rather disappoint a clerk than bury a patient."
 },
 "crew.diego": {
  "name": "Diego",
  "topic": "the sea road home",
  "open": "Watch the water before you watch the boat. The boat is only telling you what the water already decided.",
  "repaired": "",
  "dark": "A boat can bring people here. Remember that it can carry people away too.",
  "heir": "I hope somebody taught you the cove before they handed you the keys to the stores.",
  "ask1": "Could we leave if we had to?",
  "reply1": "With a sound boat, provisions and the right weather. Do not wait until you need all three to find out which one is missing.",
  "ask2": "Where should the landing go?",
  "reply2": "Where a loaded boat can come in and an injured person can get off. Walk that last stretch before you build a grand stair.",
  "ask3": "We will make the island obey us.",
  "reply3": "Start with the tide. It is a patient listener."
 }
};
 let journal = {};
 function cid(e) { return e?.v ? st114Cid(e) : null; }
 function state(e, row) {
   if ((FAM.gen || 1) > 1) return row.heir;
   if (st115Dark()) return row.dark;
   if (CAMP70.repair?.done && row.repaired) return row.repaired;
   return row.open;
 }
 function eligible(e) { return !!(cid(e) && DATA[cid(e)] && !e.dead && !e.ko72 && !e.carried63 && !e.hold63 && !st115Held(e)); }
 function remember(e, key) {
   const id = playerDNA().uid + ':' + cid(e), J = journal[id] || (journal[id] = { choices: [], reward: -1 });
   if (!J.choices.includes(key)) J.choices.push(key);
   if (J.reward !== dayCount) { J.reward = dayCount; addXP('charisma', 2); if (key !== 'power') addFriend(e, 1); }
 }
 function answer(e, key, text) {
   remember(e, key); const row = DATA[cid(e)];
   return playStoryScene69({ id: 'voice1189-answer-' + cid(e), actor: e, title: e.v.name, line: text,
     choices: [ { id: 'listen1189', text: 'Tell me more about your work.', run: () => answer(e, 'work', row.reply2) },
       { id: 'return1189', text: 'I have another question.', run: () => talk(e) },
       { id: 'leave1189', text: 'I should go. Thank you for telling me.', run: () => endStoryScene69() } ] });
 }
 function talk(e) {
   if (!eligible(e) || !safeSceneActor69(e)) return false;
   const r = DATA[cid(e)];
   return playStoryScene69({ id: 'voice1189-' + cid(e), actor: e, title: e.v.name + ' · ' + r.topic,
     line: state(e, r), choices: [
       { id: 'person1189', text: r.ask1, run: () => answer(e, 'person', r.reply1) },
       { id: 'work1189', text: r.ask2, run: () => answer(e, 'work', r.reply2) },
       { id: 'power1189', text: r.ask3, run: () => answer(e, 'power', r.reply3) } ] });
 }
 openConv78 = HH.host('openConv78', openConv78, 'openConv78#codex1189');
 HH.on('openConv78:before', function (e) {
   // Authored story openers already supplied by the current quest remain authoritative.
   if (eligible(e) && !e.v._say) e.v._say = state(e, DATA[cid(e)]);
 }, { id: 'codex1189/personal-openers', owner: 'codex', stage: 'openConv78#codex1189' });
 HH.on('actionsFor:filter', function (a) {
   const e = tgtEnt; if (!Array.isArray(a) || bmOn || IN.on || BODY63.carry || BODY63.phase || !eligible(e) || !nearStoryActor69(e)) return a;
   const label = 'Ask ' + e.v.name.split(' ')[0] + ' about ' + DATA[cid(e)].topic;
   if (!a.some(x => x.voice1189)) a.push({ n: label, ic: '', voice1189: true, fn: () => talk(e) });
   return a;
 }, { id: 'codex1189/personal-topic', owner: 'codex', order: 1189 });
 rootEntries78 = HH.host('rootEntries78', rootEntries78, 'rootEntries78#codex1189');
 HH.on('rootEntries78:filter', function (r, all, e) {
   if (!r || !eligible(e)) return r;
   const v = all.find(x => x.n === 'Ask ' + e.v.name.split(' ')[0] + ' about ' + DATA[cid(e)].topic);
   if (!v || r.picked.includes(v)) return r;
   const picked = r.picked.slice(), at = picked.findIndex((x, i) => i > 0 && !x.story105);
   if (at < 0) return r; picked[at] = v;
   return { picked, rest: all.filter(x => !picked.includes(x)) };
 }, { id: 'codex1189/personal-topic-visible', owner: 'codex', stage: 'rootEntries78#codex1189' });
 HH.on('extSave:filter', function (d) { if (d) d.voices1189 = { v: 1, journal }; return d; }, { id: 'codex1189/voices-save', owner: 'codex' });
 HH.on('extLoad:after', function (d) { journal = d?.voices1189?.v === 1 ? d.voices1189.journal || {} : {}; }, { id: 'codex1189/voices-load', owner: 'codex' });
 HH.on('startGame:before', function () { journal = {}; }, { id: 'codex1189/voices-reset', owner: 'codex' });
 HH.voices1189 = { talk, ids: () => Object.keys(DATA), state: () => JSON.parse(JSON.stringify(journal)), data: id => DATA[id] };
})();
/* ===================== [ISLAND VOICES v118.9] END ===================== */

/* ===================== [SOLO REVIEW v118.9] BEGIN ===================== */
/* owner codex. Gathering integrates controller, skill progression and world reach; practice is a readable competency test. */
(function () {
 if (HH.review1189) return;
 const R = { gathered: 0, rejected: 0, practice: false };
 function validGather1189(g) {
   if (!g || !running || inMenu || paused || bmOn || IN.on || CAS.on || P.dead || P.hp <= 0 || BODY63.carry || BODY63.phase || body106Recovering(P)) return false;
   if (!GATHER119[g.kind] || gone119({ id: g.id }) || !Number.isFinite(g.x) || !Number.isFinite(g.z)) return false;
   const y = g.obj?.y ?? surfY(g.x, g.z), d = Math.hypot(P.x - g.x, P.z - g.z);
   if (!Number.isFinite(y) || d > 3 || Math.abs(P.y - y) > 2.2) return false;
   const tree = ['tpalm', 'tpine', 'tdragon'].includes(g.kind), edge = tree ? .65 : g.obj?.edge16 || 0;   /* a boulder is reached at its near side: its middle may lie in the slope (055zzzzzzzzk9) */
   const x = g.x + (P.x - g.x) / Math.max(.01, d) * edge, z = g.z + (P.z - g.z) / Math.max(.01, d) * edge;
   return lawLOS(P.x, P.y + P.eye * .8, P.z, x, y + (tree ? 1.4 : edge ? .95 : .65), z);
 }
 findGather119 = HH.host('findGather119', findGather119, 'findGather119#codex1189');
 HH.on('findGather119:filter', function (g) { return validGather1189(g) ? g : null; }, { id: 'codex1189/gather-in-world', owner: 'codex', stage: 'findGather119#codex1189' });
 let gathering = null;
 gather119 = HH.host('gather119', gather119, 'gather119#codex1189');
 HH.on('gather119:gate', function (g) {
   gathering = null; g = g || F119.near;
   if (!validGather1189(g)) { R.rejected++; return false; }
   gathering = g; return true;
 }, { id: 'codex1189/gather-revalidate', owner: 'codex', stage: 'gather119#codex1189' });
 HH.on('gather119:after', function (g, result) {
   // HH after hooks receive original arguments; use the committed cooldown to establish success.
   const t = gathering; gathering = null;
   if (!t || !(F119.gath[t.id] > dayCount)) return;
   addXP(['vine', 'olive', 'onion', 'cabbage', 'wheat', 'cane'].includes(t.kind) ? 'gardening' : 'herbalism', 3);
   R.gathered++;
 }, { id: 'codex1189/gather-skill', owner: 'codex', stage: 'gather119#codex1189' });
 HH.on('actionsFor:filter', function (a) {
   const g = F119.near;
   if (!Array.isArray(a) || tgtEnt || !validGather1189(g)) return a;
   const n = GATHER119[g.kind].verb;
   if (!a.some(x => x.gather1189)) {
     const item = { n, ic: '', gather1189: true, fn: () => gather119(g) };
     // Keep a real nearby door/prop ahead; ambient record links should not swallow a resource interaction.
     const localDoor = CAMP70.homes?.some(h => nearDoor70(h));
     const localProp = tgt?.prop && Math.hypot((tgt.prop.cx ?? tgt.prop.x) - P.x, (tgt.prop.cz ?? tgt.prop.z) - P.z) < 3;
     if (!localDoor && !localProp) a.unshift(item); else a.push(item);
     a.name = a.name || ITEMS[GATHER119[g.kind].give[0][0]]?.label || n;
   }
   return a;
 }, { id: 'codex1189/controller-gather-action', owner: 'codex', order: 1190 });
 HH.on('tick:after', function () {
   if (!FIGHT106.on || !FIGHT106.real || R.practice || !FIGHT106.e?.brawl) return;
   const b = FIGHT106.e.brawl;
   b.hpMax = Math.min(b.hpMax, 160); b.hp = Math.min(b.hp, b.hpMax);
   R.practice = true;
 }, { id: 'codex1189/practice-length', owner: 'codex', order: 1191 });
 startTest106 = HH.host('startTest106', startTest106, 'startTest106#codex1189');
 HH.on('startTest106:before', function () { R.practice = false; }, { id: 'codex1189/practice-reset', owner: 'codex', stage: 'startTest106#codex1189' });
 HH.on('startGame:before', function () { R.practice = false; gathering = null; }, { id: 'codex1189/review-reset', owner: 'codex' });
 HH.review1189 = { validGather: validGather1189, state: () => ({ ...R }) };
})();
/* ===================== [SOLO REVIEW v118.9] END ===================== */

/* ===================== [SAVE CONTINUITY v118.9] BEGIN ===================== */
/* owner codex. The v112 story kit supersedes the old delayed hunting-knife gift. */
(function () {
 if (HH.save1189) return;
 grantKit112 = HH.host('grantKit112', grantKit112, 'grantKit112#codex1189');
 HH.on('grantKit112:after', function () {
   if (city112()?.has('kit:new-story')) G.dagger0 = 1;
 }, { id: 'codex1189/story-kit-supersedes-knife', owner: 'codex', stage: 'grantKit112#codex1189' });
 HH.on('extLoad:after', function (d) {
   // Continuing an existing world must never re-issue a starter item, even if the player sold it.
   if (d && (d.inv || d.reviewSave1189?.starterHandled || city112()?.has('kit:new-story'))) G.dagger0 = 1;
 }, { id: 'codex1189/no-knife-on-continue', owner: 'codex', order: 1190 });
 HH.on('extSave:filter', function (d) {
   if (d) d.reviewSave1189 = { starterHandled: !!G.dagger0 || !!city112()?.has('kit:new-story') };
   return d;
 }, { id: 'codex1189/save-starter-receipt', owner: 'codex' });
 HH.save1189 = { active: true };
})();
/* ===================== [SAVE CONTINUITY v118.9] END ===================== */

/* ===================== [SCENE CONTINUITY v118.9] BEGIN ===================== */
/* owner codex. Restore campaign links by place, preserve a meal window during its film, and clear the build preview. */
(function () {
 if (HH.continuity1189) return;
 function rebind1189() {
   if (!campaignOn70() || !CAMP70.supper) return;
   const q = CAMP70.supper, old = propById(CAMP70.fire);
   if (old?.tid === 'fire70' && Math.hypot(old.cx - q.cx, old.cz - q.cz) < 12) return;
   const p = props.filter(p => p.tid === 'fire70' && Math.hypot(p.cx - q.cx, p.cz - q.cz) < 12)
     .sort((a,b) => Math.hypot(a.cx-q.cx,a.cz-q.cz)-Math.hypot(b.cx-q.cx,b.cz-q.cz))[0];
   CAMP70.fire = p ? p.id : null;
   if (p && typeof LAND80 !== 'undefined' && LAND80?.ready && LAND80.vale) { LAND80.vale.x = p.cx; LAND80.vale.z = p.cz; }
 }
 restoreCampaign70 = HH.host('restoreCampaign70', restoreCampaign70, 'restoreCampaign70#codex1189');
 HH.on('restoreCampaign70:after', rebind1189, { id: 'codex1189/campaign-fire-link', owner: 'codex', stage: 'restoreCampaign70#codex1189' });
 HH.on('extLoad:after', rebind1189, { id: 'codex1189/fire-link-after-props', owner: 'codex', order: 1199 });
 tick = HH.host('tick', tick, 'tick#mealClock1189');
 HH.on('tick:gate', function () {
   // This authored 50-second film exceeds the two-hour meal window at the game's normal clock speed.
   // Cinematic animation/clock runs in render, so it can finish while the simulation waits.
   return !(CINE84.on && CINE84.name === 'a1-02-supper');
 }, { id: 'codex1189/supper-film-holds-world', owner: 'codex', stage: 'tick#mealClock1189' });
 // Duplicate stage-label callbacks in the inherited table recurse back into their own objective keys.
 const oldLabel=beaLabel105;
 beaLabel105=function(key){
   if(key==='objective.investigation')return 'Compare the tally, inspect the tied parcel, then ask the person named on its tag.';
   if(key==='objective.morning')return 'Keep the night lights burning. Morning comes at 06:00.';
   return oldLabel.apply(this,arguments);
 };
 const oldToast = toast;
 toast = function () {
   const a = Array.from(arguments);
   if (typeof a[1] === 'string') a[1] = a[1].replace(/&#(\d{1,6});/g, (m, n) => {
     const v = +n; return v > 0 && v <= 0x10ffff && !(v >= 0xd800 && v <= 0xdfff) ? String.fromCodePoint(v) : m;
   });
   return oldToast.apply(this, a);
 };
 const st = document.createElement('style');
 st.textContent = 'body.buildFocus1189 #obj837,body.buildFocus1189 #qg837,body.buildFocus1189 #caption,body.buildFocus1189 #storyNav69{display:none!important}body.menuFocus1189 #obj837,body.menuFocus1189 #qg837,body.menuFocus1189 #caption,body.menuFocus1189 #ctx,body.menuFocus1189 #padHints,body.menuFocus1189 #gath119,body.menuFocus1189 #storyNav69{display:none!important}';
 document.head.appendChild(st);
 HH.on('render:before', function () { document.body.classList.toggle('menuFocus1189',!!inMenu);document.body.classList.toggle('buildFocus1189', !!(running && !inMenu && !CINE84.on && gp.on)); }, { id: 'codex1189/preview-focus', owner: 'codex', order: 1189 });
 nextStep70 = HH.host('nextStep70', nextStep70, 'nextStep70#codex1189');
 HH.on('nextStep70:filter', function (line,stage) {
   if ((stage||campaignStage70()) !== 'supper') return line;
   return 'Supper at 17:15. Meet Amara at the table; stock the night lights first.';
 }, { id: 'codex1189/compact-supper-guide', owner: 'codex', stage: 'nextStep70#codex1189' });
 HH.continuity1189 = { rebind: rebind1189 };
 rebind1189();
})();
/* ===================== [SCENE CONTINUITY v118.9] END ===================== */

/* ===================== [COMMUNITY FAMILIES v118.9] BEGIN ===================== */
/* owner codex. NPC family preferences follow lived communities; existing relationships and real mixing contexts remain valid. */
(function () {
 if (HH.communities1189) return;
 let familyPass = false;
 function community(e) {
   const p = e?.v?.p118?.people;
   if (p) return String(p);
   if (e?.v?.birthCommunity1189) return e.v.birthCommunity1189;
   const group = typeof groupOf112 === 'function' ? groupOf112(e) : null;
   if (e?.v?.native63 || group === 'originals') return 'keilan';
   return ['crew','settlers','soldiers','soldierFamily','prisoners','sexWorkers'].includes(group) ? 'castilian' : (group || 'unrecorded');
 }
 function sharedHome(a,b) {
   if (!a?.v?.home || !b?.v?.home) return false;
   if (a.v.home === b.v.home) return true;
   const x = propById(a.v.home), y = propById(b.v.home); if (!x || !y) return false;
   if (x.lot && x.lot === y.lot) return true;
   return VALE63.structures.some(h => !h.removed && [x,y].every(p => p.x >= h.x && p.x < h.x+h.W && p.z >= h.z && p.z < h.z+h.D));
 }
 function mixing(a,b, bond) {
   if (!a?.v || !b?.v || a === b) return null;
   const ai = familyId66(a), bi = familyId66(b);
   if (a.v.partner66 === bi || b.v.partner66 === ai || a.v.court66 === bi || b.v.court66 === ai) return 'existing relationship';
   if (community(a) === community(b)) return 'shared community';
   if (sharedHome(a,b)) return 'shared household';
   if (a.v.job?.pid && a.v.job.pid === b.v.job?.pid) return 'shared workplace or school';
   const av = a.v.visit66, bv = b.v.visit66;
   if (av?.pid && av.pid === bv?.pid && av.phase === 'inside' && bv.phase === 'inside') return 'shared public gathering';
   const A = city112()?.person(pid112(a))?.arrival, B = city112()?.person(pid112(b))?.arrival;
   const shipA = A?.ship || A?.shipId, shipB = B?.ship || B?.shipId;
   if (shipA && shipA === shipB) return 'shared voyage';
   if (bond >= 30) return 'established friendship';
   return null;
 }
 nrel = HH.host('nrel', nrel, 'nrel#communities1189');
 HH.on('nrel:filter', function (value,a,b) {
   return familyPass && !mixing(a,b,value) ? Math.min(-1,value) : value;
 }, { id: 'codex1189/family-community-preference', owner: 'codex', stage: 'nrel#communities1189' });
 const daily = townFamilyDaily66;
 townFamilyDaily66 = function () { const old = familyPass; familyPass = true; try { return daily.apply(this,arguments); } finally { familyPass = old; } };
 townBirths64 = HH.host('townBirths64', townBirths64, 'townBirths64#communities1189');
 HH.on('townBirths64:after', function () {
   for (const child of villagers()) {
     if ((child.v.age ?? 30) >= 1 || child.v.birthCommunity1189 || !child.v.parents66?.length) continue;
     const parents = child.v.parents66.map(q => familyPerson66(q.id)).filter(Boolean);
     if (!parents.length) continue;
     const groups = [...new Set(parents.map(community))];
     child.v.birthCommunity1189 = groups.join(' / ');
   }
 }, { id:'codex1189/npc-child-community',owner:'codex',stage:'townBirths64#communities1189' });
 HH.on('extSave:filter',function(d){if(d)d.communityFamilies1189=villagers().filter(e=>e.v.birthCommunity1189).map(e=>[familyId66(e),e.v.birthCommunity1189]);return d;},
   {id:'codex1189/community-save',owner:'codex'});
 HH.on('extLoad:after',function(d){for(const [id,c]of d?.communityFamilies1189||[]){const e=familyPerson66(id);if(e)e.v.birthCommunity1189=c;}},
   {id:'codex1189/community-load',owner:'codex',order:1201});
 HH.communities1189 = { community, mixing, sharedHome };
})();
/* ===================== [COMMUNITY FAMILIES v118.9] END ===================== */

/* ===================== [STEWS STAFFING v118.9] BEGIN ===================== */
/* owner codex. Nonsexual kitchen assignments, voluntary service staffing and consensual adult family status. */
(function () {
 if (HH.stews1189) return;
 let data = { placements: {}, credits: {}, checked: {} }, pending = null;
 const key = e => String(familyId66(e));
 const siteKey = p => [p.tid,p.x,p.y,p.z,p.rot].join(':');
 const siteRef = p => ({ x:p.x,y:p.y,z:p.z,rot:p.rot,lot:p.lot||0 });
 function site(ref) { return ref && props.find(p => p.tid === 'stews' && p.x === ref.x && p.y === ref.y && p.z === ref.z && p.rot === ref.rot) || null; }
 function managed(p) { const l = p?.lot && lotOf(p.lot); return !!(p?.tid === 'stews' && (!l || l.state === 'done') && (!l?.owner || l.owner === 'player' || l.owner === FAM.me)); }
 function holder(e) { return e && st116Hold(e); }
 function coerced(e,p) {
   const r = e && data.placements[key(e)], H = holder(e);
   return !!(r && !e.dead && st116Adult(e) && st116Female(e) && H?.held && !H.free && H.role === 'kitchen1189' && (!p || site(r.site) === p));
 }
 function roster(p) {
   const seen = new Set(), out = [];
   for (const e of villagers()) {
     if (e.dead || !st116Adult(e) || !e.v || seen.has(key(e))) continue;
     if (coerced(e,p) || e.v.job?.pid === p.id && e.v.job.k === 'hostess' && !e.v.job.coerced1189 && !e.hold63 && !e.carried63) { seen.add(key(e)); out.push(e); }
   }
   return out;
 }
 function rate(p) { const r = roster(p); return r.length ? r.reduce((n,e) => n + (coerced(e,p) ? .5 : 1),0) / r.length : 1; }
 function destination() {
   return props.filter(managed).filter(p => Math.hypot(P.x-p.cx,P.z-p.cz) < 3.2 && Math.abs(P.y-p.y) < 1.6)
     .sort((a,b)=>Math.hypot(P.x-a.cx,P.z-a.cz)-Math.hypot(P.x-b.cx,P.z-b.cz))[0] || null;
 }
 function canAssign(e,d,p) {
   return !!(st115Dark() && city112()?.canEnslave() !== false && managed(p) && e?.v && !e.dead && e._dyT === undefined && st116Adult(e) && st116Female(e) && e.v.name !== FAM.partner && d?.living63 && !d.consent63 && !d.custody63 && roster(p).filter(v=>v!==e&&coerced(v,p)).length<2);
 }
 function place(e,H) {
   if(e.carried63||CARRY63.task?.e===e||H?.out116)return;
   const r = data.placements[key(e)], p = r && site(r.site); if (!p) return;
   e.hidden=false; e.carried63=false; e.ko72=null; e.knT=0; e.brawl=null; e.flee=null;
   e.hold63 ||= {}; Object.assign(e.hold63,{left:1e9,custody:true,feet:true,hands116:'free',role:'kitchen1189',lead:false,tether:null});
   const s = r.stand;
   if (s && !accessColl63(s.x,s.y,s.z,e.def.w,e.def.h)) { e.x=s.x;e.y=s.y;e.z=s.z;e.vx=e.vy=e.vz=0; }
   e.v.job={k:'kitchen1189',pid:p.id,coerced1189:true};e.v.act='Kitchen and laundry work';e.working=gameHour()>=17&&gameHour()<21;
 }
 function assign(e,p) {
   if(roster(p).filter(v=>v!==e&&coerced(v,p)).length>=2)return false;
   let H = holder(e); const stand = {x:e.x,y:e.y,z:e.z};
   if (!H?.held) { st116Take(e,'house'); H=holder(e); } if (!H) return false;
   data.placements[key(e)]={name:e.v.name,site:siteRef(p),stand,day:dayCount};
   H.where='stews';H.role='kitchen1189';H.out116=false;
   place(e,H);e.v.privateWork66=false;
   registerAll112();
   st114Toast(e.v.name+' is assigned to kitchen and laundry work. No private services. Work rate: 50%.',6500);
   HH.run('stews:assigned',{who:st116Key(e),site:siteKey(p),coerced:true,productivity:.5});return true;
 }
 // The outer host marks this destination before the older home-arrival hook can commit a marriage.
 releaseLiving63=HH.host('releaseLiving63',releaseLiving63,'releaseLiving63#stews1189');
 HH.on('releaseLiving63:before',function(e,s,escaped){
   pending=null;const p=destination(),d=BODY63.carry;
   if (!escaped && BODY63.phase==='lower' && canAssign(e,d,p) && s && Math.hypot(s.x+.5-p.cx,s.z+.5-p.cz)<5) {
     pending={e,p,d,custody:d.custody63};d.custody63=true;
   }
 },{id:'codex1189/stews-drop-intent',owner:'codex',stage:'releaseLiving63#stews1189'});
 HH.on('releaseLiving63:after',function(e){const q=pending;pending=null;if(!q)return;q.d.custody63=q.custody;
   if(e===q.e&&!e.carried63&&!e.hidden&&!e.dead)assign(e,q.p);
 },{id:'codex1189/stews-drop-commit',owner:'codex',stage:'releaseLiving63#stews1189'});
 st116Place=HH.host('st116Place',st116Place,'st116Place#stews1189');
 HH.on('st116Place:gate',function(e,H){if(coerced(e)){place(e,H||holder(e));return false;}return true;},
   {id:'codex1189/stews-placement',owner:'codex',stage:'st116Place#stews1189'});
 const jobs=assignJobs;
 assignJobs=function(){try{return jobs.apply(this,arguments);}finally{for(const e of villagers())if(coerced(e))place(e,holder(e));}};
 function update() {
   for(const [id,r]of Object.entries(data.placements)){
     const e=villagers().find(v=>key(v)===id),p=site(r.site);
     if(e?.carried63){const H=holder(e);if(H){H.role=null;H.where='house';}e.v.job=null;delete data.placements[id];continue;}
     if(!e||!p||!coerced(e)) { if(e?.v?.job?.coerced1189)e.v.job=null;delete data.placements[id];continue; }
     if(!e.carried63&&!holder(e)?.out116)place(e,holder(e));
   }
 }
 // Captive support never grants service eligibility, bookings or pregnancy.
 privateWorker66=HH.host('privateWorker66',privateWorker66,'privateWorker66#stews1189');
 HH.on('privateWorker66:filter',function(ok,e){return coerced(e)?false:ok;},{id:'codex1189/coercion-is-not-consent',owner:'codex',stage:'privateWorker66#stews1189'});
 function pregnancy(e,random=Math.random) {
   if(!e?.v||!familyAdult66(e)||!st116Female(e)||e.v.age<18||e.v.age>=45||e.v.pendingBirth64||e.v.name===FAM.partner||dayCount-(e.v.lastBirth66??-100)<24)return false;
   const partner=familyPerson66(e.v.partner66);
   if(!partner||!familyAdult66(partner)||partner.v.partner66!==familyId66(e)||sexOf(partner)!=='m'||familyRelated66(e,partner))return false;
   const id=key(e);if(data.checked[id]===dayCount)return false;data.checked[id]=dayCount;
   if(random()>=.08)return false;
   return npcPregnancy66(e,familyParent66(partner),'family',1,e.v.home);
 }
 let scan=0;
 HH.on('tick:after',function(dt){scan-=dt||.016;if(scan>0)return;scan=.75;update();if(gameHour()<17||gameHour()>=21)return;
   const seen=new Set();for(const p of props.filter(managed))for(const e of roster(p))if(!seen.has(key(e))){seen.add(key(e));pregnancy(e);}
 },{id:'codex1189/stews-staffing-tick',owner:'codex',order:1193});
 function status(e){return e.v.pendingBirth64?'Pregnant · due in '+Math.max(0,e.v.pendingBirth64.due-dayCount)+' day(s)'+(e.v.pendingBirth64.parents66?.length===1?' · other parent unrecorded':''):'Not currently recorded as pregnant';}
 function panel(p){if(!managed(p))return false;const rows=roster(p);let html='<p>Voluntary service staff: 100% work rate. Captive kitchen and laundry support: 50%; no private services. Pregnancy is possible only through adult, consensual relationships, with at most one family check per day.</p>';
   html+=rows.length?rows.map(e=>'<div class="note"><b>'+htmlText67(e.v.name)+'</b><p>'+htmlText67((coerced(e,p)?'Kitchen and laundry only · 50% work rate':'Voluntary service staff · 100% work rate')+' · '+status(e))+'</p></div>').join(''):'<p>No staff assigned.</p>';
   return panel70('Stews staffing and pregnancy',html,[['stewsBack1189','Back',closePanel]]);
 }
 HH.on('actionsFor:filter',function(a){if(!Array.isArray(a))return a;const p=destination();if(!p)return a;
   const d=BODY63.carry,e=d?.living63?carryEntity63():null;if(canAssign(e,d,p)){
     const v=a.find(x=>/^(Put .* down|Set .* down and record marriage)$/.test(x.n||''));if(v)v.n='Set '+e.v.name+' down for kitchen work';
   }else if(!d&&!BODY63.phase)a.unshift({n:'Stews staffing and pregnancy',ic:'',fn:()=>panel(p)});
   return a;
 },{id:'codex1189/stews-interaction',owner:'codex',order:1194});
 HH.on('extSave:filter',function(d){if(d)d.stews1189={v:1,data,jobs:props.filter(managed).flatMap(p=>roster(p).filter(e=>!coerced(e,p)).map(e=>({id:key(e),site:siteRef(p)}))),people:villagers().filter(e=>e.v.pendingBirth64||coerced(e)).map(e=>({id:key(e),pregnancy:e.v.pendingBirth64||null}))};return d;},
   {id:'codex1189/stews-save',owner:'codex'});
 HH.on('extLoad:after',function(d){const s=d?.stews1189;data=s?.v===1?s.data:{placements:{},credits:{},checked:{}};
   for(const j of s?.jobs||[]){const e=villagers().find(e=>key(e)===j.id),p=site(j.site);if(e&&p&&!e.dead&&!e.hold63)e.v.job={k:'hostess',pid:p.id};}
   for(const q of s?.people||[]){const e=villagers().find(e=>key(e)===q.id);if(e&&q.pregnancy&&!e.v.pendingBirth64)e.v.pendingBirth64=q.pregnancy;}update();
 },{id:'codex1189/stews-load',owner:'codex',order:1200});
 HH.on('startGame:before',function(){data={placements:{},credits:{},checked:{}};pending=null;scan=0;},{id:'codex1189/stews-reset',owner:'codex'});
 setSlavery112=HH.host('setSlavery112',setSlavery112,'setSlavery112#stews1189');
 HH.on('setSlavery112:after',function(){if(city112()?.canEnslave()!==false)return;for(const e of villagers())if(coerced(e)){
   const H=holder(e);H.held=false;H.free=dayCount;H.role=null;e.hold63=null;e.v.job=null;delete data.placements[key(e)];
 }},{id:'codex1189/abolition-ends-coerced-work',owner:'codex',stage:'setSlavery112#stews1189'});
 HH.stews1189={roster,rate,panel,pregnancy,destination,coerced,state:()=>JSON.parse(JSON.stringify(data))};
})();
/* ===================== [STEWS STAFFING v118.9] END ===================== */

/* ===================== [STORY PATH RECOVERY v118.9] BEGIN ===================== */
/* owner codex. A moving carrier can still be stuck circling below the provision desk. Recover by walking, not teleporting. */
(function () {
 if (HH.casepath1189) return;
 let paths = new WeakMap(); const stats = { replans:0, completed:0, expanded:0 };
 const original = caseWalk70;
 function remaining(e,p){return Math.hypot(e.x-p.x-.5,e.z-p.z-.5,e.y-p.y);}
 function start(e,p,k) {
   stats.replans++;
   return { key:k, best:remaining(e,p), stalled:0, start:{x:e.x,z:e.z}, q:[{x:Math.floor(e.x),z:Math.floor(e.z),y:e.y,p:-1}], head:0, seen:new Set(), route:null, failed:0 };
 }
 function expand(e,p,s) {
   let goal=-1;
   for(let n=0;n<32&&s.head<s.q.length&&s.head<6000;n++,s.head++){
     const a=s.q[s.head];stats.expanded++;
     if(Math.hypot(a.x-p.x,a.z-p.z)<1.7&&Math.abs(a.y-p.y)<1.9){goal=s.head;break;}
     for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){
       const x=a.x+dx,z=a.z+dz,key=x+z*SX;
       if(x<1||z<1||x>=SX-1||z>=SZ-1||s.seen.has(key)||Math.hypot(x-s.start.x,z-s.start.z)>75)continue;
       s.seen.add(key);
       let step=traversalStep111(e,a.y,x+.5,z+.5,{distance:1,up:1.1,drop:1.1});
       if(!step.ok&&step.reason==='voxel'){
         const q=accessStand63(x,z,a.y);if(q&&Math.abs(q.y-a.y)<1.1&&!accessColl63(q.x,q.y,q.z,e.def.w,e.def.h))step={ok:true,y:q.y};
       }
       if(step.ok)s.q.push({x,z,y:step.y,p:s.head});
     }
   }
   if(goal>=0){const r=[];for(let i=goal;i>0;i=s.q[i].p)r.push({x:s.q[i].x+.5,z:s.q[i].z+.5,y:s.q[i].y});s.route=r.reverse();s.best=remaining(e,p);s.stalled=0;}
   else if(s.head>=s.q.length||s.head>=6000)s.failed=6;
 }
 caseWalk70=function(e,p,k,dt){
   if(!e||!p)return original.apply(this,arguments);
   let s=paths.get(e);const target=k+':'+p.x+':'+p.y+':'+p.z;
   if(!s||s.key!==target){s=start(e,p,target);paths.set(e,s);}
   if(Math.hypot(e.x-p.x-.5,e.z-p.z-.5)<1.8&&Math.abs(e.y-p.y)<1.9){paths.delete(e);e.dirx=e.dirz=e.wantSp=0;stats.completed++;return true;}
   if(s.q){
     if(s.failed){s.failed-=dt;if(s.failed<=0)paths.delete(e);e.dirx=e.dirz=e.wantSp=0;return false;}
     if(!s.route)expand(e,p,s);
     if(s.route){while(s.route.length&&Math.hypot(e.x-s.route[0].x,e.z-s.route[0].z)<.28){s.route.shift();s.bestWaypoint=Infinity;s.stalled=0;}
       const next=s.route[0];if(!next){paths.delete(e);e.dirx=e.dirz=e.wantSp=0;return false;}
       const d=Math.hypot(e.x-next.x,e.z-next.z);if((s.bestWaypoint??Infinity)-d>.03){s.bestWaypoint=d;s.stalled=0;}else s.stalled+=dt;
       if(s.stalled>10){paths.set(e,start(e,p,target));e.dirx=e.dirz=e.wantSp=0;return false;}
       e.v.path=null;e.v.gk=null;steer(e,next.x,next.z,Math.min(2,e.def.sp||2),dt);return false;
     }
     e.dirx=e.dirz=e.wantSp=0;return false;
   }
   const result=original.apply(this,arguments),d=remaining(e,p);
   if(result&&Math.abs(e.y-p.y)<1.9){paths.delete(e);return result;}
   if(s.best-d>.3){s.best=d;s.stalled=0;}else s.stalled+=dt;
   if(s.stalled>6)paths.set(e,start(e,p,target));
   return false;
 };
 HH.on('startGame:before',function(){paths=new WeakMap();},{id:'codex1189/case-path-reset',owner:'codex'});
 HH.casepath1189={stats:()=>({...stats})};
})();
/* ===================== [STORY PATH RECOVERY v118.9] END ===================== */

/* ===================== [CONSTRUCTION COST v118.9] BEGIN ===================== */
/* owner codex. Walk-mode service placement must pay the coin price displayed by the Build Book. */
(function () {
 if(HH.construction1189)return;
 let purchase=null;
 function fee(){return gp.on&&gp.kind==='prop'&&!bbFree113()?Math.max(0,PROP_TYPES[gp.key]?.coin||0):0;}
 updateGP=HH.host('updateGP',updateGP,'updateGP#construction1189');
 HH.on('updateGP:after',function(){const n=fee();if(gp.ok&&n>bbPurse113()){gp.ok=false;gp.msg='Needs '+n+' coins';updGbar();}},
   {id:'codex1189/preview-real-coin-cost',owner:'codex',stage:'updateGP#construction1189'});
 gpPlace=HH.host('gpPlace',gpPlace,'gpPlace#construction1189');
 HH.on('gpPlace:gate',function(){purchase=null;const n=fee();if(!n||!gp.ok)return true;
   if(n>bbPurse113()){toast('build1189','You need '+n+' coins for this service.',3000);return false;}
   purchase={n,count:props.length,key:gp.key};return true;
 },{id:'codex1189/service-coin-affordability',owner:'codex',stage:'gpPlace#construction1189'});
 HH.on('gpPlace:after',function(){const p=purchase;purchase=null;if(!p||props.length<=p.count||!props.slice(p.count).some(x=>x.tid===p.key))return;
   const shared=Math.min(p.n,Math.max(0,town.coin||0));town.coin-=shared;law.purse-=p.n-shared;ledger('construction',p.n);
 },{id:'codex1189/pay-once-for-service',owner:'codex',stage:'gpPlace#construction1189'});
 HH.construction1189={active:true};
})();
/* ===================== [CONSTRUCTION COST v118.9] END ===================== */

/* ===================== [HUMAN GROUND v118.9] BEGIN ===================== */
/* owner codex. Free humanoids can also be restored a fraction below the smooth terrain, with zero velocity but no ground flag. */
(function () {
 if(HH.humanGround1189)return;
 let repaired=0;
 moveBody=HH.host('moveBody',moveBody,'moveBody#humanGround1189');
 HH.on('moveBody:before',function(e,dx,dy,dz,hw,h){
   if(e===P||!e?.v||!['villager','reeve'].includes(e.type)||e.dead||e.hidden||e.carried63||e.hold63||e.v.inside||e.v.sleeping||e.inWater||e.riding||e.flying||dy>0||(e.vy||0)>0||body106Recovering(e)||e._dyT!==undefined||CINE84.on)return;
   const y=terrainSupport111(e.x,e.z,hw);if(y==null||y-e.y<.00002||y-e.y>1.5)return;
   if(!bodyBlocked111(e.x,e.y,e.z,hw,h,true)||bodyBlocked111(e.x,y+WALK111.skin,e.z,hw,h,true))return;
   e.y=y+WALK111.skin;e.vy=0;e.onGround=true;repaired++;
 },{id:'codex1189/free-humanoid-ground-recovery',owner:'codex',stage:'moveBody#humanGround1189'});
 // The legacy wall-top rescue mistook a valid hillside beside the built village for a roof and repeatedly moved walkers downhill.
 wallRescue105=HH.host('wallRescue105',wallRescue105,'wallRescue105#humanGround1189');
 HH.on('wallRescue105:gate',function(e){
   const y=terrainSupport111(e.x,e.z,e.def.w);
   return !(y!==null&&e.y>=y-.02&&e.y-y<1.5&&!bodyBlocked111(e.x,e.y,e.z,e.def.w,e.def.h,true));
 },{id:'codex1189/hillside-is-not-a-wall',owner:'codex',stage:'wallRescue105#humanGround1189'});
 HH.humanGround1189={stats:()=>({repaired})};
})();
