/* =====================================================================================================================
   055va HANDSKIN: the sculpted hand on the two supplied bodies, Lisuna (055zzz7) and Mateo (055zt).
   What: Jessie, 23 Dec 2026: "use my hands on her body", "improve those hand animation too please", "Not just motion but the
   way it looks", "Also make a more masculine version of my hand for playing as Mateo or male heir". The supplied models came
   with their own hands; both now wear the hand sculpted from Jessie's (055uz, tools/hands/bake-hand.py): the original on
   Lisuna, the masculine one on Mateo.
   How: fit() is given a body's joints, its measured wrist and the colour of the skin round that wrist, and returns the two
   hands as buffers in that body's bind pose. draw() draws them with the bones the pose has just written, in the bodies' own
   light, dirt, blood and wet (hands marked `lead` take LEADSKIN16's light, 055zzz7a, as the skin they grow out of does:
   without it a hand came out pale against the forearm in dim light). Within 5 m the skin carries the baked map: creases, knuckle folds, nails, tendons, veins,
   pores; further off, a lighter mesh with the same colours by vertex. Everything is built once; a draw allocates nothing.
   The body's own forearm shows down to the wrist. Over the last 3 cm the hand takes its colour from the forearm, all the way
   round, so there is no line where one skin meets the other.
   Dirt and blood lie on a lead's hand by the place on the resting hand (three spare bytes of each point, vRs), in the same
   smears as on the forearm: by its picture they broke off at the edge of every piece of it (Jessie, 26 Dec 2026: "Fix his
   body model (s) to fit that photo realism").
   Research and what is guessed: docs/HANDS.md, docs/research/BODY-ANATOMY.md.
   ===================================================================================================================== */
const HANDSKIN = (() => {
  const api = { draws: 0, near: 0, err: null }; const progs = [null, null];
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const BINS = 12, bin = (x, z) => (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1 * BINS;
  api.BINS = BINS; api.bin = (x, z) => Math.floor(bin(x, z)) % BINS;
  /* the wrist's own colours, by angle round it (x away from the body's middle, z back) */
  function ringAt(R, x, z, c) { const q = bin(x, z) - .5 + BINS, i = Math.floor(q), u = q - i, a = R[i % BINS], b = R[(i + 1) % BINS]; for (let k = 0; k < 3; k++) c[k] = a[k] + (b[k] - a[k]) * u; return c; }
  /* where a body's own skin ends at the wrist, all the way round: how far out, and which way it faces, in 36 steps, with the height of that edge above the joint. An oval of the same width left the hand
     standing through his skin on one side and short of it on the other (a stepped patch on the inside of the wrist, a tear at the back when it bent; his close-ups, 26 Dec 2026).
     f: the body's points, 12 numbers each (place first, the normal's four bytes at 12); o: the hand's joint; band: how far from it to look; hand: its number. fore: how much of that edge goes with the forearm: the hand's own skin there has to bend exactly as much */
  const RIM = 36;
  api.rim = function (f, n, o, band, hand) {
    const b = new Int8Array(f.buffer, f.byteOffset), u = new Uint8Array(f.buffer, f.byteOffset), at = []; let y0 = 9; for (let i = 0; i < n; i++) { const x = f[i * 12] - o[0], y = f[i * 12 + 1] - o[1], z = f[i * 12 + 2] - o[2]; if (Math.abs(y) < .03 && Math.hypot(x, z) < band) { at.push(i); if (y < y0) y0 = y; } }
    const R = new Float32Array(RIM * 5), W = new Float32Array(RIM); let used = 0;
    for (const i of at) { const x = f[i * 12] - o[0], y = f[i * 12 + 1] - o[1], z = f[i * 12 + 2] - o[2]; if (y > y0 + 2e-4) continue; used++; let own = 0; for (let k = 0; k < 4; k++) if (u[i * 48 + 20 + k] === hand) own += u[i * 48 + 24 + k] / 255; const q = (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1 * RIM, r = Math.hypot(x, z), c = x / r, s = z / r, nx = b[i * 48 + 12] / 127, ny = b[i * 48 + 13] / 127, nz = b[i * 48 + 14] / 127;
      for (let k = Math.floor(q) - 1; k < q + 2; k++) { const w = Math.exp(-((k - q) * (k - q)) * 1.2), j = (k + RIM) % RIM; W[j] += w; R[j * 5] += r * w; R[j * 5 + 1] += (nx * c + nz * s) * w; R[j * 5 + 2] += ny * w; R[j * 5 + 3] += (nz * c - nx * s) * w; R[j * 5 + 4] += (1 - own) * w; } }
    if (used < 24) return null; for (let j = 0; j < RIM; j++) { if (W[j] < .05) return null; for (let k = 0; k < 5; k++) R[j * 5 + k] /= W[j]; } return { y: y0, R };
  };
  const by = v => Math.max(0, Math.min(255, Math.round(v)));
  function rimAt(M, x, z, c) { const q = (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1 * RIM, i = Math.floor(q), u = q - i, a = i % RIM * 5, b = (i + 1) % RIM * 5; for (let k = 0; k < 5; k++) c[k] = M.R[a + k] + (M.R[b + k] - M.R[a + k]) * u; return c; }
  /* o: { D, O (56 origins, fingers on the layout), sex, sk, wr:[left,right], ring:[left,right]; share(y), fore:[l,r]: how much of the
     wrist goes with which forearm bone, to match the body's own skin there; rim:[l,r] from rim() above } */
  api.fit = function (o) { const q = api.fitting(o); let r; do r = q.next(); while (!r.done); return r.value; };
  /* the same, hand after hand: 055zzz7b has it done before somebody is near enough for them (28 Dec 2026) */
  api.fitting = function* (o) {
    const T = BHANDS.tones(o.sk), c = [0, 0, 0], q = [0, 0, 0], e4 = [0, 0, 0, 0, 0], out = { sex: o.sex, sk: o.sk, at: [Math.abs(o.O[21][0]), o.O[21][1], o.O[21][2]], lod: [] };
    for (let l = 0; l < 2; l++) {
      const M = BHANDS.tape(o.sex, l); if (!M) return null;
      const n = M.n * 2, buf = new ArrayBuffer(n * 48), f = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf), u16 = new Uint16Array(buf), I = new Uint16Array(M.F.length * 2);
      for (let s = 0; s < 2; s++) {
        const P = BHANDS.place(M, o.D, s, o.wr[s]), sd = s ? 1 : -1, base = s ? 41 : 26, hand = s ? 21 : 19, Oh = o.O[hand], bone = b => b === 0 ? hand - 1 : b === 1 ? hand : base + b - 2, at = s * M.n;
        for (let i = 0; i < M.n; i++) {
          const y0 = M.P[i * 3 + 1], v = at + i, r = v * 12, B = v * 48, M4 = o.rim && o.rim[s], ar = (o.share || M4) && M.b[i] < 2 && M.b2[i] < 2, b = ar ? hand : bone(M.b[i]), b2 = ar ? o.share ? o.fore[s] : hand - 1 : bone(M.b2[i]);let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
          const in4 = M4 ? sm(-.042, M4.y - .001, y0) : 0; if (M4) { rimAt(M4, x, z, e4); const w = o.wr[s], l = Math.hypot(x, z) || 1, oval = 1.04 / Math.hypot(x / l / w.rx, z / l / w.rz), k = 1 + (e4[0] / oval - 1) * in4; x *= k; z *= k; }
          const lid = M4 && !o.share && ar ? Math.min(y0, M4.y + .004) : y0; y += lid - y0;   // what slips under the forearm ends 4 mm above its edge: a longer stump came through the skin of a bent wrist
          const wt = !ar ? M.w[i] : o.share ? o.share(y0) : y0 > M4.y ? Math.min(1, e4[4] + (lid - M4.y) * 17.8) : e4[4] * sm(-.030, M4.y + .012, y0) / sm(-.030, M4.y + .012, M4.y);   // it bends exactly as the edge it grows out of, and lets go of the forearm down to the middle of the hand
          const tuck = 1 - .13 * (M4 ? 1.9 * sm(M4.y + .0004, M4.y + (o.share ? .012 : .006), y0) : sm(.006, .019, y0)); x *= tuck; z *= tuck;   /* the top of the hand slips under the skin of the forearm */
          const g = o.O[b], h = o.O[b2]; f[r] = x + Oh[0] - g[0]; f[r + 1] = y + Oh[1] - g[1]; f[r + 2] = z + Oh[2] - g[2]; f[r + 9] = g[0] - h[0]; f[r + 10] = g[1] - h[1]; f[r + 11] = g[2] - h[2];
          const e = sm(-.03, .004, y0); let nx = sd * M.N[i * 3], ny = M.N[i * 3 + 1], nz = M.N[i * 3 + 2];
          { const w = o.wr[s], k = 1 / (Math.hypot(x / w.rx / w.rx, z / w.rz / w.rz) || 1), a = sm(-.012, .006, y0); if (in4) { const l = Math.hypot(x, z) || 1, cx = x / l, cz = z / l, a4 = sm(-.016, M4.y, y0); nx += (e4[1] * cx - e4[3] * cz - nx) * a4; ny += (e4[2] - ny) * a4; nz += (e4[1] * cz + e4[3] * cx - nz) * a4; } else { nx += (x / w.rx / w.rx * k - nx) * a; ny *= 1 - a; nz += (z / w.rz / w.rz * k - nz) * a; } const m = 127 / (Math.hypot(nx, ny, nz) || 1); i8[B + 12] = nx * m; i8[B + 13] = ny * m; i8[B + 14] = nz * m; }
          if (M.UV) { u16[v * 24 + 8] = M.UV[i * 2]; u16[v * 24 + 9] = M.UV[i * 2 + 1]; }
          u8[B + 24] = b; u8[B + 25] = b2; const w = Math.round(wt * 255); u8[B + 28] = 255 - w; u8[B + 29] = w; u8[B + 26] = by((x * sd + .128) * 1000); u8[B + 27] = by((y + .205) * 1000); u8[B + 30] = by((z + .128) * 1000);   // and where it lies on the resting hand, in millimetres, for dirt and blood
          BHANDS.skinAt(M, i, T, c); if (o.ring) { ringAt(o.ring[s], x * sd, z, q); for (let k = 0; k < 3; k++) c[k] += (q[k] - c[k]) * e; }
          for (let k = 0; k < 3; k++) u8[B + 32 + k] = Math.max(0, Math.min(255, Math.round(c[k] * 255))); u8[B + 35] = Math.round((o.ring ? e : 0) * 255);
        }
        for (let t = 0; t < M.F.length; t += 3) { const d = s * M.F.length + t; I[d] = at + M.F[t]; I[d + 1] = at + M.F[t + (s ? 1 : 2)]; I[d + 2] = at + M.F[t + (s ? 2 : 1)]; }
        yield;
      }
      const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), vb = gl.createBuffer(), ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bindBuffer(gl.ARRAY_BUFFER, ab);
      out.lod.push({ vb, ib, n: I.length, uv: !!M.UV, vertices: n }); if (l === 0 && o.keep) out.back = { f, F: I, n, half: M.n, only: Uint8Array.from({ length: M.n }, (_, i) => M.b[i] < 2 && M.b2[i] < 2 ? 1 : 0) };   /* for the hairs on the back of it (055zzz7r) */
    }
    return out;
  };
  /* a supplied body kept as loose triangles of 25 (or 26) floats, each vertex stored from its four bones (Mateo, 055zt): take its
     own hands off at the wrist. wrists[s] = { h, e, c:[x,z] (where the wrist's middle is, from the joint), cut, rx, rz } */
  api.moveWrists = function (a, stride, wrists) { for (let i = 0; i < a.length; i += stride) for (let k = 0; k < 4; k++) for (const w of wrists) if (Math.round(a[i + 17 + k]) === w.h) { a[i + k * 3] -= w.c[0]; a[i + k * 3 + 2] -= w.c[1]; } };
  api.cutHands = function (a, O, wrists, share) {
    const st = 25, out = new Float32Array(a.length), side = [0, 0, 0], X = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let n = 0;
    for (let i = 0; i < a.length; i += st * 3) {
      let below = 0;
      for (let v = 0; v < 3; v++) { const o = i + v * st; let best = 17; for (let j = 18; j < 21; j++) if (a[o + j + 4] > a[o + best + 4]) best = j;
        const b = Math.round(a[o + best]), s = b >= 41 || b === 5 || b === 6 || b === 20 || b === 21 ? 2 : b >= 26 || b === 3 || b === 4 || b === 18 || b === 19 ? 1 : 0, b0 = O[Math.round(a[o + 17])];
        side[v] = s; for (let k = 0; k < 3; k++) X[v][k] = a[o + k] + b0[k]; if (s && X[v][1] < O[wrists[s - 1].h][1] + wrists[s - 1].cut) below++; }
      if (below === 3) continue;
      out.set(a.subarray(i, i + st * 3), n);
      for (let v = 0; v < 3; v++) if (side[v]) { const w = wrists[side[v] - 1], c = O[w.h], y = c[1] + w.cut; const o = n + v * st, up = X[v][1] - c[1];
        if (up < .05 && share) { /* the last of the forearm bends with the hand exactly as the hand's own wrist does */ const e = O[w.e], f = share(Math.max(up, w.cut)), lead = Math.round(a[i + v * st + 17]) === w.h;
          for (let k = 0; k < 3; k++) { out[o + k] = X[v][k] - (lead ? c : e)[k]; out[o + 3 + k] = X[v][k] - (lead ? e : c)[k]; out[o + 6 + k] = out[o + 9 + k] = X[v][k] - e[k]; }
          out[o + 17] = lead ? w.h : w.e; out[o + 18] = lead ? w.e : w.h; out[o + 19] = out[o + 20] = w.e; out[o + 21] = lead ? 1 - f : f; out[o + 22] = lead ? f : 1 - f; out[o + 23] = out[o + 24] = 0; }
        if (X[v][1] >= y) continue; /* a triangle that crosses is drawn in to the wrist, inside the new hand */
        const dx = X[v][0] - c[0], dz = X[v][2] - c[2], k = Math.min(1, .92 / (Math.hypot(dx / w.rx, dz / w.rz) || 1)), d = [dx * k - dx, y - X[v][1], dz * k - dz]; for (let q = 0; q < 12; q++) out[o + q] += d[q % 3]; }
      n += st * 3;
    }
    return out.slice(0, n);
  };
  /* the rest origins of the fifteen finger bones, on the hand's own layout from each wrist */
  api.fingers = function (D, O) { for (let s = 0; s < 2; s++) { const base = s ? 41 : 26, w = O[s ? 21 : 19], L = BHANDS.layout(D, s ? 1 : -1); for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) O[base + f * 3 + k] = L[f][k].map((v, i) => v + w[i]); } };
  function program(lead) {
    if (progs[lead]) return progs[lead]; const der = !!gl.getExtension('OES_standard_derivatives');
    const vs = `precision highp float;
 attribute vec3 aP,aN,aO;attribute vec2 aUV;attribute vec4 aJ,aW,aM;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vUV;varying vec3 vN,vP;varying vec4 vC;varying float vD;${lead ? 'varying float vK;varying vec3 vRs;uniform vec3 uHw;' : ''}
 ${rig97BoneSrc()}
 // each vertex is stored from its own bone, with the step to the bone it bends toward
 void main(){mat4 A=boneAt(aJ.x),B=boneAt(aJ.y);vec4 p=(A*vec4(aP,1.))*aW.x+(B*vec4(aP+aO,1.))*aW.y;
 vN=(A*vec4(aN,0.)).xyz*aW.x+(B*vec4(aN,0.)).xyz*aW.y;vUV=aUV;vC=aM;vP=p.xyz;vD=length(p.xyz-uCam);gl_Position=uVP*p;${lead ? `
 // how deep in the fold of a bent wrist: the side the hand leans to, only near the join
 vK=aM.w*.62*smoothstep(.16,.80,dot(normalize(vN),(B*vec4(0.,1.,0.,0.)).xyz-(A*vec4(0.,1.,0.,0.)).xyz));vRs=(vec3(aJ.zw,aW.z*255.)*.001-vec3(.128,.205,.128)+uHw)*vec3(aJ.x>40.5||abs(aJ.x-20.5)<.6?1.:-1.,1.,1.);` : ''}}`;
    const top = `${der ? '#extension GL_OES_standard_derivatives : enable\n' : ''}precision highp float;
 uniform sampler2D uMap;uniform float uMapOn,uEyes16,uDirt,uBlood,uWet,uAlpha,uFeet,uRough;uniform vec3 uSkin,uCam;varying vec2 vUV;varying vec3 vN,vP;varying vec4 vC;varying float vD;${lead ? 'varying float vK;varying vec3 vRs;' : ''}${FOGF}
${lead && der && LEADSKIN16.water ? '\n#define LWHAND\n' : ''} ${lead ? LEADSKIN16.glsl + (LEADSKIN16.water || '') : 'uniform vec3 uLight,uSky;uniform float uAmbient,uLevel,uKeyStrength;'}
 ${BHANDS.glsl}${der ? BHANDS.glslBump : ''}
 ${lead ? `// a lead's hands are the skin of the forearm they grow out of (tools/people/paint_body.py): patches of more and less brown and, apart from them, of more and less blood, from a centimetre down to a pinhead
 float hvH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float hvN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hvH(i),hvH(i+vec2(1.,0.)),f.x),mix(hvH(i+vec2(0.,1.)),hvH(i+vec2(1.,1.)),f.x),f.y)*2.-1.;}
 float hvN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float s=i.z*17.13;vec2 a=i.xy+s,b=a+17.13;return mix(mix(mix(hvH(a),hvH(a+vec2(1.,0.)),f.x),mix(hvH(a+vec2(0.,1.)),hvH(a+1.),f.x),f.y),mix(mix(hvH(b),hvH(b+vec2(1.,0.)),f.x),mix(hvH(b+vec2(0.,1.)),hvH(b+1.),f.x),f.y),f.z);}   // lsN3 of 055zzz7a
 float hvL(vec2 w){float a=dot(w,vec2(.86,.51))+.55*hvN(w*.55)+.2*hvN(w*1.7),b=dot(w,vec2(-.42,.91))+.55*hvN(w*.55+9.)+.2*hvN(w*1.7+5.);return max(1.-abs(fract(a)-.5)*7.,0.)*(.7+.3*hvN(w*.3+3.))+max(1.-abs(fract(b)-.5)*7.,0.)*(.7+.3*hvN(w*.3+6.));}   // the crossed lines of fine skin, their middle at 1` : ''}
 void main(){if(uEyes16>.5&&vD<.10)discard;vec3 n=normalize(vN),c=vC.rgb;float nail=0.;
 if(uMapOn>.5){vec3 m=texture2D(uMap,vUV).rgb;${lead ? 'm.b*=mix(.45,1.,smoothstep(.40,.55,m.b));' : ''}nail=smoothstep(.55,.72,m.b);c=mix(handTone(uSkin,m),vC.rgb,vC.a);${der ? `n=handBump(uMap,vUV,n,vP,${lead ? '.66*(1.-.55*vC.a)' : '1.-vC.a'});` : ''}
  ${lead && der ? `vec2 w16=vUV*250.;float f16=(1.-smoothstep(.12,.42,length(abs(dFdx(w16))+abs(dFdy(w16)))))*(1.-.2*vC.a)*(1.-smoothstep(.55,.85,m.r)*(1.-vC.a))*(1.-smoothstep(.1,.5,m.b)),h16=f16>0.?-hvL(w16)*f16*.000052:0.;{vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,n),r2=cross(n,px);float d=dot(px,r1);n=normalize(abs(d)*n-sign(d)*(dFdx(h16)*r1+dFdy(h16)*r2));c*=1.+h16*2300.;}` : ''}
  ${lead ? `float pm=smoothstep(.55,.85,m.r)*(1.-vC.a),b=.5*hvN(vUV*28.)+.4*hvN(vUV*71.+3.)+.4*hvN(vUV*190.+7.),r=.5*hvN(vUV*21.+11.)+.4*hvN(vUV*55.+5.)+.35*hvN(vUV*150.+9.);
  c*=1.+((b*(1.-.6*pm))*vec3(-.055,-.085,-.12)+(r*(1.+.5*pm)+.25)*vec3(.004,-.052,-.036))*(1.-nail);` : ''}}
 ${lead ? `/* dirt and blood lie on the skin and stay there when the hand moves, in the very smears of the forearm it grows out of (055zzz7a): by the place on the resting hand (vRs), for by its picture they broke off
    at every edge between two pieces of it, and at the wrist. It was a chequer pattern that swam through the hand */
 float h=vP.y-uFeet,dirt=0.,bl=0.;if(uDirt+uBlood>.02){vec3 q=vRs;q.y*=.66;q=q*75.*mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
  if(uDirt>.02){float a=hvN3(q*.16+17.)*.62+hvN3(q*.55+5.)*.38,b=hvN3(q*2.1+3.),lo=1.-smoothstep(.25,.85,h),m=.45+.20*lo;dirt=clamp(uDirt*1.15*(.10+.26*b+.70*smoothstep(.84-m,1.26-m,a+.30*(b-.5)))*(1.-.5*nail),0.,.78);c=mix(c,mix(c*vec3(.44,.36,.28),vec3(.31,.200,.092)*(.7+.6*b),.50),dirt);}
  if(uBlood>.02){float d=hvN3(q*3.7+9.),e=hvN3(q.zxy*2.3+4.),b=hvN3(q+vec3(d-.5,e-.5,d-e)*1.1),a=hvN3(q*.23+3.+vec3(b,d,e)*.5),t=a*.62+b*.26+d*.12+.07*d*smoothstep(.70,.88,b)-1.+.62*clamp(uBlood,0.,1.);
    bl=smoothstep(0.,.30,uBlood)*smoothstep(.4,.9,h)*smoothstep(-.05,.012,t)*(.16+.20*d+.95*smoothstep(-.01,.15,t)*(.75+.5*b)+.30*exp(-t*t*6000.));}}
 float stain=uBlood*.4*min(.9,bl*.8)/max(uBlood,.001);c=mix(c,c*exp(-bl*vec3(.90,2.30,3.10))+vec3(.085,.012,.004)*(1.-exp(-bl*1.4)),1.);   // in these words: behind this line 055zzzzzg puts the blood of his wounds` : ` float h=vP.y-uFeet,grain=.5+.5*sin(vP.x*127.+vP.z*47.)*sin(vP.y*139.);
 float dirt=clamp(uDirt*(.3+.4*grain)*(.2+.8*(1.-smoothstep(.1,.9,h))),0.,.65);c=mix(c,c*vec3(.43,.34,.25),dirt);
 float stain=clamp(uBlood*(.35+.45*grain)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h)),0.,.85);c=mix(c,vec3(.09,.003,.002),stain);`}
`;
    const old = `
 vec3 l=normalize(uLight);float d0=dot(n,l),diff=max(0.,(d0+.15)/1.15);
 vec3 lit=uSky*max(.16,uAmbient)*.55+vec3(1.,.94,.84)*diff*max(.1,uKeyStrength)*.95;
 lit+=vec3(.10,.028,.016)*max(0.,1.-abs(d0+.05)*3.)*max(.1,uKeyStrength); // light through the skin where the sun grazes it
 vec3 H=normalize(l+normalize(uCam-vP));float nh=max(0.,dot(n,H)),spec=pow(nh,mix(10.,75.,1.-uRough*.8))*(.025+uWet*.16)+pow(nh,70.)*nail*.22;
 c=c*lit*max(.6,uLevel)+spec*max(.15,uKeyStrength);gl_FragColor=vec4(post(c,vD),uAlpha);}`;
    /* a hand is closed: what faces away in its smoothed normal is only the last of its edge. Turned right round it lit up as a pale line round every finger, and as dark patches at the wrist.
       And where the back of the hand itself hardly sees the sun, the relief of a knuckle does not catch it alone: at noon they stood there as three pale ovals */
    const skin = `
 vec3 v=normalize(uCam-vP),ng=normalize(vN);${lead ? 'float sd=dot(ng,v);if(sd<0.)ng=normalize(ng-v*sd*1.03);sd=dot(n,v);if(sd<0.)n=normalize(n-v*sd*1.03);' : 'if(dot(ng,v)<0.){ng=-ng;n=-n;}'}float ro=mix(mix(mix(uRough,.24,nail),.75,dirt),.3,stain);float r0=ro;ro=mix(ro,.20,uWet*.85);${lead && der && LEADSKIN16.water ? 'if(uWat16.x>0.)ro=r0;' : ''}   // (055zzzzzg looks for these words too: wet blood shines)
 lsLight(${lead ? '0.' : '.12*(1.-vC.a)'});${lead ? 'n=normalize(n-lsD*(max(dot(n,lsD),0.)*.78*(1.-smoothstep(-.05,.34,dot(ng,lsD)))));' : ''}lsOil=mix(.15,1.,nail);vec3 al=lsLin(c)*mix(1.,${lead && der && LEADSKIN16.water ? 'uWat16.x>0.?1.:.80' : '.80'},uWet);${lead ? 'al*=mix(vec3(1.),vec3(.40,.27,.22),vK);' : ''}
 ${lead && der && LEADSKIN16.water ? `lsNew=step(.5,uWat16.w);float wk=uWat16.x+uWat16.z>.004?1.:0.;if(wk>0.){lwSet(vec3(vUV.x*.287,1.+vUV.y*.290,.013),vP,n,ng,.92,0.);lwL*=wk;lwC*=wk;al=mix(al,pow(max(al,vec3(1e-4)),vec3(1.11)),lwL*(1.-.5*lwC));lsWt=max(lwL,lwC)*.85;}` : ''}   // water on the hands is the water on the rest of him (055zzz7a)
 vec3 l=lsSkin(al,n,ng,v,ro,${lead ? '(.97-.5*vK)*(1.-.4*min(1.,bl)),.25,0.' : '.92,.30,.12*(1.-vC.a)'},1.);${lead && der && LEADSKIN16.water ? 'if(wk>0.&&lwL+lwC>.004)l=lwLit(l,ng,v,.92,1.);' : ''}gl_FragColor=vec4(post(lsOut(l),vD),uAlpha);}`;
    return progs[lead] = lead ? mkProg(vs, top + skin) : L116.mk0(vs, top + old);
  }
  /* call with no vertex array assumptions: sets its own program, attributes and buffers, and puts texture 0 and the index buffer back */
  api.draw = function (h, L, y, wet, dirt, blood, eyes, rough, hx, hy, hz) {
    if (!h) return false;
    try {
      const pr = program(h.lead ? 1 : 0), u = pr.u, a = pr.a, far = Math.hypot(hx - camEx, hy - camEy, hz - camEz), Z = HH.bySize16, near = eyes || (Z && Z.on ? Z.point(L.vp || mVP, far) < Z.hand : far < (HU.res < .7 ? 2.6 : 5)), g = h.lod[near ? 0 : 1], map = near && g.uv ? BHANDS.map(h.sex) : null;
      gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz);
      if (h.lead) { LEADSKIN16._pr = pr; LEADSKIN16.lamp(u, L); }
      else { gl.uniform3fv(u.uLight, (L.lab && L.lab.key) || skyState().sd || KEY0); gl.uniform3fv(u.uSky, L.sc || ONE); gl.uniform1f(u.uAmbient, L.amb ?? .4); gl.uniform1f(u.uLevel, L.lvl ?? 1); gl.uniform1f(u.uKeyStrength, L.sunF ?? 1); }
      gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uWet, wet || 0); gl.uniform1f(u.uDirt, dirt || 0); gl.uniform1f(u.uBlood, blood || 0); gl.uniform1f(u.uEyes16, eyes ? 1 : 0); gl.uniform1f(u.uRough, rough ?? .6); if (u.uHw && h.at) gl.uniform3f(u.uHw, h.at[0], h.at[1], h.at[2]); if (u.uWat16) { const w = h.water; if (w) gl.uniform4f(u.uWat16, w.wet, w.t, w.sweat, w.full); else gl.uniform4f(u.uWat16, 0, 0, 0, 0); }
      gl.uniform3f(u.uSkin, h.sk[0], h.sk[1], h.sk[2]); gl.uniform1f(u.uMapOn, map ? 1 : 0); setFogU(pr, L.fogNear ?? 40, L.fogFar ?? 200, L.fogCol || FOG0);
      const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE);
      if (map) gl.bindTexture(gl.TEXTURE_2D, map); gl.uniform1i(u.uMap, 0);
      enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aM, a.aO); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb);
      gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(a.aN, 3, gl.BYTE, true, 48, 12); gl.vertexAttribPointer(a.aUV, 2, gl.UNSIGNED_SHORT, true, 48, 16);
      gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 48, 24); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 48, 28); gl.vertexAttribPointer(a.aM, 4, gl.UNSIGNED_BYTE, true, 48, 32); gl.vertexAttribPointer(a.aO, 3, gl.FLOAT, false, 48, 36);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
      gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); api.draws++; if (near) api.near++; return true;
    } catch (e) { if (!api.err) { api.err = String(e && e.stack || e).slice(0, 400); try { logErr(api.err, 'handskin'); } catch (_) {} } return false; }
  };
  const KEY0 = [.4, .8, -.45], ONE = [1, 1, 1], FOG0 = [.6, .7, .8];
  if (typeof window !== 'undefined') window.HANDSKIN = api;
  return api;
})();
