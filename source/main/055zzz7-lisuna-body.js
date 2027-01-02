/* =====================================================================================================================
   055zzz7 LISUNA_BODY: Lisuna on the game's own skeleton, the same way Álvaro is (055zt).
   What: her own body on rig97 (1.60 m, the game's axes), as one mesh with a head made for her: the supplied sculpt with the
   arms rebuilt, and a head fitted to Jessie's reference picture, joined at the neck (tools/leads, made offline). Real lids,
   lips, teeth, tongue and eyeballs, every eyelash drawn as itself, six expressions, and painted skin with pores, freckles
   and creases, lit by LEADSKIN16 (055zzz7a). The Woven Warrior dress goes over it, as any outfit can. Every native pose
   drives her: walking, running, work, talk, sitting, fear, carrying, injury, death and the corpse. Any person whose DNA
   carries castId 'orig.lisuna' is drawn this way, so the Valle resident, the shore actor and (later) the player body all
   share one model.
   Why: Jessie, 17 Dec: "she's a main character and needs just as much attention as Alvaro is getting". Codex's renderer
   (055zzz5) plays only its two clips; the native rig gives her the whole animation set and the world's lighting, dirt,
   blood and wet.
   How: bodyDims takes her measured dims; rig97Origins returns her joints (fingers placed by the native layout, moved to
   her hands); meshFor gives an empty mesh, so the native draw only poses the bones; then her parts are drawn with
   rig97Upload's bones. Her face reads the same mood, talk, blink and gaze as everyone's (LEADSKIN16.read) and moves her own
   lids, brows, jaw, lips and smile. No allocation per frame: the empty mesh records and uniforms are reused. If a file of
   hers does not load, LISUNA_BODY stays not ready and she is drawn as the native person the game builds for anyone.
   Her hair moves (22 Dec, Jessie: "she literally looks like a doll", then "research how actual hair flows"): seven
   simulated guide strands (HAIR16, 055zzz6z) swing, trail, bounce, rest on her back and shoulders, drift in the island's
   wind and settle; each hair vertex follows its two nearest guides in the vertex shader, so the waves of her hair mesh
   are kept. Simulated only within 22 m of the camera; past that, and on a device short of vertex uniforms, the hair
   keeps the one-spring sway it had before.
   Her hands are Jessie's (23 Dec: "use my hands on her body"). The supplied model has fingers but one bone a hand, so no
   finger of hers ever moved. At load the model's hands come off at the wrist and the hand sculpted from Jessie's photos and
   videos goes on (055uz, fitted and drawn by 055va HANDSKIN): fifteen bones a hand, 055v's poses and springs, and
   Jessie's captured fingers wherever a pose asks for them (055zzzzw says which clip goes where). Her own skin colour,
   measured above the wrist, and the same light as the rest of her skin. docs/HANDS.md. Her wrist joint is where her wrist
   is, and the forearm shares its turn along its length instead of all at the wrist.
   Research: docs/LISUNA.md (stature 160 cm from the ULPGC skeletal study of Lanzarote women [S]; her dress [S]/[G]).
   ===================================================================================================================== */
const LISUNA_BODY = (() => {
  const api = { ready: false, error: null, draws: 0, meta: null, id: 'orig.lisuna' }, root = 'characters/lisuna/';
  const is = d => d && d.castId === api.id;
  let data = null, prog = null, parts = null, face = null, hands = null, tex = null, empty = null, hairM = null, strands = 0;
  const poseMesh = new Map();
  function image(name) {
    return ASTC1500.image(root + name);   /* pressed for the chip where it can be (000z) */
  }
  function texture(im, sharp) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0);
    const prior = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    const pot = n => (n & (n - 1)) === 0, mip = pot(im.width) && pot(im.height);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (sharp && mip) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, prior); gl.activeTexture(unit); return t;
  }
  /* the triangles of her two arms, for when only her arms are seen, through her own eyes (LIFT16, 055zzzzzzc): every corner more than half on an arm bone */
  function armList(v, ix) {
    const dv = new DataView(v.buffer, v.byteOffset, v.byteLength), I = new Uint16Array(ix.buffer.slice(ix.byteOffset, ix.byteOffset + ix.byteLength)), n = v.byteLength / 48 | 0, on = new Uint8Array(n), out = [];
    for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) { const j = dv.getUint8(i * 48 + 20 + k); if (j >= 3 && j <= 6 || j >= 18 && j <= 21) w += dv.getUint8(i * 48 + 24 + k); } on[i] = w > 140 ? 1 : 0; }
    for (let i = 0; i < I.length; i += 3) if (on[I[i]] && on[I[i + 1]] && on[I[i + 2]]) out.push(I[i], I[i + 1], I[i + 2]);
    return new Uint16Array(out);
  }
  /* 28 Dec 2026 (docs/PERFORMANCE.md): two of her pictures are hardly ever drawn with, the relief of the hair she had before (21 MB on the graphics chip) and the outfit of before (6 MB). They come
     when something first draws with them; for that moment one plain dot of the same colour stands in. */
  const LATE = { 3: ['clothes.jpg', 178, 158, 145], 4: ['hair-normal.jpg', 128, 128, 255] };
  function pic(i) {
    if (tex[i]) return tex[i]; const q = LATE[i], prior = gl.getParameter(gl.TEXTURE_BINDING_2D), t = tex[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([q[1], q[2], q[3], 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.bindTexture(gl.TEXTURE_2D, prior);
    image(q[0]).then(im => { tex[i] = texture(im, i < 4 ? gl.getExtension('EXT_texture_filter_anisotropic') : null); gl.deleteTexture(t); }).catch(e => { api.lateErr = String(e && e.message || e); }); return t;
  }
  api.pic = pic;
  function buffer(target, bytes) { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, bytes, gl.STATIC_DRAW); return b; }
  /* Jessie's sculpted hands, fitted to the wrists tools/leads/export.py cut and measured: the ring each forearm ends in and the
     skin's colour round it, so the hand carries on where the forearm stops (HANDSKIN, 055va). */
  function fitHands() {
    const O56 = data.origins.map(v => v.slice()), H = data.hands, D = data.dims;
    for (let s = 0; s < 2; s++) { const base = s ? 41 : 26, h = s ? 21 : 19, L = BHANDS.layout(D, s ? 1 : -1); for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) O56[base + f * 3 + k] = L[f][k].map((v, i) => v + O56[h][i]); }
    const made = HANDSKIN.fit({ D, O: O56, sex: 'f', sk: H.sk, wr: H.wr, ring: H.ring }); if (!made) throw Error('no sculpted hand'); made.lead = true;   /* lit as the rest of her skin is */
    return { hands: made, info: { vertices: made.lod[0].vertices, triangles: made.lod[0].n / 3, cut: H.removed || 4416, skin: H.sk, wrist: H.wr[0], joint: data.origins[19] } };
  }
  /* a phone draws her pictures at 1024 (000z does the same for the packed ones) */
  const small = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };
  api.loading = (async () => {
    try {
      const get = async u => { const r = await fetch(root + u); if (!r.ok) throw Error(u + ' ' + r.status); return r; }, raw = u => get(u).then(r => r.arrayBuffer()), k = small() ? '-1k' : '';
      data = await (await get('lead.json')).json(); api.meta = data;
      const [lead, cv, ci, hv, hi] = await Promise.all(['lead.bin', 'clothes.bin', 'clothes.idx', 'hair.bin', 'hair.idx'].map(raw)), at = n => new Uint8Array(lead, data.blocks[n][0], data.blocks[n][1]);
      const ims = await Promise.all(['skin' + k + '.jpg', 'skin-n' + k + '.jpg', 'body-skin' + k + '.jpg'].map(image));
      let fit = null; if (typeof BHANDS !== 'undefined' && BHANDS.on && typeof HANDSKIN !== 'undefined') try { fit = fitHands(); } catch (e) { fit = null; api.handErr = String(e && e.stack || e).slice(0, 400); }
      const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER;
      parts = [{ name: 'body', vb: buffer(V, at('skin')), ib: buffer(E, at('skinI')), n: data.parts.body.indices, head: data.parts.body.head, stride: 48 },
        { name: 'clothes', vb: buffer(V, cv), ib: buffer(E, ci), n: data.parts.clothes.indices, stride: data.parts.clothes.stride }, { name: 'hair', vb: buffer(V, hv), ib: buffer(E, hi), n: data.parts.hair.indices, stride: data.parts.hair.stride }];
      { const li = armList(at('skin'), at('skinI')); parts[0].ab = buffer(E, li); parts[0].an = li.length; }
      face = { eyeV: buffer(V, at('eye')), eyeI: buffer(E, at('eyeI')), eyeN: data.eyeIndices, eyes: data.eyes.map(v => new Float32Array(v)), fineV: buffer(V, at('hair')), fineI: buffer(E, at('hairI')), fineN: data.fine.indices, lashN: data.fine.lash,
        head: new Float32Array(data.origins[2]), fineMorph: data.fineMorph, iris: [new Float32Array([.028, .0108, .0062]), new Float32Array([.058, .0235, .0118])], tones: new Float32Array([.009, .0065, .0055, .0165, .0105, .0080]), now: LEADSKIN16.face() }; api.face = face;
      if (fit) { hands = fit.hands; api.hands = fit.info; }
      gl.bindBuffer(E, eb); gl.bindBuffer(V, ab);
      const sharp = gl.getExtension('EXT_texture_filter_anisotropic'); tex = ims.map(im => texture(im, sharp)); empty = gl.createBuffer();
      if (typeof HAIR16 !== 'undefined') try { hairM = HAIR16.build(new Float32Array(hv), 8, data.parts.hair.vertices, data.origins); api.hairModel = hairM; } catch (e) { api.hairErr = String(e && e.message || e); }
      locks();
      api.origins = data.origins; api.ready = true;
    } catch (e) { api.error = String(e && e.message || e); console.error('Lisuna body:', e); }
  })();

  /* Her hair: locks and single strands groomed on her own head and dress (tools/hair/lisuna.py, STRAND16). The supplied hair mesh
     stays as the fallback, when the setting is off or the files don't load. */
  const locks = () => typeof STRAND16 !== 'undefined' && STRAND16.on() ? STRAND16.set('lisuna') : null;

  /* her measured body for the native pose code */
  const dims0 = bodyDims;
  bodyDims = function (d, age) {
    const D = dims0.apply(this, arguments);
    if (api.ready && is(d)) Object.assign(D, data.dims, { lisunaMesh: true, torso: data.origins[13][1] - data.dims.legLen - .075 * data.dims.H / 1.75 });
    return D;
  };
  const origins0 = rig97Origins;
  rig97Origins = function (D) {
    if (!D || !D.lisunaMesh) return origins0.apply(this, arguments);
    const O = origins0.apply(this, arguments), H = data.origins;
    for (let s = 0; s < 2; s++) { /* fingers: the native layout, moved onto her hands */
      const hand = s ? 21 : 19, base = s ? 41 : 26, dx = H[hand][0] - O[hand][0], dy = H[hand][1] - O[hand][1], dz = H[hand][2] - O[hand][2];
      for (let i = base; i < base + 15; i++) if (O[i]) O[i] = [O[i][0] + dx, O[i][1] + dy, O[i][2] + dz];
    }
    for (let i = 0; i < 26; i++) O[i] = H[i].slice();
    return O;
  };
  /* the native draw poses the bones but draws nothing of its own for her */
  const mesh0 = meshFor;
  meshFor = function (d, age, ok, eff) {
    if (!api.ready || !is(d)) return mesh0.apply(this, arguments);
    let m = poseMesh.get(age);
    if (!m) { m = { buf: empty, n: 0, D: bodyDims(d, age), stride: 16, makeHuman63: true, armVerts63: new Float32Array(0), legVerts1411: new Float32Array(0) }; poseMesh.set(age, m); }
    return m;
  };

  /* her mesh is always ready (meshFor builds nothing for her), so the people queue never waits for a cached build:
     huPick only queues people whose native mesh is in HU.cache, and on phones one build a frame is shared by everyone */
  const pick0 = huPick;
  huPick = function (dn) {
    if (api.ready && is(dn)) { HU.skipE = false; return Math.max(.3, HU.res || 1); }
    return pick0.apply(this, arguments);
  };
  function program() {
    if (prog) return prog;
    const deriv = !!gl.getExtension('OES_standard_derivatives');
    /* the strands need G*N + G + 1 more vertex uniforms; bones as uniforms already take 56 x 4 */
    const SG = typeof HAIR16 !== 'undefined' ? HAIR16.G : 0, SN = typeof HAIR16 !== 'undefined' ? HAIR16.N : 0;
    const maxV = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) || 128, used = (RIG97.tex ? 0 : 224) + 26 + 4 + 8;
    strands = hairM && hairM.ok && SG && maxV >= used + SG * SN + SG + 8 ? 1 : 0; api.strands = strands; api.maxV = maxV;
    const HS = strands ? `uniform vec3 uHD[${SG * SN}];uniform float uHYt[${SG}];` : '';
    const HV = strands ? `float ha=atan(aP.x,aP.z-${HAIR16.CZ.toFixed(4)}),hs=clamp((ha-(${HAIR16.AMIN.toFixed(5)}))/${(HAIR16.AMAX - HAIR16.AMIN).toFixed(5)},0.,1.)*${(SG - 1).toFixed(1)};
  float hg=min(floor(hs),${(SG - 2).toFixed(1)}),hw=hs-hg;int i0=int(hg+.5);
  float hyt=mix(uHYt[i0],uHYt[i0+1],hw),hu=clamp((${HAIR16.YR.toFixed(3)}-aP.y)/max(.05,${HAIR16.YR.toFixed(3)}-hyt),0.,1.)*${(SN - 1).toFixed(1)};
  float hk=min(floor(hu),${(SN - 2).toFixed(1)}),hf=hu-hk;int j0=i0*${SN}+int(hk+.5);int j1=j0+${SN};
  vec3 sw=mix(mix(uHD[j0],uHD[j0+1],hf),mix(uHD[j1],uHD[j1+1],hf),hw);float hw2=hu/${(SN - 1).toFixed(1)};` : '';
    prog = mkProg(`precision highp float;
 attribute vec3 aP,aN;attribute vec2 aUV;attribute vec4 aJ,aW;uniform mat4 uVP;uniform vec3 uCam,uO[26];uniform float uStrands;uniform vec4 uSway;${HS}varying vec2 vUV;varying vec3 vN,vP;varying float vD;
 ${rig97BoneSrc()}
 void main(){mat4 A=boneAt(aJ.x),B=boneAt(aJ.y),C=boneAt(aJ.z),D=boneAt(aJ.w);
 vec4 p=(A*vec4(aP-uO[int(aJ.x+.5)],1.))*aW.x+(B*vec4(aP-uO[int(aJ.y+.5)],1.))*aW.y+(C*vec4(aP-uO[int(aJ.z+.5)],1.))*aW.z+(D*vec4(aP-uO[int(aJ.w+.5)],1.))*aW.w;
 // Her hair moves (Jessie, 22 Dec: "it looks so stiff ... she literally looks like a doll"). With the strands on, each
 // hair vertex follows its two nearest simulated guides (HAIR16): its angle round the head picks the guides, its height
 // picks the points along them. Otherwise (far away, or too few uniforms) the old single spring sways it.
  ${strands ? `if(uStrands>.5){${HV}
   float side=aP.x*7.;sw.x+=sin(uSway.w*1.7+aP.y*11.+side)*.0025*hw2;sw.z+=sin(uSway.w*1.3+aP.y*9.-side*.7)*.002*hw2;
   p.xyz+=sw;}else{` : '{'}
  float L=max(0.,1.5-aP.y),hw=clamp(L/.38,0.,1.);hw*=hw;
  vec3 up=normalize(boneAt(2.)[1].xyz);float g=.7*smoothstep(.2,.7,up.y);
  vec3 sw=uSway.xyz*hw+(up-vec3(0.,1.,0.))*L*g;
  float side=aP.x*7.;sw.x+=sin(uSway.w*1.7+aP.y*11.+side)*.007*hw;sw.z+=sin(uSway.w*1.3+aP.y*9.-side*.7)*.006*hw;
  p.xyz+=sw;}
 vN=normalize((A*vec4(aN,0.)).xyz*aW.x+(B*vec4(aN,0.)).xyz*aW.y+(C*vec4(aN,0.)).xyz*aW.z+(D*vec4(aN,0.)).xyz*aW.w);
 vP=p.xyz;vUV=aUV;vD=length(p.xyz-uCam);gl_Position=uVP*p;}`,
 `${deriv ? '#extension GL_OES_standard_derivatives : enable\n' : ''}precision highp float;
 uniform sampler2D uAlbedo;uniform vec3 uCam,uHairC;uniform float uWet,uAlpha,uRough;varying vec2 vUV;varying vec3 vN,vP;varying float vD;${FOGF}${LEADSKIN16.glsl}
 void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);if(dot(n,v)<0.)n=-n;
 ${deriv ? `lsFrame(vP,vUV);vec3 nm=texture2D(uAlbedo,vUV).xyz*2.-1.;n=normalize(n*max(.2,nm.z)+(lsT_*nm.x+lsB_*nm.y)*.7);` : ''}
 lsLight(0.);gl_FragColor=vec4(post(lsOut(lsCloth(uHairC*1.6*mix(1.,.6,uWet),n,v,mix(uRough,.3,uWet),.8,uWet)),vD),uAlpha);}`);
    return prog;
  }
  let O26 = null;
  /* the hair spring, one per person drawn with her body (no allocation per frame once each exists): the hair trails the
     head's velocity by 45 ms on an underdamped spring, so it swings past and settles when she starts, stops or bobs */
  const sway = new WeakMap(); api.sway = new Float32Array(3);
  let strandState = new WeakMap(); const windOut = [0, 0, 0], zeroHD = new Float32Array(typeof HAIR16 !== 'undefined' ? HAIR16.G * HAIR16.N * 3 : 3);
  function hairSway(d, B, now) {
    const hx = B[44], hy = B[45], hz = B[46];
    let s = sway.get(d);
    if (!s) { s = { x: hx, y: hy, z: hz, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, t: now }; sway.set(d, s); return s; }
    let dt = now - s.t; if (dt <= 0) return s;
    s.t = now;
    const jump = Math.hypot(hx - s.x, hy - s.y, hz - s.z);
    if (dt > .25 || jump > .5) { s.x = hx; s.y = hy; s.z = hz; s.ox = s.oy = s.oz = s.vx = s.vy = s.vz = 0; return s; }   /* a cut */
    dt = Math.min(dt, .05);
    const lag = .045, K = 55, C = 7, cap = .1;
    const tx = -(hx - s.x) / dt * lag, ty = -(hy - s.y) / dt * lag, tz = -(hz - s.z) / dt * lag;
    s.x = hx; s.y = hy; s.z = hz;
    s.vx += (K * (tx - s.ox) - C * s.vx) * dt; s.vy += (K * (ty - s.oy) - C * s.vy) * dt; s.vz += (K * (tz - s.oz) - C * s.vz) * dt;
    s.ox = Math.max(-cap, Math.min(cap, s.ox + s.vx * dt)); s.oy = Math.max(-cap * .5, Math.min(cap * .5, s.oy + s.vy * dt));
    s.oz = Math.max(-cap, Math.min(cap, s.oz + s.vz * dt));
    return s;
  }
  /* the supplied hair mesh: the fallback when her strands are off (S.strand16 = false) */
  function drawHair(d, B, L, y, now, hs, wet) {
    const pr = program(), u = pr.u, a = pr.a, p = parts[2], s = p.stride; gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], O26); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz);
    gl.uniform3fv(u.uLight, (L.lab && L.lab.key) || skyState().sd || KEY); gl.uniform3fv(u.uSky, L.sc || ONE); gl.uniform1f(u.uAmbient, L.amb ?? .4); gl.uniform1f(u.uLevel, L.lvl ?? 1); gl.uniform1f(u.uKeyStrength, L.sunF ?? 1); gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uWet, wet);
    gl.uniform4f(u.uSway, hs.ox, hs.oy, hs.oz, now % 1000);
    let live = 0;   /* its guide strands: within 22 m of the camera, in the island's wind; the shader falls back to the spring otherwise */
    if (strands) {
      let st = strandState.get(d); if (!st || st.lead) { st = HAIR16.state(hairM); strandState.set(d, st); }
      if (Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz) < 22 && S.hair16 !== false) {
        if (typeof wind117 === 'function') wind117(B[44], B[45], B[46], windOut); else windOut[0] = windOut[1] = windOut[2] = 0;
        HAIR16.step(hairM, st, B, now, windOut[0], windOut[1], windOut[2], y); live = st.live ? 1 : 0;
        if (live) { api.sway[0] = st.tip[0]; api.sway[1] = st.tip[1]; api.sway[2] = st.tip[2]; api.hair = st; }
      } else if (st.live) HAIR16.reset(st);
      gl.uniform3fv(u['uHD[0]'], live ? st.disp : zeroHD); gl.uniform1fv(u['uHYt[0]'], hairM.yt);
    }
    gl.uniform1f(u.uStrands, live); const hc = data.hairColor; gl.uniform3f(u.uHairC, hc[0], hc[1], hc[2]); setFogU(pr, L.fogNear ?? 40, L.fogFar ?? 200, L.fogCol || FOG);
    gl.uniform1i(u.uAlbedo, 0); gl.uniform1f(u.uRough, data.roughness[2]); gl.bindTexture(gl.TEXTURE_2D, pic(4)); enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW); gl.bindBuffer(gl.ARRAY_BUFFER, p.vb);
    gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, s, 0); gl.vertexAttribPointer(a.aN, 3, gl.BYTE, true, s, 12); gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, s, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, s, 24); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, s, 28);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
  }
  const KEY = [.4, .8, -.45], ONE = [1, 1, 1], FOG = [.6, .7, .8];
  const SAMPLE = [3, 4, 7, 8, 2, 19, 22]; api.sample = new Float32Array(21); /* a few posed joints, for the tests */
  /* where a point of cloth keeps its things: 32 bytes a point, the same in every file of clothes */
  function clothAttrs(a, vb) { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(a.aN, 3, gl.BYTE, true, 32, 12); gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, 32, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 32, 24); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 32, 28); }
  /* her clothes on their pegs (055zzzzzzg): list is [what, matrix, what, matrix ...]; L is the light they hang in */
  api.pegs = function (list, n, L) {
    if (!api.ready || !api.origins || !HU.bones || typeof CLOTHES16 === 'undefined' || !CLOTHES16.ready) return 0; if (!O26) { O26 = new Float32Array(78); for (let i = 0; i < 26; i++) O26.set(data.origins[i], i * 3); }
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE1); const prev1 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.activeTexture(gl.TEXTURE0); const prevT = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE); let k = 0;
    try {
      const pr = LEADSKIN16.skin(), u = pr.u, a = pr.a; LEADSKIN16._pr = pr; gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], O26); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); LEADSKIN16.lamp(u, L);
      gl.uniform1f(u.uAlpha, 1); gl.uniform1f(u.uFeet, -99); for (const q of ['uDirt', 'uBlood', 'uEyes16', 'uPale16', 'uInjury', 'uWet', 'uSkin', 'uLift']) if (u[q]) gl.uniform1f(u[q], 0); if (u.uRot) gl.uniform4f(u.uRot, 0, 0, 0, 0); gl.uniform1f(u.uKind, 2); gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uNrm, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]); gl.activeTexture(gl.TEXTURE0);
      enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW); gl.vertexAttrib4f(a.aA, 0, 0, 0, 0); gl.vertexAttrib4f(a.aB, 0, 0, 0, 0); gl.vertexAttrib4f(a.aC, 0, 0, 0, 0); gl.vertexAttrib4f(a.aK, 0, 0, 1, 0); gl.vertexAttrib4f(a.aS, 0, 1, 0, -1);
      for (let i = 0; i < n; i += 2) if (CLOTHES16.hang(pr, list[i], list[i + 1], parts[1], pic, clothAttrs)) k++;
    } finally { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, prev1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, prevT); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); }
    return k;
  };
  const draw0 = drawHumanMesh;
  drawHumanMesh = function (d, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    if (!api.ready || !is(d)) return draw0.apply(this, arguments);
    api.calls = (api.calls || 0) + 1;
    let result; try { result = draw0.apply(this, arguments); } catch (err) { api.lastErr = String(err && err.message || err); throw err; } /* poses rig97 for her; meshFor gave it nothing to draw */
    const armed = !!(opts && opts.armsOnly63); if (armed && !(opts.arms16 && parts[0].an)) return result;   /* first person arms: her body is not drawn over the camera; what her hands do in LIFT16 is her own two arms */
    const B = HU.bones; for (let i = 0; i < 7; i++) { const j = SAMPLE[i] * 16; api.sample[i * 3] = B[j + 12]; api.sample[i * 3 + 1] = B[j + 13]; api.sample[i * 3 + 2] = B[j + 14]; }
    L = L || {}; if (!O26) { O26 = new Float32Array(78); for (let i = 0; i < 26; i++) O26.set(data.origins[i], i * 3); }
    const old = huProg(), face16 = !!opts?.head16 /* her head alone, on somebody else's body (055zzzzzzzzz6) */, first = armed || !!opts?.eyes16, dirt0 = old.u.uDirt ? Number(gl.getUniform(old.p, old.u.uDirt)) || 0 : 0, blood0 = old.u.uBlood ? Number(gl.getUniform(old.p, old.u.uBlood)) || 0 : 0, bathWet = old.u.uBathWet ? Number(gl.getUniform(old.p, old.u.uBathWet)) || 0 : 0;
    const injury = opts?.face?.encounter16 || 0, now = performance.now() / 1000, hs = hairSway(d, B, now), look = LEADSKIN16.read(face.now, d, !!(opts && opts.talk), now), hair = locks(), dist = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz);
    api.sway[0] = hs.ox; api.sway[1] = hs.oy; api.sway[2] = hs.oz;
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE1); const prev1 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.activeTexture(gl.TEXTURE0);
    const prevT = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE);
    try {
      /* her skin, then the dress over it, in one treatment (LEADSKIN16) */
      const pr = LEADSKIN16.skin(), u = pr.u, a = pr.a, p = parts[0], c = parts[1]; LEADSKIN16._pr = pr; gl.useProgram(pr.p);
      gl.uniform3fv(u['uO[0]'], O26); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz); LEADSKIN16.lamp(u, L);
      gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uDirt, injury ? injury * .72 : dirt0); gl.uniform1f(u.uBlood, blood0); gl.uniform1f(u.uEyes16, first ? 1 : 0); gl.uniform1f(u.uPale16, 0); gl.uniform1f(u.uInjury, injury); gl.uniform1f(u.uWet, bathWet);
      gl.uniform4f(u.uEyeM, .032, 1.499, -.056, .043); gl.uniform4f(u.uLipM, .014, 1.441, -.070, .018); gl.uniform4f(u.uGrain, .7655, .5435, .207, 25.4); LEADSKIN16.morph(u, look, data.morph);
      gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uNrm, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]); gl.activeTexture(gl.TEXTURE0);
      enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aA, a.aB, a.aC, a.aK, a.aS); gl.bindBuffer(gl.ARRAY_BUFFER, p.vb);
      gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 48, 12); gl.vertexAttribPointer(a.aUV, 2, gl.UNSIGNED_SHORT, true, 48, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 48, 20); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 48, 24);
      gl.vertexAttribPointer(a.aA, 4, gl.BYTE, true, 48, 28); gl.vertexAttribPointer(a.aB, 4, gl.BYTE, true, 48, 32); gl.vertexAttribPointer(a.aC, 4, gl.BYTE, true, 48, 36); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, 48, 40); gl.vertexAttribPointer(a.aS, 4, gl.BYTE, true, 48, 44);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, armed ? p.ab : p.ib);
      if (!first) { gl.uniform1f(u.uKind, 0); gl.uniform1f(u.uRough, .5); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.drawElements(gl.TRIANGLES, p.head, gl.UNSIGNED_SHORT, 0); }
      if (!face16) {
      gl.uniform1f(u.uKind, 1); gl.uniform1f(u.uRough, .5); gl.uniform1f(u.uSkin, api.skinDeep ?? 2.6); gl.bindTexture(gl.TEXTURE_2D, tex[2]); if (armed) { enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW); gl.vertexAttrib4f(a.aA, 0, 0, 0, 0); gl.vertexAttrib4f(a.aB, 0, 0, 0, 0); gl.vertexAttrib4f(a.aC, 0, 0, 0, 0); gl.vertexAttrib4f(a.aK, .30, 0, 1, 0); gl.vertexAttrib4f(a.aS, 0, 1, 0, -1);   /* the shade baked in her skin is that of arms hanging at her sides, by her hips: reaching out, they take the light the hands do */
        gl.drawElements(gl.TRIANGLES, p.an, gl.UNSIGNED_SHORT, 0); } else gl.drawElements(gl.TRIANGLES, p.n - p.head, gl.UNSIGNED_SHORT, p.head * 2); gl.uniform1f(u.uSkin, 0);
      if (!armed) {
      enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW); gl.vertexAttrib4f(a.aA, 0, 0, 0, 0); gl.vertexAttrib4f(a.aB, 0, 0, 0, 0); gl.vertexAttrib4f(a.aC, 0, 0, 0, 0); gl.vertexAttrib4f(a.aK, 0, 0, 1, 0); /* the last one marks the inside of the mouth: at 1 the whole dress was lit by how far open it was */ gl.vertexAttrib4f(a.aS, 0, 1, 0, -1);
      const lap = typeof SUPPERMAT16 !== 'undefined' ? SUPPERMAT16.lap(d, HU.bones) : null; if (lap) { const own = HU.bones; HU.bones = lap; try { rig97Upload(pr); } finally { HU.bones = own; } }   /* cross-legged, her skirt lies over her lap (055zzzzzw) */
      gl.uniform1f(u.uKind, 2); gl.uniform1f(u.uRough, data.roughness[1]);
      /* what she has on: her pieces (CLOTHES16, 055zzzzzzf), or the outfit she has had until now, whole */
      if (!(api.dress && api.dress(pr, c, pic, d, age, clothAttrs, dist))) { clothAttrs(a, c.vb); gl.bindTexture(gl.TEXTURE_2D, pic(3)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, c.ib); gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_SHORT, 0); }
      if (lap) rig97Upload(pr);
      } }
      if (!first) { if (dist < 40) LEADSKIN16.drawEyes(face, look, L, B, 0); if (!hair || hair.state !== 1) drawHair(d, B, L, y, now, hs, bathWet); if (S.lash16 !== false) LEADSKIN16.drawFine(face, look, L, dist); }
      api.draws++;
    } catch (err) { api.lastErr = String(err && err.message || err); throw err;
    } finally {
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, prev1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, prevT); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
      if (cull) gl.enable(gl.CULL_FACE);
    }
    if (hair && hair.state === 1 && !first) {   /* simulated within 22 m, in the island's wind; a cut or a teleport resets it */
      let R = strandState.get(d); if (!R || !R.lead) { R = { st: null, lead: true }; strandState.set(d, R); }
      STRAND16.draw(hair, R, B, data.origins, y, L, { sim: dist < 22, wet: Math.max(bathWet, opts?.hairWet16 || 0), dirt: injury ? injury * .72 : dirt0, t: now });
      if (R.st && R.st.live) { api.sway[0] = R.st.tip[0]; api.sway[1] = R.st.tip[1]; api.sway[2] = R.st.tip[2]; api.hair = R.st; api.hairModel = R.st.M; }
    }
    if (hands && !face16) HANDSKIN.draw(hands, L, y, bathWet, injury ? injury * .72 : dirt0, blood0, first, (data.roughness || [])[0] ?? .6, B[316], B[317], B[318]);
    return result;
  };
  /* the character lab (?charlab&lisuna): her body on the native rig, for the tests and for Jessie to look at */
  if (typeof CHARLAB !== 'undefined' && CHARLAB.on && new URLSearchParams(location.search).has('lisuna')) {
    const init = () => {
      if (!CHARLAB.ready || !api.ready) return requestAnimationFrame(init);
      const p = CHARLAB.people[0], d = castDNA112(api.id, 'f'); d.castId = api.id; d.skinRGB = [.43, .27, .17];
      p.dn = d; p.age = 18; p.e.v.dna = d; p.e.v.name = 'Lisuna'; p.e.v.age = 18;
      CHARLAB.set({ subject: 0, view: 'full', state: 'idle-neutral', hud: false }); api.lab = true;
    };
    requestAnimationFrame(init);
  }
  window.LISUNA_BODY = api;
  return api;
})();
