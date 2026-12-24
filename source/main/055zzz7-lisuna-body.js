/* =====================================================================================================================
   055zzz7 LISUNA_BODY: Lisuna on the game's own skeleton, the same way Álvaro is (055zt).
   What: her supplied meshes (Balanced Form body, Woven Warrior dress, Midnight Waves hair), bound offline to rig97 by
   tools/lisuna/bind_native.py (arms posed down, turned to the game's axes, 1.60 m), drawn with her own maps. Every native
   pose then drives her: walking, running, work, talk, sitting, fear, carrying, injury, death and the corpse. Any person
   whose DNA carries castId 'orig.lisuna' is drawn this way, so the Valle resident, the shore actor and (later) the player
   body all share one model.
   Why: Jessie, 17 Dec: "she's a main character and needs just as much attention as Alvaro is getting". Codex's renderer
   (055zzz5) plays only its two clips; the native rig gives her the whole animation set and the world's lighting, dirt,
   blood and wet.
   How: bodyDims takes her measured dims; rig97Origins returns her joints (fingers placed by the native layout, moved to
   her hands); meshFor gives an empty mesh, so the native draw only poses the bones; then her parts are drawn with
   rig97Upload's bones. Two face controls from rig.py, blink and jaw, are baked as a 4-byte attribute: she blinks, and
   her jaw moves when she talks. No allocation per frame: the empty mesh records and uniforms are reused.
   Her hair moves (22 Dec, Jessie: "she literally looks like a doll", then "research how actual hair flows"): seven
   simulated guide strands (HAIR16, 055zzz6z) swing, trail, bounce, rest on her back and shoulders, drift in the island's
   wind and settle; each hair vertex follows its two nearest guides in the vertex shader, so the waves of her hair mesh
   are kept. Simulated only within 22 m of the camera; past that, and on a device short of vertex uniforms, the hair
   keeps the one-spring sway it had before.
   Her hands are Jessie's (23 Dec: "use my hands on her body"). The supplied model has fingers but one bone a hand, so no
   finger of hers ever moved. At load the model's hands come off at the wrist and the hand sculpted from Jessie's photos and
   videos goes on (055uz, fitted and drawn by 055va HANDSKIN): fifteen bones a hand, 055v's poses and springs, and
   Jessie's captured fingers wherever a pose asks for them (055zzzzw says which clip goes where). Her own skin colour,
   measured above the wrist. docs/HANDS.md. The wrist joint moves up 4 cm to where her wrist is: it was in
   the palm, so the hand bent in the middle and held things sat in her fingers. The forearm now shares its turn along its
   length instead of all at the wrist.
   Research: docs/LISUNA.md (stature 160 cm from the ULPGC skeletal study of Lanzarote women [S]; her dress [S]/[G]).
   ===================================================================================================================== */
const LISUNA_BODY = (() => {
  const api = { ready: false, error: null, draws: 0, meta: null, id: 'orig.lisuna' }, root = 'characters/lisuna/';
  const is = d => d && d.castId === api.id;
  let data = null, prog = null, parts = null, hands = null, tex = null, empty = null, hairM = null, strands = 0;
  let skirtM = null, skirt = 0; /* her skirt's cloth guides (055zzz6y) */
  const poseMesh = new Map();
  function image(name) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(Error(name)); im.src = root + name; });
  }
  function texture(im) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0);
    const prior = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    const pot = n => (n & (n - 1)) === 0, mip = pot(im.width) && pot(im.height);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, prior); gl.activeTexture(unit); return t;
  }
  function buffer(target, bytes) { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, bytes, gl.STATIC_DRAW); return b; }
  /* Take the model's hands off and fit Jessie's. Everything is done once, on the file's own bytes, before upload.
     CUT is where her wrist is narrowest (measured: 54 mm wide down to 0.91 m, then the thumb begins); JOINT is the wrist. */
  const CUT = .906, JOINT = .901;
  function fitHands(bin, idx, im) {
    const st = data.parts.body.stride, n = data.parts.body.vertices, body = bin.slice(0), F = new Float32Array(body), B8 = new Uint8Array(body), old = new Uint16Array(idx), O = data.origins, k9 = st / 4;
    const near = [], arm = new Uint8Array(n), box = [[9, -9, 9, -9], [9, -9, 9, -9]], tone = [0, 0, 0, 0], ring = [0, 1].map(() => Array.from({ length: HANDSKIN.BINS }, () => [0, 0, 0, 0])), cv = document.createElement('canvas'), g = (cv.width = cv.height = 1, cv.getContext('2d', { willReadFrequently: true }));
    const px = (u, v, q) => { g.drawImage(im, u * im.width - 3, v * im.height - 3, 6, 6, 0, 0, 1, 1); const c = g.getImageData(0, 0, 1, 1).data; for (const t of [tone, q]) { t[0] += c[0] / 255; t[1] += c[1] / 255; t[2] += c[2] / 255; t[3]++; } };
    for (let i = 0; i < n; i++) {
      const j = i * st + 24, x = F[i * k9], y = F[i * k9 + 1], z = F[i * k9 + 2]; let w = 0;
      for (let q = 0; q < 4; q++) { const b = B8[j + q]; if (b === 3 || b === 4 || b === 19 || b === 5 || b === 6 || b === 21) w += B8[j + 4 + q]; }
      if (w < 128) continue;
      const s = x > 0 ? 1 : 0; arm[i] = s + 1;
      if (Math.abs(y - CUT) < .009) { const q = box[s]; if (y >= CUT - .002) { q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); q[2] = Math.min(q[2], z); q[3] = Math.max(q[3], z); } }
      if (y > CUT && y < CUT + .035) near.push(i);
    }
    const O56 = O.map(v => v.slice()), wr = [];
    for (let s = 0; s < 2; s++) {
      const h = s ? 21 : 19, e = s ? 6 : 4, q = box[s], c = [(q[0] + q[1]) / 2, JOINT, (q[2] + q[3]) / 2];
      wr.push({ cx: 0, cz: 0, rx: (q[1] - q[0]) / 2, rz: (q[3] - q[2]) / 2 });
      O[h] = O56[h] = c; O[h - 1] = O56[h - 1] = O[e].map((v, i) => v + (c[i] - v) * .52);
    }
    data.dims.fa = Math.hypot(O[19][0] - O[4][0], O[19][1] - O[4][1], O[19][2] - O[4][2]); data.dims.faR = .0428;   /* her own hand is 72 mm across the knuckles */
    const D = data.dims, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
    /* the forearm: its turn is shared from the elbow to the wrist, and the last 4 cm go over to the hand */
    for (let i = 0; i < n; i++) if (arm[i]) {
      const s = arm[i] - 1, e = s ? 6 : 4, h = s ? 21 : 19, y = F[i * k9 + 1], j = i * st + 24; if (y > 1.02) continue;
      const wh = y > JOINT + .018 ? .35 * clamp01((JOINT + .04 - y) / .022) : .35 + .3 * clamp01((JOINT + .018 - y) / .018), wt = clamp01((1.02 - y) / (1.02 - CUT)) * (1 - wh);
      const a = Math.round(wh * 255), b = Math.round(wt * 255);
      B8[j] = e; B8[j + 1] = h - 1; B8[j + 2] = h; B8[j + 3] = 0; B8[j + 4] = 255 - a - b; B8[j + 5] = b; B8[j + 6] = a; B8[j + 7] = 0;
    }
    /* the cut: whole triangles below it go; one that crosses it is drawn in to the wrist, inside the new hand */
    const index = new Uint16Array(old.length); let m = 0;
    for (let t = 0; t < old.length; t += 3) {
      const a = old[t], b = old[t + 1], c = old[t + 2];
      if (arm[a] && arm[b] && arm[c] && F[a * k9 + 1] < CUT && F[b * k9 + 1] < CUT && F[c * k9 + 1] < CUT) continue;
      index[m++] = a; index[m++] = b; index[m++] = c;
    }
    for (let i = 0; i < n; i++) if (arm[i] && F[i * k9 + 1] < CUT) {
      const s = arm[i] - 1, c = O[s ? 21 : 19], w = wr[s], dx = F[i * k9] - c[0], dz = F[i * k9 + 2] - c[2], r = Math.hypot(dx / w.rx, dz / w.rz) || 1, k = Math.min(1, .94 / r);
      F[i * k9] = c[0] + dx * k; F[i * k9 + 1] = CUT; F[i * k9 + 2] = c[2] + dz * k;
    }
    /* the skin's colour, all round each wrist, so the new hand carries on where the forearm stops */
    for (const i of near) { const s = arm[i] - 1, c = O[s ? 21 : 19], q = ring[s][HANDSKIN.bin((F[i * k9] - c[0]) * (s ? 1 : -1), F[i * k9 + 2] - c[2])]; if (q[3] < 6) px(F[i * k9 + 4], F[i * k9 + 5], q); }
    const sk = tone.slice(0, 3).map(v => v / (tone[3] || 1)), rings = ring.map(R => R.map((q, i) => { for (let k = 0; k < R.length; k++) { const a = R[(i + k) % R.length], b = R[(i - k + R.length) % R.length], p = a[3] ? a : b; if (p[3]) return [p[0] / p[3], p[1] / p[3], p[2] / p[3]]; } return sk; }));
    /* the new hands: Jessie's, sculpted (HANDSKIN, 055va) */
    for (let s = 0; s < 2; s++) { const base = s ? 41 : 26, h = s ? 21 : 19, L = BHANDS.layout(D, s ? 1 : -1); for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) O56[base + f * 3 + k] = L[f][k].map((v, i) => v + O[h][i]); }
    const made = HANDSKIN.fit({ D, O: O56, sex: 'f', sk, wr, ring: rings }); if (!made) throw Error('no sculpted hand');
    return { body, index: index.slice(0, m), hands: made, info: { vertices: made.lod[0].vertices, triangles: made.lod[0].n / 3, cut: (old.length - m) / 3, skin: sk.map(v => +v.toFixed(3)), wrist: wr[0], joint: O[19].map(v => +v.toFixed(4)) } };
  }
  api.loading = (async () => {
    try {
      const get = async u => { const r = await fetch(root + u); if (!r.ok) throw Error(u + ' ' + r.status); return r; };
      data = await (await get('model.json')).json(); api.meta = data;
      const names = ['body', 'clothes', 'hair'];
      const bins = await Promise.all(names.flatMap(n => [n + '.bin', n + '.idx']).map(u => get(u).then(r => r.arrayBuffer())));
      const ims = await Promise.all(['body-2.jpg', 'clothes.jpg', 'hair-normal.jpg']   /* body-2: both lips painted to their edges (tools/lisuna/paint_lips.py) */
        .map(image));
      let fit = null;
      if (typeof BHANDS !== 'undefined' && BHANDS.on && typeof HANDSKIN !== 'undefined') try { fit = fitHands(bins[0], bins[1], ims[0]); bins[0] = fit.body; bins[1] = fit.index; } catch (e) { fit = null; api.handErr = String(e && e.stack || e).slice(0, 400); }
      const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
      parts = names.map((n, i) => ({ name: n, vb: buffer(gl.ARRAY_BUFFER, bins[i * 2]), ib: buffer(gl.ELEMENT_ARRAY_BUFFER, bins[i * 2 + 1]),
        n: data.parts[n].indices, stride: data.parts[n].stride, morph: i === 0 }));
      if (fit) { parts[0].n = fit.index.length; hands = fit.hands; api.hands = fit.info; }
      if (typeof BLIGHT16 !== 'undefined' && BLIGHT16.on) try { /* the shade that stays in folds, under the arm, the sash and the hem (055zzzzzd) */
        const sets = names.map((n, i) => { const st = data.parts[n].stride, f = new Float32Array(bins[i * 2]), b = new Int8Array(bins[i * 2]), k = st / 4;
          return { n: data.parts[n].vertices, p: (j, o) => { o[0] = f[j * k]; o[1] = f[j * k + 1]; o[2] = f[j * k + 2]; }, q: (j, o) => { o[0] = b[j * st + 12]; o[1] = b[j * st + 13]; o[2] = b[j * st + 14]; }, tri: () => new Uint16Array(bins[i * 2 + 1]) }; });
        BLIGHT16.shade(sets, 'lisuna').forEach((b, i) => {
          if (i === 0) { /* a short hide wrap under the skirt, drawn on the body, so that nothing ever shows if cloth lifts */
            const f = new Float32Array(bins[0]), by = new Uint8Array(bins[0]), k = data.parts.body.stride / 4; for (let j = 0; j < data.parts.body.vertices; j++) { let q = 0; for (let c = 1; c < 4; c++) if (by[j * k * 4 + 28 + c] > by[j * k * 4 + 28 + q]) q = c; const bone = by[j * k * 4 + 24 + q], y = f[j * k + 1], x = f[j * k]; if ((bone === 0 || bone === 7 || bone === 9 || bone === 11) && y > .655 + .012 * Math.sin(x * 61) && y < .985) b[j * 4 + 3] = 0; } }
          if (i === 1 && typeof SKIRT16 !== 'undefined') try { /* the skirt below her sash hangs from cloth guides (SKIRT16, 055zzz6y) */
            const by = new Uint8Array(bins[2]); skirtM = SKIRT16.build({ n: data.parts.clothes.vertices, p: sets[1].p, w: (j, J, W) => { for (let q = 0; q < 4; q++) { J[q] = by[j * 32 + 24 + q]; W[q] = by[j * 32 + 28 + q] / 255; } }, hang: () => 1, top: .93, origins: data.origins, bytes: b, areal: 1.4, size: data.height || 1.6 }); api.skirtModel = skirtM;
          } catch (e) { skirtM = null; api.skirtErr = String(e && e.message || e); }
          parts[i].xb = BLIGHT16.buffer(b); });
      } catch (e) { api.shadeErr = String(e && e.message || e); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bindBuffer(gl.ARRAY_BUFFER, ab);
      tex = ims.map(texture); empty = gl.createBuffer();
      if (typeof HAIR16 !== 'undefined') try { hairM = HAIR16.build(new Float32Array(bins[4]), 8, data.parts.hair.vertices, data.origins); api.hairModel = hairM; } catch (e) { api.hairErr = String(e && e.message || e); }
      api.ready = true;
    } catch (e) { api.error = String(e && e.message || e); console.error('Lisuna body:', e); }
  })();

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
    const maxV = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) || 128, used = (RIG97.tex ? 0 : 224) + 26 + 4 + 12;
    strands = hairM && hairM.ok && SG && maxV >= used + SG * SN + SG + 8 ? 1 : 0; api.strands = strands; api.maxV = maxV;
    skirt = skirtM && skirtM.ok && maxV >= used + (strands ? SG * SN + SG + 8 : 0) + 44 ? 1 : 0; api.skirtOn = skirt;
    const HS = strands ? `uniform vec3 uHD[${SG * SN}];uniform float uHYt[${SG}];` : '';
    const HV = strands ? `float ha=atan(aP.x,aP.z-${HAIR16.CZ.toFixed(4)}),hs=clamp((ha-(${HAIR16.AMIN.toFixed(5)}))/${(HAIR16.AMAX - HAIR16.AMIN).toFixed(5)},0.,1.)*${(SG - 1).toFixed(1)};
  float hg=min(floor(hs),${(SG - 2).toFixed(1)}),hw=hs-hg;int i0=int(hg+.5);
  float hyt=mix(uHYt[i0],uHYt[i0+1],hw),hu=clamp((${HAIR16.YR.toFixed(3)}-aP.y)/max(.05,${HAIR16.YR.toFixed(3)}-hyt),0.,1.)*${(SN - 1).toFixed(1)};
  float hk=min(floor(hu),${(SN - 2).toFixed(1)}),hf=hu-hk;int j0=i0*${SN}+int(hk+.5);int j1=j0+${SN};
  vec3 sw=mix(mix(uHD[j0],uHD[j0+1],hf),mix(uHD[j1],uHD[j1+1],hf),hw);float hw2=hu/${(SN - 1).toFixed(1)};` : '';
    prog = (typeof BLIGHT16 !== 'undefined' ? BLIGHT16.mk : L116.mk0)(`precision highp float;
 attribute vec3 aP,aN;attribute vec2 aUV;attribute vec4 aJ,aW,aM;
 uniform mat4 uVP;uniform vec3 uCam,uO[26];uniform vec2 uFace;uniform float uMorph,uHair,uStrands,uCloth;uniform vec4 uSway;${HS}${skirt ? SKIRT16.decl : ''}
 varying vec3 vInjury;varying vec2 vUV;varying vec3 vN,vP;varying float vD;
 ${rig97BoneSrc()}
 void main(){vec3 p0=aP;p0.yz+=aM.xy*uFace.x*uMorph;p0.yz+=aM.zw*uFace.y*uMorph;
 mat4 A=boneAt(aJ.x),B=boneAt(aJ.y),C=boneAt(aJ.z),D=boneAt(aJ.w);
 vec4 p=(A*vec4(p0-uO[int(aJ.x+.5)],1.))*aW.x+(B*vec4(p0-uO[int(aJ.y+.5)],1.))*aW.y+(C*vec4(p0-uO[int(aJ.z+.5)],1.))*aW.z+(D*vec4(p0-uO[int(aJ.w+.5)],1.))*aW.w;
 // Her hair moves (Jessie, 22 Dec: "it looks so stiff ... she literally looks like a doll"). With the strands on, each
 // hair vertex follows its two nearest simulated guides (HAIR16): its angle round the head picks the guides, its height
 // picks the points along them. Otherwise (far away, or too few uniforms) the old single spring sways it.
 if(uHair>.5){
  ${strands ? `if(uStrands>.5){${HV}
   float side=aP.x*7.;sw.x+=sin(uSway.w*1.7+aP.y*11.+side)*.0025*hw2;sw.z+=sin(uSway.w*1.3+aP.y*9.-side*.7)*.002*hw2;
   p.xyz+=sw;}else{` : '{'}
  float L=max(0.,1.5-aP.y),hw=clamp(L/.38,0.,1.);hw*=hw;
  vec3 up=normalize(boneAt(2.)[1].xyz);float g=.7*smoothstep(.2,.7,up.y);
  vec3 sw=uSway.xyz*hw+(up-vec3(0.,1.,0.))*L*g;
  float side=aP.x*7.;sw.x+=sin(uSway.w*1.7+aP.y*11.+side)*.007*hw;sw.z+=sin(uSway.w*1.3+aP.y*9.-side*.7)*.006*hw;
  p.xyz+=sw;}}
 vN=normalize((A*vec4(aN,0.)).xyz*aW.x+(B*vec4(aN,0.)).xyz*aW.y+(C*vec4(aN,0.)).xyz*aW.z+(D*vec4(aN,0.)).xyz*aW.w);
 // Rest coordinates of the eye and lip morphs, so the injury follows the skinned face.
 vInjury=vec3(1.-smoothstep(.24,1.,length((aP-vec3(.032,1.483,-.063))/vec3(.047,.037,.043))),
               1.-smoothstep(.25,1.,length((aP-vec3(.016,1.425,-.069))/vec3(.014,.022,.023))),aP.y);
 ${skirt ? SKIRT16.VS + `
 /* the thigh under the skirt sits a little inside itself, so a long step never shows it through the plait */
 if(uSkOn>.5&&uCloth<.5&&uHair<.5&&(aJ.x<.5||abs(aJ.x-7.)<.5||abs(aJ.x-9.)<.5))p.xyz-=vN*.012*smoothstep(.50,.57,aP.y)*(1.-smoothstep(.93,.98,aP.y));` : ''}
 vP=p.xyz;vUV=aUV;vD=length(p.xyz-uCam);gl_Position=uVP*p;}`,
 `${deriv ? '#extension GL_OES_standard_derivatives : enable\n' : ''}precision highp float;
 uniform float uEyes16,uInjury,uCloth;uniform sampler2D uAlbedo;uniform vec3 uLight,uSky,uCam,uHairC;uniform float uAmbient,uLevel,uKeyStrength,uDirt,uBlood,uWet,uAlpha,uFeet,uHair,uRough;
 varying vec3 vInjury;varying vec2 vUV;varying vec3 vN,vP;varying float vD;${FOGF}
 void main(){if(uEyes16>.5&&(vInjury.z>1.335||vD<.135))discard;vec3 n=normalize(vN),g16=n;
 ${deriv ? `if(uHair>.5){vec3 pX=dFdx(vP),pY=dFdy(vP);vec2 tX=dFdx(vUV),tY=dFdy(vUV);vec3 T=pX*tY.y-pY*tX.y,B=-pX*tY.x+pY*tX.x;float inv=inversesqrt(max(dot(T,T),dot(B,B))+.000001);vec3 nm=texture2D(uAlbedo,vUV).xyz*2.-1.;n=normalize(n*max(.2,nm.z)+(T*inv*nm.x+B*inv*nm.y)*.7);}` : ''}
 vec3 c=uHair>.5?uHairC*7.:texture2D(uAlbedo,vUV).rgb;
 float wrap=0.;
 #ifdef BL16
 wrap=uHair<.5&&uCloth<.5?1.-vX16.w:0.;if(wrap>.5)c=vec3(.21,.135,.09)*(.65+.8*dot(c,vec3(.3,.59,.11)))*(.9+.1*sin(vP.y*310.+sin(vP.x*90.)*2.));
 #endif
 c=mix(c,vec3(.135,.044,.064),vInjury.x*uInjury*.65);
 c=mix(c,vec3(.21,.009,.006),vInjury.y*smoothstep(.45,.9,uInjury));
 float diff=max(0.,(dot(n,normalize(uLight))+.15)/1.15);
 vec3 lit=uSky*max(.16,uAmbient)*.55+vec3(1.,.94,.84)*diff*max(.1,uKeyStrength)*.95;
 float h=vP.y-uFeet,grain=.5+.5*sin(vP.x*127.+vP.z*47.)*sin(vP.y*139.);
 float dirt=uDirt*(.3+.4*grain)*(.2+.8*(1.-smoothstep(.1,.9,h)));c=mix(c,c*vec3(.43,.34,.25),clamp(dirt,0.,.65));
 float stain=uBlood*(.35+.45*grain)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h));c=mix(c,vec3(.09,.003,.002),clamp(stain,0.,.85));
 #ifdef BL16
 // the island's own light (055zzzzzd). The palm weave, the stitches and the hide's grain stand up from their own picture
 float ao=vX16.x;
 if(uHair>.5)c=hair16(c,n,g16,.5,uWet,ao);
 else if(uCloth>.5){float palm=1.-smoothstep(.955,.985,vInjury.z);n=relief16(uAlbedo,vUV,n,mix(.0045,.0065,palm));c=bl16(c,n,g16,0.,mix(.66,.52,palm),mix(.55,.3,palm),uWet,ao);}
 else c=wrap>.5?bl16(c,n,g16,0.,.6,.35,uWet,ao):bl16(c,n,g16,1.,.5,0.,uWet,ao);
 #else
 vec3 H=normalize(normalize(uLight)+normalize(uCam-vP));float spec=pow(max(0.,dot(n,H)),mix(10.,75.,1.-uRough*.8))*(.025+uWet*.16+uHair*.05);
 c=c*lit*max(.6,uLevel)+spec;
 #endif
 gl_FragColor=vec4(post(c,vD),uAlpha);}`);
    return prog;
  }
  /* blink every few seconds; the jaw moves while she talks (the native talk flag) */
  function face(t, talk) {
    const k = t % 4.7, blink = k < .16 ? Math.sin(k / .16 * Math.PI) : 0;
    const jaw = talk ? (.5 + .5 * Math.sin(t * 17)) * (.55 + .4 * Math.sin(t * 6.3)) : 0;
    return [blink, jaw];
  }
  let O26 = null;
  /* the hair spring, one per person drawn with her body (no allocation per frame once each exists): the hair trails the
     head's velocity by 45 ms on an underdamped spring, so it swings past and settles when she starts, stops or bobs */
  const sway = new WeakMap(); api.sway = new Float32Array(3);
  const skirtState = new WeakMap(), strandState = new WeakMap(), windOut = [0, 0, 0], zeroHD = new Float32Array(typeof HAIR16 !== 'undefined' ? HAIR16.G * HAIR16.N * 3 : 3);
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
  const SAMPLE = [3, 4, 7, 8, 2, 19, 22]; api.sample = new Float32Array(21); /* a few posed joints, for the tests */
  const draw0 = drawHumanMesh;
  drawHumanMesh = function (d, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    if (!api.ready || !is(d)) return draw0.apply(this, arguments);
    api.calls = (api.calls || 0) + 1;
    let result; try { result = draw0.apply(this, arguments); } catch (err) { api.lastErr = String(err && err.message || err); throw err; } /* poses rig97 for her; meshFor gave it nothing to draw */
    if (opts && opts.armsOnly63) return result;   /* first person arms: her body is not drawn over the camera */
    const B = HU.bones; for (let i = 0; i < 7; i++) { const j = SAMPLE[i] * 16; api.sample[i * 3] = B[j + 12]; api.sample[i * 3 + 1] = B[j + 13]; api.sample[i * 3 + 2] = B[j + 14]; }
    const pr = program(), u = pr.u, a = pr.a; L = L || {};
    gl.useProgram(pr.p);
    if (!O26) { O26 = new Float32Array(78); for (let i = 0; i < 26; i++) O26.set(data.origins[i], i * 3); }
    gl.uniform3fv(u['uO[0]'], O26);
    gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz);
    const key = (L.lab && L.lab.key) || skyState().sd || [.4, .8, -.45];
    gl.uniform3fv(u.uLight, key); gl.uniform3fv(u.uSky, L.sc || [1, 1, 1]); gl.uniform1f(u.uAmbient, L.amb ?? .4); gl.uniform1f(u.uLevel, L.lvl ?? 1);
    gl.uniform1f(u.uKeyStrength, L.sunF ?? 1); gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); if (pr.bl16) BLIGHT16.set(pr, L);
    const old = huProg(), dirt0 = old.u.uDirt ? Number(gl.getUniform(old.p, old.u.uDirt)) || 0 : 0, blood0 = old.u.uBlood ? Number(gl.getUniform(old.p, old.u.uBlood)) || 0 : 0, bathWet = old.u.uBathWet ? Number(gl.getUniform(old.p, old.u.uBathWet)) || 0 : 0; gl.uniform1f(u.uDirt, dirt0); gl.uniform1f(u.uBlood, blood0);
    const injury = opts?.face?.encounter16 || 0;
    gl.uniform1f(u.uEyes16,opts?.eyes16?1:0);
    gl.uniform1f(u.uInjury, injury);
    if (injury) gl.uniform1f(u.uDirt, injury * .72);
    gl.uniform1f(u.uWet, bathWet);
    const f = face(t || 0, !!(opts && opts.talk)); gl.uniform2f(u.uFace, f[0], f[1]);
    const now = performance.now() / 1000, hs = hairSway(d, B, now);
    gl.uniform4f(u.uSway, hs.ox, hs.oy, hs.oz, now % 1000); api.sway[0] = hs.ox; api.sway[1] = hs.oy; api.sway[2] = hs.oz;
    /* the strands: within 22 m of the camera, in the island's wind; the shader falls back to the spring otherwise */
    let live = 0;
    if (strands) {
      let st = strandState.get(d); if (!st) { st = HAIR16.state(hairM); strandState.set(d, st); }
      const near = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz) < 22 && S.hair16 !== false;
      if (near) {
        if (typeof wind117 === 'function') wind117(B[44], B[45], B[46], windOut); else windOut[0] = windOut[1] = windOut[2] = 0;
        HAIR16.step(hairM, st, B, now, windOut[0], windOut[1], windOut[2], y);
        live = st.live ? 1 : 0;
        if (live) { api.sway[0] = st.tip[0]; api.sway[1] = st.tip[1]; api.sway[2] = st.tip[2]; api.hair = st; }
      } else if (st.live) HAIR16.reset(st);
      gl.uniform3fv(u['uHD[0]'], live ? st.disp : zeroHD); gl.uniform1fv(u['uHYt[0]'], hairM.yt);
    }
    gl.uniform1f(u.uStrands, live);
    if (skirt) { let st = skirtState.get(d); if (!st) skirtState.set(d, st = SKIRT16.state());
      if (S.cloth117 !== false && Math.hypot(B[12] - camEx, B[13] - camEy, B[14] - camEz) < 22) { if (typeof wind117 === 'function') wind117(B[12], B[13] - .3, B[14], windOut); else windOut[0] = windOut[1] = windOut[2] = 0; SKIRT16.step(skirtM, st, B, now, windOut[0], windOut[1], windOut[2], y, bathWet); } else if (st.live) SKIRT16.reset(st);
      SKIRT16.set(gl, u, skirtM, st); api.skirt = st; }
    const hc = data.hairColor || [.01, .006, .005]; gl.uniform3f(u.uHairC, hc[0], hc[1], hc[2]);
    setFogU(pr, L.fogNear ?? 40, L.fogFar ?? 200, L.fogCol || [.6, .7, .8]);
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0);
    const prevT = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE);
    gl.disable(gl.CULL_FACE); gl.uniform1i(u.uAlbedo, 0);
    try {
      for (let i = 0; i < (opts?.eyes16?2:3); i++) {
        const p = parts[i], s = p.stride;
        if (a.aX16 !== undefined) { if (p.morph) enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aM, a.aX16); else enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aX16); BLIGHT16.bind(pr, p.xb, data.parts[p.name].vertices); }
        else if (p.morph) enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aM); else enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW);
        if (!p.morph) gl.vertexAttrib4f(a.aM, 0, 0, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, p.vb);
        gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, s, 0); gl.vertexAttribPointer(a.aN, 3, gl.BYTE, true, s, 12);
        gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, s, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, s, 24);
        gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, s, 28);
        if (p.morph) gl.vertexAttribPointer(a.aM, 4, gl.BYTE, true, s, 32);
        gl.uniform1f(u.uMorph, p.morph ? data.morphScale || 0 : 0);
        gl.uniform1f(u.uHair, i === 2 ? 1 : 0); if (u.uCloth) gl.uniform1f(u.uCloth, i === 1 ? 1 : 0); gl.uniform1f(u.uRough, (data.roughness || [])[i] ?? .6);
        gl.bindTexture(gl.TEXTURE_2D, tex[i]);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
      }
      api.draws++;
    } catch (err) { api.lastErr = String(err && err.message || err); throw err;
    } finally {
      gl.bindTexture(gl.TEXTURE_2D, prevT); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
      if (cull) gl.enable(gl.CULL_FACE);
    }
    if (hands) HANDSKIN.draw(hands, L, y, bathWet, injury ? injury * .72 : dirt0, blood0, !!opts?.eyes16, (data.roughness || [])[0] ?? .6, B[316], B[317], B[318]);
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
