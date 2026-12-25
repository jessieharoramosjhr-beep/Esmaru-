/* =====================================================================================================================
   055zzz7b PEOPLE16: her people have faces and bodies of their own, made with the same care as hers.
   What: someone who has a model of their own (game/characters/people/<name>) is drawn with it: their own face, painted skin
   with pores and years in it, eyes with depth, every lash, a real neck, arms and feet, and Jessie's sculpted hands, all in
   LEADSKIN16's light (055zzz7a), with their own hair (055zzz6zb). The game still poses them and dresses them: the clothes on
   their mesh stay, the old skin, face and hair under them are left out. Far off, or until the files are there, or if they
   never come, the person the game always built is drawn, so nobody is ever missing.
   Why: Jessie, 24 Dec 2026: "The characters in the mission should look just as good as the main character. Everybody should
   be a main character in their own way." and "start working on like her mom's hair, like photorealism lighting".
   How they are made: tools/people (one mesh for everyone, on Lisuna's own topology and picture layout, shaped by who they
   are); why they look the way they do: docs/research/PEOPLE-LOOK.md. Who has one: OWN below.
   What drives them: the same bones as before, so every pose, job, sickness and death plays on them; the same mood, talk,
   blink and gaze (LEADSKIN16.read). Someone long dead goes back to the old body, which knows how to decay (ROT16).
   Frame rules: drawn within 22 m (10 m on phones); past 1.7 m a lighter list of triangles over the same points; loaded before they
   are near enough to be drawn, fourteen at a time at most (seven on phones), the farthest making way; a draw allocates nothing.
   ===================================================================================================================== */
const PEOPLE16 = (() => {
  const LS = LEADSKIN16, api = { on: true, err: null, draws: 0, far: 0, last: null, sets: new Map() }, root = 'characters/people/';
  const OWN = new Set(['mira-vale', 'ralena-young', 'asha-wren', 'dara-wren', 'oren-clay', 'ivo-reed', 'willa-reed', 'soren-moss', 'toma-fen', 'oswin-reed', 'gil']); api.own = OWN;
  const low = () => (S.quality ?? 1) === 0 || HU.res < .7, state = new WeakMap();
  let mine = null, whose = null, swept = 0;
  /* ---------- the Pale ----------
     Jessie, 24 Dec 2026: "make sure aulinai has pale skin". LEADSKIN16 is made to keep brown skin brown: it holds back strong light,
     reddens the edge of a shadow and lets blood glow through an ear. Skin the blood has left does none of that, so for someone Pale
     all that is taken back; for everyone else uPale16 is 0 and nothing changes. Who is Pale is read from their own painted skin (how much blue it
     keeps beside the red: brown skin .4 to .6, hers .84), and that also turns round how the body's picture tells skin from the wrap painted on it. */
  function pale(e) { const s = e.J.hands && e.J.hands.sk; return s ? clamp((s[2] / s[0] - .70) / .08, 0, 1) : 0; }
  {
    let g = LS.glsl; const swap = (a, b) => { if (!g.includes(a)) api.err = 'the skin has changed: ' + a; g = g.replace(a, () => b); };
    swap('uniform vec3 uSkyCol', 'uniform float uPale16;uniform vec3 uSkyCol');
    swap('*mix(vec3(.26,.34,.40),vec3(1.),mk),nl=', '*mix(vec3(.26,.34,.40),vec3(1.),mk);w=mix(w,vec3(.19,.17,.16)*cv+.03,uPale16);vec3 nl=');
    swap('vec3(.62,.115,.035)', 'mix(vec3(.62,.115,.035),vec3(.20,.13,.10),uPale16)');
    swap('l*=Y>.135?(.135+(Y-.135)*.42)/Y:1.;', 'float yk=mix(.135,.21,uPale16);l*=Y>yk?(yk+(Y-yk)*.42)/Y:1.;float yg=dot(l,vec3(.3,.59,.11)),sb=lsF.b/max(lsF.r,1e-4),dw=uPale16*smoothstep(1.02,1.15,sb)*(1.-smoothstep(1.35,1.7,sb))*(1.-clamp(uLk.x*1.5,0.,1.));l=mix(l,vec3(yg)*vec3(1.13,1.,.96),uPale16*.85*smoothstep(1.05,1.5,l.b/max(l.r,1e-4)));l=mix(l,vec3(yg)*vec3(1.15,1.,.88),dw*.85)*(1.-.50*dw);');
    // dw: the grey hour before sunrise and after sunset, when the whole sky is one lamp: chalk skin glowed there, and blue. It keeps to the dimness round it, and grey (Oswin in the fold)
    swap('l*=E>1.15?(1.15+(E-1.15)*.22)/E:1.;', 'float ek=mix(1.15,.78,uPale16);l*=E>ek?(ek+(E-ek)*.22)/E:1.;');   // chalk in strong moonlight kept its shape in nobody's eye but went flat white; by the moon it is grey, hardly blue
    swap('vec3 am=lsHem(mix(mix(n.y', 'al.r=mix(al.r,min(al.r,al.g*1.38),uPale16*smoothstep(.02,.08,al.g));vec3 am=lsHem(mix(mix(n.y');   // no rosy fingertips either; blood from outside stays red
    swap('er=mix(.88,.62,mk),eg=mix(.96,.88,mk);', 'er=mix(mix(.88,.62,mk),.96,uPale16),eg=mix(mix(.96,.88,mk),.98,uPale16);');   // nor is there a red line where a shadow begins
    swap('kr=mix(.38,.85,mk),kg=mix(.20,.45,mk)', 'kr=mix(mix(.38,.85,mk),.30,uPale16),kg=mix(mix(.20,.45,mk),.15,uPale16)');   // nor an orange thread in every wrinkle
    LS.glsl = g; const skin0 = LS.skin, lamp0 = LS.lamp; let made = null;
    LS.skin = function () {
      if (made) return made; const mk = mkProg, a = 'cl=smoothstep(.62,.74,c.b/max(c.r,.02));';
      mkProg = function (v, f) { if (!f.includes(a)) api.err = 'the skin has changed: cloth'; return mk.call(this, v, f.replace(a, 'cl=smoothstep(.62,.74,c.b/max(c.r,.02));cl=mix(cl,1.-cl,uPale16);')); };
      try { return made = skin0.apply(this, arguments); } finally { mkProg = mk; }
    };
    LS.lamp = function (u) { if (u.uPale16) gl.uniform1f(u.uPale16, api.pale || 0); return lamp0.apply(this, arguments); };   /* every part of a person asks for the lamps before it is drawn: skin, eyes, lashes, hands */
  }
  api.range = () => low() ? 10 : 22; const reachOf = n => Math.max(api.range(), (n === 'aulinai' || n === 'oswin-reed') && api.range() > 1 ? 26 : 0);   /* she is seen alone and from far, and the picture closes in on her face: never one face first and then another */
  /* ---------- loading: a frame between uploads, so nobody's arrival is felt ---------- */
  const frame = () => new Promise(r => requestAnimationFrame(r));
  function image(u) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(Error(u)); im.src = root + u; }); }
  function texture(im, half) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); let src = im;
    if (half) { src = document.createElement('canvas'); src.width = im.width >> 1; src.height = im.height >> 1; const c = src.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, src.width, src.height); }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  function buffer(target, bytes) { const at = target === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING, old = gl.getParameter(at), b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, bytes, gl.STATIC_DRAW); gl.bindBuffer(target, old); return b; }
  function get(name) {
    let e = api.sets.get(name); if (e && e.state) return e;
    if (!e) { e = { name, state: 0, J: null, used: 0, d: 1e9, drawn: -1e9, at: 1e9, gpu: [], tex: [], hands: null, face: null, O: null }; api.sets.set(name, e); }
    e.state = 2; e.used = performance.now();
    e.wait = (async () => {
      const V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER, ask = async u => { const r = await fetch(root + u); if (!r.ok) throw Error(u + ' ' + r.status); return r; };
      const J = await ask(name + '.json').then(r => r.json()), v = J.pics ? '?v=' + J.pics : '';   /* pics: the pictures' own mark, so a changed picture is fetched again (sw.js keeps pictures by address) */
      const [bin, ...ims] = await Promise.all([ask(name + '.bin').then(r => r.arrayBuffer()), ...['skin', 'bend', 'body'].map(k => image(name + '-' + k + '.jpg' + v))]);
      const put = (t, n) => { const b = buffer(t, new Uint8Array(bin, J.blocks[n][0], J.blocks[n][1])); e.gpu.push(b); return b; };
      e.J = J; e.vb = put(V, 'skin'); await frame(); e.ib = put(E, 'skinI'); e.fb = put(E, 'farI'); await frame();
      e.face = { eyeV: put(V, 'eye'), eyeI: put(E, 'eyeI'), eyeN: J.eyeIndices, eyes: J.eyes.map(v => new Float32Array(v)), fineV: put(V, 'hair'), fineI: put(E, 'hairI'), fineN: J.fine.indices, lashN: J.fine.lash, head: new Float32Array(J.origins[2]), fineMorph: J.fineMorph,
        iris: J.iris.map(v => new Float32Array(v)), white: new Float32Array(J.white || (pale(e) ? [.365, .362, .345] : [.43, .375, .315])), tones: new Float32Array(J.tones) };
      const phone = low(); for (let i = 0; i < 3; i++) { await frame(); e.tex[i] = texture(ims[i], phone && i > 0); }
      e.O = new Float32Array(78); J.origins.forEach((o, i) => e.O.set(o, i * 3)); e.hands = null; e.state = 1;
    })().catch(x => { free(e); e.state = -1; api.err = String(x && x.message || x); });
    return e;
  }
  function free(e) {
    for (const b of e.gpu) gl.deleteBuffer(b); for (const t of e.tex) if (t) gl.deleteTexture(t); if (e.hands) for (const l of e.hands.lod) { gl.deleteBuffer(l.vb); gl.deleteBuffer(l.ib); }
    e.gpu.length = e.tex.length = 0; e.hands = null; e.face = null; e.state = 0; e.keep = false; if (typeof STRAND16 !== 'undefined' && STRAND16.drop) STRAND16.drop(e.name);
  }
  api.get = get; api.free = free;
  /* ---------- who is near ----------
     Each of them is 4 MB of model and 8 to 16 MB of pictures on the graphics chip, so they are not all kept. Three times a second, and at once
     after a cut, everyone within 46 metres (26 on a phone) who has a model of their own is looked for, in view or not, and the nearest one
     still missing is sent for: they are there before they are near enough to be drawn with it. When the room is full the farthest makes
     way, never someone nearer than the newcomer, and never her family while they sit at supper. */
  const room = () => low() ? 7 : 14, reach = () => low() ? 26 : 46; let looked = 0, eyeX = 1e9, eyeZ = 0, want = null, wantD = 0, busy = 0, kept = 0, table = false;
  const wear = n => { if (typeof STRAND16 !== 'undefined' && STRAND16.on()) STRAND16.set(n); };
  function space(d) { let n = 0, out = null; for (const e of api.sets.values()) if (e.state > 0) { n++; if (e.state === 1 && !e.keep && (!out || e.d > out.d)) out = e; } if (n < room()) return true; if (!out || out.d < d + 5) return false; free(out); return n <= room(); }
  function weigh(dn, x, z, dead) {
    const d = dn ? Math.hypot(x - camEx, z - camEz) : 1e9; if (d > reach()) return; const f = PEOPLEHAIR16.fileOf(dn); if (!f || !OWN.has(f)) return; const e = api.sets.get(f);
    if (e && e.state) { if (d < e.d) e.d = d; if (e.state === 1) e.used = performance.now(); } else if (!dead && d < wantD) { want = f; wantD = d; }
  }
  function release() { kept = 0; for (const e of api.sets.values()) e.keep = false; }
  api.near = function () {
    const now = performance.now(); want = null; wantD = 1e9; busy = 0; for (const e of api.sets.values()) { e.d = now - e.drawn < 700 ? e.at : 1e9; if (e.state === 2) busy++; }   /* whoever was drawn a moment ago counts, listed below or not */
    if (typeof ents !== 'undefined') for (const e of ents) if (e && e.type === 'villager' && e.v) weigh(e.v.dna, e.x, e.z, e.dead);
    if (typeof C117 !== 'undefined' && C117.cast) for (const a of C117.cast) weigh(a.dna, a.x, a.z);
    if (want && !busy && !coming && space(wantD)) { get(want); wear(want); }
    if (kept) { const t = !!document.getElementById('table16'); if (table && !t || !t && now - kept > 60000) release(); table = t; }
  };

  /* ---------- her first days: everyone is there from the first frame ----------
     They start to load, one after another, when the opening film starts (or the night she left off in is picked up again), and stay
     for as long as her act lasts. If they are still on their way when a scene opens, it stays dark a moment longer: nobody is
     seen to change face in front of her. Nine seconds at most; then the scene goes on with whoever is there. */
  /* LATER: met only once supper is under way (Aulinai among the trees; Oswin in Oren's fold; Ralena at thirty-two, in her memory of the raid): last in
     the queue, no scene waits for them, unless the story is picked up again past supper: then the two Pale are the first faces there are */
  const CAST = ['mira-vale', 'asha-wren', 'ivo-reed', 'dara-wren', 'oren-clay'], LATER = ['aulinai', 'oswin-reed', 'ralena-young'].filter(n => OWN.has(n)), hairOf = n => typeof STRAND16 !== 'undefined' ? STRAND16.sets.get(n) : null; let coming = null;
  const here = n => { const e = api.sets.get(n), h = hairOf(n); return !!e && (e.state === 1 || e.state === -1) && (!h || h.state !== 0); }, wanted = () => api.on && S.people16 !== false;
  api.cast = CAST; let past = false; api.ready = () => !wanted() || CAST.every(here) && (!past || LATER.slice(0, -1).every(here));
  api.preload = function () {
    if (!wanted() || coming || [...CAST, ...LATER].every(n => here(n) && api.sets.get(n).keep)) return coming || Promise.resolve();
    return coming = (async () => { for (const n of [...CAST, ...LATER]) { const e = get(n); e.keep = true; kept = performance.now(); wear(n); await e.wait; await frame(); } })().catch(x => { api.err = String(x && x.message || x); }).then(() => { coming = null; });
  };
  /* And the place itself. When a scene opens, the ground round it is still being put together, nearest piece first, a few thousandths of a
     second a picture: raw blocks showed in the house walls, and at supper a crate stood where Ralena sits. So the first pictures are drawn
     behind the dark, where a pause for building is not seen, and it lifts once nothing within 44 metres is waiting: after three pictures,
     or 2.6 seconds on a slow machine. Her family may already be talking: voices in the dark, then the table. */
  let painted = 0;
  const raw = () => { let n = 0; for (const i of dirtyChunks) { const c = chunks[i]; if (c && Math.hypot((c.cx + .5) * CH - camEx, (c.cz + .5) * CH - camEz) < 44) n++; } return n; };
  function hold(chapter, root) {
    const go = chapter.frame, dark = document.createElement('div'), until = performance.now() + 9000; let from = -1, late = 0; dark.id = 'arriving16'; dark.style.cssText = 'position:absolute;inset:0;z-index:4;background:#050403;pointer-events:none;transition:opacity .9s'; root.appendChild(dark); api.held = 0;
    chapter.frame = function () { const now = performance.now(); if (!api.ready() && now < until) { api.held++; return; } if (from < 0) { from = painted; late = now + 2600; }
      const n = painted - from; while (n && raw() && performance.now() - now < 2500) if (!processDirty(1)) break;
      if ((n >= 3 || n && now > late) && !raw() || now > late + 6000) { api.first = { pictures: n, raw: raw() }; chapter.frame = go; dark.style.opacity = 0; setTimeout(() => dark.remove(), 1000); }
      return go.apply(this, arguments); }; return chapter;
  }
  if (typeof HH !== 'undefined' && HH.firstNight && HH.firstNight.play) {
    const stage0 = HH.firstNight.stage, play0 = HH.firstNight.play;
    HH.firstNight.stage = function (from) { past = !!(from && from.leg && from.leg !== 'supper'); api.preload(); return stage0.apply(this, arguments); };
    HH.firstNight.play = function (root, next) {
      api.preload(); const c = play0.call(this, root, function () { release(); return next.apply(this, arguments); });
      return c && c.frame ? hold(c, root) : c;
    };
  }
  HH.on('render:before', function () {
    painted++; const now = performance.now(), cut = Math.abs(camEx - eyeX) + Math.abs(camEz - eyeZ) > 14; eyeX = camEx; eyeZ = camEz;
    if ((cut || now - looked > 340) && wanted()) { looked = now; try { api.near(); } catch (x) { api.err = String(x && x.message || x); } }
    if (now - swept < 9000) return; swept = now; for (const e of api.sets.values()) if (e.state === 1 && !e.keep && now - e.used > 300000) free(e);
  }, { id: 'render@people16', owner: 'claudeB', order: 7, stage: 'render#light116' });
  /* A real neck. The old rig's hollow tilt laid the head over by 75 degrees and could spin it right round, which a block head hid;
     on a sculpted neck the throat stretches. [S] A neck bends about 20 to 45 degrees to one side and turns 80 to 90
     (docs/research/PEOPLE-LOOK.md, "Necks"). Whoever has a model of their own bends as far as a neck does; the chest takes a
     little of what is left, so a tilted head still looks wrong in the way it should */
  const NECK = .7, TURN = 1.35, soft = (v, m) => { const a = Math.abs(v), k = m * .72; return a <= k ? v : Math.sign(v) * (k + (m - k) * Math.tanh((a - k) / (m - k))); };
  HH.on('poseBones:pose', function (A, D, dn) {
    if (!dn || dn !== whose || !A || !A.H1 || !A.T1) return; const H = A.H1, r = H[2] || 0, y = H[1] || 0;
    if (Math.abs(r) > NECK * .72) { H[2] = soft(r, NECK); A.T1[2] = (A.T1[2] || 0) + Math.max(-.12, Math.min(.12, (r - H[2]) * .2)); }
    if (Math.abs(y) > TURN * .72) H[1] = soft(y, TURN);
  }, { id: 'poseBones:pose@people16-neck', owner: 'claudeB', order: 99500 });
  /* PEOPLEHAIR16 (055zzz6zb) asks before each person is drawn: undefined, they have no model; null, not this time; or the model.
     Skin, face and hair change together or not at all */
  api.take = function (dn, name, dist, opts) {
    mine = null; whose = null; if (!OWN.has(name)) return undefined; whose = dn; if (!api.on || S.people16 === false || dist > reachOf(name) * 1.8) return null;
    let e = api.sets.get(name); if (!e || !e.state) { if (!space(dist)) return null; e = get(name); } e.used = e.drawn = performance.now(); e.at = dist; if (dist < e.d) e.d = dist; if (e.state !== 1 || dist > reachOf(name)) return null;
    if (opts && opts.corpse63 && HU.prog && HU.prog._rot16) return null;
    return mine = e;
  };
  api.drop = () => { mine = null; };
  /* her sculpted hands (055va), fitted to this person's wrists the first time they are drawn */
  function hands(e, dn, age, ok, eff) {
    if (e.hands !== null || typeof HANDSKIN === 'undefined' || typeof BHANDS === 'undefined' || !BHANDS.on) return e.hands; e.hands = false;
    const m = meshFor(dn, age, ok, eff), H = e.J.hands; if (!m || !m.D) { e.hands = null; return null; }
    const O = rig97Origins(m.D).map(o => o.slice()); for (let i = 0; i < 26; i++) { const q = e.J.origins[i]; if (i === 19 || i === 21) for (let k = i === 19 ? 26 : 41, n = k + 15; k < n; k++) if (O[k]) for (let c = 0; c < 3; c++) O[k][c] += q[c] - O[i][c]; O[i] = q.slice(); }
    const h = HANDSKIN.fit({ D: m.D, O, sex: H.sex, sk: H.sk, wr: H.wr, ring: H.ring }); if (h) { h.lead = true; e.hands = h; } return e.hands;
  }
  const read = (hp, k) => hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0; let tick = 0;
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    const e = mine; mine = null; if (!e || !dn) return; L = L || {};
    const J = e.J, B = HU.bones, hp = HU.prog, dist = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz), now = performance.now() / 1000;
    let R = state.get(dn); if (!R) { R = { face: LS.face(), dirt: 0, blood: 0, wet: 0, n: 0 }; state.set(dn, R); }
    if ((R.n++ & 15) === 0) { R.dirt = read(hp, 'uDirt'); R.blood = read(hp, 'uBlood'); R.wet = read(hp, 'uBathWet'); }   // asking the driver stalls it: every sixteenth time is enough
    const look = LS.read(R.face, dn, !!(opts && opts.talk), now), far = dist > 1.7, hurt = opts?.face?.encounter16 || 0, dirt = hurt ? hurt * .72 : R.dirt;
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE1); const old1 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.activeTexture(gl.TEXTURE0); const old0 = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE);
    try {
      const pr = LS.skin(), u = pr.u, a = pr.a; LS._pr = pr; api.pale = pale(e); gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], e.O); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L);
      gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uDirt, dirt); gl.uniform1f(u.uBlood, R.blood); gl.uniform1f(u.uEyes16, 0); gl.uniform1f(u.uInjury, hurt); gl.uniform1f(u.uWet, R.wet);
      gl.uniform4f(u.uEyeM, J.eyeM[0], J.eyeM[1], J.eyeM[2], J.eyeM[3]); gl.uniform4f(u.uLipM, J.lipM[0], J.lipM[1], J.lipM[2], J.lipM[3]); gl.uniform4f(u.uGrain, .7655, .5435, .207, 25.4); LS.morph(u, look, J.morph);
      gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uNrm, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.tex[1]); gl.activeTexture(gl.TEXTURE0);
      enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aA, a.aB, a.aC, a.aK, a.aS); gl.bindBuffer(gl.ARRAY_BUFFER, e.vb);
      gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 48, 12); gl.vertexAttribPointer(a.aUV, 2, gl.UNSIGNED_SHORT, true, 48, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 48, 20); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 48, 24);
      gl.vertexAttribPointer(a.aA, 4, gl.BYTE, true, 48, 28); gl.vertexAttribPointer(a.aB, 4, gl.BYTE, true, 48, 32); gl.vertexAttribPointer(a.aC, 4, gl.BYTE, true, 48, 36); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, 48, 40); gl.vertexAttribPointer(a.aS, 4, gl.BYTE, true, 48, 44);
      const head = far ? J.farHead : J.head, all = far ? J.far : J.n; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, far ? e.fb : e.ib); gl.uniform1f(u.uRough, .5);
      gl.uniform1f(u.uKind, 0); gl.bindTexture(gl.TEXTURE_2D, e.tex[0]); gl.drawElements(gl.TRIANGLES, head, gl.UNSIGNED_SHORT, 0);
      gl.uniform1f(u.uKind, 1); gl.bindTexture(gl.TEXTURE_2D, e.tex[2]); gl.drawElements(gl.TRIANGLES, all - head, gl.UNSIGNED_SHORT, head * 2);
      LS.drawEyes(e.face, look, L, B, 0); if (S.lash16 !== false) LS.drawFine(e.face, look, L, dist);
      const h = hands(e, dn, age, ok, eff); if (h) HANDSKIN.draw(h, L, y, R.wet, Math.max(dirt, J.hands.work || 0), R.blood, false, .6, B[316], B[317], B[318]);
      api.draws++; if (far) api.far++; api.last = e.name; api.look = look;
    } catch (x) { api.err = String(x && x.stack || x).slice(0, 400); e.state = -1; }
    api.pale = 0;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, old1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old0); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE);
    if (!PEOPLEHAIR16.pending()) PEOPLEHAIR16.handBack(dn, age, ok, eff);
  }, { id: 'drawHumanMesh@people16', owner: 'claudeB', order: 900005 });
  if (typeof window !== 'undefined') window.PEOPLE16 = api; return api;
})();
