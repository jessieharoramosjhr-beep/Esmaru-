/* [CLOUDS, 31 Dec 2026, HH.clouds16] The clouds of the trade wind. Jessie: "level up the realism in that area", "find what is holding it back and fix it immediately".

   Before: twenty-two smooth lenses that hung about sixty metres up, just over the pines, each a glow with a little noise in it.

   Now: cumulus seen from the side, flat below and heaped on top. Each of the eight is a real cloud in three dimensions (bubbles on bubbles with a flat foot), lit from six sides
   and seen through once, by tools/sky/bake-clouds.py; the picture keeps how much light comes through from the right, the left, above, in front and behind, and how solid it is.
   So the same picture is right at every hour: white above and grey below at noon, one bright side in the afternoon, a dark heap with a burning edge against the sun, warm from
   under when the sun has just gone down, grey and faint under the moon.

   They stand where clouds stand: feet at about a thousand metres, one to eight kilometres off, and long banks out to thirty kilometres along the horizon, paler with the distance.
   They drift with the island's own wind (WEB16) and swell and thin with its weather: heaps in the trade wind, more of them on the side it comes from; few in still air;
   almost none in calima, when the sky is dust; close and grey when a front is over the island.

   Research (docs/LIGHT.md, "The clouds"). [S] trade-wind cumulus has its foot and top between about 500 and 2000 m, the top held down by the inversion, which lies at about 1300 m on
   average over the Canary Islands. [G] how many there are, how far off, how fast they thin.

   Cost: one draw for all of them, 240 corners that never change, and a list of who stands behind whom, sorted once every second and a half. Nothing is allocated in a frame. */
{ const CLOUD16 = { on: true, err: null, ready: false, draws: 0, cover: -1, want: .6, dx: 0, dz: 0, ms: 0 };
HH.clouds16 = CLOUD16;
/* how much cloud there is at the least when it rains this hard; the studio asks it too, for the weather of a shot is there only while the picture is drawn */ CLOUD16.least = r => .58 * Math.min(1, r * 5) + .5 * r;
(() => {
  const M = CLOUD16, NEAR = 26, FAR = 34, N = NEAR + FAR, L1 = 15000, L2 = 66000, HI = 1000, S16 = N * 4, BY = 11;
  const C = new Float32Array(N * 4), D = new Float32Array(N), O = new Uint8Array(N), IX = new Uint16Array(N * 6), SUN = new Float32Array(3), COL = new Float32Array(3), AMB = new Float32Array(3), HOR = new Float32Array(3), EX = new Float32Array([1, 0, 0, 0]);
  let P = null, vb = null, ib = null, tex = null, seed = null, sorted = -1e9, last = 0;
  const VS = `attribute vec2 aQ;attribute vec4 aC,aT;attribute float aK;uniform mat4 uVP;uniform vec3 uCam,uSun;uniform vec3 uD;uniform vec2 uW;varying vec2 vUV;varying vec4 vS;varying vec3 vH;
void main(){float L=aK;vec2 p=mod(aC.xy+uD.xy-uCam.xz+L*.5,L)-L*.5;float d=length(p);vec2 n=p/max(d,1.);vec3 r=vec3(-n.y,0.,n.x);
 vec3 w=uCam+vec3(p.x,aC.w-uCam.y,p.y)+r*(aQ.x*aC.z*.5)+vec3(0.,(aQ.y-.15)*aC.z*.5,0.);
 vUV=vec2(aT.x+(aQ.x*aT.z*.5+.5)*.25,aT.y+(1.-aQ.y)*.25);
 vec3 f=normalize(vec3(n.x*d,aC.w-uCam.y,n.y*d));vS=vec4(dot(uSun,r)*aT.z,uSun.y,-dot(uSun,vec3(n.x,0.,n.y)),max(dot(f,uSun),0.));
 float sh=uD.z-.16*dot(n,uW),v=smoothstep(aT.w-.10,aT.w+.10,sh);
 float fd=L>30000.?smoothstep(6500.,11000.,d)*(1.-smoothstep(L*.40,L*.49,d)):smoothstep(2500.,4600.,d)*(1.-smoothstep(L*.40,L*.49,d));
 vH=vec3(.74+.26*v,1.-exp(-d/17000.),fd*smoothstep(0.,.5,v));v*=fd;/* one that is forming is whole, small and faint: by the threshold alone only its thickest specks stood in the sky, as smears */gl_Position=uVP*vec4(w,1.);gl_Position.z=gl_Position.w*.99995;if(v<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
  const FS = `precision mediump float;uniform sampler2D uT;uniform vec3 uSC,uAm,uHor;uniform vec4 uE;uniform vec2 uG;varying vec2 vUV;varying vec4 vS;varying vec3 vH;
void main(){vec3 b=texture2D(uT,vUV+vec2(.5,0.)).rgb;b*=.36+.64*b;float al=clamp((b.b-(1.-vH.x))*(1.+.4*(1.-vH.x)),0.,1.);al*=vH.z;if(al<.006)discard;
 vec3 a=texture2D(uT,vUV).rgb;a*=.36+.64*a;
 vec3 q=vS.xyz*vS.xyz;float up=vS.y>0.?a.b:(1.-a.b)*.55;
 float s=q.x*(vS.x>0.?a.r:a.g)+q.y*up+q.z*(vS.z>0.?b.r:b.g*(1.+2.2*vS.w*vS.w*vS.w*vS.w));
 vec3 c=uAm*(.50+.52*a.b)+uSC*s*(1.+.35*s);c=c/(1.+max(max(c.r,max(c.g,c.b))-.82,0.)*.8);
 float h=1.-(1.-vH.y)*(1.-uG.x);c=mix(c,uHor,h*.92);
 if(uE.x>0.){c=1.-pow(max(1.-c,0.),vec3(1.+(uE.x-1.)*.45));float g=dot(c,vec3(.3,.59,.11));c=mix(c,g*vec3(.90,.98,1.22),uE.z*.72*(1.-smoothstep(.2,.6,max(c.r,max(c.g,c.b)))));}
 gl_FragColor=vec4(c,al*uG.y);}`;
  const small = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };
  function load() {
    tex = { t: null }; const im = new Image(); im.onerror = () => { M.err = 'cloud picture'; };
    im.onload = () => { try { const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); tex.t = t; M.ready = true; } catch (e) { M.err = 'picture ' + (e && e.message); } };
    im.src = 'images/sky/' + (small() ? 'clouds-s.jpg' : 'clouds.jpg');
  }
  /* where they stand: the same for the same island. The tall ones are rare; the ragged ones come and go first */
  function plant() {
    seed = SEED; const V = new Float32Array(S16 * BY), h = (i, k) => hash3(i, k, 7, SEED), KIND = [0, 2, 3, 5, 0, 6, 7, 1, 2, 4, 5, 6];
    for (let i = 0; i < N; i++) { const far = i >= NEAR, L = far ? L2 : L1, k = KIND[(h(i, 31) * KIND.length) | 0], tall = k === 1 || k === 4, w = far ? 3200 + 3600 * h(i, 34) : (tall ? 1500 : 900) + 900 * h(i, 34), g = Math.ceil(Math.sqrt(far ? FAR : NEAR)), j = far ? i - NEAR : i;
      C[i * 4] = ((j % g + .1 + .8 * h(i, 32)) / g) * L; C[i * 4 + 1] = (((j / g | 0) + .1 + .8 * h(i, 33)) / g) * L; C[i * 4 + 2] = w; C[i * 4 + 3] = HI + (h(i, 35) - .5) * 160;
      const th = .10 + .86 * h(i, 36), fl = h(i, 37) < .5 ? -1 : 1; O[i] = i;
      for (let c = 0; c < 4; c++) { const o = (i * 4 + c) * BY; V[o] = c & 1 ? 1 : -1; V[o + 1] = c >> 1; for (let q = 0; q < 4; q++) V[o + 2 + q] = C[i * 4 + q]; V[o + 6] = (k & 1) * .25; V[o + 7] = (k >> 1) * .25; V[o + 8] = fl; V[o + 9] = th; V[o + 10] = L; } }
    if (!vb) { vb = gl.createBuffer(); ib = gl.createBuffer(); } gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); sorted = -1e9; M.cover = -1;
  }
  /* the far ones first */
  function sort() {
    for (let i = 0; i < N; i++) { const L = i >= NEAR ? L2 : L1; let x = (C[i * 4] + M.dx - camEx + L * .5) % L, z = (C[i * 4 + 1] + M.dz - camEz + L * .5) % L; if (x < 0) x += L; if (z < 0) z += L; x -= L * .5; z -= L * .5; D[i] = x * x + z * z; }
    for (let i = 1; i < N; i++) { const v = O[i], d = D[v]; let j = i - 1; while (j >= 0 && D[O[j]] < d) { O[j + 1] = O[j]; j--; } O[j + 1] = v; }
    for (let i = 0; i < N; i++) { const a = O[i] * 4, o = i * 6; IX[o] = a; IX[o + 1] = a + 1; IX[o + 2] = a + 3; IX[o + 3] = a; IX[o + 4] = a + 3; IX[o + 5] = a + 2; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IX, gl.DYNAMIC_DRAW);
  }
  function weather(dt) {
    let want = .58, spd = .5, a = Math.PI * .25;
    try { const W = WEB16.W; spd = W.spd || .3; if (Number.isFinite(W.dirFrom)) a = W.dirFrom; want = W.reg === 'still' ? .24 : W.reg === 'calima' ? .5 - .46 * Math.min(1, W.calima * 1.3) : W.reg === 'front' ? .58 + .55 * W.front : .58; } catch (_) {}
    const r = Math.min(1, WX.r || 0); want = Math.max(want, M.least(r)); /* it only rains out of a cloud; without rain the day itself says how many (until 1 Jan 2027 .58 stood as the least of all days, and no sky was ever bare) */ M.want = M.fix ?? want; M.cover = M.cover < 0 || Math.abs(M.want - M.cover) > .9 ? M.want : M.cover + (M.want - M.cover) * Math.min(1, dt * .05);
    const v = 3 + 8 * spd; M.wx = -Math.sin(a); M.wz = Math.cos(a); M.dx = (M.dx + M.wx * v * dt) % (L1 * L2 / 1000); M.dz = (M.dz + M.wz * v * dt) % (L1 * L2 / 1000);
  }
  function draw(sk, dt) {
    if (typeof C117 !== 'undefined' && C117.depth && C117.stage?.marine16) return;   /* a scene that brings its own mist */
    if (!tex) load(); if (!tex.t) return; if (seed !== SEED) plant();
    if (!P) P = mkProg(VS, FS);
    const t0 = performance.now(); weather(dt || 0); if (t0 - sorted > 1500) { sorted = t0; sort(); }
    const st = typeof L116 !== 'undefined' && L116.st, sy = st ? st.sunT[1] : .6, day = smooth(-.10, .10, sy), wet = Math.min(1, Math.max(WX.r || 0, (WX.fog || 0) * .55)), low = 1 - smooth(-.02, .36, sy), mn = st ? st.moonI : 0, sun = day > .02 || !st,
      /* a closed sky: its top has lost its blue. Then no sun falls on what drifts under it, and it is darker than the lid [G] */ lid = day * (1 - smooth(.06, .30, (sk.top[2] - sk.top[0]) / Math.max(.05, sk.top[2])));
    if (sun) { if (st) for (let i = 0; i < 3; i++) SUN[i] = st.sunT[i]; else { SUN[0] = .5; SUN[1] = .7; SUN[2] = .5; } const k = .74 * day * (1 - Math.max(wet * .8, lid * .9)); COL[0] = k; COL[1] = k * (.985 - .37 * low); COL[2] = k * (.955 - .60 * low); }
    else { for (let i = 0; i < 3; i++) SUN[i] = st.moonV[i]; COL[0] = .20 * mn; COL[1] = .23 * mn; COL[2] = .30 * mn; }
    const gr = 1 - Math.max(.22 * wet, .30 * lid); for (let i = 0; i < 3; i++) { const m = sk.top[i] * .42 + sk.hor[i] * .58, g = (sk.top[0] + sk.top[1] + sk.top[2] + sk.hor[0] + sk.hor[1] + sk.hor[2]) / 6; AMB[i] = (m * .45 + g * .55) * gr * (.86 + .14 * (1 - day)); HOR[i] = sk.hor[i]; }
    EX[0] = 1; EX[2] = 0; try { if (TLIGHT16.M && TLIGHT16.M.on) { EX[0] = TLIGHT16.M.ex; EX[2] = TLIGHT16.M.dim; } } catch (_) {}
    gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tex.t); if (P.u.uT) gl.uniform1i(P.u.uT, 0);
    gl.uniformMatrix4fv(P.u.uVP, false, mVP); gl.uniform3f(P.u.uCam, camEx, camEy, camEz); gl.uniform3fv(P.u.uSun, SUN); gl.uniform3f(P.u.uD, M.dx, M.dz, M.cover); gl.uniform2f(P.u.uW, M.wx, M.wz); /* more of them on the side the wind comes from */ gl.uniform3fv(P.u.uSC, COL); gl.uniform3fv(P.u.uAm, AMB); gl.uniform3fv(P.u.uHor, HOR); gl.uniform4fv(P.u.uE, EX); gl.uniform2f(P.u.uG, Math.min(.9, Math.max(wet * .45, lid * .3) + (WX.fog || 0) * .8 + (M.haze || 0)), 1);
    enableAttrs(P.a.aQ, P.a.aC, P.a.aT, P.a.aK); gl.bindBuffer(gl.ARRAY_BUFFER, vb); const s = BY * 4; gl.vertexAttribPointer(P.a.aQ, 2, gl.FLOAT, false, s, 0); gl.vertexAttribPointer(P.a.aC, 4, gl.FLOAT, false, s, 8); gl.vertexAttribPointer(P.a.aT, 4, gl.FLOAT, false, s, 24); gl.vertexAttribPointer(P.a.aK, 1, gl.FLOAT, false, s, 40); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    const bl = gl.isEnabled(gl.BLEND), cu = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, N * 6, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); if (!bl) gl.disable(gl.BLEND); if (cu) gl.enable(gl.CULL_FACE); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null); gl.bindTexture(gl.TEXTURE_2D, old); restoreProgE(); M.draws++; M.ms = performance.now() - t0;
  }
  /* 049 keeps its birds; its lenses go */
  const none = []; if (HH.routes1208 && typeof HH.routes1208.sky === 'function') { const old = HH.routes1208.sky; HH.routes1208.sky = function (sk, amb, fogCol, dt) {
    if (M.on && !bmOn && !IN.on) { const R = HH.routes1208.state; R.clouds = none; R.cloudSeed = SEED; try { draw(sk, dt); } catch (e) { M.on = false; M.err = String(e && e.message || e); } } else if (HH.routes1208.state.clouds === none) HH.routes1208.state.clouds = null;
    return old.apply(this, arguments); }; }
})(); }
