/* =====================================================================================================================
   055zzzzzzzzz3 MUSEUM16 (HH.museum16): the museum of 2026 behind the time cave. NOT FINISHED, not in the game (source/unfinished/README.md).
   What: Jessie's building, to measure from the plan sheets A-01 to A-03: the sea porch she comes out on, the glass doors where the cave was, the arrival balcony, the court
   three floors high, the stair, the galleries. She walks it in her own body, up and down, and nothing takes her from the cave straight into the hall.
   Why: Jessie, 2 Jan 2027: "Begin making this museum for the time cave"; "I want you to actually start building the building based off of everything that I sent you";
   "I want the whole building to look amazing and realistic"; "the porch that you walk into when you walk through the time cave is still going to be there, obviously updated ...
   But when you turn back around, the time cave is gone and you have to walk to the museum." The scripts: U32 Please Do Not Touch, U33 1217. All of it: docs/MUSEUM.md.
   How: one more time of the caves (TC112.vis with era 'museum'), so every other part of the game that stands aside for a vision stands aside here too. The building, its light (worked out
   once in Blender's Cycles: sun, sky, lamps and what the walls throw at each other) and what is solid come from museum/ (tools/museum). Here: drawing, glass, doors, walking.
   Frame rules: one file of points (2 MB) and two pictures of light; faces grouped by place and surface, what is out of sight is not drawn; no new objects in a picture; the floor mirrors by drawing the
   building once more into a small picture, and not at all on phones. Loaded when she comes near, put away when she leaves.
   Research: docs/research/MUSEUM-2026.md.
   ===================================================================================================================== */
const MUSEUM16 = (() => {
  'use strict';
  const M = { on: true, err: null, ready: false, loading: null, root: 'museum/', J: null, st: null, draws: 0, ms: 0, third: false, mirror: null, EV: 1.0, dbg: {} };
  const { abs, min, max, sin, cos, hypot, floor, PI } = Math, small = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };
  /* where the building stands in the island's own measures: far above it, so that nothing that asks for the ground finds any */
  const O = [100, 400, 100];

  /* ---------------------------------------------------------------- shaders */
  const TONE = `
vec3 tone(vec3 c){c*=uEV;c=max(vec3(0.),c-.0015);vec3 x=(c*(c*2.43+.03))/(c*(c*2.30+.66)+.13);return pow(clamp(x,0.,1.),vec3(1./2.2));}`;
  /* what is outside: the game's own island in 2026 (tools/museum/outside.py), photographed once towards the sea from the porch and once towards the street from the city doors, and the sky by itself.
     outside(): what lies in a direction, for reflections. Through the windows the two pictures lie over the real shape of the land (OVER), so near and far move against each other as she walks */
  const OUT = `
uniform sampler2D uPS,uPN,uSS,uSN,uSky;uniform float uOutOn;
vec2 seen(vec3 d,float s){return vec2(.5+atan(-s*d.x,s*d.z)/4.1887902,(.5759587-asin(clamp(d.y,-1.,1.)))/1.6580628);}
vec3 heaven(vec3 d){vec3 c=texture2D(uSky,vec2(.5+atan(-d.x,d.z)/6.2831853,(1.5707963-asin(clamp(d.y,-.17,1.)))/1.7453293)).rgb;return c*c*1.6;}
vec3 outside(vec3 d){if(uOutOn<.5)return mix(vec3(.10,.26,.36),vec3(.36,.55,.82),smoothstep(-.02,.05,d.y));vec3 c=heaven(d);float s=d.z>0.?1.:-1.;vec2 q=seen(d,s);if(q.y>0.&&q.y<1.){vec3 p=s>0.?texture2D(uPS,q).rgb:texture2D(uPN,q).rgb;c=mix(c,p*p*1.6,s>0.?texture2D(uSS,q).r:texture2D(uSN,q).r);}return c;}`;
  const VSO = `precision highp float;attribute vec3 aPos;uniform mat4 uVP;uniform float uUnit;varying vec3 vP;void main(){vP=aPos*uUnit;gl_Position=uVP*vec4(vP,1.);}`;
  const FSO = `precision highp float;varying vec3 vP;uniform vec3 uEye;uniform float uSide,uEV;uniform sampler2D uPic,uSol;${TONE}
void main(){vec3 d=normalize(vP-uEye);vec2 q=vec2(.5+atan(-uSide*d.x,uSide*d.z)/4.1887902,(.5759587-asin(clamp(d.y,-1.,1.)))/1.6580628);if(q.y<0.||texture2D(uSol,q).r<.5)discard;vec3 c=texture2D(uPic,q,-.5).rgb;gl_FragColor=vec4(tone(c*c*1.6),1.);}`;
  const VS = `precision highp float;
attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aLM,aUV;attribute vec4 aVC;uniform mat4 uVP;uniform vec3 uOff;uniform float uUnit;
varying vec3 vP,vN,vC;varying vec2 vL,vW,vU;
void main(){vec3 p=aPos*uUnit+uOff;vP=p;vN=aNor;vL=aLM;vC=aVC.rgb;vU=aUV;vec3 n=aNor;vW=abs(n.y)>.7?vec2(p.x,-p.z):vec2(p.x-p.z,p.y);gl_Position=uVP*vec4(p,1.);}`;
  const FS = `#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vP,vN,vC;varying vec2 vL,vW,vU;uniform float uVL,uTwo;
uniform sampler2D uLight,uCol,uNor,uGloss,uGrain,uGrainN,uMir;uniform samplerCube uEnv;uniform vec3 uCam,uTint,uBox0,uBox1,uProbe;uniform vec4 uMat;uniform vec3 uHas;uniform float uRange,uEV,uMirOn,uMirY,uOwn,uEmit,uEnvK;uniform vec2 uScr;
${TONE}
void main(){
 vec3 N=normalize(vN),V=uCam-vP;float dist=length(V);V/=dist;if(uTwo>.5&&dot(N,V)<0.)N=-N;float near=1.-smoothstep(3.,9.,dist);
 vec3 T,B;if(abs(N.y)>.7){T=vec3(1.,0.,0.);B=vec3(0.,0.,-1.);}else{float s=(N.z+N.x)>0.?1.:-1.;T=normalize(vec3(N.z,0.,-N.x))*sign(N.z+N.x+1e-4);B=vec3(0.,1.,0.);}
 vec2 w=vW/uMat.w;vec3 alb=uTint;float gloss=1.-uMat.x;
 if(uHas.x>.5)alb*=texture2D(uCol,w).rgb*2.;
 if(uOwn>.5){vec4 o=texture2D(uCol,vU);alb=o.rgb*o.rgb;}
 vec3 nt=vec3(0.,0.,1.);
 if(uHas.y>.5){nt=texture2D(uNor,w).xyz*2.-1.;}
 if(uHas.z>.5){vec2 g=vW/.6;vec3 gc=texture2D(uGrain,g).rgb*2.;alb*=mix(vec3(1.),gc,near*.85);vec3 gn=texture2D(uGrainN,g).xyz*2.-1.;nt.xy+=gn.xy*near*.7;}
 float gm=1.;if(uHas.y>.5)gm=texture2D(uGloss,w).r;
 vec3 n=normalize(N+(T*nt.x+B*nt.y)*uMat.z);
 vec3 l=uVL>.5?vC:texture2D(uLight,vL).rgb;l=l*l*uRange;
 /* the grain catches the light of the strongest side: a small turn of the face makes it lighter or darker */
 l*=1.+dot(n-N,normalize(vec3(.45,.55,.7)))*1.4;
 float nv=max(dot(n,V),0.);vec3 R=reflect(-V,n);float metal=uMat.y;
 float lum=dot(l,vec3(.3,.6,.1));
 vec3 env;float rough=uHas.y>.5&&uMat.x<.3?1.-gm:uMat.x;
 if(uMirOn>.5&&N.y>.7&&abs(vP.y-uMirY)<.03){vec2 q=gl_FragCoord.xy/uScr;q+=(n.xz-N.xz)*.012;float b=rough*6.;env=texture2D(uMir,q,b).rgb*.5+texture2D(uMir,q+vec2(0.,.004+rough*.02),b+1.).rgb*.3+texture2D(uMir,q-vec2(0.,.004+rough*.02),b+1.).rgb*.2;env=env*env*3.;}
 else{vec3 a=(uBox0-vP)/R,c=(uBox1-vP)/R,m=max(a,c);float t=min(min(m.x,m.y),m.z);vec3 q=vP+R*max(t,0.)-uProbe;env=textureCube(uEnv,q,rough*6.).rgb;env=env*env*3.*mix(1.,smoothstep(0.,.12,lum),.7)*uEnvK;}
 vec3 F0=mix(vec3(.045),alb,metal),F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
 vec3 c=alb*(1.-metal)*l*(1.-F)+env*F*mix(1.-rough*.75,1.,metal);
 if(metal>.5)c+=alb*l*.25;
 c+=uTint*uEmit;
 gl_FragColor=vec4(tone(c),1.);}`;
  /* the same building, plain, for the mirror in the floor and the reflections: root of its light, no gloss */
  const FSP = `precision highp float;varying vec3 vP,vN,vC;varying vec2 vL,vW,vU;uniform sampler2D uLight,uCol;uniform float uVL;uniform vec3 uTint;uniform vec4 uMat;uniform vec3 uHas;uniform float uRange,uOwn,uEmit,uClipY,uClipS;
void main(){if((vP.y-uClipY)*uClipS<0.)discard;vec3 a=uTint;if(uHas.x>.5)a*=texture2D(uCol,vW/uMat.w).rgb*2.;if(uOwn>.5){vec3 o=texture2D(uCol,vU).rgb;a=o*o;}vec3 l=uVL>.5?vC:texture2D(uLight,vL).rgb;l=l*l*uRange;gl_FragColor=vec4(sqrt((a*l*(1.-uMat.y*.4)+uTint*uEmit)/3.),1.);}`;
  const VSQ = `attribute vec2 aQ;varying vec2 vQ;void main(){vQ=aQ;gl_Position=vec4(aQ,.99999,1.);}`;
  const FSQ = `precision highp float;varying vec2 vQ;uniform vec3 uF,uR,uU;uniform vec2 uTan;uniform float uEV,uPlain;${TONE}${OUT}
void main(){vec3 d=normalize(uF+uR*vQ.x*uTan.x+uU*vQ.y*uTan.y);vec3 c=uPlain>.5||uOutOn<.5?outside(d):heaven(d);gl_FragColor=vec4(uPlain>.5?sqrt(c/3.):tone(c),1.);}`;
  const VSG = `precision highp float;attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUV;uniform mat4 uVP;uniform vec3 uOff;varying vec3 vP,vN;varying vec2 vU;void main(){vec3 p=aPos+uOff;vP=p;vN=aNor;vU=aUV;gl_Position=uVP*vec4(p,1.);}`;
  const FSG = `precision highp float;varying vec3 vP,vN;varying vec2 vU;uniform samplerCube uEnv;uniform sampler2D uMir;uniform vec3 uCam,uBox0,uBox1,uProbe;uniform vec4 uGl;uniform float uEV,uMirOn;uniform vec2 uScr;${TONE}${OUT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.001),F=.04+.96*pow(1.-nv,5.);F=min(1.,F*1.75);vec3 R=reflect(-V,N),c;
 if(uMirOn>.5){vec2 q=gl_FragCoord.xy/uScr;c=texture2D(uMir,q).rgb;c=c*c*3.;F=max(F,.11);}
 else{bool open=vP.z>uBox1.z-.01?R.z>0.:vP.z<uBox0.z+.01?R.z<0.:vP.x>uBox1.x-.01?R.x>0.:vP.x<uBox0.x+.01?R.x<0.:false;
  if(open)c=outside(R);else{vec3 a=(uBox0-vP)/R,b=(uBox1-vP)/R,m=max(a,b);float t=min(min(m.x,m.y),m.z);c=textureCube(uEnv,vP+R*max(t,0.)-uProbe).rgb;c=c*c*3.;}}
 /* the edge of a pane is green, and lights up */
 vec2 e=min(vU,uGl.zw-vU);float ed=1.-smoothstep(0.,.006+length(uCam-vP)*.0012,min(e.x,e.y));
 vec3 t=tone(c*F);float keep=uGl.x*(1.-F);keep=mix(keep,keep*.72,ed*uGl.y);gl_FragColor=vec4(t+vec3(.10,.17,.15)*ed*uGl.y*.5,keep);}`;

  const prog = (k, vs, fs) => { let p = M['p' + k]; if (!p) { gl.getExtension('OES_standard_derivatives'); p = M['p' + k] = mkProg(vs, fs); } return p; };
  const U = (p, n) => { const c = p.at16 || (p.at16 = {}); return n in c ? c[n] : (c[n] = gl.getUniformLocation(p.p, n)); };

  /* ---------------------------------------------------------------- loading: asked for while the cave's white light holds, or when she comes near the cave */
  const wait = () => new Promise(r => setTimeout(r, 0));
  function texture(im, { clamp = false, mip = true, grey = false } = {}) {
    const pu = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const pt = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); const f = grey ? gl.LUMINANCE : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, im); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const w = clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a && mip) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, small() ? 2 : 8); gl.bindTexture(gl.TEXTURE_2D, pt); gl.activeTexture(pu); return t; }
  const pic = u => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = () => n(Error(u + ' did not load')); i.src = M.root + u + (M.fresh || ''); });
  M.load = () => M.loading || (M.loading = (async () => {
    try {
      const get = async u => { const r = await fetch(M.root + u + (M.fresh || '')); if (!r.ok) throw Error(u + ' ' + r.status); return r; }, k = small() ? '-1k' : '';
      const [J, bin, air] = await Promise.all([get('museum.json').then(r => r.json()), get('museum.bin').then(r => r.arrayBuffer()), get('air.bin').then(r => r.arrayBuffer())]);
      const n = J.points * 20, eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING); M.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, M.vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bin, 0, n), gl.STATIC_DRAW); M.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(bin, n), gl.STATIC_DRAW);
      panes(J); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bindBuffer(gl.ARRAY_BUFFER, ab);
      M.T = { light: [] }; const put = async (name, u, o) => { const im = await pic(u); await wait(); M.T[name] = texture(im, o); };
      await Promise.all(['hall', 'floor'].map(async (s, i) => { const im = await pic('light-' + s + k + '.jpg'); await wait(); M.T.light[i] = texture(im, { clamp: true, mip: false }); }));
      for (const s of ['stone', 'flute', 'floor', 'porch', 'grain', 'walnut']) { await put(s, s + '-col.jpg'); if (s !== 'walnut') await put(s + 'N', s + '-nor.jpg'); if (s !== 'walnut' && s !== 'grain') await put(s + 'G', s + '-gloss.jpg'); await wait(); }
      for (const s of ['dress', 'things', 'signs', 'books']) { await put(s, s + k + '.jpg', { clamp: true }); await wait(); }
      try { const [OJ, ob2] = await Promise.all([get('outer.json').then(r => r.json()), get('outer.bin').then(r => r.arrayBuffer())]), n2 = OJ.points * 8, e2 = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), a2 = gl.getParameter(gl.ARRAY_BUFFER_BINDING); OJ.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, OJ.vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(ob2, 0, n2), gl.STATIC_DRAW); OJ.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, OJ.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(ob2, n2), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e2); gl.bindBuffer(gl.ARRAY_BUFFER, a2);
        for (const q of ['s', 'n']) { await put('out' + q, 'out-' + q + k + '.jpg', { clamp: true }); await wait(); await put('sol' + q, 'out-' + q + '-solid' + k + '.png', { clamp: true, grey: true }); await wait(); } await put('sky', 'sky.jpg', { clamp: true, mip: false }); M.outer = OJ; } catch (e) { M.outErr = String(e); }
      M.air = new Uint8Array(air); M.J = J; solids(J); M.ready = true;
    } catch (e) { M.err = String(e && e.stack || e).slice(0, 500); console.warn('museum:', M.err); }
    return M.ready; })());

  /* the glass, one list for each kind: place, which way it looks, its own measure */
  function panes(J) { const A = [[], [], [], []]; M.G = [];
    for (const g of J.glass) { const a = g.slice(2, 5), b = g.slice(5, 8), c = g.slice(8, 11), d = g.slice(11, 14), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], w = hypot(...u), h = hypot(...v), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n) || 1; A[g[0]].push([a, b, c, d, n.map(q => q / l), w, h]); }
    /* panes of one size together: the size is handed over once for each */
    for (let k = 0; k < 4; k++) { const by = new Map(); for (const q of A[k]) { const s = q[5].toFixed(2) + 'x' + q[6].toFixed(2); (by.get(s) || by.set(s, []).get(s)).push(q); }
      for (const L of by.values()) { const f = new Float32Array(L.length * 6 * 8); let o = 0; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const [a, b, c, d, n, w, h] of L) for (const [p, s, t] of [[a, 0, 0], [b, w, 0], [c, w, h], [a, 0, 0], [c, w, h], [d, 0, h]]) { f.set(p, o); f.set(n, o + 3); f[o + 6] = s; f[o + 7] = t; o += 8; for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p[i]); hi[i] = max(hi[i], p[i]); } }
        const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); M.G.push({ k, vb, n: o / 8, w: L[0][5], h: L[0][6], lo, hi }); } }
    /* one leaf of a sliding door, drawn where it is */
    const f = new Float32Array(48); M.leafF = f; M.leaf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, M.leaf); gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW); }

  /* ---------------------------------------------------------------- what is solid, and what she stands on */
  const CELL = 2, MID = small() ? 2 : 16, FAR = small() ? 20 : 90; let GR = null;
  function solids(J) { GR = new Map(); J.solids.forEach((s, i) => { for (let a = floor((s[0] - .4) / CELL); a <= floor((s[3] + .4) / CELL); a++) for (let b = floor((s[1] - .4) / CELL); b <= floor((s[4] + .4) / CELL); b++) { const k = a * 1000 + b; (GR.get(k) || GR.set(k, []).get(k)).push(i); } });
    M.doors = ['doors', 'street'].map(n => ({ n, ...J.places[n], open: 0 })); }
  /* in the plan's measures: x, y (north), z (up) */
  M.stand = (x, y, z) => { let best = -99; const J = M.J, up = z + .42; for (const f of J.floors) if (x >= f[0] && x <= f[2] && y >= f[1] && y <= f[3] && f[4] <= up && f[4] > best) best = f[4];
    for (const r of J.ramps) if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) { const t = (y - r[1]) / (r[3] - r[1]), h = r[4] + (r[5] - r[4]) * t; if (h <= up + .1 && h > best) best = h; } return best; };
  M.hit = (x, y, z, r) => { const L = GR.get(floor(x / CELL) * 1000 + floor(y / CELL)); if (L) for (const i of L) { const s = M.J.solids[i]; if (x > s[0] - r && x < s[3] + r && y > s[1] - r && y < s[4] + r && z + 1.6 > s[2] && z + .3 < s[5]) return true; }
    for (const d of M.doors) if (abs(y - d.y) < r + .06 && abs(z - d.z) < 2 && abs(x - d.x) < d.w + .1 && abs(x - d.x) > d.open * d.w - r) return true; return false; };

  /* ---------------------------------------------------------------- the visit */
  M.enter = (at) => { if (!M.ready || TC112.vis) return false; const s = M.J.places.start, p = at || [s.x, s.y, s.z], c = TC112.caves[0] || { mx: P.x, mz: P.z, dx: 0, dz: 1, yaw: 0, kF: 0 };
    TC112.vis = { c, era: 'museum', t0: performance.now(), px: P.x, py: P.y, pz: P.z, show: false, built: false, cam: { x: 0, y: 0, z: 0, yaw: 0 }, seed: 1, n: 0, hold: false };
    M.st = { x: p[0], y: p[1], z: p[2], eye: p[2] + 1.56, walked: 0, sp: 0, last: performance.now(), t: 0, seen: 0, back: { yaw: P.yaw, pitch: P.pitch } }; P.yaw = p.length > 3 ? p[3] : PI; P.pitch = p.length > 4 ? p[4] : -.03; const v = TC112.vis; v.vy = P.yaw; v.vp = P.pitch; return true; };
  M.leave = () => { const b = M.st && M.st.back; M.st = null; if (TC112.vis && TC112.vis.era === 'museum') tcStop112(); if (b) { P.yaw = b.yaw; P.pitch = b.pitch; } };
  function tick(v) { const now = performance.now(), A = M.st; if (!A) { tcStop112(); return; } let dt = min(.05, (now - A.last) / 1000); A.last = now; P.x = v.px; P.y = v.py; P.z = v.pz; P.vx = P.vy = P.vz = 0;
    if (!running || paused || inMenu) return; A.t += dt;
    if (!v.show) { v.show = v.built = true; try { tcHum112(0); } catch (_) {} }
    if (v.vy !== undefined && (abs(P.pitch - v.vp) > .3 || abs(Math.atan2(sin(P.yaw - v.vy), cos(P.yaw - v.vy))) > .45)) { P.yaw = v.vy; P.pitch = v.vp; }
    const [kx, kz] = kbMove(); let ix = (inp.mx || 0) + kx, iz = (inp.mz || 0) + kz; const mag = hypot(ix, iz); if (mag > 1) { ix /= mag; iz /= mag; }
    const want = mag > .05 ? (P.sprint ? 4.3 : 1.75) * min(1, mag) : 0; A.sp += (want - A.sp) * min(1, dt * 9);
    if (A.sp > .02) { if (mag > .05) { const sy = sin(P.yaw), cy = cos(P.yaw), wx = -sy * iz + cy * ix, wz = -cy * iz - sy * ix, l = hypot(wx, wz) || 1; A.dx = wx / l; A.dy = -wz / l; }
      const q = A.sp * dt, nx = A.x + (A.dx || 0) * q, ny = A.y + (A.dy || 0) * q, R = .27, can = (x, y) => { if (M.hit(x, y, A.z, R)) return false; const g = M.stand(x, y, A.z); return g > A.z - .6; };
      const ox = A.x, oy = A.y; if (can(nx, ny)) { A.x = nx; A.y = ny; } else if (can(nx, A.y)) A.x = nx; else if (can(A.x, ny)) A.y = ny; A.walked += hypot(A.x - ox, A.y - oy); }
    const g = M.stand(A.x, A.y, A.z); if (g > -50) A.z += (g - A.z) * min(1, dt * 14);
    A.eye = A.z + 1.56 + sin(A.walked * 4.4) * .012 * min(1, A.sp);
    for (const d of M.doors) { const near = abs(A.z - d.z) < 1 && hypot((A.x - d.x) * .6, A.y - d.y) < 2.5, was = d.open; d.open = max(0, min(1, d.open + (near ? dt * 1.15 : -dt * .75))); if (d.n === 'street') d.open = 0; }
    v.vy = P.yaw; v.vp = P.pitch; v.cam.x = O[0] + A.x; v.cam.y = O[1] + A.eye; v.cam.z = O[2] - A.y; tcOverlay112(A.t < 1.1 ? 1 - A.t / 1.1 : 0); }

  /* ---------------------------------------------------------------- drawing */
  const B0 = [0, 0, 0], B1 = [0, 0, 0], PR = [0, 0, 0], mvp = new Float32Array(16), mp = new Float32Array(16), mv = new Float32Array(16), F6 = new Float32Array(24), CAM = [0, 0, 0];
  function frus(m) { for (let i = 0; i < 6; i++) { const r = i >> 1, s = i & 1 ? -1 : 1, a = m[3] + s * m[r], b = m[7] + s * m[4 + r], c = m[11] + s * m[8 + r], d = m[15] + s * m[12 + r], l = hypot(a, b, c) || 1; F6[i * 4] = a / l; F6[i * 4 + 1] = b / l; F6[i * 4 + 2] = c / l; F6[i * 4 + 3] = d / l; } }
  const inside = (x0, y0, z0, x1, y1, z1) => { for (let i = 0; i < 24; i += 4) { const a = F6[i], b = F6[i + 1], c = F6[i + 2]; if (a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + F6[i + 3] < 0) return false; } return true; };
  const tex = (u, t, k) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(k || gl.TEXTURE_2D, t); };
  /* the faces themselves. plain: for the mirror and the reflections; lo: only what lies above (or below) a height */
  const AT = [];
  function faces(plain, clip, side) { const J = M.J, p = plain ? prog('P', VS, FSP) : prog('F', VS, FS), a = p.a; gl.useProgram(p.p); AT.length = 0; for (const k in a) if (a[k] >= 0) AT.push(a[k]); enableAttrs(...AT); gl.bindBuffer(gl.ARRAY_BUFFER, M.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.ib);
    gl.uniformMatrix4fv(U(p, 'uVP'), false, mvp); gl.uniform1f(U(p, 'uRange'), J.range); gl.uniform1i(U(p, 'uLight'), 0); gl.uniform1i(U(p, 'uCol'), 1);
    if (plain) { gl.uniform1f(U(p, 'uClipY'), clip); gl.uniform1f(U(p, 'uClipS'), side); }
    else { gl.uniform1i(U(p, 'uNor'), 2); gl.uniform1i(U(p, 'uGloss'), 3); gl.uniform1i(U(p, 'uGrain'), 4); gl.uniform1i(U(p, 'uGrainN'), 5); gl.uniform1i(U(p, 'uMir'), 6); gl.uniform1i(U(p, 'uEnv'), 7); gl.uniform3fv(U(p, 'uCam'), CAM); gl.uniform1f(U(p, 'uEV'), M.EV); gl.uniform1f(U(p, 'uMirOn'), M.mirror && M.mirror.on === 1 ? 1 : 0); gl.uniform1f(U(p, 'uMirY'), M.mirror ? M.mirror.y : 0); gl.uniform2f(U(p, 'uScr'), cv.width, cv.height); gl.uniform1f(U(p, 'uEnvK'), 1); box(p); tex(4, M.T.grain); tex(5, M.T.grainN); tex(6, M.mirror ? M.mirror.t : M.T.grain); tex(7, M.env ? M.env.t : null, gl.TEXTURE_CUBE_MAP); }
    let mat = '', sh = -1, n = 0;
    for (const g of J.groups) { const b = g.b; if (!inside(b[0], b[1], b[2], b[3], b[4], b[5])) continue; if (plain && (side > 0 ? b[4] < clip : b[1] > clip)) continue;
      if (g.vl) { if (sh !== 9) { gl.uniform1f(U(p, 'uVL'), 1); sh = 9; } } else if (g.s !== sh) { tex(0, M.T.light[g.s]); gl.uniform1f(U(p, 'uVL'), 0); sh = g.s; }
      /* how far away it is says how many of its triangles are worth drawing */
      const dx = max(b[0] - CAM[0], 0, CAM[0] - b[3]), dy = max(b[1] - CAM[1], 0, CAM[1] - b[4]), dz = max(b[2] - CAM[2], 0, CAM[2] - b[5]), ds = dx * dx + dy * dy + dz * dz, lod = !g.far ? null : plain || ds > FAR ? g.far : ds > MID ? g.mid : null; if (plain && ds > 900 && g.n < 3000 && g.vl) continue; if (g.vl && ds > 1600) continue;
      if (g.m !== mat) { mat = g.m; const q = J.mats[mat] || J.mats.plaster, T = q.tex && M.T[q.tex], own = q.own && M.T[q.own]; gl.uniform3f(U(p, 'uTint'), q.c[0], q.c[1], q.c[2]); gl.uniform4f(U(p, 'uMat'), q.r, q.metal, q.tex && M.T[q.tex + 'N'] ? (mat === 'floor' ? .12 : .8) : .5, q.m || 1); gl.uniform1f(U(p, 'uOwn'), own ? 1 : 0); gl.uniform1f(U(p, 'uEmit'), q.emit || 0); if (!plain) gl.uniform1f(U(p, 'uTwo'), mat === 'leaf' ? 1 : 0);
        const stone = mat === 'stone' || mat === 'flute' || mat === 'tread' || mat === 'porch'; gl.uniform3f(U(p, 'uHas'), T ? 1 : 0, T && M.T[q.tex + 'N'] ? 1 : 0, stone ? 1 : 0); tex(1, own || T || M.T.grain); if (!plain) { tex(2, M.T[q.tex + 'N'] || M.T.grainN); tex(3, M.T[q.tex + 'G'] || M.T.grain); } }
      const lf = g.z === 'leafL' ? -1 : g.z === 'leafR' ? 1 : 0; gl.uniform3f(U(p, 'uOff'), g.o[0] + lf * M.doors[0].open * (M.doors[0].w - .1), g.o[1], g.o[2]); gl.uniform1f(U(p, 'uUnit'), g.u);
      const o = g.v * 20; gl.vertexAttribPointer(a.aPos, 3, gl.SHORT, false, 20, o); gl.vertexAttribPointer(a.aNor, 3, gl.BYTE, true, 20, o + 8); gl.vertexAttribPointer(a.aLM, 2, gl.UNSIGNED_SHORT, true, 20, o + 12); gl.vertexAttribPointer(a.aVC, 4, gl.UNSIGNED_BYTE, true, 20, o + 12); if (a.aUV >= 0) gl.vertexAttribPointer(a.aUV, 2, gl.UNSIGNED_SHORT, true, 20, o + 16);
      if (lod) gl.drawElements(gl.TRIANGLES, lod[1], gl.UNSIGNED_SHORT, lod[0] * 2); else gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, g.i * 2); M.tris += (lod ? lod[1] : g.n) / 3; n++; }
    return n; }
  /* the room the reflections belong to */
  function box(p) { gl.uniform3fv(U(p, 'uBox0'), B0); gl.uniform3fv(U(p, 'uBox1'), B1); gl.uniform3fv(U(p, 'uProbe'), PR); }
  function sky(f, r, u, tx, ty, plain) { const p = prog('Q', VSQ, FSQ); gl.useProgram(p.p); enableAttrs(p.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.vertexAttribPointer(p.a.aQ, 2, gl.FLOAT, false, 0, 0); gl.uniform3fv(U(p, 'uF'), f); gl.uniform3fv(U(p, 'uR'), r); gl.uniform3fv(U(p, 'uU'), u); gl.uniform2f(U(p, 'uTan'), tx, ty); gl.uniform1f(U(p, 'uEV'), M.EV); gl.uniform1f(U(p, 'uPlain'), plain ? 1 : 0); pano(p); gl.drawArrays(gl.TRIANGLES, 0, 6); }
  function pano(p) { const o = M.outer, T = M.T, N = T.grain; gl.uniform1f(U(p, 'uOutOn'), o ? 1 : 0); gl.uniform1i(U(p, 'uPS'), 1); tex(1, o ? T.outs : N); gl.uniform1i(U(p, 'uPN'), 2); tex(2, o ? T.outn : N); gl.uniform1i(U(p, 'uSS'), 3); tex(3, o ? T.sols : N); gl.uniform1i(U(p, 'uSN'), 4); tex(4, o ? T.soln : N); gl.uniform1i(U(p, 'uSky'), 5); tex(5, o ? T.sky : N); }
  /* ---- the land, the hotels and the sea through the glass: few faces, each picture laid over them from where it was taken. Only the side she looks to */
  function outer(f, spread) { const o = M.outer; if (!o || M.dbg.noOuter) return; const p = prog('O', VSO, FSO); gl.useProgram(p.p); enableAttrs(p.a.aPos); gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.uniformMatrix4fv(U(p, 'uVP'), false, mvp); gl.uniform1f(U(p, 'uUnit'), o.unit); gl.uniform1f(U(p, 'uEV'), M.EV); gl.uniform1i(U(p, 'uPic'), 1); gl.uniform1i(U(p, 'uSol'), 3);
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, q = i ? o.n : o.s; if (f[2] * s < -spread) continue; gl.uniform1f(U(p, 'uSide'), s); gl.uniform3fv(U(p, 'uEye'), q.eye); tex(1, i ? M.T.outn : M.T.outs); tex(3, i ? M.T.soln : M.T.sols); gl.vertexAttribPointer(p.a.aPos, 3, gl.SHORT, false, 8, q.v * 8); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, q.i * 2); M.draws++; M.tris += q.n / 3; } }
  /* ---- the reflections of a place, drawn once from its middle: six sides */
  const SPOTS = [{ n: 'porch', at: [24, 7.7, 3.2], b0: [-60, 6, 0], b1: [110, 60, 60], on: (x, y, z) => y < .2 && z > 4 }, { n: 'court', at: [24, 3.2, -15], b0: [0, 0, -32], b1: [48, 17.3, 0], on: (x, y, z) => true }, { n: 'L1', at: [24, 8.2, -4], b0: [0, 6, -32], b1: [48, 11.3, 0], on: (x, y, z) => z > 4.5 && z < 10 && y > 0 }, { n: 'L2', at: [24, 14.2, -4], b0: [0, 12, -32], b1: [48, 17.3, 0], on: (x, y, z) => z >= 10 }];
  const SIDE = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], UPV = [[0, -1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, -1, 0]];
  function look(o, e, f, u) { const r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]]; o[0] = r[0]; o[4] = r[1]; o[8] = r[2]; o[1] = u[0]; o[5] = u[1]; o[9] = u[2]; o[2] = -f[0]; o[6] = -f[1]; o[10] = -f[2]; o[3] = o[7] = o[11] = 0; o[15] = 1; o[12] = -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]); o[13] = -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]); o[14] = f[0] * e[0] + f[1] * e[1] + f[2] * e[2]; return r; }
  function cube(s) { const N = small() ? 128 : 256; if (!s.t) { s.t = gl.createTexture(); tex(7, s.t, gl.TEXTURE_CUBE_MAP); for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGB, N, N, 0, gl.RGB, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); s.fb = gl.createFramebuffer(); s.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, s.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, N, N); s.i = 0; }
    /* one side in a picture */
    const i = s.i; gl.bindFramebuffer(gl.FRAMEBUFFER, s.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, s.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, s.rb); gl.viewport(0, 0, N, N); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    persp(mp, PI / 2, 1, .05, 400); const r = look(mv, s.at, SIDE[i], UPV[i]); mmul(mvp, mp, mv); frus(mvp); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); sky(SIDE[i], r, UPV[i], 1, 1, true); gl.enable(gl.DEPTH_TEST); faces(true, -99, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (++s.i === 6) { tex(7, s.t, gl.TEXTURE_CUBE_MAP); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.deleteFramebuffer(s.fb); gl.deleteRenderbuffer(s.rb); s.fb = s.rb = null; s.ready = true; } }
  /* ---- the picture in the polished floor: the building upside down under it, smaller than the screen */
  function mirrorTex() { const w = 512, h = 512; let m = M.mirror; if (m) return m; m = M.mirror = { on: 0, y: 0, w, h, t: gl.createTexture(), fb: gl.createFramebuffer(), rb: gl.createRenderbuffer() }; tex(6, m.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, m.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, m.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, m.rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return m; }
  const mir = new Float32Array(16), fr = [0, 0, 0], ff = [0, 0, 0], fu = [0, 0, 0];
  function mirror(kind, at, vb, tx, ty) { const m = mirrorTex(); m.on = kind; m.y = at; mir.fill(0); mir[0] = mir[5] = mir[10] = mir[15] = 1; if (kind === 1) { mir[5] = -1; mir[13] = 2 * at; } else { mir[10] = -1; mir[14] = 2 * at; }
    mmul(mv, mView2, mir); mmul(mvp, mp, mv); frus(mvp); const q = kind === 1 ? 1 : 2; for (let i = 0; i < 3; i++) { const s = i === q ? -1 : 1; ff[i] = vb.f[i] * s; fr[i] = vb.r[i] * s; fu[i] = vb.u[i] * s; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb); gl.viewport(0, 0, m.w, m.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); sky(ff, fr, fu, tx, ty, true); gl.enable(gl.DEPTH_TEST); faces(true, kind === 1 ? at + .004 : -99, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); tex(6, m.t); gl.generateMipmap(gl.TEXTURE_2D); }
  const mView2 = new Float32Array(16);
  function glass() { const p = prog('G', VSG, FSG); gl.useProgram(p.p); enableAttrs(p.a.aPos, p.a.aNor, p.a.aUV); gl.uniformMatrix4fv(U(p, 'uVP'), false, mvp); gl.uniform3f(U(p, 'uOff'), 0, 0, 0); gl.uniform3fv(U(p, 'uCam'), CAM); gl.uniform1f(U(p, 'uEV'), M.EV); gl.uniform1i(U(p, 'uEnv'), 7); gl.uniform1i(U(p, 'uMir'), 6); gl.uniform2f(U(p, 'uScr'), cv.width, cv.height); box(p); pano(p); tex(6, M.mirror ? M.mirror.t : M.T.grain); tex(7, M.env ? M.env.t : null, gl.TEXTURE_CUBE_MAP);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); const K = [[.90, 0], [.80, .5], [.93, 1], [.97, .8]];
    const draw = (vb, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(p.a.aPos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(p.a.aNor, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(p.a.aUV, 2, gl.FLOAT, false, 32, 24); gl.drawArrays(gl.TRIANGLES, 0, n); };
    const dm = M.mirror && M.mirror.on === 2 ? 1 : 0;
    for (const g of M.G) { if (!inside(g.lo[0], g.lo[1], g.lo[2], g.hi[0], g.hi[1], g.hi[2])) continue; gl.uniform1f(U(p, 'uMirOn'), g.k === 1 ? dm : 0); gl.uniform4f(U(p, 'uGl'), K[g.k][0], K[g.k][1], g.w, g.h); draw(g.vb, g.n); }
    /* the two leaves of each door, where they stand now */
    for (const d of M.doors) for (let s = -1; s < 2; s += 2) { const x0 = s < 0 ? d.x - d.w - d.open * (d.w - .1) : d.x + d.open * (d.w - .1), x1 = x0 + d.w, y0 = d.z + .06, y1 = d.z + d.h, z = -(d.y - .03), f = M.leafF; let o = 0; for (let k = 0; k < 6; k++) { const a = k === 1 || k === 2 || k === 4, b = k === 2 || k === 4 || k === 5; f[o] = a ? x1 : x0; f[o + 1] = b ? y1 : y0; f[o + 2] = z; f[o + 3] = 0; f[o + 4] = 0; f[o + 5] = 1; f[o + 6] = a ? d.w : 0; f[o + 7] = b ? y1 - y0 : 0; o += 8; }
      gl.bindBuffer(gl.ARRAY_BUFFER, M.leaf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f); gl.uniform1f(U(p, 'uMirOn'), d.n === 'doors' ? dm : 0); gl.uniform4f(U(p, 'uGl'), K[1][0], 1, d.w, y1 - y0); draw(M.leaf, 6); }
    gl.depthMask(true); gl.disable(gl.BLEND); }

  function render16(v) { const t0 = performance.now(), A = M.st, W = cv.width, H = cv.height, s0 = SPOTS.find(s => s.on(A.x, -(-A.y), A.z)) || SPOTS[1]; M.draws = M.tris = 0;
    /* the reflections of this place are made in the first pictures of it; until then those of the court stand in */
    if (!s0.ready) { cube(s0); if (!M.env || !M.env.ready) { while (!s0.ready) cube(s0); } } if (s0.ready) M.env = s0; const e = M.env; for (let i = 0; i < 3; i++) { B0[i] = e.b0[i]; B1[i] = e.b1[i]; PR[i] = e.at[i]; }
    /* seen with her own eyes, or from behind her shoulder */
    let ex = A.x, ey = A.eye, ez = -A.y; if (M.third) { const c = cos(P.pitch), bx = sin(P.yaw) * c, by = -sin(P.pitch), bz = cos(P.yaw) * c; let d = M.third; for (let q = .3; q <= d; q += .1) if (M.hit(ex + bx * q, -(ez + bz * q), ey + by * q - 1.2, .12)) { d = max(.4, q - .2); break; } ex += bx * d + cos(P.yaw) * .35; ey += by * d + .12; ez += bz * d - sin(P.yaw) * .35; }
    CAM[0] = ex; CAM[1] = ey; CAM[2] = ez; camEx = O[0] + ex; camEy = O[1] + ey; camEz = O[2] + ez;
    const asp = W / H, fy = M.fov || camFovY(asp), vb = viewM(mView2, ex, ey, ez, P.yaw, P.pitch), ty = Math.tan(fy / 2), tx = ty * asp; persp(mp, fy, asp, .06, 2600); gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
    /* on the porch the doors mirror, inside the floor does */
    const porch = A.y < .3 && A.z > 4; if (!small() && !M.dbg.noMirror) { if (porch) mirror(2, -.31, vb, tx, ty); else mirror(1, A.z > 9 ? 12 : A.z > 4.5 ? 6 : A.z > 2.2 ? 3 : 0, vb, tx, ty); } else if (M.mirror) M.mirror.on = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(.5, .6, .7, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); mmul(mvp, mp, mView2); frus(mvp);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); sky(vb.f, vb.r, vb.u, tx, ty, false); gl.enable(gl.DEPTH_TEST); outer(vb.f, min(.98, .25 + hypot(tx, ty) / hypot(1, tx, ty))); M.draws += faces(false); try { HH.run('museum:people', M); } catch (_) {} glass();
    gl.enable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0); restoreProgE(); M.ms = performance.now() - t0; }

  /* ---------------------------------------------------------------- the museum is one more time of the caves */
  { const old = tcTick112; tcTick112 = function () { const v = TC112.vis; if (!v || v.era !== 'museum') return old.apply(this, arguments); try { tick(v); } catch (e) { M.err = 'tick: ' + String(e && e.stack || e).slice(0, 400); M.leave(); } }; }
  { const old = tcRender112; tcRender112 = function () { const v = TC112.vis; if (!v || v.era !== 'museum') return old.apply(this, arguments); try { render16(v); } catch (e) { M.err = 'render: ' + String(e && e.stack || e).slice(0, 400); M.leave(); } }; }
  /* for looking and testing: one picture from a place, as she would see it. [x, y, z, which way (0 the city, 180 the sea), up, metres behind her, how wide] */
  M.shot = async (a, w = 960, h = 540, n = 2) => { if (TC112.vis && TC112.vis.era !== 'museum') return null; if (!TC112.vis) M.enter(); const A = M.st, v = TC112.vis, W = cv.width, H = cv.height, Y = P.yaw, Q = P.pitch; v.show = v.built = true; A.x = a[0]; A.y = a[1]; A.z = a[2]; A.eye = a[2] + 1.56; P.yaw = (a[3] || 0) * PI / 180; P.pitch = (a[4] || 0) * PI / 180; M.third = a[5] || false; M.fov = a[6] ? a[6] * PI / 180 : 0;
    cv.width = w; cv.height = h; let url = ''; const t = performance.now(); for (let i = 0; i < n && TC112.vis; i++) tcRender112(); const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const ms = (performance.now() - t) / n; url = cv.toDataURL('image/jpeg', .92); cv.width = W; cv.height = H; M.third = false; M.fov = 0; P.yaw = Y; P.pitch = Q; const e = gl.getError(), err = M.err; M.leave(); return { url, draws: M.draws, tris: M.tris | 0, ms: +ms.toFixed(1), gl: e, err }; };
  M.O = O; HH.museum16 = M; return M;
})();
