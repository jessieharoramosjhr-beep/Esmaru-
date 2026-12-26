/* =====================================================================================================================
   055zzz7u HANK16: a gathered handful of real hair, held, pulled, cut and let go.
   What: the hair Lisuna pulls over her shoulder when she cuts it (HAIRLEN16, 055zzz7f), the length that comes away and lies in her lap,
   and the same hair in her hand, on the ground, or tied to a branch. Some hundreds of thin ribbons, each showing a few hairs of the
   picture her own hair is drawn with, laid along a rope of at most 24 points: in clumps, crossing a little, a few loose ones out in the air.
   Why: Jessie, 26 Dec 2026: "the hair she pulls is a flat black strap"; it should be "a handful of real hair", closed in the hand.
   How it behaves (docs/HAIR-AND-LOSS.md, the handful): hair hardly stretches, so a pulled lock is straight and a slack one hangs by its
   own weight at its own length (a rope of points that keep their distance, on a fixed step); in a fist it is packed to about half its
   free section; cut hairs lose the pull and spring back and apart, and those that are left carry it until they give.
   Light: the program of the hair on her head (STRAND16, 055zzz6za) with other corners, so it has the same brown, bands and night.
   Frame rules: one buffer for every handful, made the first time and given back a while after the last; the shape is 72 vectors a frame
   on arrays made once; half the ribbons on phones, fewer far away; two draws a handful near, one far; nothing at all while none is shown. */
const HANK16 = (() => {
  const NP = 24, api = { on: true, err: null, draws: 0, shown: 0 }, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, hypot = Math.hypot, PI = Math.PI, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  let pr = null, vb = null, ib = null, RIB = 0, SEG = 0, PER = 0, CORD = 0, idle = 0, failed = 0;
  const small = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };

  /* ---------- the ribbons, made once ----------
     12 bytes a corner: [place along 0..255, side, clump's distance and angle] [clump's own number, distance and angle in the clump, own number] [start, end, width, kind] */
  function make() {
    if (vb) return; const low = small(); RIB = low ? 380 : 760; SEG = low ? 26 : 40; PER = SEG * 6; const COILS = 130, V = (RIB * (SEG + 1) + (COILS + 1)) * 2, d = new Uint8Array(V * 12), ix = new Uint16Array(RIB * PER + COILS * 6); let s = 1234567, v = 0, k = 0;
    const R = () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296; }, NC = 19, clumps = [];
    for (let i = 0; i < NC; i++) { const r = i ? .30 + .70 * Math.sqrt((i - .3) / NC) : 0; clumps.push([min(.74, r * (.62 + .22 * R())), (i * 2.39996 + R() * .5) % (2 * PI), R()]); }
    const put = (a, b, c, d1, e, f, g, h, i, j, l, m) => { d.set([a, b, c, d1, e, f, g, h, i, j, l, m], v++ * 12); }, B = x => cl(Math.round(x * 255), 0, 255);
    for (let r = 0; r < RIB; r++) {
      /* any first part of the list is a fair handful by itself: that is what is drawn far away */
      const c = clumps[r % NC], stray = r % 17 === 7, lone = stray || r % 6 === 1, q = stray ? .62 + .38 * R() : (.24 + .13 * (r % NC * 7 % 5) / 4) * Math.pow(R(), .42), a = R(), id = R();
      /* cut to one length and gathered from the whole of her head: most of it ends together, some earlier, and those hairs stop one by one */
      const u = R(), end = u < .62 ? 1 - .035 * R() : u < .9 ? 1 - .035 - .12 * R() : .84 - .30 * R(), start = stray && R() < .5 ? .06 + .5 * R() : 0, w = lone ? .10 + .10 * R() : .50 + .50 * R();
      for (let i = 0; i <= SEG; i++) for (let e = 0; e < 2; e++) put(B(i / SEG), e * 255, B(c[0]), B(c[1] / (2 * PI)), B(c[2]), B(q), B(a), B(id), B(start), B(end), B(w), lone ? 128 : 0);
      const o = r * (SEG + 1) * 2; for (let i = 0; i < SEG; i++) { const p = o + i * 2; ix[k++] = p; ix[k++] = p + 1; ix[k++] = p + 2; ix[k++] = p + 2; ix[k++] = p + 1; ix[k++] = p + 3; }
    }
    /* the cord it is tied with: one ribbon wound round and round */
    CORD = v; for (let i = 0; i <= COILS; i++) for (let e = 0; e < 2; e++) put(B(i / COILS), e * 255, 0, 0, 0, 0, 0, 128, 0, 255, 255, 255);
    for (let i = 0; i < COILS; i++) { const p = CORD + i * 2; ix[k++] = p; ix[k++] = p + 1; ix[k++] = p + 2; ix[k++] = p + 2; ix[k++] = p + 1; ix[k++] = p + 3; }
    const ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); vb = gl.createBuffer(); ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, ab); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
  }
  function free() { if (!vb) return; gl.deleteBuffer(vb); gl.deleteBuffer(ib); vb = ib = null; }

  /* ---------- the corners ---------- */
  const VS = `precision highp float;
attribute vec4 aA,aB,aD;
uniform mat4 uVP;uniform vec3 uCam;
uniform vec4 uC[${NP}],uN[${NP}],uQ[${NP}];/* place and thickness; across it and the length so far; how slack, how flat, how much light, how far spread */
uniform vec4 uK,uKd,uM,uM2;uniform vec2 uE;/* the cut: where (in points), how deep, how far open, the gap; the side the blade is on, the time; points less one, a pixel at a metre, a ribbon's width, its own number; length, where the cord is, the cord's width, wind */
varying vec3 vN,vT,vP,vH;varying vec2 vUV;varying vec4 vK;varying float vD,vA;varying vec4 vE;
vec3 gN,gB,gT,gO;float gR,gS,gW;vec4 gQ;
void rope(float t){float i=clamp(floor(t),0.,uM.x-1.),f=t-i;vec4 b=uC[int(i)],c=uC[int(i+1.)],a=i<.5?2.*b-c:uC[int(i-1.)],d=i>uM.x-1.5?2.*c-b:uC[int(i+2.)];
 vec3 m0=(c.xyz-a.xyz)*.5,m1=(d.xyz-b.xyz)*.5,e=c.xyz-b.xyz;float l=length(e);m0*=min(1.,1.4*l/max(length(m0),1e-5));m1*=min(1.,1.4*l/max(length(m1),1e-5));float f2=f*f,f3=f2*f;
 gO=b.xyz*(2.*f3-3.*f2+1.)+m0*(f3-2.*f2+f)+c.xyz*(3.*f2-2.*f3)+m1*(f3-f2);gT=normalize(b.xyz*(6.*f2-6.*f)+m0*(3.*f2-4.*f+1.)+c.xyz*(6.*f-6.*f2)+m1*(3.*f2-2.*f)+vec3(1e-6));
 float g=f2*(3.-2.*f);gR=mix(b.w,c.w,g);vec4 n0=uN[int(i)],n1=uN[int(i+1.)];gN=mix(n0.xyz,n1.xyz,f);gN=normalize(gN-gT*dot(gN,gT));gB=cross(gT,gN);gS=mix(n0.w,n1.w,f);gQ=mix(uQ[int(i)],uQ[int(i+1.)],g);}
/* one hair's place: round its clump, the clump round the middle, both winding slowly; slacker hair wanders more and waves as hers does */
vec3 hair(float t,out vec2 w,out vec2 o){rope(t);float s=gS*1.27,L=gQ.x,ph=aB.x*6.28+uM.w,a=aA.w*6.2832+.30*sin(s*7.+ph*3.)*(.35+L)+(aB.x-.5)*s*1.4,r=aA.z*(1.+.10*sin(s*11.+ph*5.)*(.3+L));
 float oa=aB.z*6.2832+(aB.w-.5)*s*7.+(aB.x-.5)*s*9.,or=aB.y*(1.+(.10+.16*L)*sin(s*(17.+23.*aB.w)+aB.w*40.));
 o=vec2(cos(oa),sin(oa));w=vec2(cos(a),sin(a))*r+o*or;
 float wv=(.10+L)*.0030/max(gR,.004);w+=wv*vec2(sin(s*62.+ph*1.7+1.5*sin(s*13.)),sin(s*55.+ph*2.9+uM.w));
 float ow=(.03+.05*L)*(aB.y>.5?4.5:1.);w+=ow*vec2(sin(s*(70.+50.*aB.w)+aB.w*90.),sin(s*(60.+66.*aB.w)+aB.w*50.));
 w+=vec2(sin(uKd.w*2.3+ph+s*9.),sin(uKd.w*1.7+ph*2.+s*7.))*.035*L*uM2.w;
 /* over the skin it lies flat and wide; at the nape it spreads out to where it grows */
 vec2 k=vec2(gQ.y,mix(1.,1./max(gQ.y,.3),.75));vec3 z=(gN*(w.x*k.x)+gB*(w.y*k.y*(1.+max(gQ.w,0.))))*gR;
 /* slack between two hands: no two locks were taken up equally, so each hangs in its own curve, the lower ones lower, and the light comes through */
 if(gQ.w<0.){float c=fract(aB.x*7.3+aA.w*3.1);z+=vec3(0.,gQ.w*(.55*c*c-.12-.42*z.y/gR+.16*(aB.w-.5)+(aB.y>.55?.5*aB.w:0.)),0.)+gB*(gQ.w*.55*(fract(c*5.7)-.5));}
 return gO+z;}
void main(){float kind=aD.w,x=aA.x,sd=aA.y*2.-1.;vK=vec4(1.,aB.w,x,0.);vE=vec4(0.,1.,0.,0.);vec2 w,o;vec3 p,T;float hw,taper=1.;
 if(kind>.9){/* the cord */
  float t=uM2.y+(x-.5)*uM2.z;rope(t);float a=x*62.8;vec3 n=gN*cos(a)+gB*sin(a);p=gO+n*(gR*1.02+.0006)+gT*(sd*.00115);T=normalize(cross(n,gT));vN=normalize(n+gT*sd*.5);vT=T;vP=p;vD=length(p-uCam);vA=-1.;vUV=vec2(.515+.02*aA.y,x*9.);vK=vec4(gQ.z,.5+.3*sin(x*9.),.5,2.);vH=vec3(0.);}
 else{
 float t0=(aD.x*(1.-uE.y)+uE.y*min(.03,.012/uM2.x)*pow(fract(aB.w*13.7+aB.x*3.1),2.))*uM.x,t1=mix(aD.y,1.-.022*aB.w,uE.x)*uM.x,t=mix(t0,t1,x),side=0.,cutd=0.;
 /* the blade goes in from one side: what it has reached is in two pieces, which let go of the pull, draw back and spring apart */
 vec3 q,kd=vec3(0.);float rk=-9.,by=1.;
 if(uK.y>0.){hair(uK.x,w,o);kd=normalize(uKd.xyz-gT*dot(uKd.xyz,gT)+vec3(1e-5));rk=dot(vec2(dot(gN,kd),dot(gB,kd)),w)*.5+.5+(aB.w-.5)*.10;by=mix(1.10,-.12,uK.y);}
 if(uK.y>0.&&rk>by){float g=t-uK.x,gp=uK.w*(.40+1.2*fract(aB.w*5.7+aB.z))*min(1.,(rk-by)*4.+.30);side=g<0.?-1.:1.;float ag=max(abs(g),gp);t=uK.x+side*ag;vE.x=side*ag/gp;q=hair(clamp(t,t0,t1),w,o);
  float e=exp(-(ag-gp)*1.05),op=uK.z*e*(.15+1.15*aB.w)*min(1.,(rk-by)*3.+.3);cutd=op;q+=(normalize(gN*w.x+gB*w.y+kd*.9)*.013+kd*.009+cross(gT,kd)*(.012*sin(aB.w*37.+aB.x*9.))-gT*(side*.006*e*aB.w))*op+vec3(0.,-.009*op*e,0.);}
 else{q=hair(t,w,o);if(uK.y>0.){/* the ones still whole take all of it: closer together, away from the blade */float g=t-uK.x,sq=.42*uK.y*exp(-g*g/3.2);q=mix(q,gO-kd*(gR*.42*uK.y),sq);}}
 vec2 w2,o2;vec3 q2;float dt=.09;q2=hair(clamp(t+dt,0.,uM.x),w2,o2);vec3 q1=hair(clamp(t-dt,0.,uM.x),w2,o2);rope(t);T=normalize(q2-q1);if(cutd>.01)T=normalize(T+(q-gO)*(side*cutd*18.));
 vec3 s1=cross(T,normalize(uCam-q)),rad=gN*w.x+gB*w.y,od=gN*o.x+gB*o.y;float lr=max(length(rad),1e-4);rad/=lr;vec3 n=normalize(rad*smoothstep(.0,.5,lr)*.8+od*.8+normalize(uCam-q)*.12+s1*(fract(aB.w*11.3)-.5)*.5);n=normalize(n-T*dot(n,T));
 /* hair under hair is dark, and so are the furrows between the clumps */
 float oc=mix(.16,1.,smoothstep(.30,.92,lr))*mix(.36,1.,smoothstep(-.6,.75,dot(od,rad)))*mix(.76,1.,fract(aB.x*7.3))*gQ.z;oc=mix(oc,max(oc,.8*gQ.z),smoothstep(.55,.62,aB.y));
 /* light comes in at an end, where nothing lies over the hairs any more: a cut end is full of hair, not a hollow */
 oc=mix(max(oc,.62*gQ.z),oc,smoothstep(0.,.012,min(x+2.*(1.-uE.y),1.-x)*(t1-t0)/uM.x*uM2.x));if(kind>.25)oc=max(oc,.95*gQ.z);
 vD=length(q-uCam);float w0=aD.z*uM.z*(1.+.25*gQ.x);w0*=mix(1.,.86,smoothstep(.95,1.,x))*(1.-.25*min(1.,cutd*1.6));vA=-1.;vUV=vec2(0.);
 vec3 V=(uCam-q)/vD,s=cross(T,V);s/=max(length(s),.05);
 if(kind>.25){float wire=aD.z*.00045,least=vD*uM.y*.55;hw=max(wire,least);vA=min(1.,1.8*wire/hw)*(.5+.5*smoothstep(0.,.03,1.-x));vE.y=1.;}
 else{hw=max(w0,vD*uM.y*.8);float u0=mix(.516,.600,fract(aB.w*7.13+aA.w*3.1));vUV=vec2(u0+aA.y*min(.0135,hw*6.),gS*6.4+aB.w*17.+aB.z*5.);vE.y=(1.-x)*(t1-t0)/uM.x*uM2.x/.011;}
 p=q+s*(sd*hw);vP=p;vT=T;vN=n;vH=vec3(0.,.1,.1);vK=vec4(min(oc,1.),aB.x*.4+fract(aB.w*5.3)*.6,clamp(mix(.25,.85,x)+(fract(aB.w*3.7+aB.x)-.5)*.7,0.,1.),0.);vE.z=side;}
 gl_Position=uVP*vec4(p,1.);}`;/* no return before the end: the shared light (031) adds its own line there */

  /* ---------- a handful ----------
     C: place and thickness, N: across it (and the length so far), Q: how slack, how flat, how much light, how far spread. n: how many points */
  function hank(o) {
    return Object.assign({ C: new Float32Array(NP * 4), N: new Float32Array(NP * 4), Q: new Float32Array(NP * 4), n: 0, seed: 1, len: .5, cut: { at: 0, k: 0, open: 0, gap: .2, x: 0, y: 1, z: 0 }, cord: null, wind: .3, width: .0011, ribbons: 1, col: null, wet: 0, blunt: 0, whole: 0, near: 0 }, o || {});
  }
  function point(h, i, x, y, z, r, slack, flat, light, spread) { const a = i * 4, C = h.C, Q = h.Q; C[a] = x; C[a + 1] = y; C[a + 2] = z; C[a + 3] = r; Q[a] = slack; Q[a + 1] = flat == null ? 1 : flat; Q[a + 2] = light == null ? 1 : light; Q[a + 3] = spread || 0; }
  /* lengths along it, and a direction across it that turns no more than the hair does. It starts from nx, ny, nz (the skin it lies on) */
  function dress(h, nx, ny, nz, from) {
    const C = h.C, N = h.N, n = h.n; let s = from || 0;
    for (let i = 0; i < n; i++) {
      const a = i * 4, b = min(i + 1, n - 1) * 4, c = max(i - 1, 0) * 4; let tx = C[b] - C[c], ty = C[b + 1] - C[c + 1], tz = C[b + 2] - C[c + 2]; const l = hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      let d = nx * tx + ny * ty + nz * tz; nx -= tx * d; ny -= ty * d; nz -= tz * d; d = hypot(nx, ny, nz); if (d < 1e-3) { nx = ty; ny = tz; nz = tx; d = nx * tx + ny * ty + nz * tz; nx -= tx * d; ny -= ty * d; nz -= tz * d; d = hypot(nx, ny, nz) || 1; } nx /= d; ny /= d; nz /= d;
      if (i) s += hypot(C[a] - C[a - 4], C[a + 1] - C[a - 3], C[a + 2] - C[a - 2]); N[a] = nx; N[a + 1] = ny; N[a + 2] = nz; N[a + 3] = s;
    }
    h.len = max(s - (from || 0), .01); return h;
  }

  /* ---------- its weight ----------
     A rope of points that keep their distance (position based, Mueller 2007), on a fixed step: a held point goes where its hand is. Nothing is made while it runs. */
  function rope(n) { return { n, x: new Float32Array(n * 3), p: new Float32Array(n * 3), l: new Float32Array(n), hold: new Uint8Array(n), t: 0, live: false, gap: -1, stiff: .12, floor: -1e9, balls: null, drag: 2.2, r: .008 }; }
  function step(R, h, ax, az) {
    const { n, x, p, l, hold } = R, keep = Math.exp(-R.drag * h), G = 9.8 * h * h, wx = ax * R.drag * h * h, wz = az * R.drag * h * h;
    for (let i = 0; i < n; i++) { if (hold[i]) continue; const a = i * 3; for (let c = 0; c < 3; c++) { const v = (x[a + c] - p[a + c]) * keep; p[a + c] = x[a + c]; x[a + c] += v; } x[a] += wx; x[a + 1] -= G; x[a + 2] += wz; }
    for (let k = 0; k < 14; k++) {
      for (let i = 1; i < n; i++) { if (i === R.gap) continue; const a = i * 3, b = a - 3, dx = x[a] - x[b], dy = x[a + 1] - x[b + 1], dz = x[a + 2] - x[b + 2], d = hypot(dx, dy, dz) || 1e-6, wa = hold[i] ? 0 : 1, wb = hold[i - 1] ? 0 : 1, w = wa + wb; if (!w) continue; const q = (d - l[i]) / d / w; x[a] -= dx * q * wa; x[a + 1] -= dy * q * wa; x[a + 2] -= dz * q * wa; x[b] += dx * q * wb; x[b + 1] += dy * q * wb; x[b + 2] += dz * q * wb; }
      /* a handful this thick bends, it does not fold */
      for (let i = 1; i < n - 1; i++) { if (i === R.gap || i + 1 === R.gap) continue; const a = i * 3; for (let c = 0; c < 3; c++) { const m = ((x[a + c - 3] + x[a + c + 3]) * .5 - x[a + c]) * R.stiff; if (!hold[i]) x[a + c] += m; if (!hold[i - 1]) x[a + c - 3] -= m * .5; if (!hold[i + 1]) x[a + c + 3] -= m * .5; } }
      const B = R.balls; for (let i = 0; i < n; i++) { if (hold[i]) continue; const a = i * 3; if (x[a + 1] < R.floor + R.r) { x[a + 1] = R.floor + R.r; p[a] += (x[a] - p[a]) * .5; p[a + 2] += (x[a + 2] - p[a + 2]) * .5; }
        if (B) for (let j = 0; j < R.nb; j++) { const o = j * 7, ux = B[o + 3] - B[o], uy = B[o + 4] - B[o + 1], uz = B[o + 5] - B[o + 2], uu = ux * ux + uy * uy + uz * uz, t = uu > 1e-9 ? cl(((x[a] - B[o]) * ux + (x[a + 1] - B[o + 1]) * uy + (x[a + 2] - B[o + 2]) * uz) / uu, 0, 1) : 0, dx = x[a] - B[o] - ux * t, dy = x[a + 1] - B[o + 1] - uy * t, dz = x[a + 2] - B[o + 2] - uz * t, d = hypot(dx, dy, dz) || 1e-6, m = B[o + 6] + R.r; if (d < m) { const q = (m - d) / d; x[a] += dx * q; x[a + 1] += dy * q; x[a + 2] += dz * q; for (let c = 0; c < 3; c++) p[a + c] += (x[a + c] - p[a + c]) * .35; } } }
    }
  }
  /* on by the clock: never more than three steps a frame. A new one is first let hang until it is nearly still, most of it at once and the rest over the next few frames */
  function run(R, now, ax, az) { const h = 1 / 60; if (!R.live) { R.p.set(R.x); R.live = true; R.t = now; R.warm = R.long || 90; } if (R.warm > 0) { const d = R.drag, m = R.warm === (R.long || 90) ? 40 : 14; R.drag = 9; for (let i = 0; i < m; i++) step(R, h, 0, 0); R.drag = d; R.warm -= m; if (R.warm <= 0) R.p.set(R.x); R.t = now; return; } let k = min(3, Math.floor((now - R.t) / h)); if (now - R.t > .3) R.t = now - k * h; while (k-- > 0) { step(R, h, ax, az); R.t += h; } }

  /* ---------- drawing ---------- */
  function program() { if (!pr && !failed) try { pr = mkProg(VS, STRAND16.frag('#define HANK16\n')); } catch (e) { failed = 1; api.err = 'hank16: ' + (e && e.message || e); } return pr; }
  function draw(h, L) {
    if (!api.on || h.n < 2 || typeof STRAND16 === 'undefined') return false; const tx = STRAND16.picture(); if (!tx || !tx.t || !program()) return false; make(); idle = 0;
    const C = h.C, vp = L && L.vp || mVP, m = (h.n >> 1) * 4, dist = hypot(C[m] - camEx, C[m + 1] - camEy, C[m + 2] - camEz), low = typeof S !== 'undefined' && (S.quality ?? 1) === 0, u = pr.u, a = pr.a, V = vp, pix = 2 / (hypot(V[1], V[5], V[9]) * max(200, gl.drawingBufferHeight));
    const far = dist < (low ? 1.6 : 3) ? 1 : dist < 7 ? .4 : dist < 14 ? .14 : .06, count = max(12, Math.round(RIB * h.ribbons * far)), col = h.col || own();
    LEADSKIN16._pr = pr; gl.useProgram(pr.p); LEADSKIN16.lamp(u, L || {});
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform4fv(u['uC[0]'], C); gl.uniform4fv(u['uN[0]'], h.N); gl.uniform4fv(u['uQ[0]'], h.Q);
    const k = h.cut, now = performance.now() / 1000 % 1000; gl.uniform4f(u.uK, k.at, k.k, k.open, max(.02, k.gap)); gl.uniform4f(u.uKd, k.x, k.y, k.z, typeof S !== 'undefined' && S.reduce ? 0 : now); gl.uniform4f(u.uM, h.n - 1, pix, h.width / Math.sqrt(far * h.ribbons * (RIB / 760)), h.seed); gl.uniform4f(u.uM2, h.len, h.cord ? h.cord[0] : 0, h.cord ? h.cord[1] : 0, h.wind);
    gl.uniform2f(u.uE, h.blunt, h.whole); for (let i = 0; i < 3; i++) { CR[i] = col.root[i] * 1.1; CT[i] = col.tip[i] * 1.25; } gl.uniform3fv(u.uRoot, CR); gl.uniform3fv(u.uTip, CT); gl.uniform3fv(u.uWhite, col.white); gl.uniform1f(u.uGrey, col.grey || 0); gl.uniform3fv(u.uCA, col.a); gl.uniform3fv(u.uCB, col.b); gl.uniform3fv(u.uCord, CORDC); gl.uniform4f(u.uHatP, -99, 0, 0, 0);
    gl.uniform1f(u.uMip, cl(Math.log2(max(1, dist * pix * (tx.w || 1024) * 5.2)), 0, 6)); gl.uniform1f(u.uWetH, h.wet); gl.uniform1f(u.uDirt, 0); gl.uniform1f(u.uAl, L && L.a != null ? L.a : 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.t); gl.uniform1i(u.uH, 0);
    enableAttrs(a.aA, a.aB, a.aD); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.vertexAttribPointer(a.aA, 4, gl.UNSIGNED_BYTE, true, 12, 0); gl.vertexAttribPointer(a.aB, 4, gl.UNSIGNED_BYTE, true, 12, 4); gl.vertexAttribPointer(a.aD, 4, gl.UNSIGNED_BYTE, true, 12, 8);
    if (h.near) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0, -min(60000, h.near * .08 * 16777216 / (dist * dist))); }   /* it lies on cloth that is itself drawn a little nearer than it is */
    gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); const soft = !h.once && dist < (low ? 2.5 : 6); gl.uniform1f(u.uCut, soft ? .62 : .4); gl.uniform1f(u.uPass, 0); gl.drawElements(gl.TRIANGLES, count * PER, gl.UNSIGNED_SHORT, 0); api.draws++; if (h.cord) { gl.drawElements(gl.TRIANGLES, 130 * 6, gl.UNSIGNED_SHORT, RIB * PER * 2); api.draws++; }
    if (soft) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.depthFunc(gl.LESS); gl.uniform1f(u.uPass, 1); gl.drawElements(gl.TRIANGLES, count * PER, gl.UNSIGNED_SHORT, 0); api.draws++; gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (h.near) { gl.polygonOffset(0, 0); gl.disable(gl.POLYGON_OFFSET_FILL); } return true;
  }
  const CR = new Float32Array(3), CT = new Float32Array(3);   /* the older a hair the more sun and salt it has had: her lengths are lighter than what grows at her head */
  const CORDC = [.17, .082, .024], HERS = { root: [.0095, .0064, .005], tip: [.019, .012, .0084], grey: 0, white: [.34, .33, .31], a: [.03, .034, .06], b: [.3, .22, .13] };
  const own = () => { const e = STRAND16.sets.get('lisuna'); return e && e.state === 1 ? e.col : HERS; };

  /* ---------- this frame's handfuls ----------
     What holds the hair is drawn first and its real bones are kept (nothing is copied unless somebody asked). Then each is laid out and drawn, in the same pass as the people. */
  const jobs = [], WHO = [null, null], BONES = [new Float32Array(56 * 16), new Float32Array(56 * 16)], HAVE = [0, 0]; let nj = 0, watch = 0;
  function show(fn, arg) { if (nj < 24) { let j = jobs[nj]; if (!j) jobs[nj] = j = { fn: null, arg: null }; j.fn = fn; j.arg = arg; nj++; } }
  /* read this person's bones when they are drawn: slot 0 or 1, by who they are (castId or uid) */
  function hands(slot, id) { WHO[slot] = id; watch = 2; }
  if (typeof drawHumanMesh === 'function') {
    const CROWN = .209;   // from the pivot of her skull to the top of her hair, on the mesh
    const drawn = drawHumanMesh; drawHumanMesh = function (d, a, k, e, x, y, z, w, n, m, t, o) { const r = drawn.apply(this, arguments); if (api.eye && o && o.pose117 && d && d.castId === api.eye.of && HU.bones) { const b = HU.bones, e = api.eye; e.x = b[44] + b[36] * CROWN; e.y = b[45] + b[37] * CROWN; e.z = b[46] + b[38] * CROWN; e.n++; } if (watch && o && o.pose117 && d) { const s = WHO[0] != null && (d.castId === WHO[0] || d.uid === WHO[0]) ? 0 : WHO[1] != null && (d.castId === WHO[1] || d.uid === WHO[1]) ? 1 : -1; if (s >= 0 && HU.bones && HU.bones.length >= 896) { BONES[s].set(HU.bones.length === 896 ? HU.bones : HU.bones.subarray(0, 896)); HAVE[s] = 1; } } return r; };
  }
  if (typeof HH !== 'undefined' && HH.on) HH.on('drawAmbient:after', L => {
    if (!nj) { if (watch) { watch--; HAVE[0] = HAVE[1] = 0; } if (vb && ++idle > 1800) free(); api.shown = 0; return; }
    const n = nj; nj = 0; api.shown = n; const cull = gl.isEnabled(gl.CULL_FACE), blend = gl.isEnabled(gl.BLEND), mask = gl.getParameter(gl.DEPTH_WRITEMASK), unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const prev = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.depthMask(true);   /* what was set before is read once a frame, however many handfuls there are, and put back after the last */
    for (let i = 0; i < n; i++) try { jobs[i].fn(jobs[i].arg, L, HAVE[0] ? BONES[0] : null, HAVE[1] ? BONES[1] : null); } catch (e) { api.err = String(e && e.stack || e); } HAVE[0] = HAVE[1] = 0;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, prev); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.depthMask(mask); if (cull) gl.enable(gl.CULL_FACE); if (blend) gl.enable(gl.BLEND); else gl.disable(gl.BLEND);
    try { restoreProgE(); } catch (_) {}
  }, { id: 'claudeA-hank16', owner: 'claudeA', order: 520 });

  /* ---------- in somebody's hand ----------
     A fist is measured on the bones as they are drawn: the ring of the first finger and of the last, their middles, and the way from one to the other.
     o: [first x y z, last x y z, way x y z, how wide the ring is, this body's scale] */
  const FIST = [new Float32Array(11), new Float32Array(11), new Float32Array(11)];
  function ring(B, b, o, a) {   /* the middle of the circle through a finger's three joints */
    const p = b * 16 + 12, ax = B[p], ay = B[p + 1], az = B[p + 2], ux = B[p + 16] - ax, uy = B[p + 17] - ay, uz = B[p + 18] - az, vx = B[p + 32] - ax, vy = B[p + 33] - ay, vz = B[p + 34] - az, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nn = nx * nx + ny * ny + nz * nz, uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz;
    if (nn < 1e-14) { o[a] = ax; o[a + 1] = ay; o[a + 2] = az; return 0; }
    const cx = (uu * (vy * nz - vz * ny) + vv * (ny * uz - nz * uy)) / (2 * nn), cy = (uu * (vz * nx - vx * nz) + vv * (nz * ux - nx * uz)) / (2 * nn), cz = (uu * (vx * ny - vy * nx) + vv * (nx * uy - ny * ux)) / (2 * nn), r = hypot(cx, cy, cz), k = min(1, .03 / max(r, 1e-6)); o[a] = ax + cx * k; o[a + 1] = ay + cy * k; o[a + 2] = az + cz * k; return r * k;
  }
  function fist(B, left, o) { const b = left ? 26 : 41, r = ring(B, b + 3, o, 0), q = ring(B, b + 12, o, 3); let x = o[3] - o[0], y = o[4] - o[1], z = o[5] - o[2]; const l = hypot(x, y, z) || 1; o[6] = x / l; o[7] = y / l; o[8] = z / l; o[9] = (r + q) / 2; o[10] = hypot(B[16], B[17], B[18]); return o; }
  if (typeof BHANDS !== 'undefined' && BHANDS.poses) { BHANDS.poses.hank = [[-.22, .20, 1.25, .85], [1.22, 1.44, .78, 0], [1.26, 1.48, .80, 0], [1.30, 1.52, .82, 0], [1.34, 1.54, .84, -.02]]; if (typeof RIG104_HANDS !== 'undefined') RIG104_HANDS.hank = [1.26, 1.48, .80]; }
  const V3 = new Float32Array(3), at = (B, b, x, y, z, o, i) => { const m = b * 16; o[i] = B[m] * x + B[m + 4] * y + B[m + 8] * z + B[m + 12]; o[i + 1] = B[m + 1] * x + B[m + 5] * y + B[m + 9] * z + B[m + 13]; o[i + 2] = B[m + 2] * x + B[m + 6] * y + B[m + 10] * z + B[m + 14]; }, way = (B, b, x, y, z, o) => { const m = b * 16; o[0] = B[m] * x + B[m + 4] * y + B[m + 8] * z; o[1] = B[m + 1] * x + B[m + 5] * y + B[m + 9] * z; o[2] = B[m + 2] * x + B[m + 6] * y + B[m + 10] * z; };
  const pin = (R, i, x, y, z) => { const a = i * 3, k = R.live ? 1 : 0; R.p[a] = k ? R.x[a] : x; R.p[a + 1] = k ? R.x[a + 1] : y; R.p[a + 2] = k ? R.x[a + 2] : z; R.x[a] = x; R.x[a + 1] = y; R.x[a + 2] = z; R.hold[i] = 1; };
  const lay = (h, i, R, j, r, slack, flat, light, spread) => point(h, i, R.x[j * 3], R.x[j * 3 + 1], R.x[j * 3 + 2], r, slack, flat, light, spread), air = [0, 0, 0], breeze = (x, y, z) => { if (typeof wind117 === 'function') wind117(x, y, z, air); else air[0] = air[1] = air[2] = 0; for (let i = 0; i < 3; i++) air[i] = cl(air[i] || 0, -4, 4) * .22; return air; };
  /* what a loose end can lie on: her neck, shoulder, chest and thighs [bone, from, to, thickness], measured from her own body (lisuna.json) */
  const SOLID = [[1, -.05, .1618, .05, .05, .1618, .05, .152], [1, -.14, .2018, 0, -.10, .215, .01, .062], [1, 0, .24, .02, 0, .36, .02, .066], [7, 0, -.02, -.01, 0, -.34, 0, .124], [9, 0, -.02, -.01, 0, -.34, 0, .124], [7, .12, -.06, -.01, .12, -.30, 0, .100], [8, 0, 0, .0, 0, -.33, .02, .062], [10, 0, 0, .0, 0, -.33, .02, .062]];
  function solid(B, R, K) { const o = R.balls || (R.balls = new Float32Array(SOLID.length * 7)); for (let i = 0; i < SOLID.length; i++) { const s = SOLID[i], a = i * 7; at(B, s[0], s[1], s[2], s[3], o, a); at(B, s[0], s[4], s[5], s[6], o, a + 3); o[a + 6] = s[7] * K; } R.nb = SOLID.length; }

  /* ---------- pulled over her shoulder and cut ----------
     From the nape round the side of the neck and over the slope of the shoulder it lies on the skin (measured on her own body in this pose, in the chest's own directions: place, the
     skin's way out, thickness, how flat, how light it is there, how far it is spread). From there it is pulled straight to her left fist, goes in by the thumb and comes out below the little finger. */
  const SKIN = [[.0024, .3627, .0905, .1, .31, .95, .0135, .36, .45, 1.5], [-.0320, .3548, .0900, -.35, .27, .89, .0140, .42, .5, .5], [-.0503, .3472, .0790, -.72, .33, .60, .0140, .50, .55, .12], [-.0660, .3385, .0630, -.78, .62, .05, .0136, .66, .75, 0]];
  const NEAR4 = [-.030, -.010, .010, .030], ENDS4 = [.95, 1.16, 1.20, 1.14], LOOSE = [0, -.010, -.021, -.027];
  const FLAKE = { m: 'flake16', M: new Float32Array(16) }, KNIFE = [FLAKE]; let CUT = null;
  const fresh = () => ({ h: hank({ seed: 1.7 }), g: hank({ seed: 1.7 }), R: rope(24), E: rope(11), bits: [0, 1, 2, 3, 4, 5].map(i => ({ h: hank({ seed: 3 + i * 1.9, ribbons: .022, width: .0011, wind: 1, once: 1 }), t: -1, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, a: 0 })), n: 0, next: 0, cut: false, id: null, t: 0, bx: 0, by: 1, bz: 0, last: 0 });
  /* s: { id, s (0 at her neck, 1 at the far end), k (how deep), cut, on, a (the stroke), n, v (cm), held, floor } */
  function cutting(s, L, A, H) {
    if (!A) return; let q = CUT; if (!q) q = CUT = fresh(); const now = performance.now() / 1000; if (q.id !== s.id) { q.id = s.id; q.R.live = q.E.live = false; q.cut = false; q.n = 0; q.next = 0; for (const b of q.bits) b.t = -1; q.R.gap = -1; }
    const h = q.h, R = q.R, F = fist(A, true, FIST[0]), K = F[10], G = H && s.held ? fist(H, false, FIST[1]) : null, X = R.x; R.hold.fill(0); R.floor = s.floor; R.r = .009 * K; R.stiff = .12; R.drag = 2.4; if (now - q.last > .5) R.live = false; q.last = now;
    for (let i = 0; i < 4; i++) { const p = SKIN[i]; at(A, 1, p[0], p[1], p[2], V3, 0); pin(R, i, V3[0], V3[1], V3[2]); }
    /* the fist: in by the thumb, out below the little finger */
    const fx = F[6], fy = F[7], fz = F[8], inn = .013 * K / .79, tx = F[0] - fx * inn, ty = F[1] - fy * inn, tz = F[2] - fz * inn, nx = X[9], ny = X[10], nz = X[11], dx = tx - nx, dy = ty - ny, dz = tz - nz, D = hypot(dx, dy, dz) || .1, hx = dx / D, hy = dy / D, hz = dz / D, u = .24 + .54 * s.s;
    /* the blade, from between her thumb and first finger to the hair */
    const P = fist(A, false, FIST[2]), px = P[0] - P[6] * .014, py = P[1] - P[7] * .014, pz = P[2] - P[8] * .014, cx = nx + dx * u, cy = ny + dy * u - .003, cz = nz + dz * u; let bx = cx - px, by = cy - py, bz = cz - pz; const bl = hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
    let kx = hy * bz - hz * by, ky = hz * bx - hx * bz, kz = hx * by - hy * bx; const kl = (hypot(kx, ky, kz) || 1) * (ky < 0 ? -1 : 1); kx /= kl; ky /= kl; kz /= kl;
    const thick = cl(.75 + .30 * (s.v - 20) / 60, .75, 1.12), rT = .0122 * K * thick, k = s.k, shove = s.on ? sin(s.a) * .0034 * K : 0, press = (s.on ? .004 : .001) * K;
    if (!s.cut) {
      for (let i = 0; i < 4; i++) { const t = cl(u + NEAR4[i] * K / .79 / D, .05, .94), w = 4 * t * (1 - t), e = Math.exp(-(t - u) * (t - u) * 20); pin(R, 4 + i, nx + dx * t + (bx * shove - kx * press) * e, ny + dy * t - .0035 * w + (by * shove - ky * press) * e, nz + dz * t + (bz * shove - kz * press) * e); }
    } else if (!q.cut) {
      /* it gives. What is on her head falls to its new length; the rest stays in the two hands */
      q.cut = true; q.t = now; const E = q.E; E.live = true; E.t = now; E.r = .007 * K; E.stiff = .02; E.drag = 1.4; for (let i = 0; i < 11; i++) { const f = i < 2 ? 0 : (i - 1) / 9, a = i * 3, ux = i ? nx + (cx - nx) * f * .97 : X[6], uy = i ? ny + (cy - ny) * f * .97 + .004 * f : X[7], uz = i ? nz + (cz - nz) * f * .97 : X[8]; E.x[a] = E.p[a] = ux; E.x[a + 1] = E.p[a + 1] = uy; E.x[a + 2] = E.p[a + 2] = uz; if (i) E.l[i] = hypot(ux - E.x[a - 3], uy - E.x[a - 2], uz - E.x[a - 1]); }
      for (let i = 4; i < 8; i++) { const f = (i - 4) / 4, a = i * 3; X[a] = R.p[a] = cx + (tx - cx) * f; X[a + 1] = R.p[a + 1] = cy + (ty - cy) * f; X[a + 2] = R.p[a + 2] = cz + (tz - cz) * f; R.l[i] = hypot(tx - cx, ty - cy, tz - cz) / 4; } R.l[8] = R.l[7]; R.gap = 4; for (let i = 0; i < 3; i++) shed(q, cx, cy, cz, K, now);
    }
    pin(R, 8, tx, ty, tz); pin(R, 9, (F[0] + F[3]) / 2, (F[1] + F[4]) / 2, (F[2] + F[5]) / 2); pin(R, 10, F[3] + fx * inn, F[4] + fy * inn, F[5] + fz * inn);
    const past = max(0, s.v - 60) / 100 * K; let tail = 0;
    if (G) {
      const gx = G[6], gy = G[7], gz = G[8], jx = G[0] - gx * inn, jy = G[1] - gy * inn, jz = G[2] - gz * inn; pin(R, 17, jx, jy, jz); pin(R, 18, (G[0] + G[3]) / 2, (G[1] + G[4]) / 2, (G[2] + G[5]) / 2); pin(R, 19, G[3] + gx * inn, G[4] + gy * inn, G[5] + gz * inn);
      const far = hypot(jx - X[30], jy - X[31], jz - X[32]), len = max(far * 1.16, .135 * K / .79 + past * .4); if (!R.live) q.slack = len; else if (q.slack < far * 1.05) q.slack = far * 1.05; for (let i = 11; i <= 17; i++) R.l[i] = q.slack / 7; tail = cl(.125 * K / .79 + past * .6, .11, .4); for (let i = 20; i < 24; i++) R.l[i] = tail / 4;
      if (!R.live) { for (let i = 11; i < 17; i++) { const f = (i - 10) / 7, a = i * 3, w = 4 * f * (1 - f); X[a] = X[30] + (jx - X[30]) * f; X[a + 1] = X[31] + (jy - X[31]) * f - .03 * w; X[a + 2] = X[32] + (jz - X[32]) * f; } for (let i = 20; i < 24; i++) { X[i * 3] = X[57]; X[i * 3 + 1] = X[58] - tail / 4 * (i - 19); X[i * 3 + 2] = X[59]; } }
    } else {
      tail = cl(.25 * K / .79 + past, .12, .55); for (let i = 11; i < 24; i++) { R.l[i] = tail / 13; if (!R.live) { X[i * 3] = X[30] + fx * .004; X[i * 3 + 1] = X[31] - tail / 13 * (i - 10); X[i * 3 + 2] = X[32] + fz * .004; } }
    }
    solid(A, R, K); breeze(X[30], X[31], X[32]); run(R, now, air[0], air[2]);
    /* thickness: free, packed in a fist, thinner where it has been cut into, and gone at the ends */
    const rF = .0079 * K, rS = .0135 * K * thick, first = s.cut ? 4 : 0; h.n = 24 - first; h.blunt = 0; h.whole = 0;
    for (let i = first; i < 24; i++) {
      let r, l, f = 1, g = 1, sp = 0; if (i < 4) { const p = SKIN[i]; r = p[6] * K * thick; l = .12; f = p[7]; g = p[8]; sp = p[9]; } else if (i < 8) { const e = i === 5 || i === 6 ? 1 : .45; r = s.cut ? rS * (i === 4 ? 1.15 : 1) : i === 7 ? rT * .92 : rT * (1 - .22 * k * e); l = s.cut ? .9 : .05; g = i < 5 ? .9 : 1; }
      else if (i < 11) { r = i === 8 ? rF * 1.12 : rF; l = .1; g = .42; } else if (G) { if (i < 17) { const e = min(i - 10, 17 - i); r = e === 1 ? rS * .90 : e === 2 ? rS * 1.02 : rS * 1.04; l = e === 1 ? .45 : .9; sp = LOOSE[e] * K; } else if (i < 20) { r = rF; l = .1; g = .42; } else { r = rS * ENDS4[i - 20]; l = .6 + .13 * (i - 20); } } else { const e = (i - 10) / 13; r = rS * (i === 11 ? .9 : 1.08 - .16 * e * e); l = min(1, .35 + e); }
      lay(h, i - first, R, i, r, l, f, g, sp);
    }
    way(A, 1, SKIN[0][3], SKIN[0][4], SKIN[0][5], V3); if (first) dress(h, kx, ky, kz, .2); else dress(h, V3[0], V3[1], V3[2]);
    const c = h.cut; c.at = 5.5; c.k = s.cut ? 0 : k; c.open = .34 + 1.05 * k; c.gap = .16 + 1.05 * k; c.x = kx; c.y = ky; c.z = kz; h.whole = s.cut ? .8 : 0;
    /* the blade: its edge is on the hair and goes through it with the strokes */
    { const M = FLAKE.M, side = s.cut ? .012 : rT * (1 - 2 * k) + .0098, sc = .80 + .16 * (1 - cl(s.s / .35, 0, 1)); if (!s.cut) { q.ox = cx + kx * side + bx * shove; q.oy = cy + ky * side + by * shove; q.oz = cz + kz * side + bz * shove; q.kx = kx; q.ky = ky; q.kz = kz; } let ex = (s.cut ? bx * bl : q.ox - px), ey = s.cut ? by * bl + .02 : q.oy - py, ez = s.cut ? bz * bl : q.oz - pz; const el = hypot(ex, ey, ez) || 1; ex /= el; ey /= el; ez /= el; let yx = q.kx || kx, yy = q.ky || ky, yz = q.kz || kz; const yd = yx * ex + yy * ey + yz * ez; yx -= ex * yd; yy -= ey * yd; yz -= ez * yd; const yl = hypot(yx, yy, yz) || 1; yx /= yl; yy /= yl; yz /= yl; const zx = -ex, zy = -ey, zz = -ez, ux = yy * zz - yz * zy, uy = yz * zx - yx * zz, uz = yx * zy - yy * zx;
      M[0] = ux * sc; M[1] = uy * sc; M[2] = uz * sc; M[3] = 0; M[4] = yx * sc; M[5] = yy * sc; M[6] = yz * sc; M[7] = 0; M[8] = zx * sc; M[9] = zy * sc; M[10] = zz * sc; M[11] = 0; M[12] = px; M[13] = py; M[14] = pz; M[15] = 1; if (C117.M.flake16 || c117Build('flake16')) { const keep = C117.q; C117.q = KNIFE; try { c117Draw(L); } finally { C117.q = keep; } } }
    draw(h, L);
    if (s.cut) {
      const E = q.E, g = q.g; E.hold.fill(0); at(A, 1, SKIN[2][0], SKIN[2][1], SKIN[2][2], V3, 0); pin(E, 0, V3[0], V3[1], V3[2]); at(A, 1, SKIN[3][0], SKIN[3][1], SKIN[3][2], V3, 0); pin(E, 1, V3[0], V3[1], V3[2]); solid(A, E, K); E.floor = s.floor; run(E, now, air[0], air[2]);
      g.n = 13; for (let i = 0; i < 2; i++) { const p = SKIN[i]; at(A, 1, p[0], p[1], p[2], V3, 0); point(g, i, V3[0], V3[1], V3[2], p[6] * K * thick, .15, p[7], p[8], p[9]); } const age = min(1, (now - q.t) * 2.2); for (let i = 0; i < 11; i++) { const p = SKIN[min(3, i + 2)], f = i / 10; lay(g, i + 2, E, i, i < 2 ? p[6] * K * thick : rS * (1 + .35 * f * age), .2 + .8 * f * age, i < 2 ? p[7] : .8 + .2 * f, i < 2 ? p[8] : .9, 0); }
      way(A, 1, SKIN[0][3], SKIN[0][4], SKIN[0][5], V3); dress(g, V3[0], V3[1], V3[2]); g.blunt = 1; g.cut.k = 0; draw(g, L);
    }
    /* a few cut hairs come down with every stroke or two */
    if (s.on && !s.cut && s.n > 1 && s.n !== q.n) shed(q, cx, cy, cz, K, now); q.n = s.n; for (const b of q.bits) fall(b, L, K, s.floor, now);
  }
  function shed(q, x, y, z, K, now) { const b = q.bits[q.next = (q.next + 1) % q.bits.length]; b.t = b.t0 = now; b.x = x; b.y = y - .01; b.z = z; b.a = now * 7 % 6.28; b.u = .10 * cos(b.a * 3); b.v = -.02; b.w = .10 * sin(b.a * 3); b.l = (.034 + .030 * (b.a % 1)) * K; }
  /* a pinch of hair has so little weight for its size that the air carries it: it soon falls no faster, and turns as it goes */
  function fall(b, L, K, floor, now) {
    if (b.t < 0) return; const dt = min(.05, now - b.t), age = now - b.t0; b.t = now; if (age > 5) { b.t = -1; return; } breeze(b.x, b.y, b.z); const low = b.y <= floor + .006, d = Math.exp(-6 * dt); if (!low) { b.v = b.v * d - .62 * (1 - d); b.u = b.u * d + air[0] * .5 * (1 - d); b.w = b.w * d + air[2] * .5 * (1 - d); b.x += (b.u + .05 * sin(age * 6 + b.a)) * dt; b.y = max(floor + .005, b.y + b.v * dt); b.z += (b.w + .05 * cos(age * 5 + b.a)) * dt; b.a += dt * 2.1; }
    const h = b.h, tilt = low ? 0 : .7 * sin(age * 3 + b.a), cx = cos(b.a), cz = sin(b.a); h.n = 4; for (let i = 0; i < 4; i++) { const f = i / 1.5 - 1, c = (1 - f * f) * b.l * .3; point(h, i, b.x + cx * f * b.l + cz * c, b.y + (low ? 0 : f * tilt * b.l + c * .4), b.z + cz * f * b.l - cx * c, .0055 * K, 1, low ? .4 : 1, 1, 0); } dress(h, 0, 1, 0); h.blunt = 1; draw(h, L);
  }

  /* ---------- tied at one end ----------
     Every length that has been cut away is one of these: a handful with a cord round it a finger's breadth from the end she held. */
  const TIED = new Map();
  function tied(key, n) { let q = TIED.get(key); if (!q) { if (TIED.size > 16) for (const k of TIED.keys()) { TIED.delete(k); break; } TIED.set(key, q = { h: hank({ seed: 2.3 + TIED.size * 1.37 % 5 }), R: rope(n), ok: false, last: 0 }); } return q; }
  /* the thickness of a tied handful along its points: packed at the cord, a brush of short ends beyond it, round, then thinner. at0: where the cord is, in points */
  const girth = (i, n, a, r) => { const d = i - a; return i < a ? r * (.62 + .30 * min(1, a - i)) : r * (d < 1 ? .56 + .40 * d : 1.0 - .20 * Math.pow((i - a) / (n - 1 - a), 3)); };
  /* over her thighs, from the hand that holds the tie, and off the side by its own weight. o: { id, len, floor } */
  function lap(o, L, A) {
    if (!A) return; const q = tied('lap' + o.id, 22), h = q.h, R = q.R, now = performance.now() / 1000, P = fist(A, false, FIST[2]), K = P[10], n = 22, X = R.x; solid(A, R, K); R.floor = o.floor; R.r = .0085 * K; R.stiff = .16; R.drag = 5; R.hold.fill(0); if (now - q.last > .5) R.live = false; q.last = now;
    const b = R.balls, i3 = 3 * 7, e = .013 * K / .79; for (let c = 0; c < 3; c++) TA[c] = b[i3 + c] + (b[i3 + 3 + c] - b[i3 + c]) * .56;   /* her left thigh, a little past its middle */
    let fx = -P[6], fy = -P[7], fz = -P[8], dx = TA[0] - P[0], dy = TA[1] + b[i3 + 6] - P[1], dz = TA[2] - P[2]; const d = hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d; fx = fx * .55 + dx * .45; fy = fy * .3 + dy * .45; fz = fz * .55 + dz * .45; const f = hypot(fx, fy, fz) || 1; fx /= f; fy /= f; fz /= f;
    const mx = (P[0] + P[3]) / 2, my = (P[1] + P[4]) / 2, mz = (P[2] + P[5]) / 2, half = hypot(P[3] - P[0], P[4] - P[1], P[5] - P[2]) / 2 + e; pin(R, 0, mx - fx * (half + .026), my - fy * (half + .026), mz - fz * (half + .026)); pin(R, 1, mx - fx * (half + .010), my - fy * (half + .010), mz - fz * (half + .010)); pin(R, 2, mx, my, mz); pin(R, 3, mx + fx * half, my + fy * half, mz + fz * half);
    const l = max(.1, o.len - .10) / (n - 4), was = R.live; for (let i = 4; i < n; i++) { R.l[i] = l; if (!was) { X[i * 3] = X[9] + dx * l * (i - 3); X[i * 3 + 1] = max(X[10], TA[1] + b[i3 + 6]) + .014; X[i * 3 + 2] = X[11] + dz * l * (i - 3) + .010 * sin((i - 3) * .35); } }
    R.long = 180; run(R, now, 0, 0);
    const r = .0150 * K; h.n = n; for (let i = 0; i < n; i++) lay(h, i, R, i, i === 0 ? r * .95 : i < 4 ? r * .56 : r * (i === 4 ? .85 : 1.08 - .16 * (i - 4) / 17), i < 4 ? .15 : .5 + .4 * (i - 4) / 17, i < 5 ? 1 : .68, i === 2 ? .5 : .95, i > 4 ? .55 * sin(min(1, (i - 4) / 9) * 1.57) : i ? 0 : .3); h.blunt = 0; h.whole = 1; h.near = .022; h.cord = CORD16; CORD16[0] = 1; CORD16[1] = .4; dress(h, 0, 1, 0); draw(h, L);
  }
  const TA = new Float32Array(3), TB = new Float32Array(3), CORD16 = [1.6, .55];
  /* in a closed hand, the tie above the fist and the rest hanging. o: { id, len, floor, left } */
  function inHand(o, L, A) {
    if (!A) return; const q = tied('hand' + o.id, 18), h = q.h, R = q.R, now = performance.now() / 1000, P = fist(A, !!o.left, FIST[2]), K = P[10], n = 18, X = R.x; solid(A, R, K); R.floor = o.floor; R.r = .008 * K; R.stiff = .10; R.drag = 2.6; R.hold.fill(0); if (now - q.last > .5) R.live = false; q.last = now;
    const s = P[7] > .15 ? -1 : 1, fx = -s * P[6], fy = -s * P[7], fz = -s * P[8], a = s > 0 ? 3 : 0, b = s > 0 ? 0 : 3, e = .013 * K / .79;   /* the end hangs out of whichever side of the fist is lower */
    const ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b], by = P[b + 1], bz = P[b + 2]; pin(R, 0, ax - fx * (e + .030), ay - fy * (e + .030), az - fz * (e + .030)); pin(R, 1, ax - fx * (e + .012), ay - fy * (e + .012), az - fz * (e + .012)); pin(R, 2, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); pin(R, 3, bx + fx * e, by + fy * e, bz + fz * e);
    const l = max(.08, o.len - .09); for (let i = 4; i < n; i++) { R.l[i] = l / (n - 4); if (!R.live) { X[i * 3] = X[9]; X[i * 3 + 1] = X[10] - l / (n - 4) * (i - 3); X[i * 3 + 2] = X[11]; } } breeze(X[9], X[10], X[11]); run(R, now, air[0], air[2]);
    const r = .0142 * K; h.n = n; for (let i = 0; i < n; i++) { const f = max(0, i - 3) / (n - 4), w = .024 * f * (1.5 - f) * K / .79; point(h, i, X[i * 3] + w * sin(f * 5.4 + 1.1), X[i * 3 + 1], X[i * 3 + 2] + w * .8 * sin(f * 4.3 + 2.6), i === 0 ? r * .9 : i === 1 ? r * .58 : i < 4 ? r * .56 : r * (i === 4 ? .92 : 1.05 - .15 * (i - 4) / 13), i < 4 ? .15 : .4 + .5 * (i - 4) / 13, 1, i === 2 ? .5 : 1, i ? .34 * f * f : .25); }   /* it was waved while it grew, and keeps it */ h.whole = 1; h.cord = CORD16; CORD16[0] = 1; CORD16[1] = .4; dress(h, 0, 1, 0); draw(h, L);
  }
  /* left somewhere: on the ground in a bend, or tied to a branch. o: { key, x, y, z, a, len, tree, ground (x, z) => height } */
  function left(o, L) {
    const n = 16, q = tied(o.key, n), h = q.h, K = .79, r = .0150 * K, now = performance.now() / 1000; h.n = n; h.whole = 1; h.near = o.tree ? 0 : .05; h.wind = o.tree ? .8 : .1; h.cord = CORD16; CORD16[0] = 1.5; CORD16[1] = .5;
    if (o.tree) { breeze(o.x, o.y, o.z); const g = .5 + .5 * hypot(air[0], air[2]), sw = typeof S !== 'undefined' && S.reduce ? 0 : 1; for (let i = 0; i < n; i++) { const f = i / (n - 1), u = f * f, w = sw * g * .035; point(h, i, o.x + (air[0] * .03 + w * sin(now * 1.7 + o.a + f * 1.4)) * u, o.y - o.len * f, o.z + (air[2] * .03 + w * cos(now * 1.3 + o.a + f)) * u, girth(i, n, 1.5, r), .5 + .4 * f, 1, 1, i ? 0 : .3); } dress(h, sin(o.a), 0, cos(o.a)); }
    else if (!q.ok || q.x !== o.x || q.z !== o.z || q.a !== o.a) {
      q.ok = true; q.x = o.x; q.z = o.z; q.a = o.a; let x = -.46, z = -.05, a = .35; const sa = sin(o.a), ca = cos(o.a); for (let i = 0; i < n; i++) { const f = i / (n - 1); if (i) { a += .10 - .34 * sin(f * 5.2); x += cos(a) / (n - 1); z += sin(a) / (n - 1); } const wx = o.x + (sa * x + ca * z) * o.len, wz = o.z + (ca * x - sa * z) * o.len, g = girth(i, n, 1.5, r); point(h, i, wx, o.ground(wx, wz) + g * .50 + .002, wz, g * 1.12, .75, .50, .85, i ? .1 + .3 * f : .3); } dress(h, 0, 1, 0);
    }
    draw(h, L);
  }
  function done() { CUT = null; TIED.clear(); }
  Object.assign(api, { cutting, lap, inHand, left, done, fist, NP, hank, point, dress, rope, step, run, draw, show, hands, free, VS, made: () => !!vb, ribbons: () => RIB });
  return api;
})();
