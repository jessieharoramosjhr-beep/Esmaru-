/* =====================================================================================================================
   055zzz7l MATEO16: Mateo has a new body, head, skin and hair of his own, made like Lisuna's and her people's.
   What: wherever the game drew the supplied model of the founder (055zt), it draws his new one instead: his own face,
   painted skin with pores, eyes with depth, every lash, real arms and feet and the sculpted hands (055va), in the light of
   LEADSKIN16 (055zzz7a), with his groomed waves (055zzz6za; a second head of hair for under his cap). His new clothes come
   from WEAR16 (055zzz7k); any other clothing in his wardrobe is drawn over the new body as it was over the old one.
   Why: Jessie, 25 Dec 2026: "I want you to make new character models or new 3D models for the way that you made for Lizuna's
   people and for Lizuna as well ... just use them as like the basis to how they're gonna look. Like, don't actually use the model
   as a base". So nothing of the supplied mesh, its pictures or its hair is on the screen once this one is there.
   How: he stands on the same joints as before (tools/people, game/characters/people/mateo.*), so every pose, weapon, climb and
   first-person view still fits. The old module still poses him and draws the old garments; its own skin, hair and hands are told to
   draw nothing (their counts are 0 for that one call). Then his skin, eyes, lashes, hands, clothes and hair are drawn here.
   Skin under cloth: every point of the skin has a number, 0 bare, up to 254 drawn in by that many tenths of a millimetre, 255 never
   seen. From it come lists of triangles for each thing he has on and each view: whole, light, arms only, legs only, and without
   his head for his own eyes. They are made once for each outfit, never while he is drawn in one he already wore.
   His body follows his food: the ratios ALVARO_BODY (055zzp) finds once a night, by fat, muscle, famine and hunger, move the new points
   around the same bones, and swell() does the same for his new clothes.
   If a file of his does not come, or S.people16 is false, or he is far off, 055zt draws him as it always did.
   Frame rules: past 1.7 m the light list; the new body within 26 m (12 m on phones); a draw in his new clothes allocates nothing.
   ===================================================================================================================== */
const MATEO16 = (() => {
  const LS = LEADSKIN16, root = 'characters/people/', api = { on: true, err: null, entry: null, grown: 0, count: 0, draws: 0, far: 0, armDraws: 0, legDraws: 0, eyeDraws: 0, oldDraws: 0, wearDraws: 0, hair: null, last: '' };
  const is = d => !!d && d.castId === 'pc.founder', low = () => (S.quality ?? 1) === 0 || HU.res < .7;
  const FULL = 0, FAR = 1, ARMS = 2, LEGS = 3, EYES = 4;
  api.range = () => low() ? 12 : 26;

  /* ---------- the shared skin learns one thing: how high this person's own collar is, so his own eyes do not cut his shoulders away
     (055zzz7a leaves out everything above 1.335 m of Lisuna's rest pose; she is shorter) ---------- */
  let up = false; { const skin0 = LS.skin; let made = null; LS.skin = function () {
    if (made) return made; const mk = mkProg, a = 'vInjury.z>1.335', b = 'uniform float uPale16,uEyes16,uInjury,';
    mkProg = function (v, f) { up = f.includes(a) && f.includes(b); if (!up) api.err = 'the skin has changed: eyes'; return mk.call(this, v, up ? f.replace(a, 'vInjury.z>1.335+uEyeUp16').replace(b, 'uniform float uEyeUp16,uPale16,uEyes16,uInjury,') : f); };
    try { made = skin0.apply(this, arguments); } finally { mkProg = mk; } return made; }; }

  /* ---------- files ---------- */
  const frame = () => new Promise(r => requestAnimationFrame(r)), V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER;
  function image(u) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(Error(u)); im.src = root + u; }); }
  function texture(im, half) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); let src = im;
    if (half) { src = document.createElement('canvas'); src.width = im.width >> 1; src.height = im.height >> 1; const c = src.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, src.width, src.height); }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  function buffer(target, bytes) { const old = gl.getParameter(target === V ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING), b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, bytes, gl.STATIC_DRAW); gl.bindBuffer(target, old); return b; }
  Object.assign(api, { image, texture, low });      /* the shorn head's own skin is fetched with the same two (055zzz7o) */
  /* which part of the body a joint is: 0 trunk, 1 upper arm, 2 lower arm, 3 hand, 4 head and neck, 5 thigh, 6 shin, 7 foot (as 055zt counts them) */
  const PART = new Uint8Array(56); for (const [p, l] of [[4, [2, 14, 15]], [1, [3, 5, 16, 17]], [2, [4, 6, 18, 20]], [3, [19, 21]], [5, [7, 9]], [6, [8, 10]], [7, [22, 23, 24, 25]]]) for (const b of l) PART[b] = p; PART.fill(3, 26);
  api.load = function (name) {
    const e = { name, state: 0, J: null, vb: null, ib: null, fb: null, tex: [], face: null, hands: null, O: null, O56: null, dress: new Map(), now: LS.face() };
    e.wait = (async () => {
      const ask = async u => { const r = await fetch(root + u); if (!r.ok) throw Error(u + ' ' + r.status); return r; }, J = await ask(name + '.json').then(r => r.json()), v = J.pics ? '?v=' + J.pics : '';
      const [bin, ...ims] = await Promise.all([ask(name + '.bin').then(r => r.arrayBuffer()), ...['skin', 'bend', 'body'].map((k, i) => image(name + '-' + k + (J.sharp && i < 2 && !low() ? '-2k' : '') + '.jpg' + v))]);
      const put = (t, n) => buffer(t, new Uint8Array(bin, J.blocks[n][0], J.blocks[n][1])), cut = n => bin.slice(J.blocks[n][0], J.blocks[n][0] + J.blocks[n][1]);
      e.J = J; e.rest = cut('skin'); e.skin = e.rest; e.skinI = new Uint16Array(cut('skinI')); e.farI = new Uint16Array(cut('farI')); e.n = e.rest.byteLength / 48; parts(e);
      e.vb = buffer(V, new Uint8Array(e.rest)); await frame(); e.ib = buffer(E, e.skinI); e.fb = buffer(E, e.farI); await frame();
      e.face = { eyeV: put(V, 'eye'), eyeI: put(E, 'eyeI'), eyeN: J.eyeIndices, eyes: J.eyes.map(q => new Float32Array(q)), fineV: put(V, 'hair'), fineI: put(E, 'hairI'), fineN: J.fine.indices, lashN: J.fine.lash, head: new Float32Array(J.origins[2]), fineMorph: J.fineMorph,
        iris: J.iris.map(q => new Float32Array(q)), white: new Float32Array(J.white || [.45, .40, .345]), tones: new Float32Array(J.tones) };
      const phone = low(); for (let i = 0; i < 3; i++) { await frame(); e.tex[i] = texture(ims[i], phone && i > 0); }
      e.O = new Float32Array(78); J.origins.forEach((o, i) => e.O.set(o, i * 3));
      await (grows() ? HAIRGROW16.load(name) : Promise.all([STRAND16.set(hairOf(name, false)).wait, STRAND16.set(hairOf(name, true)).wait]));
      await clothes(name); e.state = 1; api.entry = e; if (typeof ALVARO_MESH !== 'undefined') await ALVARO_MESH.loading; stand(e); return e;
    })().catch(x => { e.state = -1; api.err = String(x && x.message || x); return e; });
    return api.wait = e.wait;
  };
  /* the clothes he steps ashore in come with him: when his body was here first, he stood in the old brocade until they came.
     A slow phone needs a while for them, and the title is still up; if they cannot come at all, he goes ashore in the old ones */
  async function clothes(name) {
    if (typeof WEAR16 === 'undefined' || !WEAR16.usable()) return; const t0 = performance.now(), set = WEAR16.who[name];
    while (set && !WEAR16.err && performance.now() - t0 < 45000) { const s = WEAR16.take(set, name, 0); if (s && s.state !== 2) return; await new Promise(r => setTimeout(r, 60)); }
  }
  const hairOf = (n, cap) => cap ? n + '-cap' : n, grows = () => typeof HAIRGROW16 !== 'undefined' && HAIRGROW16.on && S.hair16g !== false;      /* his hair grows with the days (055zzz7o) */
  /* where each point is: the part of the body its heaviest joint belongs to, its height at rest, how much of it goes with the head */
  function parts(e) {
    const n = e.n, u = new Uint8Array(e.rest), f = new Float32Array(e.rest); e.part = new Uint8Array(n); e.arm = new Uint8Array(n); e.y = new Float32Array(n); e.top = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const o = i * 48; let b = 0, h = 0; for (let k = 1; k < 4; k++) if (u[o + 24 + k] > u[o + 24 + b]) b = k; for (let k = 0; k < 4; k++) if ([2, 14, 15].includes(u[o + 20 + k])) h += u[o + 24 + k]; e.part[i] = PART[u[o + 20 + b]]; e.arm[i] = [16, 17].includes(u[o + 20 + b]) ? 9 : e.part[i]; e.y[i] = f[i * 12 + 1]; e.top[i] = h > 64 ? 1 : 0; }
  }
  /* his joints: where his new body was built. The fifteen finger bones of each hand stand on the sculpted hand's own layout */
  /* how far his arms have to stand out to clear him: measured on his own skin, 2.4 cm left for sleeve and coat. The game reckons it from the old thick garments and held them
     20 degrees out, forearms and all, which made half of what looked huge about him (Jessie, 25 Dec 2026). Fatter he needs more room, and gets it */
  function hang(e) {
    const f = new Float32Array(e.skin), O = e.J.origins, N = 26, lo = .86, st = .02, T = new Float32Array(N), A = new Float32Array(N).fill(9); for (let i = 0; i < e.n; i++) { const k = Math.floor((f[i * 12 + 1] - lo) / st), p = e.arm[i], x = Math.abs(f[i * 12]); if (k < 0 || k >= N || p === 9) continue; if (p === 1 || p === 2) { if (x < A[k]) A[k] = x; } else if (p !== 3 && x > T[k]) T[k] = x; }
    let r = .055; for (let k = 0; k < N; k++) if (A[k] < 9 && T[k]) { const y = lo + (k + .5) * st, d = O[3][1] - y; if (d > .16) r = Math.max(r, (T[k] + .024 - A[k]) / d); } e.room = api.room = Math.min(.34, r); if (e.dims) { e.dims.armRoom16 = e.room; pose.clear(); }
  }
  function stand(e) {
    const O = []; for (let i = 0; i < 56; i++) O.push(i < 26 ? e.J.origins[i].slice() : [0, 0, 0]); const m = typeof ALVARO_MESH !== 'undefined' && ALVARO_MESH.meta, D = Object.assign({}, e.J.dims, { handW: m && m.dims.handW || 1.2 });
    e.dims = D; HANDSKIN.fingers(D, O); e.O56 = O; pose.clear(); hang(e);
  }

  /* ---------- his body in the game's own measure ---------- */
  const up16 = () => { const e = api.entry; return api.on && S.people16 !== false && e && e.state === 1 && e.O56 && ALVARO_MESH.ready ? e : null; };
  { const dims0 = bodyDims; bodyDims = function (d) { const D = dims0.apply(this, arguments); if (is(d)) { const e = up16(); if (e) { Object.assign(D, e.dims); D.mateo16 = true; } } return D; }; }
  { const orig0 = rig97Origins; rig97Origins = function (D) { const e = D && D.mateo16 && api.entry; return e && e.O56 ? e.O56.map(p => p.slice()) : orig0.apply(this, arguments); }; }
  /* in new clothes nothing of the old garments is built or drawn: an empty mesh, so the game only poses him */
  const pose = new Map(), none = new Float32Array(0); let naked = false, empty = null;
  /* in the clothes of the old wardrobe: the same garments, taken in to his own body (TAILOR16, 055zzz7m). 055zt puffed them out by 1.8 cm to hide his old skin; here the skin under them is left out (under(), below) */
  let cut16 = null; const taken = new Map(), byOutfit = new WeakMap(); api.tailor = true;
  function tailored(d, age, ok, eff) {
    const e = up16(), A = ALVARO_MESH; if (!e || !api.tailor || A.poseOnly || typeof TAILOR16 === 'undefined') return null; const o = eff || d.out[ok] || d.out.everyday; if (A.outfitReady && A.wearFor && A.wearFor(d, ok, o)) return null;
    let m = byOutfit.get(o); if (m && m.stamp === api.grown && m.age === age && m.v === d._v && m.buf) return m;
    const key = JSON.stringify(o) + ':' + age + ':' + api.grown; m = taken.get(key); if (m) { m.v = d._v; byOutfit.set(o, m); return m; }
    const built = buildHuman({ ...d, out: { ...d.out, [ok]: o } }, age, ok), v = built.v, cloth = []; for (let i = 0; i < v.length; i += 48) if ([3, 15].includes(v[i + 12] % 32)) for (let k = 0; k < 48; k++) cloth.push(v[i + k]);
    const W = new Float32Array(cloth), b = e.body && e.body.src === e.skin ? e.body : e.body = { src: e.skin, f: new Float32Array(e.skin), n8: new Int8Array(e.skin), n: e.n, part: e.part, O: e.O56, tailor: null };
    let hide; try { TAILOR16.fit(W, b); hide = TAILOR16.cover(W, b); } catch (x) { api.err = 'tailor: ' + String(x && x.message || x); return null; }
    const legs = []; for (let i = 0; i < W.length; i += 48) { let all = true; for (let k = 0; k < 3; k++) { const j = Math.floor(W[i + k * 16 + 9] + .02); if (!(j >= 7 && j <= 10 || j >= 22 && j <= 25)) all = false; } if (all) for (let k = 0; k < 48; k++) legs.push(W[i + k]); }
    m = { buf: buffer(V, W), n: W.length / 16, D: bodyDims(d, age), stride: 16, makeHuman63: true, armVerts63: none, legVerts1411: new Float32Array(legs), stamp: api.grown, age, v: d._v, hide };
    if (taken.size > 16) { for (const q of taken.values()) { gl.deleteBuffer(q.buf); q.buf = null; if (q.legBuf1411) gl.deleteBuffer(q.legBuf1411); } taken.clear(); } taken.set(key, m); byOutfit.set(o, m); return m;
  }
  { const mesh0 = meshFor; meshFor = function (d, age, ok, eff) { if (!is(d)) return mesh0.apply(this, arguments); if (!naked) return cut16 = tailored(d, age, ok, eff) || mesh0.apply(this, arguments); let m = pose.get(age); if (!m) { if (!empty) empty = buffer(V, none); m = { buf: empty, n: 0, D: bodyDims(d, age), stride: 16, makeHuman63: true, armVerts63: none, legVerts1411: none }; pose.set(age, m); } return m; }; }

  /* ---------- fat, muscle and hunger: the ratios of 055zzp, on these points ---------- */
  const SEG_OF = new Int8Array(64).fill(-1); for (const b of [0, 1, 11, 12, 13, 16, 17]) SEG_OF[b] = 0; SEG_OF[3] = 1; SEG_OF[4] = SEG_OF[18] = 2; SEG_OF[5] = 3; SEG_OF[6] = SEG_OF[20] = 4; SEG_OF[7] = 5; SEG_OF[8] = 6; SEG_OF[9] = 7; SEG_OF[10] = 8;
  const step = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function axis(a, b) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]; const L = Math.hypot(ux, uy, uz) || 1; ux /= L; uy /= L; uz /= L; let ex = -uz * ux, ey = -uz * uy, ez = 1 - uz * uz; const l = Math.hypot(ex, ey, ez) || 1; ex /= l; ey /= l; ez /= l;
    return [a[0], a[1], a[2], ux, uy, uz, L, ex, ey, ez, uy * ez - uz * ey, uz * ex - ux * ez, ux * ey - uy * ex];
  }
  let seen = null, bars = null;
  /* n points: places in f (every sf floats), joints and weights (0..255) in u (every su bytes, at ja and wa) */
  api.swell = function (f, sf, u, su, ja, wa, n) {
    if (!api.grown || !bars) return false; const A = ALVARO_BODY, K = A.K;
    for (let i = 0; i < n; i++) {
      const p = i * sf, o = i * su, x = f[p], y = f[p + 1], z = f[p + 2]; let dx = 0, dy = 0, dz = 0;
      for (let j = 0; j < 4; j++) {
        const w = u[o + wa + j] / 255; if (w < .01) continue; const s = SEG_OF[u[o + ja + j]]; if (s < 0) continue; const F = bars[s], ax = x - F[0], ay = y - F[1], az = z - F[2], t = ax * F[3] + ay * F[4] + az * F[5], qx = ax - t * F[3], qy = ay - t * F[4], qz = az - t * F[5], v = t / F[6];
        let k = A.kAt(K, s, v, Math.atan2(qx * F[10] + qy * F[11] + qz * F[12], qx * F[7] + qy * F[8] + qz * F[9])) - 1; k *= s === 0 ? 1 - step(.86, 1.02, v) : step(-.25, .05, v) * (1 - step(.95, 1.2, v));   /* the neck, the hands and the feet stay his own */
        dx += w * qx * k; dy += w * qy * k; dz += w * qz * k;
      }
      f[p] = x + dx; f[p + 1] = y + dy; f[p + 2] = z + dz;
    }
    return true;
  };
  function follow(e) {   /* once a night, and once after loading */
    const A = typeof ALVARO_BODY !== 'undefined' ? ALVARO_BODY : null; if (!A || !A.sig || !A.kAt || A.sig === seen) return; seen = A.sig;
    let m = 0; for (let i = 0; i < A.K.length; i++) m = Math.max(m, Math.abs(A.K[i] - 1)); const t0 = performance.now(), was = api.grown;
    if (m < .004) { if (!was) return; api.count++; api.grown = 0; e.skin = e.rest; } else {
      bars = A.SEG.map(s => axis(e.J.origins[s.a[0]], e.J.origins[s.a[1]])); api.grown = ++api.count; e.skin = e.rest.slice(0);
      api.swell(new Float32Array(e.skin), 12, new Uint8Array(e.skin), 48, 20, 24, e.n); normals(e);
    }
    gl.deleteBuffer(e.vb); e.vb = buffer(V, new Uint8Array(e.skin)); undress(e); hang(e); api.ms = +(performance.now() - t0).toFixed(1);
  }
  /* his own normal, turned as far as the surface under it has turned; points that share a place turn together, so no seam shows */
  function normals(e) {
    const a = new Float32Array(e.rest), b = new Float32Array(e.skin), n8 = new Int8Array(e.skin), n = e.n, I = e.skinI;
    if (!e.weld) { const g = new Map(), id = e.weld = new Uint16Array(n); for (let i = 0; i < n; i++) { const k = Math.round(a[i * 12] * 2e4) * 4e10 + Math.round(a[i * 12 + 1] * 2e4) * 2e5 + Math.round(a[i * 12 + 2] * 2e4); let q = g.get(k); if (q === undefined) g.set(k, q = i); id[i] = q; } }
    const N0 = new Float32Array(n * 3), N1 = new Float32Array(n * 3);
    for (let t = 0; t < I.length; t += 3) for (let s = 0; s < 2; s++) { const P = s ? b : a, N = s ? N1 : N0, i = I[t] * 12, j = I[t + 1] * 12, k = I[t + 2] * 12, ax = P[j] - P[i], ay = P[j + 1] - P[i + 1], az = P[j + 2] - P[i + 2], bx = P[k] - P[i], by = P[k + 1] - P[i + 1], bz = P[k + 2] - P[i + 2], cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
      for (let c = 0; c < 3; c++) { const q = e.weld[I[t + c]] * 3; N[q] += cx; N[q + 1] += cy; N[q + 2] += cz; } }
    const t0 = N0[e.weld[I[0]] * 3] * n8[I[0] * 48 + 12] + N0[e.weld[I[0]] * 3 + 1] * n8[I[0] * 48 + 13] + N0[e.weld[I[0]] * 3 + 2] * n8[I[0] * 48 + 14] < 0 ? -1 : 1;   /* whichever way round the file winds its triangles */
    for (let i = 0; i < n; i++) { const q = e.weld[i] * 3, o = i * 48 + 12, l0 = t0 / (Math.hypot(N0[q], N0[q + 1], N0[q + 2]) || 1), l1 = t0 / (Math.hypot(N1[q], N1[q + 1], N1[q + 2]) || 1), x = n8[o] / 127 + N1[q] * l1 - N0[q] * l0, y = n8[o + 1] / 127 + N1[q + 1] * l1 - N0[q + 1] * l0, z = n8[o + 2] / 127 + N1[q + 2] * l1 - N0[q + 2] * l0, l = 127 / (Math.hypot(x, y, z) || 1); n8[o] = Math.round(x * l); n8[o + 1] = Math.round(y * l); n8[o + 2] = Math.round(z * l); }
  }

  /* ---------- what he has on, and the skin that is left ---------- */
  function undress(e) { for (const d of e.dress.values()) strip(e, d); e.dress.clear(); }
  api.undress = undress;      /* what the clothes left of his skin, cut again: his hair's shade has changed */
  function strip(e, d) { if (d.vb && d.own) gl.deleteBuffer(d.vb); for (const l of d.lists) if (l && l.own) gl.deleteBuffer(l.ib); }
  /* old garments over the new body: what each hides, as 055zt left it out. top 1, short sleeves 2, hose 4, shoes 8, boots 16; 64 the supplied outfit */
  function under(e, w) {
    const h = new Uint8Array(e.n), O = e.J.origins, waist = O[0][1], collar = O[14][1] - .035, wrist = O[19][1] + .075, band = .03, boot = w & 80 ? .30 : .08, all = !!(w & 64);
    const deep = d => d <= 0 ? 0 : d < band ? 90 : 255;   /* so far inside the cloth: drawn in at its edge, left out further in */
    for (let i = 0; i < e.n; i++) {
      const p = e.part[i], y = e.y[i]; let v = 0;
      if (all || w & 1) { if (p === 0) v = Math.min(deep(y - waist + .10), deep(collar - y)); else if (p === 1) v = w & 2 && !all ? deep(y - collar + .24) : 255; else if (p === 2 && (all || !(w & 2))) v = deep(y - wrist); }
      if (all || w & 4) { if (p === 0) v = Math.max(v, deep(waist + .08 - y)); else if (p === 5 || p === 6) v = Math.max(v, deep(y - .065)); }
      if (all || w & 24) { if (p === 7) v = 255; else if (p === 6) v = Math.max(v, deep(boot - y)); }
      h[i] = v;
    }
    return h;
  }
  function dressed(e, key, hide, stamp) {
    let d = e.dress.get(key); if (d && d.stamp === stamp) return d; if (d) strip(e, d); if (e.dress.size > 9) undress(e);
    d = { hide, stamp, vb: e.vb, own: false, lists: [null, null, null, null, null] }; e.dress.set(key, d); api.made = (api.made || 0) + 1;
    if (!hide) { d.lists[FULL] = { ib: e.ib, head: e.J.head, n: e.J.n, own: false }; d.lists[FAR] = { ib: e.fb, head: e.J.farHead, n: e.J.far, own: false }; return d; }
    let some = false; for (let i = 0; i < e.n && !some; i++) some = hide[i] > 0 && hide[i] < 255;
    if (some) { const c = e.skin.slice(0), f = new Float32Array(c), n8 = new Int8Array(c); for (let i = 0; i < e.n; i++) { const v = hide[i]; if (v) { const k = Math.min(v, 160) / 1.27e6; f[i * 12] -= n8[i * 48 + 12] * k; f[i * 12 + 1] -= n8[i * 48 + 13] * k; f[i * 12 + 2] -= n8[i * 48 + 14] * k; } } d.vb = buffer(V, new Uint8Array(c)); d.own = true; }
    return d;
  }
  /* the triangles one view needs. Arms: from the shoulder down; legs: from the hips; his own eyes: all but what goes with his head */
  function list(e, d, mode) {
    let l = d.lists[mode]; if (l) return l; const I = mode === FAR ? e.farI : e.skinI, split = mode === FAR ? e.J.farHead : e.J.head, out = new Uint16Array(I.length), H = d.hide, P = e.part, T = e.top; let n = 0, head = 0;
    for (let t = 0; t < I.length; t += 3) {
      if (t === split) head = n; const a = I[t], b = I[t + 1], c = I[t + 2]; if (H && H[a] === 255 && H[b] === 255 && H[c] === 255) continue;
      if (mode === ARMS) { if (!(arm(P[a]) && arm(P[b]) && arm(P[c]))) continue; } else if (mode === LEGS) { if (P[a] < 5 || P[b] < 5 || P[c] < 5) continue; } else if (mode === EYES && (T[a] || T[b] || T[c])) continue;
      out[n++] = a; out[n++] = b; out[n++] = c;
    }
    if (split >= I.length) head = n; return d.lists[mode] = { ib: buffer(E, out.subarray(0, n)), head, n, own: true };
  }
  const arm = p => p > 0 && p < 4;

  /* ---------- is it him, and is he near enough ---------- */
  function hairReady(cap) { if (grows()) return HAIRGROW16.ready(api.entry.name, cap); const w = STRAND16.set(hairOf(api.entry.name, cap)); if (w.state === 1) return w; return cap ? STRAND16.set(hairOf(api.entry.name, false)) : w; }
  function take(d, x, y, z) {
    if (!is(d)) return null; const e = up16(); if (!e || !STRAND16.on() || !STRAND16.pictured() || hairReady(false).state !== 1) return null;
    return Math.hypot(x - camEx, z - camEz) > api.range() ? null : e;
  }

  /* how long his beard is today, in millimetres, and how he keeps it: the days and the razor (BEARD16). Without that module he keeps the goatee he came with */
  const GOATEE = [7, 10, 2.4];      /* lip, chin, cheeks: how he steps ashore. Jessie, 25 Dec 2026: "Give him a goatee, at the start of the game, it's his way of rebelling as he does". A hidalgo was shaved */
  let shape16 = 'natural', parts16 = null; function beardOf(e) { if (typeof BEARDLOOK16 === 'undefined' || S.beard16 === false) return 0; const b = typeof window !== 'undefined' && window.BEARD16; if (!b || !b.mm) { shape16 = 'natural'; parts16 = GOATEE; return 10; } let mm = 0; try { mm = Number(b.mm(e)) || 0; shape16 = b.shape && b.shape() || 'natural'; parts16 = shape16 === 'natural' && b.parts && b.parts(e) || null; } catch (_) { mm = 0; } return mm < 0 ? 0 : mm > 80 ? 80 : mm; }

  /* what the body's own program was told last: how dirty, bloody and wet he is. Asking the driver stalls it, so every sixteenth time */
  const state = { n: 0, dirt: 0, blood: 0, wet: 0, mouth: 0 }, read = (hp, k) => hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0;
  /* blood in his beard is blood on his own mouth and chin (his map in 055zzzzzg: the head begins at row 208, the front is column 64), not the stain of a day's skinning */
  function bloodyMouth(uid) { const r = HH.blood16 && HH.blood16.by && HH.blood16.by.get(uid), q = r && r.px; if (!q) return 0; let s = 0; for (let y = 237; y < 249; y++) for (let x = 55; x < 73; x++) { const i = (y * 256 + x) * 4; s += q[i] > q[i + 1] ? q[i] : q[i + 1]; } s /= 216 * 255; return s < .03 ? 0 : Math.min(1, s * 2.2); }
  const HAT = [.052, -.32, 0], hairOpt = { sim: true, wet: 0, dirt: 0, t: 0, hat: null, face: null, blood: 0 }, worn = { wet: 0, dirt: 0, blood: 0, eyes16: false, armsOnly: false, legsOnly: false, dist: 0, off: 0, dn: null, t: 0, opts: null }, plan = { set: null, slug: null, off: 0 }, rain = new WeakMap();
  let quiet = 0, last = null;
  if (typeof HANDSKIN !== 'undefined') { const d0 = HANDSKIN.draw; HANDSKIN.draw = function (h) { return quiet && h && !h.lead ? true : d0.apply(this, arguments); }; }
  /* the outfit he is really drawn in, after the wardrobe, the river and the thieves have had their say (they work inside the call) */
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff) { if (is(dn)) { last = eff || dn.out && (dn.out[ok] || dn.out.everyday) || null; } }, { id: 'drawHumanMesh@mateo16', owner: 'claudeB', order: 900002 });

  /* his new clothes are for his own doublet, coat and cap (055zy), for whatever else of the wardrobe has been made anew, and for him when somebody
     else is played; in the river, in his wrap or in the old clothes of the wardrobe he wears those */
  function sewn(d, W) { if (typeof CAS !== 'undefined' && CAS.on && CAS.draft && d.uid === CAS.draft.uid) return false;   /* before the mirror at home he wears what is being chosen */
    if (W || typeof d.wear16 === 'string') return true; let own = false; try { own = playerDNA().uid === d.uid; } catch (_) {} return !own || !RIVER_BATH.active && !!(WEAR16.byOutfit && WEAR16.byOutfit[law.outfit]); }

  /* Since v25 the world draws everybody 7 % narrower than they are made (006, `_hsc`), which gave the old block people their long look. On him it took back
     the shoulders and the jaw he was sculpted with and made a long, slight face ("His face looks to feminine", Jessie, 25 Dec 2026). So he is posed as broad as he
     is, wherever his whole body is drawn; the arms before his own eyes keep the frame they were set up in */
  let wide = 0; const pose0 = poseBones;
  poseBones = function (b) {
    if (wide) { const w = Math.hypot(b[0], b[1], b[2]), k = Math.hypot(b[4], b[5], b[6]) / w; if (k > 1.01 && k < 1.2) { b[0] *= k; b[1] *= k; b[2] *= k; b[8] *= k; b[9] *= k; b[10] *= k; } }
    return pose0.apply(this, arguments);
  };

  const draw0 = drawHumanMesh;
  drawHumanMesh = function (d, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    const e = take(d, x, y, z); if (!e) { if (is(d)) api.oldDraws++; return draw0.apply(this, arguments); }
    const o = opts || none, arms = !!o.armsOnly63, legs = !arms && !!o.legsOnly1411, eyes = !!o.eyes16, A = ALVARO_MESH, M = A.meta, G = M.outfit;
    const out0 = eff || d.out[ok] || d.out.everyday, W0 = A.wearFor ? A.wearFor(d, ok, out0) : null, W = A.outfitReady ? W0 : null, old = !!(W && W.hat);
    follow(e);
    const wo = typeof WEAR16 !== 'undefined' && WEAR16.usable() && sewn(d, W0) ? WEAR16.setOf(d, age, ok, plan) : null, near = Math.hypot(x - camEx, z - camEz), got = wo && WEAR16.take(wo.set, wo.slug, near) || null, set = got && got.state === 1 && got.hide ? got : null, cap = set ? !!set.cap && plan.off >= 0 && (plan.off & set.cap) === 0 : old;
    /* the old module poses him and draws the garments; its body, head of hair, scalp and hands have no triangles for the length of this call */
    const v = M.vertices, av = M.armVertices, sv = M.scalpVertices, hv = M.hairVertices, lv = A.legVertices, gv = G ? G.vertices : 0, tv = G ? G.hatVertices : 0, nk = naked; let result; last = cut16 = null;
    M.vertices = M.armVertices = M.scalpVertices = M.hairVertices = A.legVertices = 0; naked = !!set; if (G && set) G.vertices = G.hatVertices = 0; quiet++; if (!arms) wide++;
    try { result = draw0.apply(this, arguments); } finally { quiet--; if (!arms) wide--; naked = nk; M.vertices = v; M.armVertices = av; M.scalpVertices = sv; M.hairVertices = hv; A.legVertices = lv; if (G) { G.vertices = gv; G.hatVertices = tv; } }
    L = L || none; const B = HU.bones, hp = HU.prog, J = e.J, dist = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz), now = performance.now() / 1000;
    if ((state.n++ & 15) === 0) { state.dirt = read(hp, 'uDirt'); state.blood = read(hp, 'uBlood'); state.wet = read(hp, 'uBathWet'); state.mouth = bloodyMouth(d.uid); }
    const out = last || out0, look = LS.read(e.now, d, !!o.talk, now), hurt = o.face && o.face.encounter16 || 0, dirt = hurt ? hurt * .72 : state.dirt, blood = state.blood, wet = state.wet;
    const mode = arms ? ARMS : legs ? LEGS : eyes ? EYES : dist > 1.7 ? FAR : FULL;
    let dr = null; if (set) dr = dressed(e, set, set.hide, set.stamp || 0);
    else { const w = arms ? 0 : W && !legs ? 64 : (out.top !== 'bare' ? 1 | (out.sleeves === 'short' ? 2 : 0) : 0) | (out.bottom === 'trousers' || out.bottom === 'hose' ? 4 : 0) | (out.shoes === 'boots' ? 16 : out.shoes !== 'bare' ? 8 : 0); const own = !arms && !W && cut16 && cut16.hide ? cut16 : null; dr = own ? dressed(e, own, own.hide, api.grown) : e.dress.get(w) || dressed(e, w, w ? under(e, w) : null, 0); }
    const li = dr.lists[mode] || list(e, dr, mode);
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE1); const old1 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.activeTexture(gl.TEXTURE0); const old0 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.activeTexture(gl.TEXTURE2); const old2 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.activeTexture(gl.TEXTURE0); const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE);
    try {
      const pr = LS.skin(), u = pr.u, a = pr.a, m = J.morph; LS._pr = pr; gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], e.O); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L);
      gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uDirt, dirt); gl.uniform1f(u.uBlood, blood); gl.uniform1f(u.uInjury, hurt); gl.uniform1f(u.uWet, wet); if (u.uPale16) gl.uniform1f(u.uPale16, 0); gl.uniform1f(u.uEyes16, up && (eyes || arms) ? 1 : 0); if (up) gl.uniform1f(u.uEyeUp16, 9);
      gl.uniform4f(u.uEyeM, J.eyeM[0], J.eyeM[1], J.eyeM[2], J.eyeM[3]); gl.uniform4f(u.uLipM, J.lipM[0], J.lipM[1], J.lipM[2], J.lipM[3]); gl.uniform4f(u.uGrain, .7655, .5435, .207, 25.4); LS.morph(u, look, m);
      gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uNrm, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.tex[1]); gl.activeTexture(gl.TEXTURE0);
      const whole = !arms && !legs && !eyes, mm = whole ? beardOf(e) : 0, brd = mm > .15 && BEARDLOOK16.skin(u, mm, shape16, 2, parts16);   /* the roots of his beard, in the skin */
      enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aA, a.aB, a.aC, a.aK, a.aS); gl.bindBuffer(V, dr.vb);
      gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 48, 12); gl.vertexAttribPointer(a.aUV, 2, gl.UNSIGNED_SHORT, true, 48, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 48, 20); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 48, 24);
      gl.vertexAttribPointer(a.aA, 4, gl.BYTE, true, 48, 28); gl.vertexAttribPointer(a.aB, 4, gl.BYTE, true, 48, 32); gl.vertexAttribPointer(a.aC, 4, gl.BYTE, true, 48, 36); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, 48, 40); gl.vertexAttribPointer(a.aS, 4, gl.BYTE, true, 48, 44);
      gl.bindBuffer(E, li.ib); gl.uniform1f(u.uRough, .5);
      if (li.head) { gl.uniform1f(u.uKind, 0); gl.bindTexture(gl.TEXTURE_2D, e.tex[0]); gl.drawElements(gl.TRIANGLES, li.head, gl.UNSIGNED_SHORT, 0); }
      if (li.n > li.head) { gl.uniform1f(u.uKind, 1); gl.bindTexture(gl.TEXTURE_2D, e.tex[2]); gl.drawElements(gl.TRIANGLES, li.n - li.head, gl.UNSIGNED_SHORT, li.head * 2); }
      if (brd) BEARDLOOK16.off(u);
      if (up) gl.uniform1f(u.uEyeUp16, 0);   /* the next person in this program is as tall as she always was */
      if (set) { worn.wet = wet; worn.dirt = dirt; worn.blood = blood; worn.eyes16 = eyes; worn.armsOnly = arms; worn.legsOnly = legs; worn.dist = dist; worn.dn = d; worn.t = t; worn.opts = opts; worn.off = plan.off; if (WEAR16.draw(set, e, L, worn)) api.wearDraws++; }
      if (whole) { LS.drawEyes(e.face, look, L, B, 0); if (S.lash16 !== false) LS.drawFine(e.face, look, L, dist); }
      if (!legs) { const h = hands(e, d, age); if (h) HANDSKIN.draw(h, L, y, wet, dirt, blood, eyes || arms, .6, B[316], B[317], B[318]); }
      if (whole) { const h = hairReady(cap); let R = rain.get(d); if (!R) rain.set(d, R = { st: null }); hairOpt.sim = dist < (low() ? 6 : 22); hairOpt.wet = Math.max(wet, o.hairWet16 || 0, grows() ? HAIRGROW16.wet() : 0); hairOpt.dirt = grows() ? Math.max(dirt, HAIRGROW16.dull()) : dirt; hairOpt.t = now; hairOpt.face = look; hairOpt.hat = !cap ? null : !/-cap$/.test(h.name) ? HAT : h.J && h.J.look && h.J.look.hat || null; STRAND16.draw(h, R, B, J.origins, y, L, hairOpt); api.hair = h.name;
        const b = dist < 40 ? BEARDLOOK16.wear(e.name, mm, shape16, parts16) : null; if (b) { hairOpt.hat = null; hairOpt.blood = state.mouth; STRAND16.draw(b, R, B, J.origins, y, L, hairOpt); } api.beard = b ? b.name : null; }
      api.draws++; if (mode === FAR) api.far++; else if (arms) api.armDraws++; else if (legs) api.legDraws++; else if (eyes) api.eyeDraws++; api.last = set ? set.key : W ? 'supplied outfit' : 'old garments';
    } catch (q) { api.err = String(q && q.stack || q).slice(0, 500); e.state = -1; }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, old2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, old1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old0); gl.activeTexture(unit); gl.bindBuffer(E, eb); if (cull) gl.enable(gl.CULL_FACE);
    return result;
  };
  /* the sculpted hands (055va), a man's, fitted once to his new wrists */
  function hands(e) { if (e.hands !== null || typeof BHANDS === 'undefined' || !BHANDS.on) return e.hands; const H = e.J.hands, h = HANDSKIN.fit({ D: e.dims, O: e.O56, sex: 'm', sk: H.sk, wr: H.wr, ring: H.ring }); if (h) h.lead = true; return e.hands = h || false; }

  /* his clothes are fetched as soon as he is the one who is played, not when he is first seen from outside: until they are here he would stand there in the old ones */
  let early = 0; const EARLY = { set: null, slug: null, off: 0 };
  HH.on('tick:after', dt => { if (early < 0 || !running) return; early += +dt || .016; if (early < .4) return; early = 0; try { const d = playerDNA(); if (!is(d) || !api.entry || typeof WEAR16 === 'undefined' || !WEAR16.usable()) return; const p = WEAR16.setOf(d, FAM.age, 'everyday', EARLY), e = p && WEAR16.take(p.set, p.slug, 0); if (e) early = -1; } catch (q) { early = -1; } }, { id: 'tick@mateo16-clothes', owner: 'claude1', order: 1190 });
  HH.on('startGame:before', () => { early = 0; }, { id: 'startGame@mateo16-clothes', owner: 'claude1', order: 1190 });
  api.is = is; api.take = take; api.PART = PART; api.load('mateo'); if (typeof window !== 'undefined') window.MATEO16 = api; return api;
})();
