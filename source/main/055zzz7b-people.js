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
   A body of its own under the clothes (29 Dec 2026, Halen Reed first, who goes bare-chested): a model with `bodypics` and `helpers` in its json is made the way Mateo's is (tools/people/mateo_body.py), so it is
   drawn the same way too: skin that bends on the ten joints between the bones (BODYJOINT16, 055zzz7q), its muscles and scars as relief (bodybend) and the fine grain over them; on a phone a lighter list of
   triangles close up and its pictures at half. Without the ten joints such a skin tears open at shoulder, hip and knee, for its points hang on them.
   Frame rules: drawn within 22 m (10 m on phones); past 1.7 m a lighter list of triangles over the same points; loaded before they
   are near enough to be drawn, fourteen at a time at most (seven on phones), the farthest making way; a draw allocates nothing.
   ===================================================================================================================== */
const PEOPLE16 = (() => {
  const LS = LEADSKIN16, api = { on: true, err: null, draws: 0, far: 0, last: null, sets: new Map() }, root = 'characters/people/';
  const OWN = new Set(['mira-vale', 'ralena-young', 'asha-wren', 'dara-wren', 'oren-clay', 'ivo-reed', 'willa-reed', 'soren-moss', 'toma-fen', 'aulinai', 'aulinai-before', 'gil', 'halen-reed', 'avela', 'ralena-sister', 'sisters-husband', 'raider']); api.own = OWN;
  /* Whoever wears a dress sewn for them (tools/people/dress.py), not one cut at run time by GARB16. Aulinai (Jessie, 25 Dec 2026: "Have her wear the Same outfit as [Lisuna] but in Different
     color", "make sure the colors still make sense, and she has slight variations, and tears that lisuna doesn't have"): Lisuna's own dress carried to her body, over the other shoulder; soot-dark
     hide, sun-bleached palm, ochre pattern, a sea shell; torn, and nobody left to mend it. The brown Aulinai of the flashbacks has it whole. Missing file: GARB16 dresses her as before */
  const SEWN = { 'aulinai': 'aulinai-dress', 'aulinai-before': 'aulinai-before-dress' }; api.sewn = n => { const e = api.sets.get(n); return !!(e && e.dress); };
  api.lift = .02;   /* metres the sewn dress is held in front of the skin under it (uLift, 055zzz7a): she stays covered however she is bent, carried or thrown */
  const low = () => (S.quality ?? 1) === 0 || HU.res < .7, state = new WeakMap();
  /* what the machine can hold decides how big the pictures of such a body are, not the quality chosen (as for Mateo, 055zzz7l, and Lisuna, 055zzz7) */
  const holds = () => low() || (() => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } })();
  let mine = null, swept = 0;
  api.range = () => low() ? 10 : 22;
  /* ---------- loading: a frame between uploads, so nobody's arrival is felt ---------- */
  const frame = () => new Promise(r => requestAnimationFrame(r));
  const image = u => ASTC1500.image(root + u);   /* pressed for the chip where it can be (000z) */
  function texture(im, half, repeat) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); let src = im;
    if (half && !im.pressed16) { src = document.createElement('canvas'); src.width = im.width >> 1; src.height = im.height >> 1; const c = src.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, src.width, src.height); }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  function buffer(target, bytes) { const at = target === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING, old = gl.getParameter(at), b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, bytes, gl.STATIC_DRAW); gl.bindBuffer(target, old); return b; }
  function get(name) {
    let e = api.sets.get(name); if (e && e.state) return e;
    if (!e) { e = { name, state: 0, J: null, used: 0, d: 1e9, drawn: -1e9, at: 1e9, gpu: [], tex: [], hands: null, face: null, O: null }; api.sets.set(name, e); }
    e.state = 2; e.used = performance.now();
    e.wait = (async () => {
      const V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER, ask = async u => { const r = await fetch(root + u); if (!r.ok) throw Error(u + ' ' + r.status); return r; };
      const J = await ask(name + '.json').then(r => r.json()), v = J.pics ? '?v=' + J.pics : '';   /* pics: the pictures' own mark, so a changed picture is fetched again (sw.js keeps pictures by address) */
      const sewn = SEWN[name] && ask(SEWN[name] + '.json').then(r => r.json()).then(async q => { const [b, im] = await Promise.all([ask(SEWN[name] + '.bin').then(r => r.arrayBuffer()), image(SEWN[name] + '.jpg?v=' + q.pic)]); return { q, b, im }; }).catch(x => { api.err = String(x && x.message || x); return null; });
      const own = !!J.bodypics, small = own && holds(), two = own && J.sharp && !small ? '-2k' : '', spare = u => image(u + '.jpg' + v).catch(() => null);
      const [bin, D, ...ims] = await Promise.all([ask(name + '.bin').then(r => r.arrayBuffer()), sewn, ...['skin', 'bend'].map(k => image(name + '-' + k + two + '.jpg' + v)), two ? spare(name + '-body-2k').then(i => i || image(name + '-body.jpg' + v)) : image(name + '-body.jpg' + v), own ? spare(name + '-bodybend' + two) : null, own ? spare('skin-grain') : null]);
      if (D) { const n = D.q.points * 32, vb = buffer(V, new Uint8Array(D.b, 0, n)), ib = buffer(E, new Uint8Array(D.b, n)); e.gpu.push(vb, ib); await frame(); e.dress = { vb, ib, near: D.q.near, far: D.q.far, rough: D.q.rough, tex: texture(D.im, low()) }; e.tex[3] = e.dress.tex; await frame(); }
      const put = (t, n) => { const b = buffer(t, new Uint8Array(bin, J.blocks[n][0], J.blocks[n][1])); e.gpu.push(b); return b; };
      e.J = J; e.vb = put(V, 'skin'); await frame(); if (small && J.phone) { const l = new Uint16Array(J.head + J.phone); l.set(new Uint16Array(bin, J.blocks.skinI[0], J.head)); l.set(new Uint16Array(bin, J.blocks.phoneI[0], J.phone), J.head); J.n = l.length; e.gpu.push(e.ib = buffer(E, l)); } else e.ib = put(E, 'skinI'); e.fb = put(E, 'farI'); await frame();
      e.face = { eyeV: put(V, 'eye'), eyeI: put(E, 'eyeI'), eyeN: J.eyeIndices, eyes: J.eyes.map(v => new Float32Array(v)), fineV: put(V, 'hair'), fineI: put(E, 'hairI'), fineN: J.fine.indices, lashN: J.fine.lash, head: new Float32Array(J.origins[2]), fineMorph: J.fineMorph,
        iris: J.iris.map(v => new Float32Array(v)), white: new Float32Array(J.white || [.43, .375, .315]), glint: J.glint || 0, irisR: J.irisR || 0, fill: J.fill || 0, tones: new Float32Array(J.tones) };
      const phone = low(); for (let i = 0; i < 3; i++) { await frame(); e.tex[i] = texture(ims[i], own ? small && (i === 1 || i === 2 && !ims[3]) : phone && i > 0); }
      e.bend = e.grain = null; for (let i = 3; i < 5; i++) if (ims[i]) { await frame(); e.tex.push(e[i > 3 ? 'grain' : 'bend'] = texture(ims[i], small, i > 3)); }
      e.O = new Float32Array(78); J.origins.forEach((o, i) => e.O.set(o, i * 3)); e.Ox = null; if (J.helpers && J.helpers.length === 10) { e.Ox = new Float32Array(30); J.helpers.forEach((o, i) => e.Ox.set(o, i * 3)); } e.hands = null; if (own && J.dims) measure(e); e.state = 1;
    })().catch(x => { free(e); e.state = -1; api.err = String(x && x.message || x); });
    return e;
  }
  /* Whoever has a body of their own stands on its joints, not on those the game reckons for a stranger of that height: neck, shoulders and hips are where they were built (as for Mateo, 055zzz7l). Known from the
     moment the model is there; the pose and the plain body for far off are then made anew once (take(), below) */
  const BODIED = new Map(), told = new WeakSet(), bodied = dn => BODIED.size && dn && dn.uid !== undefined ? BODIED.get(PEOPLEHAIR16.fileOf(dn)) : undefined;
  function measure(e) {
    const O = []; for (let i = 0; i < 56; i++) O.push(i < 26 ? e.J.origins[i].slice() : [0, 0, 0]); e.dims = Object.assign({ handW: 1.2 }, e.J.dims, { own16: e.name }); if (typeof HANDSKIN !== 'undefined' && HANDSKIN.fingers) HANDSKIN.fingers(e.dims, O); e.O56 = O; BODIED.set(e.name, e);
  }
  { const dims0 = bodyDims; bodyDims = function (dn) { const D = dims0.apply(this, arguments), e = bodied(dn); if (e) Object.assign(D, e.dims); return D; };
    const orig0 = rig97Origins; rig97Origins = function (D) { const e = D && D.own16 ? BODIED.get(D.own16) : null; return e ? e.O56.map(p => p.slice()) : orig0.apply(this, arguments); }; }
  /* The open world draws everybody 7 % narrower than they are made (006, `_hsc`; from v25, for the old block people). Whoever says `wide` in their model file is posed as broad and as deep as they are, wherever their whole
     body is drawn; clothes and hair hang on the same bones and follow. Mateo has the same in 055zzz7l. Halen Reed was made after photos, and it took back a tenth of his face: "the head is too, like, it's not wide enough"
     (Jessie, 29 Dec 2026). Everybody else was made and judged with it and stays as they are until each is looked at again */
  { const pose0 = poseBones; poseBones = function (b, D) {
    const e = D && D.own16 ? BODIED.get(D.own16) : null;
    if (e && e.J.wide) { const w = Math.hypot(b[0], b[1], b[2]), k = Math.hypot(b[4], b[5], b[6]) / w; if (k > 1.01 && k < 1.2) { b[0] *= k; b[1] *= k; b[2] *= k; b[8] *= k; b[9] *= k; b[10] *= k; } }
    return pose0.apply(this, arguments);
  }; }
  function free(e) {
    BODIED.delete(e.name);
    for (const b of e.gpu) gl.deleteBuffer(b); for (const t of e.tex) if (t) gl.deleteTexture(t); if (e.hands) for (const l of e.hands.lod) { gl.deleteBuffer(l.vb); gl.deleteBuffer(l.ib); }
    e.gpu.length = e.tex.length = 0; e.dress = null; e.hands = e.fitting = null; e.face = null; e.state = 0; e.keep = false; if (typeof STRAND16 !== 'undefined' && STRAND16.drop) STRAND16.drop(e.name);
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
  /* LATER: met only once supper is under way (Ralena at thirty-two and the four beside her, in her memory of the raid; Aulinai at the edge of the firelight, close enough to touch a moment later): last in the queue, no scene waits for her */
  const CAST = ['mira-vale', 'asha-wren', 'ivo-reed', 'dara-wren', 'oren-clay'], LATER = ['ralena-young', 'avela', 'ralena-sister', 'sisters-husband', 'raider', 'aulinai'], hairOf = n => typeof STRAND16 !== 'undefined' ? STRAND16.sets.get(n) : null; let coming = null;
  const here = n => { const e = api.sets.get(n), h = hairOf(n); return !!e && (e.state === 1 || e.state === -1) && (!h || h.state !== 0); }, wanted = () => api.on && S.people16 !== false;
  api.cast = CAST; api.ready = () => !wanted() || CAST.every(here);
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
  /* straight from a loading picture (her evening picked up again) the wait keeps that picture: Jessie, 29 Dec 2026, "I should not see any black screens". Between two scenes it is dark, as a film is */
  function still(dark) { const B = window.__bootPic16; if (!B || !B.up() && !(B.gone && performance.now() - B.gone < 3000)) return; const p = document.createElement('div'); p.className = 'still16';
    p.style.cssText = 'position:absolute;inset:-2%;background-size:cover;background-repeat:no-repeat'; p.style.backgroundImage = 'linear-gradient(to bottom,rgba(18,12,8,.25) 0%,rgba(18,12,8,0) 30%,rgba(18,12,8,0) 48%,rgba(18,12,8,.6) 74%,rgba(18,12,8,.94) 100%),' + B.image; p.style.backgroundPosition = '0 0,' + B.at; dark.style.overflow = 'hidden'; dark.appendChild(p); }
  function hold(chapter, root) {
    if (HH.walkHome16 && HH.walkHome16.lift && HH.walkHome16.lift(root)) { api.held = 0; return chapter; }   /* she walked here from the title: all of it is there, and the last picture of the walk melts into this one */
    const go = chapter.frame, dark = document.createElement('div'), until = performance.now() + 9000; let from = -1, late = 0; dark.id = 'arriving16'; dark.style.cssText = 'position:absolute;inset:0;z-index:4;background:#050403;pointer-events:none;transition:opacity .9s'; root.appendChild(dark); api.held = 0; still(dark);
    chapter.frame = function () { const now = performance.now(); if (!api.ready() && now < until) { api.held++; return; } if (from < 0) { from = painted; late = now + 2600; }
      const n = painted - from; while (n && raw() && performance.now() - now < 2500) if (!processDirty(1)) break;
      /* 28 Dec: and everything she can turn to is built behind the dark as well (WARM16, 055zzzzzzz), not the first time the lens gets there */
      if (n && HH.warm16 && !HH.warm16.step(dark, arguments[3])) { chapter.rest?.(); return; }
      if ((n >= 3 || n && now > late) && !raw() || now > late + 6000) { api.first = { pictures: n, raw: raw() }; chapter.frame = go; dark.style.opacity = 0; setTimeout(() => dark.remove(), 1000); }
      return go.apply(this, arguments); }; return chapter;
  }
  if (typeof HH !== 'undefined' && HH.firstNight && HH.firstNight.play) {
    const stage0 = HH.firstNight.stage, play0 = HH.firstNight.play;
    HH.firstNight.stage = function () { api.preload(); return stage0.apply(this, arguments); };
    HH.firstNight.play = function (root, next) {
      api.preload(); const c = play0.call(this, root, function () { release(); return next.apply(this, arguments); });
      return c && c.frame ? hold(c, root) : c;
    };
  }
  HH.on('render:before', function () {
    painted++; const now = performance.now(), cut = Math.abs(camEx - eyeX) + Math.abs(camEz - eyeZ) > 14; eyeX = camEx; eyeZ = camEz;
    if ((cut || now - looked > 340) && wanted()) { looked = now; try { api.near(); } catch (x) { api.err = String(x && x.message || x); } }
    if (now - swept < 9000) return; swept = now; for (const n of LATER) { const e = api.sets.get(n); if (e && e.keep && e.drawn > 0 && now - e.drawn > 20000) e.keep = false; }   /* she has had her moment: on a phone the next one (Gil, on the shore) needs the room */
    for (const e of api.sets.values()) if (e.state === 1 && !e.keep && now - e.used > 300000) free(e);
  }, { id: 'render@people16', owner: 'claudeB', order: 7, stage: 'render#light116' });
  /* PEOPLEHAIR16 (055zzz6zb) asks before each person is drawn: undefined, they have no model; null, not this time; or the model.
     Skin, face and hair change together or not at all */
  /* The dead keep their own body, face, hair and clothes (Jessie, 25 Dec 2026, of Aulinai on her strand: "It's her old model too?"). It used to change to the stock body, in stock clothes, within a second of dying,
     because only that one could show decay. This one has the stages now (uRot, 055zzz7a). Once the flesh goes and the bones show (055zzzzzb) it is the stock body's turn */
  const lookOfDead = dn => typeof ROT16 !== 'undefined' && ROT16.look && dn && ROT16.look.get(dn.uid) || null, gone = api.gone = dn => { const L = lookOfDead(dn); if (!L) return false; const q = HH.bodies16, r = q && q.REC ? q.REC.get(dn.uid) : null; return L[2] > .72 || !!r && r.L[0] > .2; }, ALIVE = new Float32Array(4);
  api.take = function (dn, name, dist, opts) {
    mine = null; if (!OWN.has(name)) return undefined; if (!api.on || S.people16 === false || dist > api.range() * 1.8) return null;
    let e = api.sets.get(name); if (!e || !e.state) { if (!space(dist)) return null; e = get(name); } e.used = e.drawn = performance.now(); e.at = dist; if (dist < e.d) e.d = dist; if (e.state !== 1 || dist > api.range()) return null;
    if (opts && opts.corpse63 && gone(dn)) return null;
    if (e.O56 && !told.has(dn)) { told.add(dn); dn._v = (dn._v || 1) + 1; }
    return mine = e;
  };
  api.drop = () => { mine = null; };
  /* her sculpted hands (055va), fitted to this person's wrists: hand after hand while they come nearer (055zzzzzzzk calls api.fitHands), or else the first time they are drawn */
  function hands(e, dn, age, ok, eff, D, ms) {
    if (e.fitting) return fitOn(e, ms); if (e.hands !== null || typeof HANDSKIN === 'undefined' || typeof BHANDS === 'undefined' || !BHANDS.on) return e.hands; e.hands = false;
    const m = D ? { D } : meshFor(dn, age, ok, eff), H = e.J.hands; if (!m || !m.D) { e.hands = null; return null; }
    const O = rig97Origins(m.D).map(o => o.slice()); for (let i = 0; i < 26; i++) { const q = e.J.origins[i]; if (i === 19 || i === 21) for (let k = i === 19 ? 26 : 41, n = k + 15; k < n; k++) if (O[k]) for (let c = 0; c < 3; c++) O[k][c] += q[c] - O[i][c]; O[i] = q.slice(); }
    e.fitting = HANDSKIN.fitting({ D: m.D, O, sex: H.sex, sk: H.sk, wr: H.wr, ring: H.ring }); return fitOn(e, ms);
  }
  api.late = 0;   /* hands made while their owner was already drawn */
  function fitOn(e, ms) { if (!ms) api.late++; const end = ms ? performance.now() + ms : Infinity; let r; do r = e.fitting.next(); while (!r.done && performance.now() < end); if (!r.done) return null; e.fitting = null; const h = r.value; if (h) { h.lead = true; e.hands = h; } return e.hands; }
  /* true: this model's hands are still to be made and can be. D: the measures of whoever wears it; with ms: works on them for about so long */
  api.fitHands = (name, D, ms) => { const e = api.sets.get(name); if (!e || e.state !== 1 || !e.J || !e.J.hands || e.hands !== null && !e.fitting) return false; if (ms) try { hands(e, null, 0, null, null, D, ms); } catch (x) { e.fitting = null; e.hands = false; api.err = String(x && x.stack || x).slice(0, 300); } return e.hands === null || !!e.fitting; };
  const read = (hp, k) => hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0; let tick = 0;
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    const e = mine; mine = null; if (!e || !dn) return; L = L || {};
    const J = e.J, B = HU.bones, hp = HU.prog, dist = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz), now = performance.now() / 1000;
    let R = state.get(dn); if (!R) { R = { face: LS.face(), dirt: 0, blood: 0, wet: 0, n: 0 }; state.set(dn, R); }
    if ((R.n++ & 15) === 0) { R.dirt = read(hp, 'uDirt') * (1 - (J.clean || 0)); R.blood = read(hp, 'uBlood'); R.wet = read(hp, 'uBathWet'); }   // asking the driver stalls it: every sixteenth time is enough
    const look = LS.read(R.face, dn, !!(opts && opts.talk), now); if (J.rest) { const q = Math.max(0, 1 - Math.abs(look.browIn) * 2 - Math.max(0, -look.smile) * 2 - Math.max(0, look.smile)); look.smile += J.rest[0] * q; look.brow += J.rest[1] * q; look.browIn += J.rest[2] * q; }   /* rest: how he looks when nothing moves him; a face at rest is not always nought of everything */
    const far = dist > 1.7, hurt = opts?.face?.encounter16 || 0, dirt = hurt ? hurt * .72 : R.dirt;
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE1); const old1 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.activeTexture(gl.TEXTURE0); const old0 = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); let old3 = null; gl.disable(gl.CULL_FACE);
    try {
      const pr = LS.skin(), u = pr.u, a = pr.a; LS._pr = pr; gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], e.O); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); const BJ = e.Ox && typeof BODYJOINT16 !== 'undefined' ? BODYJOINT16 : null; if (BJ) { gl.uniform3fv(u['uOx[0]'], e.Ox); BJ.write(e, null); } rig97Upload(pr); if (BJ) BJ.back(); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L);
      gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uDirt, dirt); gl.uniform1f(u.uBlood, R.blood); gl.uniform1f(u.uEyes16, 0); gl.uniform1f(u.uPale16, J.tone && J.tone[2] > J.tone[0] * .74 ? 1 : 0);   /* the Pale: their skin is as blue as linen is, and the program told the two apart by that (arms and legs were lit as cloth) */
      gl.uniform1f(u.uInjury, hurt); gl.uniform1f(u.uWet, R.wet); if (J.dry && u.uDry16) gl.uniform1f(u.uDry16, J.dry); if (J.fill && u.uFill16) gl.uniform1f(u.uFill16, J.fill); if (J.frown && u.uFrown16) gl.uniform4f(u.uFrown16, Math.min(1, Math.max(0, -look.browIn)) * J.frown, Math.min(1, Math.max(0, look.brow)) * J.frown, J.eyes[0][1], J.smile ? Math.min(1, Math.max(0, look.smile)) : 0);   /* dry: 0 to 1, a face without the skin's own grease on it (Halen Reed, 29 Dec 2026). The program is everybody's, so it goes back to 0 below */ const rot = opts && opts.corpse63 && lookOfDead(dn) || ALIVE; gl.uniform4fv(u.uRot, rot);
      gl.uniform4f(u.uEyeM, J.eyeM[0], J.eyeM[1], J.eyeM[2], J.eyeM[3]); gl.uniform4f(u.uLipM, J.lipM[0], J.lipM[1], J.lipM[2], J.lipM[3]); gl.uniform4f(u.uGrain, .7655, .5435, .207, 25.4); LS.morph(u, look, J.morph);
      gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uNrm, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.tex[1]); gl.activeTexture(gl.TEXTURE0);
      enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW, a.aA, a.aB, a.aC, a.aK, a.aS); gl.bindBuffer(gl.ARRAY_BUFFER, e.vb);
      gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 48, 12); gl.vertexAttribPointer(a.aUV, 2, gl.UNSIGNED_SHORT, true, 48, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 48, 20); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 48, 24);
      gl.vertexAttribPointer(a.aA, 4, gl.BYTE, true, 48, 28); gl.vertexAttribPointer(a.aB, 4, gl.BYTE, true, 48, 32); gl.vertexAttribPointer(a.aC, 4, gl.BYTE, true, 48, 36); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, 48, 40); gl.vertexAttribPointer(a.aS, 4, gl.BYTE, true, 48, 44);
      const head = far ? J.farHead : J.head, all = far ? J.far : J.n; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, far ? e.fb : e.ib); gl.uniform1f(u.uRough, .5);
      gl.uniform1f(u.uKind, 0); const rel = e.bend && u.uBody16; if (rel) gl.uniform4f(u.uBody16, -1, 1, 0, 0);   /* -1: the head of such a body, so dirt lies on it as on the neck below; without it the two met in a ragged line */ gl.bindTexture(gl.TEXTURE_2D, e.tex[0]); gl.drawElements(gl.TRIANGLES, head, gl.UNSIGNED_SHORT, 0);
      gl.uniform1f(u.uKind, 1); gl.bindTexture(gl.TEXTURE_2D, e.tex[2]);
      if (rel) { gl.uniform4f(u.uBody16, 1, 1, e.grain ? 1 : 0, low() ? 0 : 1); gl.uniform1i(u.uBrdT, 3); gl.activeTexture(gl.TEXTURE3); old3 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, e.grain || e.bend); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.bend); gl.activeTexture(gl.TEXTURE0); }
      gl.drawElements(gl.TRIANGLES, all - head, gl.UNSIGNED_SHORT, head * 2); if (J.dry && u.uDry16) gl.uniform1f(u.uDry16, 0); if (J.fill && u.uFill16) gl.uniform1f(u.uFill16, 0); if (J.frown && u.uFrown16) gl.uniform4f(u.uFrown16, 0, 0, 0, 0);
      if (rel) { gl.uniform4f(u.uBody16, 0, 1, 0, 0); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, old3); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.tex[1]); gl.activeTexture(gl.TEXTURE0); }
      if (e.dress) { const q = e.dress, lo = dist > 2.6; enableAttrs(a.aP, a.aN, a.aUV, a.aJ, a.aW); gl.vertexAttrib4f(a.aA, 0, 0, 0, 0); gl.vertexAttrib4f(a.aB, 0, 0, 0, 0); gl.vertexAttrib4f(a.aC, 0, 0, 0, 0); gl.vertexAttrib4f(a.aK, 0, 0, 1, 0); /* the last one marks the inside of the mouth: at 1 the whole dress was lit by how far open it was */ gl.vertexAttrib4f(a.aS, 0, 1, 0, -1);
        gl.uniform1f(u.uLift, api.lift); gl.uniform1f(u.uKind, 2); gl.uniform1f(u.uRough, q.rough); gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib);
        gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 32, 12); gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, 32, 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 32, 24); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 32, 28);
        gl.drawElements(gl.TRIANGLES, lo ? q.far : q.near, gl.UNSIGNED_SHORT, lo ? q.near * 2 : 0); gl.uniform1f(u.uLift, 0); }
      if (rot !== ALIVE) gl.uniform4fv(u.uRot, ALIVE);   /* Lisuna shares this program */
      LS.drawEyes(e.face, look, L, B, 0); if (S.lash16 !== false) LS.drawFine(e.face, look, L, dist);
      const h = hands(e, dn, age, ok, eff); if (h) HANDSKIN.draw(h, L, y, R.wet, Math.max(dirt, J.hands.work || 0), R.blood, false, .6, B[316], B[317], B[318]);
      api.draws++; if (far) api.far++; api.last = e.name; api.look = look;
    } catch (x) { api.err = String(x && x.stack || x).slice(0, 400); e.state = -1; }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, old1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old0); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE);
    if (!PEOPLEHAIR16.pending()) PEOPLEHAIR16.handBack(dn, age, ok, eff);
  }, { id: 'drawHumanMesh@people16', owner: 'claudeB', order: 900005 });
  if (typeof window !== 'undefined') window.PEOPLE16 = api; return api;
})();
