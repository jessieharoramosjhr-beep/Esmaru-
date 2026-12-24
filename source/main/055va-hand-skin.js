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
   Research and what is guessed: docs/HANDS.md.
   ===================================================================================================================== */
const HANDSKIN = (() => {
  const api = { draws: 0, near: 0, err: null }; const progs = [null, null];
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const BINS = 12, bin = (x, z) => (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1 * BINS;
  api.BINS = BINS; api.bin = (x, z) => Math.floor(bin(x, z)) % BINS;
  /* the wrist's own colours, by angle round it (x away from the body's middle, z back) */
  function ringAt(R, x, z, c) { const q = bin(x, z) - .5 + BINS, i = Math.floor(q), u = q - i, a = R[i % BINS], b = R[(i + 1) % BINS]; for (let k = 0; k < 3; k++) c[k] = a[k] + (b[k] - a[k]) * u; return c; }
  /* o: { D, O (56 origins, fingers on the layout), sex, sk, wr:[left,right], ring:[left,right]; share(y), fore:[l,r]: how much of the
     wrist goes with which forearm bone, to match the body's own skin there } */
  api.fit = function (o) {
    const T = BHANDS.tones(o.sk), c = [0, 0, 0], q = [0, 0, 0], out = { sex: o.sex, sk: o.sk, lod: [] };
    for (let l = 0; l < 2; l++) {
      const M = BHANDS.tape(o.sex, l); if (!M) return null;
      const n = M.n * 2, buf = new ArrayBuffer(n * 48), f = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf), u16 = new Uint16Array(buf), I = new Uint16Array(M.F.length * 2);
      for (let s = 0; s < 2; s++) {
        const P = BHANDS.place(M, o.D, s, o.wr[s]), sd = s ? 1 : -1, base = s ? 41 : 26, hand = s ? 21 : 19, Oh = o.O[hand], bone = b => b === 0 ? hand - 1 : b === 1 ? hand : base + b - 2, at = s * M.n;
        for (let i = 0; i < M.n; i++) {
          const y0 = M.P[i * 3 + 1], v = at + i, r = v * 12, B = v * 48, ar = o.share && M.b[i] < 2 && M.b2[i] < 2, b = ar ? hand : bone(M.b[i]), b2 = ar ? o.fore[s] : bone(M.b2[i]), wt = ar ? o.share(y0) : M.w[i]; let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
          const tuck = 1 - .13 * sm(.006, .019, y0); x *= tuck; z *= tuck;   /* the top of the hand slips under the skin of the forearm */
          const g = o.O[b], h = o.O[b2]; f[r] = x + Oh[0] - g[0]; f[r + 1] = y + Oh[1] - g[1]; f[r + 2] = z + Oh[2] - g[2]; f[r + 9] = g[0] - h[0]; f[r + 10] = g[1] - h[1]; f[r + 11] = g[2] - h[2];
          const e = sm(-.03, .004, y0); let nx = sd * M.N[i * 3], ny = M.N[i * 3 + 1], nz = M.N[i * 3 + 2];
          { const w = o.wr[s], k = 1 / (Math.hypot(x / w.rx / w.rx, z / w.rz / w.rz) || 1), a = sm(-.012, .006, y0); nx += (x / w.rx / w.rx * k - nx) * a; ny *= 1 - a; nz += (z / w.rz / w.rz * k - nz) * a; const m = 127 / (Math.hypot(nx, ny, nz) || 1); i8[B + 12] = nx * m; i8[B + 13] = ny * m; i8[B + 14] = nz * m; }
          if (M.UV) { u16[v * 24 + 8] = M.UV[i * 2]; u16[v * 24 + 9] = M.UV[i * 2 + 1]; }
          u8[B + 24] = b; u8[B + 25] = b2; const w = Math.round(wt * 255); u8[B + 28] = 255 - w; u8[B + 29] = w;
          BHANDS.skinAt(M, i, T, c); if (o.ring) { ringAt(o.ring[s], x * sd, z, q); for (let k = 0; k < 3; k++) c[k] += (q[k] - c[k]) * e; }
          for (let k = 0; k < 3; k++) u8[B + 32 + k] = Math.max(0, Math.min(255, Math.round(c[k] * 255))); u8[B + 35] = Math.round((o.ring ? e : 0) * 255);
        }
        for (let t = 0; t < M.F.length; t += 3) { const d = s * M.F.length + t; I[d] = at + M.F[t]; I[d + 1] = at + M.F[t + (s ? 1 : 2)]; I[d + 2] = at + M.F[t + (s ? 2 : 1)]; }
      }
      const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), vb = gl.createBuffer(), ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bindBuffer(gl.ARRAY_BUFFER, ab);
      out.lod.push({ vb, ib, n: I.length, uv: !!M.UV, vertices: n });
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
 attribute vec3 aP,aN,aO;attribute vec2 aUV;attribute vec4 aJ,aW,aM;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vUV;varying vec3 vN,vP;varying vec4 vC;varying float vD;
 ${rig97BoneSrc()}
 // each vertex is stored from its own bone, with the step to the bone it bends toward
 void main(){mat4 A=boneAt(aJ.x),B=boneAt(aJ.y);vec4 p=(A*vec4(aP,1.))*aW.x+(B*vec4(aP+aO,1.))*aW.y;
 vN=(A*vec4(aN,0.)).xyz*aW.x+(B*vec4(aN,0.)).xyz*aW.y;vUV=aUV;vC=aM;vP=p.xyz;vD=length(p.xyz-uCam);gl_Position=uVP*p;}`;
    const top = `${der ? '#extension GL_OES_standard_derivatives : enable\n' : ''}precision highp float;
 uniform sampler2D uMap;uniform float uMapOn,uEyes16,uDirt,uBlood,uWet,uAlpha,uFeet,uRough;uniform vec3 uSkin,uCam;varying vec2 vUV;varying vec3 vN,vP;varying vec4 vC;varying float vD;${FOGF}
 ${lead ? LEADSKIN16.glsl : 'uniform vec3 uLight,uSky;uniform float uAmbient,uLevel,uKeyStrength;'}
 ${BHANDS.glsl}${der ? BHANDS.glslBump : ''}
 void main(){if(uEyes16>.5&&vD<.10)discard;vec3 n=normalize(vN),c=vC.rgb;float nail=0.;
 if(uMapOn>.5){vec3 m=texture2D(uMap,vUV).rgb;${lead ? 'm.b*=mix(.45,1.,smoothstep(.40,.55,m.b));' : ''}nail=smoothstep(.55,.72,m.b);c=mix(handTone(uSkin,m),vC.rgb,vC.a);${der ? 'n=handBump(uMap,vUV,n,vP,1.-vC.a);' : ''}}
 float h=vP.y-uFeet,grain=.5+.5*sin(vP.x*127.+vP.z*47.)*sin(vP.y*139.);
 float dirt=clamp(uDirt*(.3+.4*grain)*(.2+.8*(1.-smoothstep(.1,.9,h))),0.,.65);c=mix(c,c*vec3(.43,.34,.25),dirt);
 float stain=clamp(uBlood*(.35+.45*grain)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h)),0.,.85);c=mix(c,vec3(.09,.003,.002),stain);
`;
    const old = `
 vec3 l=normalize(uLight);float d0=dot(n,l),diff=max(0.,(d0+.15)/1.15);
 vec3 lit=uSky*max(.16,uAmbient)*.55+vec3(1.,.94,.84)*diff*max(.1,uKeyStrength)*.95;
 lit+=vec3(.10,.028,.016)*max(0.,1.-abs(d0+.05)*3.)*max(.1,uKeyStrength); // light through the skin where the sun grazes it
 vec3 H=normalize(l+normalize(uCam-vP));float nh=max(0.,dot(n,H)),spec=pow(nh,mix(10.,75.,1.-uRough*.8))*(.025+uWet*.16)+pow(nh,70.)*nail*.22;
 c=c*lit*max(.6,uLevel)+spec*max(.15,uKeyStrength);gl_FragColor=vec4(post(c,vD),uAlpha);}`;
    const skin = `
 vec3 v=normalize(uCam-vP),ng=normalize(vN);if(dot(ng,v)<0.){ng=-ng;n=-n;}float ro=mix(mix(mix(uRough,.24,nail),.75,dirt),.3,stain);ro=mix(ro,.20,uWet*.85);
 lsLight(.12*(1.-vC.a));lsOil=mix(.15,1.,nail);gl_FragColor=vec4(post(lsOut(lsSkin(lsLin(c)*mix(1.,.80,uWet),n,ng,v,ro,.92,.30,.12*(1.-vC.a),1.)),vD),uAlpha);}`;
    return progs[lead] = lead ? mkProg(vs, top + skin) : L116.mk0(vs, top + old);
  }
  /* call with no vertex array assumptions: sets its own program, attributes and buffers, and puts texture 0 and the index buffer back */
  api.draw = function (h, L, y, wet, dirt, blood, eyes, rough, hx, hy, hz) {
    if (!h) return false;
    try {
      const pr = program(h.lead ? 1 : 0), u = pr.u, a = pr.a, near = eyes || Math.hypot(hx - camEx, hy - camEy, hz - camEz) < (HU.res < .7 ? 2.6 : 5), g = h.lod[near ? 0 : 1], map = near && g.uv ? BHANDS.map(h.sex) : null;
      gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz);
      if (h.lead) { LEADSKIN16._pr = pr; LEADSKIN16.lamp(u, L); }
      else { gl.uniform3fv(u.uLight, (L.lab && L.lab.key) || skyState().sd || KEY0); gl.uniform3fv(u.uSky, L.sc || ONE); gl.uniform1f(u.uAmbient, L.amb ?? .4); gl.uniform1f(u.uLevel, L.lvl ?? 1); gl.uniform1f(u.uKeyStrength, L.sunF ?? 1); }
      gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uWet, wet || 0); gl.uniform1f(u.uDirt, dirt || 0); gl.uniform1f(u.uBlood, blood || 0); gl.uniform1f(u.uEyes16, eyes ? 1 : 0); gl.uniform1f(u.uRough, rough ?? .6);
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
