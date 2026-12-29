/* =====================================================================================================================
   055zzz7k WEAR16: sewn clothes of real cloth, draped on the body that wears them (Jessie, 24 Dec 2026: "Make sure clothing looks
   like it fits right now it looks like it's floating closely around their bodies instead of interacting with the skin the way real
   fabric would"; "Fix the physics for all the clothes and make it so that lisuna or Alvaro can wear any outfit in the game without it
   looking funky!"; "I want photorealism, not just realism").
   What: a set is everything one person has on, cut and draped on that body beforehand (tools/wear: pattern, cloth simulation, bake) and
   drawn here in one treatment for everybody: linen, fulled wool, twill, fustian, velvet, brocade, leather, cord and metal.
     - the weave is real thread (tools/wear/fabric.py) and fades into plain cloth with distance, without shimmer; wool has a fuzz that
       catches light from behind; linen lets the sun through where it stands off the body; velvet is dark in front and bright at the
       rim; a figure of gilt thread shines as metal does.
     - it has been worn: dye rubbed out at elbows, seat, knees and hems, dirt from the hem up, tide lines of salt, sweat under the arms,
       darns and patches.
     - wet cloth is darker and heavier, clings to the skin by the gap it had (measured when the set loads), and dries in patches, the hem
       last. Blood soaks in along the threads (BLOOD16's map) and stays.
     - it moves: what hangs falls straight down when the body bends, lags behind a step and a turn, lifts in the island's wind and is kept
       outside the legs (four capsules round thighs and shins, in the vertex shader). Folds at elbow and knee deepen as the joint closes.
       Elbow, hip and knee also turn half way, as his skin does (halves; 055zzz7q), so a bent hip or knee stays under its cloth.
       Shirt and coat rise with a lifted arm (`girdle` in the json): their shoulders hang on the same twenty joints as the skin
       under them (32 to 51 here, BODYJOINT16.cloth), so sleeve, cap and back go one way and no longer through each other.
   How: WEAR16.setOf(person, age, outfit) says which set; the files are asked for when the person comes near; from then on the old body
   and its clothes are not drawn for them (the way GARB16 does it), the skin that lies hidden under the cloth is left out and the rest
   drawn in a little where cloth presses. Anybody of the shared template wears a set that has been refitted to them (<set>@<slug>.bin).
   Bytes of a set: tools/wear/README.md. Light, blood, wet and dirt: as 055zzz7a, 055zzzzzg and 055zzz7c take them.
   Research: docs/CLOTHING.md, docs/research/CASTILIAN-DRESS.md. [S] sheen of fibres at grazing angles (Estevez and Kulla 2017), blood in cloth
   (docs/WOUNDS.md), wet cloth darkens because light is bent on into the thread (Lekner and Dorf 1988). [G] every number here.
   Frame rules: one or two draws a person; nothing allocated while drawing; at most eight pictures a draw; a short list of triangles past
   five metres; buffers are freed when nobody near has worn them for a while. S.wear16 === false, a missing file or any failure: the old
   clothes are drawn as before.
   ===================================================================================================================== */
const WEAR16 = (() => {
  const LS = LEADSKIN16, ROOT = 'characters/wear/', BODY = 'characters/people/', STRIDE = 40, MATS = 12, der = LS.der, lod_ = !!gl.getExtension('EXT_shader_texture_lod') && der;
  const api = { on: true, err: null, draws: 0, tris: 0, ms: 0, sets: new Map(), index: null, last: null, stat: {} };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, low = () => { try { return (S.quality ?? 1) === 0 || HU.res < .7; } catch (_) { return false; } }, fail = (w, x) => { api.err = w + ' ' + String(x && x.stack || x).slice(0, 400); };
  const small = () => low() || (() => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } })();   /* pictures by what the device can hold, not by the quality setting (28 Dec 2026, docs/PERFORMANCE.md) */
  api.range = () => low() ? 10 : 22; api.usable = () => api.on && S.wear16 !== false && !(prog && !prog.p);
  /* ================= 1. the pictures of cloth, shared by everybody ================= */
  const PIC = new Map(), PICOF = { linen: 'linen', fulled: 'fulled', felt: 'fulled', wool: 'fulled', twill: 'twill', fustian: 'fustian', velvet: 'velvet', brocade: 'brocade' }, CELL = { leather: 0, leatherworn: 1, 'leather-worn': 1, cord: 2, metal: 3, brass: 3, iron: 3 };
  const NEAR = { fustian: ['twill', 'linen'], twill: ['fustian', 'fulled'], velvet: ['fulled'], fulled: ['twill'], linen: ['fustian'], brocade: ['twill'] };   /* a fifth weave in one set takes the likest of the four */
  let fab = null, grey = null;
  const image = u => ASTC1500.image(u)/* the folds come pressed where the chip reads that (000z) */, frame = () => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 120); });
  function texture(src, wrap, half) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); let im = src;
    if (half && src.width && !src.pressed16) { im = document.createElement('canvas'); im.width = src.width >> 1; im.height = src.height >> 1; const c = im.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, im.width, im.height); }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (im.width) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, im);
    if (im.width) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, im.width ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (an && im.width) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, low() ? 4 : 8);
    const w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  const blank = () => grey || (grey = texture(new Uint8Array([128, 128, 128, 255]), true));
  function picture(name) {   /* a cloth picture; until it has come the cloth is drawn smooth, never missing */
    let p = PIC.get(name); if (!p) { PIC.set(name, p = { t: null, used: 0, n: 0 }); p.wait = image(ROOT + 'fabric-' + name + '.jpg?v=' + (fab && fab.v || 0)).then(async im => { await frame(); if (PIC.get(name) === p) p.t = texture(im, name !== 'trim', small()); }).catch(x => fail('picture', x)); } return p;
  }
  /* ================= 2. which set: the list of what has been made, and who wears what ================= */
  const WHO = { gil: 'gil-day', raider: 'arkaitz-day', arkaitz: 'arkaitz-day', samuel: 'samuel-day', battista: 'battista-day', ines: 'ines-day', diego: 'diego-day', 'fray-tomas': 'fray-tomas-day', hesa: 'hesa-day', tavi: 'tavi-day', mateo: 'mateo-day' }, LINEN = 'mateo-linen', BY = { bathRiver1: LINEN };   /* BY: an outfit of the wardrobe (law.outfit) -> a set. LINEN: the breeches next to the skin, for whoever has them, when everything else is off */
  api.who = WHO; api.byOutfit = BY; let asked = 0;
  function list() { if (api.index || asked && performance.now() - asked < 30000) return api.index; asked = performance.now(); Promise.all([fetch(ROOT + 'sets.json').then(r => r.ok ? r.json() : {}), fetch(ROOT + 'fabric.json').then(r => r.ok ? r.json() : null)]).then(([a, b]) => { fab = b || { v: 0, size: {} }; api.fabric = fab; api.index = a; }).catch(x => fail('list', x)); return null; }
  const slugOf = dn => { try { return dn.wearSlug16 || (typeof MATEO16 !== 'undefined' && dn.castId === 'pc.founder' ? 'mateo' : typeof LISUNA_BODY !== 'undefined' && dn.castId === LISUNA_BODY.id ? 'lisuna' : PEOPLEHAIR16.fileOf(dn)); } catch (_) { return null; } };
  api.slugOf = slugOf; const OUT = { set: null, slug: null, off: 0 }, isPlayer = dn => { try { return typeof playerDNA === 'function' && dn.uid === playerDNA().uid; } catch (_) { return false; } };
  /* dn.wear16: a set by name (a scene, the creator, the lab), or false for none. Otherwise the wardrobe's outfit for whoever is played, then the person's own */
  api.setOf = function (dn, age, okey, out) {
    out = out || OUT; out.set = null; out.slug = null; out.off = 0; if (!dn || dn.wear16 === false || age < 13 && !dn.face16) return null; const I = list(); if (!I) return null; if (dn.face16) { const w = typeof MADEWEAR16 !== 'undefined' && MADEWEAR16.setOf ? MADEWEAR16.setOf(dn, age, okey) : null; if (!w || !I[w]) return null; out.set = w; out.slug = 'made:' + dn.uid; return out; }   /* made in the creator: 055zzz7x */
    const slug = slugOf(dn); if (!slug) return null; let n = null;
    if (typeof dn.wear16 === 'string') n = dn.wear16; else { if (isPlayer(dn) && typeof law !== 'undefined' && law.outfit && BY[law.outfit]) n = BY[law.outfit]; if (!n) n = WHO[slug]; const q = I[n], ok = okey && okey !== 'everyday'; if (q && ok && !(q.for && q.for.indexOf(okey) >= 0) && !(isPlayer(dn) && BY[law.outfit])) n = null; }
    if (typeof dn.wear16 !== 'string' && I[LINEN] && I[LINEN].on.indexOf(slug) >= 0) { const g = dn.out && (dn.out[okey] || dn.out.everyday); if (g && g.top === 'bare' && (g.bottom === 'loin' || g.bottom === 'none')) n = LINEN; }   /* bathing, before his reflection, robbed of his clothes */
    const e = n && I[n]; if (!e || !e.on || e.on.indexOf(slug) < 0) return null; out.set = n; out.slug = slug;
    if (dn.wearOff16) out.off = dn.wearOff16 | 0;   /* a bit for every part that is taken off (api.partBit) */
    if (slug === 'mateo' && typeof ALVARO_MESH !== 'undefined' && ALVARO_MESH.wearFor) { try { const w = ALVARO_MESH.wearFor(dn, okey); if (w && w.hat === false) out.off |= 1 << 31; } catch (_) {} }   /* his cap, as he left it on the hook */
    return out;
  };
  /* a cap that belongs to the clothes: where it cuts the hair off (055zzz6zb asks), and never the old hat of 031 over it, near or far */
  api.hat = dn => dress && dn === cur && dress.cap && dress.J.hat && !(plan.off < 0) && !(plan.off & dress.cap) ? dress.J.hat : null;
  api.capped = (dn, age, ok) => { try { if (!api.usable()) return false; const p = api.setOf(dn, age ?? 30, ok, HATQ), q = p && api.index[p.set]; if (!q || !q.cap || p.off < 0) return false; const e = api.sets.get(p.set + '@' + p.slug); return !(e && e.cap && p.off & e.cap); } catch (_) { return false; } }; const HATQ = { set: null, slug: null, off: 0 };
  api.partBit = (e, name) => { const i = e && e.J ? e.J.parts.findIndex(p => p.name === name) : -1; return i < 0 ? 0 : 1 << i; };
  api.off = (dn, name, off) => { const o = api.setOf(dn, 30, 'everyday', { }), e = o && api.sets.get(o.set + '@' + o.slug), b = api.partBit(e, name); dn.wearOff16 = off ? (dn.wearOff16 | 0) | b : (dn.wearOff16 | 0) & ~b; return !!b; };
  /* ================= 3. loading, a slice a frame ================= */
  const made = s => s.charCodeAt(4) === 58 && s.startsWith('made:'), room = m => m ? low() ? 6 : 14 : low() ? 4 : 9;   /* those made in the creator share one pattern and one picture, so more of them have room, and never in place of the cast */
  let until = 0, clock = 0;
  function space(d, m) { let n = 0, far = null; for (const e of api.sets.values()) if (e.state > 0 && made(e.slug) === !!m) { n++; if (e.state === 1 && (!far || (e.used < clock - 2000 ? 1e6 : e.d) > (far.used < clock - 2000 ? 1e6 : far.d))) far = e; } if (n < room(m)) return true; if (!far || far.used >= clock - 2000 && far.d < d + 4) return false; free(far); return true; }
  api.take = function (set, slug, dist, who) {   /* who: the person, for somebody made (055zzz7x) */
    slug = slug || set.split('@')[1]; set = set.split('@')[0]; const key = set + '@' + slug; let e = api.sets.get(key); if (e && e.state) { e.used = performance.now(); e.d = dist ?? 0; if (e.dn16 && e.state === 1 && !e.next16 && MADEWEAR16.stale(e)) again(e); return e; } const I = list(); if (!I || !I[set] || !made(slug) && I[set].on.indexOf(slug) < 0 || made(slug) && !who) return null; clock = performance.now(); if (!space(dist ?? 0, made(slug))) return null;
    if (!e) { e = { key, set, slug, state: 0, J: null, d: dist ?? 0, used: 0, gpu: [], fold: null, pics: null }; api.sets.set(key, e); } e.state = 2; e.dn16 = who || null; e.used = performance.now(); e.wait = load(e, I[set]).catch(x => { free(e); e.state = -1; fail(key, x); }); return e;
  };
  /* the creator's copy became the person: they walk off in what they stood in, or the old wardrobe hung on them in rags until everything was sewn a second time (seen on the pad, 29 Dec 2026) */
  api.rename = (a, b) => { const from = 'made:' + a, to = 'made:' + b; if (a === b) return; for (const e of [...api.sets.values()]) { if (e.slug !== from) continue; const key = e.set + '@' + to, old = api.sets.get(key); if (old && old !== e) { old.state > 0 ? free(old) : 0; api.sets.delete(key); } api.sets.delete(e.key); for (const q of [e, e.next16]) if (q) { q.key = key; q.slug = to; q.dn16 = Object.assign({}, q.dn16, { uid: b }); } api.sets.set(key, e); } };
  const bodyFile = (J, slug) => J.body || (slug === 'lisuna' ? 'characters/lisuna/lead' : BODY + slug);   /* she is the one person who does not stand in characters/people */
  /* the relief picture of a set that many wear: one for all of them */
  const FOLD = new Map(), foldOf = (set, v) => { let f = FOLD.get(set); if (!f) { FOLD.set(set, f = { t: null, n: 0 }); f.wait = image(ROOT + set + '-fold.jpg?v=' + v).then(async im => { await frame(); f.t = texture(im, false, small()); }); f.wait.catch(() => FOLD.delete(set)); } f.n++; return f; };
  const unfold = e => { const f = e.fold16; if (!f) return false; e.fold16 = null; e.fold = null; if (--f.n <= 0 && FOLD.get(e.set) === f) { if (f.t) gl.deleteTexture(f.t); FOLD.delete(e.set); } return true; };
  function again(e) {   /* the same clothes on a body that has changed: made beside the old ones and then put in their place */
    const t = { key: e.key, set: e.set, slug: e.slug, dn16: e.dn16, state: 2, J: null, d: e.d, used: 0, gpu: [], fold: null, pics: null }; e.next16 = t; const I = list(); load(t, I[e.set]).then(() => { e.next16 = null; if (t.state !== 1) return; if (e.state !== 1 || api.sets.get(e.key) !== e) { free(t); return; } const old = Object.assign({}, e); for (const k of ['under16', 'tint16', 'O16']) delete e[k]; Object.assign(e, t, { used: performance.now(), d: old.d }); free(old); }).catch(x => { e.next16 = null; free(t); e.G16 = null; fail(e.key + ' again', x); });
  }
  async function load(e, I) {
    if (e.dn16) {
      const q = await MADEWEAR16.source(e, I); if (e.state !== 2) return; const g = make(e, q.J, q.ab, q.JB, q.sk); for (;;) { until = performance.now() + (low() ? 3 : 6); if (g.next().done) break; await frame(); if (e.state !== 2) return; } e.fold16 = foldOf(e.set, q.J.pics || I.v || 0); await e.fold16.wait; if (e.state !== 2) { unfold(e); return; }
      e.fold = e.fold16.t; e.J = q.J; for (const n of e.pics) if (n) picture(n).n++; picture('trim').n++; e.state = 1; api.made = (api.made || 0) + 1; return;
    }
    const own = I.on[0] === e.slug, f = ROOT + (own ? e.set : e.set + '@' + e.slug), v = '?v=' + (I.v || 0), ask = async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return r; };
    const J = await ask(f + '.json' + v).then(r => r.json()), JB = await ask(bodyFile(J, e.slug) + '.json').then(r => r.json());
    const [ab, sk, im] = await Promise.all([ask(f + '.bin' + v).then(r => r.arrayBuffer()), ask(bodyFile(J, e.slug) + '.bin').then(r => r.arrayBuffer()), image(ROOT + e.set + '-fold.jpg?v=' + (J.pics || I.v || 0))]);
    if (J.stride !== STRIDE) throw Error('stride ' + J.stride); const g = make(e, J, ab, JB, sk); for (;;) { until = performance.now() + (low() ? 3 : 6); if (g.next().done) break; await frame(); if (e.state !== 2) return; }
    await frame(); e.fold = texture(im, false, small()); e.J = J; for (const n of e.pics) if (n) picture(n).n++; picture('trim').n++; e.state = 1; api.made = (api.made || 0) + 1;
  }
  const late = () => performance.now() > until;
  function* make(e, J, ab, JB, sk) {
    const n = J.n, B = new Uint8Array(ab.slice(J.blocks.points[0], J.blocks.points[0] + n * STRIDE)), F = new Float32Array(B.buffer), I8 = new Int8Array(B.buffer), O = new Float32Array(78); JB.origins.forEach((o, i) => { if (i < 26) O.set(o, i * 3); }); e.O = O; e.n = n; yield;
    /* the skin under it, sorted into cells of 3 cm */
    const [so, sl] = JB.blocks.skin, m = sl / 48, SF = new Float32Array(sk, so, sl / 4), S8 = new Int8Array(sk, so, sl), SU = new Uint8Array(sk, so, sl), h = .03, hash = (a, b, c) => ((a * 73856093 ^ b * 19349663 ^ c * 83492791) >>> 0) & 16383, head = new Int32Array(16384).fill(-1), next = new Int32Array(m);
    for (let i = 0; i < m; i++) { const k = hash(Math.floor(SF[i * 12] / h), Math.floor(SF[i * 12 + 1] / h), Math.floor(SF[i * 12 + 2] / h)); next[i] = head[k]; head[k] = i; if ((i & 2047) === 2047 && late()) yield; }
    let gapAll = 0, gapN = 0; const offBy = new Float32Array(MATS), offN = new Float32Array(MATS);   /* offBy: how far each cloth lies off the skin round the shoulders, metres: which of two is the outer one */
    for (let i = 0; i < n; i++) {
      const w = i * 10, b = i * STRIDE, x = F[w], y = F[w + 1], z = F[w + 2], nx = I8[b + 12] / 127, ny = I8[b + 13] / 127, nz = I8[b + 14] / 127, cx = Math.floor(x / h), cy = Math.floor(y / h), cz = Math.floor(z / h); let best = 1e9, bi = -1;
      for (let a = cx - 1; a <= cx + 1; a++) for (let c = cy - 1; c <= cy + 1; c++) for (let d = cz - 1; d <= cz + 1; d++) for (let q = head[hash(a, c, d)]; q >= 0; q = next[q]) { const dx = SF[q * 12] - x, dy = SF[q * 12 + 1] - y, dz = SF[q * 12 + 2] - z, D = dx * dx + dy * dy + dz * dz; if (D < best) { best = D; bi = q; } }
      let gap = 0; if (bi >= 0 && best < .0036) { const k = bi * 48 + 12, sx = S8[k] / 127, sy = S8[k + 1] / 127, sz = S8[k + 2] / 127, d = (x - SF[bi * 12]) * sx + (y - SF[bi * 12 + 1]) * sy + (z - SF[bi * 12 + 2]) * sz; gap = Math.max(0, d - .0012) * Math.max(0, sx * nx + sy * ny + sz * nz); gapAll += d; gapN++; } else gap = .051;
      if (J.girdle && B[b + 37] < MATS) { let q = 0; for (let k = 0; k < 4; k++) if (B[b + 28 + k] > 31) q += B[b + 32 + k]; if (q > 60) { offBy[B[b + 37]] += gap; offN[B[b + 37]]++; } }
      e.box = null; B[b + 38] = Math.round(cl(gap / .051, 0, 1) * 255);   /* the part number has done its work in the groups: its byte carries the gap */
      for (let p = 1; p < 4; p++) for (let q = p; q > 0 && B[b + 32 + q] > B[b + 31 + q]; q--) { const t = B[b + 32 + q]; B[b + 32 + q] = B[b + 31 + q]; B[b + 31 + q] = t; const j = B[b + 28 + q]; B[b + 28 + q] = B[b + 27 + q]; B[b + 27 + q] = j; }   /* the strongest joint first */
      if ((i & 255) === 255 && late()) yield;
    }
    e.gap = gapN ? gapAll / gapN : 0; yield;
    /* how thick the legs are, for the capsules: hip, knee and ankle, read off the skin */
    const R = [0, 0, 0], C = [0, 0, 0]; for (const [hip, knee, foot, h2, k2] of [[7, 8, 22, 32, 34], [9, 10, 24, 33, 35]]) for (let i = 0; i < m; i++) { const j = SU[i * 48 + 20]; if (j !== hip && j !== knee && !(JB.joints && (j === h2 || j === k2))) continue; const y = SF[i * 12 + 1], y0 = O[hip * 3 + 1], y1 = O[knee * 3 + 1], y2 = O[foot * 3 + 1], k = Math.abs(y - (y0 - (y0 - y1) * .30)) < .03 ? 0 : Math.abs(y - y1) < .03 ? 1 : Math.abs(y - (y2 + (y1 - y2) * .25)) < .03 ? 2 : -1; if (k < 0) continue; const t = y > y1 ? (y - y1) / (y0 - y1) : (y - y2) / (y1 - y2), a = y > y1 ? knee : foot, b = y > y1 ? hip : knee, cx = O[a * 3] + (O[b * 3] - O[a * 3]) * t, cz = O[a * 3 + 2] + (O[b * 3 + 2] - O[a * 3 + 2]) * t; R[k] += Math.hypot(SF[i * 12] - cx, SF[i * 12 + 2] - cz); C[k]++; }
    e.leg = R.map((r, i) => C[i] ? r / C[i] : [.075, .055, .042][i]); e.robe = J.robe || 0; if (late()) yield;
    const V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER, buf = (t, d) => { const q = t === V ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING, was = gl.getParameter(q), b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); gl.bindBuffer(t, was); e.gpu.push(b); return b; };
    e.vb = buf(V, B); if (e.slug === 'mateo') e.rest = B.buffer; yield; const near = new Uint16Array(ab, J.blocks.near[0], J.blocks.near[1] / 2), far = new Uint16Array(ab, J.blocks.far[0], J.blocks.far[1] / 2), all = new Uint16Array(near.length + far.length); all.set(near); all.set(far, near.length); e.ib = buf(E, all); e.nearN = near.length;
    if (J.blocks.more) { const b = new Uint8Array(ab, J.blocks.more[0], J.blocks.more[1]), q = new Uint8Array(n * 8); let k = 0; for (let i = 0, p = 28; i < n; i++, p += STRIDE) if (B[p] > 31 || B[p + 1] > 31 || B[p + 2] > 31 || B[p + 3] > 31) { for (let c = 0; c < 8; c++) q[i * 8 + c] = b[k + c]; k += 8; } if (k !== b.length) throw Error('more joints for ' + b.length / 8 + ' points, not ' + k / 8); e.mb = buf(V, q); }   /* the fifth to the eighth joint of the points round the shoulders */
    e.joint = new Uint8Array(n); for (let i = 0; i < n; i++) e.joint[i] = B[i * STRIDE + 28]; if (J.sleeve) { for (let i = 0; i < n; i++) if (e.joint[i] > 31) e.joint[i] = 1; for (const b in J.sleeve) { let i = 0; for (const d of J.sleeve[b]) { i += d; e.joint[i] = +b; } } e.limb = new Uint8Array(n); for (let i = 0; i < n; i++) e.limb[i] = e.joint[i] === 3 ? 1 : e.joint[i] === 5 ? 2 : 0; } e.near = near.slice(); yield;   /* kept for the lists of a first-person view: sleeves, or legs */
    /* the skin: out of the way under the cloth, and not drawn at all where nobody ever sees it */
    if (J.blocks.hide) { const H = new Uint8Array(ab, J.blocks.hide[0], J.blocks.hide[1]); if (H.length < m || H.length > m + 3) throw Error('hide ' + H.length + ' is not ' + m); e.hide = H.slice(); if (J.girdle && typeof BODYJOINT16 !== 'undefined' && BODYJOINT16.rises) BODYJOINT16.rises(e.hide); if (!J.made) { const K = new Uint8Array(sk.slice(so, so + sl)), KF = new Float32Array(K.buffer);
      for (let i = 0; i < m; i++) { const q = H[i]; if (!q) continue; const d = (q === 255 ? 60 : q) * 1e-4; for (let c = 0; c < 3; c++) KF[i * 12 + c] -= S8[i * 48 + 12 + c] / 127 * d; if ((i & 4095) === 4095 && late()) yield; }
      const cut = (b, h0, h1) => { const I = new Uint16Array(sk, b[0], b[1] / 2), out = new Uint16Array(I.length); let k = 0, hd = 0; for (let t = 0; t < h1; t += 3) { if (t === h0) hd = k; const a = I[t], c = I[t + 1], d = I[t + 2]; if (H[a] === 255 && H[c] === 255 && H[d] === 255) continue; out[k++] = a; out[k++] = c; out[k++] = d; } if (h0 >= h1) hd = k; return [out.subarray(0, k), hd]; };
      const part = JB.parts && JB.parts.body, a = cut(JB.blocks.skinI, JB.head ?? part.head, JB.n ?? part.indices); yield; const b = JB.blocks.farI ? cut(JB.blocks.farI, JB.farHead, JB.far) : a; yield; e.skin = { vb: buf(V, K), ib: buf(E, a[0]), fb: null, head: a[1], n: a[0].length, farHead: b[1], far: b[0].length, J: null, of: null }; yield; e.skin.fb = buf(E, b[0]); } }   /* made: the skin is one buffer that lives with the face, 055zzz7x leaves out what is hidden */
    /* what it is made of */
    const P = [], A = e.mA = new Float32Array(MATS * 4), Bm = e.mB = new Float32Array(MATS * 4), Cm = e.mC = new Float32Array(MATS * 4), D = e.mD = new Float32Array(MATS * 4); if (J.materials.length > MATS) throw Error('materials ' + J.materials.length); const size = fab && fab.size || {};
    J.materials.forEach((q, i) => {
      const kind = q.kind || 'fulled', pic = PICOF[kind]; let slot = 8; if (pic) { let k = P.indexOf(pic); if (k < 0 && P.length < 4) { P.push(pic); k = P.length - 1; } if (k < 0) k = Math.max(0, (NEAR[pic] || []).map(a => P.indexOf(a)).find(a => a >= 0) ?? 0); slot = k; } else if (CELL[kind] !== undefined) slot = 4 + CELL[kind];
      const wool = kind === 'fulled' || kind === 'felt' || kind === 'wool' || kind === 'twill', flag = kind === 'velvet' ? 2 : kind === 'brocade' ? 3 : /leather/.test(kind) ? 4 : slot === 7 ? 5 : kind === 'wood' || kind === 'horn' ? 6 : wool ? 1 : 0, w = q.weave || size[pic || (slot > 3 && slot < 8 ? ['leather', 'leatherworn', 'cord', 'brass'][slot - 4] : '')] || .1;
      A.set([q.dye[0], q.dye[1], q.dye[2], slot], i * 4); const d2 = q.dye2 || [q.dye[0] * .5 + .12, q.dye[1] * .5 + .10, q.dye[2] * .5 + .07]; Bm.set([d2[0], d2[1], d2[2], 1 / w], i * 4);
      Cm.set([q.rough ?? [.72, .92, .80, .62, .52, .34, .45][flag], q.sheen ?? [.25, 1, .6, .15, .05, 0, 0][flag], q.trans ?? (kind === 'linen' ? .5 : 0), flag], i * 4); D.set([q.wear ?? 1, q.mend || 0, q.salt ?? J.salt ?? .35, (q.over ? 200 : 0) + (q.snug ? 400 : 0) + (q.relief ?? 1) + 10 * Math.min(14, offN[i] > 20 ? Math.round(offBy[i] / offN[i] * (kind === 'linen' ? 500 : 1500)) : 0)], i * 4); });   /* D.w: relief, and ten times how many millimetres nearer this cloth is reckoned when an arm is up (VS, up) */
    e.pics = P; e.groups = J.groups.map(q => ({ bit: 1 << q.part, name: J.parts[q.part] && J.parts[q.part].name, un: q.unless ? 1 << Math.max(0, J.parts.findIndex(p => p.name === q.unless)) : 0, near: q.near, far: q.far })); e.head = 0; e.cap = 0; J.parts.forEach((p, i) => { if (/^(cap|hat|hood|coif|veil|kerchief)$/.test(p.name)) e.cap |= 1 << i; });
  }
  function free(e) { for (const b of e.gpu) gl.deleteBuffer(b); e.gpu.length = 0; if (!unfold(e) && e.fold) gl.deleteTexture(e.fold); e.under16 = null; e.tint16 = undefined; if (e.state === 1) { for (const n of e.pics) if (n && PIC.get(n)) PIC.get(n).n--; if (PIC.get('trim')) PIC.get('trim').n--; } e.fold = null; e.vb = e.ib = e.mb = null; e.skin = null; e.near = e.joint = e.limb = e.hide = e.rest = null; e.grown16 = undefined; e.arms = e.legs = null; e.J = null; e.state = 0; }
  api.free = free;
  /* his belly and his arms change with what he eats and does (MATEO16): the cloth is let out or falls loose with them. Once a night */
  function grown(e) { if (!e.rest || typeof MATEO16 === 'undefined' || !MATEO16.swell || MATEO16.count === e.grown16) return; e.grown16 = MATEO16.count; const b = e.rest.slice(0); { const f = new Float32Array(b), Q = new Uint8Array(b.slice(0)), g = e.J.girdle && MATEO16.entry && MATEO16.entry.J.girdle; for (let i = 0; i < e.n; i++) for (let k = 0; k < 4; k++) { const o = i * STRIDE + 28 + k, j = Q[o]; if (j > 31 && g) Q[o] = g.slot[j & 1][j - 32 >> 1]; else if (j > 25) Q[o] = j + 4; }   /* by the numbers those joints have in his skin */ MATEO16.swell(f, 10, Q, STRIDE, 28, 32, e.n, e.limb);   /* limb: which of it is sleeve. Without it the lower half of a short sleeve swelled with the ribs, and its hem was torn to rags */ if (typeof ALVARO_BODY !== 'undefined' && ALVARO_BODY.drape) ALVARO_BODY.drape(e, new Float32Array(e.rest), f, 10, e.n); } const was = gl.getParameter(gl.ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ARRAY_BUFFER, e.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(b)); gl.bindBuffer(gl.ARRAY_BUFFER, was); e.stamp = (e.stamp | 0) + 1; }
  /* only the sleeves, or only what is on the legs, for the views from the wearer's own eyes */
  function some(e, k) { if (e[k]) return e[k]; const T = new Uint16Array(e.near.length), ok = k === 'arms' ? j => j > 2 && j < 7 || j > 17 && j < 22 || j === 26 || j === 27 : j => j > 6 && j < 11 || j > 21 && j !== 26 && j !== 27; let n = 0, half = 0; const right = j => j === 5 || j === 6 || j === 20 || j === 21 || j === 27;
    for (let s = 0; s < (k === 'arms' ? 2 : 1); s++, half ||= n) for (const g of e.groups) { if (g.bit & e.cap || k === 'arms' && e.groups.some(q => q.un === g.bit)) continue; /* a coat that ends at the shoulder is not before his eyes, and what is under it is whole: both together cut through each other */ for (let i = g.near[0]; i < g.near[0] + g.near[1]; i += 3) if (ok(e.joint[e.near[i]]) && ok(e.joint[e.near[i + 1]]) && ok(e.joint[e.near[i + 2]]) && (k !== 'arms' || right(e.joint[e.near[i]]) === !!s)) { T[n++] = e.near[i]; T[n++] = e.near[i + 1]; T[n++] = e.near[i + 2]; } } const was = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, T.subarray(0, n), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, was); e.gpu.push(b); return e[k] = { b, n, half: k === 'arms' ? half : n }; }   /* arms: first all of the left one (half), then the right */
  /* ================= 4. the program ================= */
  let prog = null;
  const VS = sun => `precision highp float;
/* aJ joints, aW their weights, aM: how freely it hangs, material (times 255), gap to the skin (times 51 mm), how worn. aN.w: how open to the air. aU: metres of cloth / 8, place in the fold picture. uO: the joints at rest. Joints 26 to 31 are elbow, hip and knee, left and right, turned half way (halves); 32 to 51 those of the two shoulders, left and right in turn. aJ2, aW2: up to four more joints there, and how much of the whole each has; nought where there are none */
attribute vec3 aP;attribute vec4 aN,aU,aJ2,aW2;${sun ? 'attribute vec4 aJ;attribute vec4 aW,aM;uniform mat4 uL;' : 'attribute vec4 aT;attribute vec4 aJ,aW,aM;uniform mat4 uVP;'}
uniform vec3 uCam,uO[27],uSw;uniform vec4 uJ[156],uMa[${MATS}],uMb[${MATS}],uMc[${MATS}],uMd[${MATS}],uLg[6],uWi,uHg;uniform float uWv,uUv,uTop,uRb;uniform vec4 uSee;
${sun ? '' : 'varying vec4 vN,vT,vP,vU,vM,vA,vB,vC,vE;'}
/* uJ: every joint as three rows, already moved back from its place at rest. uLg: hip, knee, ankle, left and right: where they are, and how thick the leg is there
   uSw: how far a free hem lags, metres. uWi: flutter, time, twist, spread. uHg: how much hangs straight down from the hips, from the chest; the ground; a wet weight */
vec4 r0,r1,r2;void jt(float j,float w){int i=int(j*3.+.5);r0+=uJ[i]*w;r1+=uJ[i+1]*w;r2+=uJ[i+2]*w;}
vec3 mv(vec3 p){return vec3(dot(r0,vec4(p,1.)),dot(r1,vec4(p,1.)),dot(r2,vec4(p,1.)));}vec3 md(vec3 p){return vec3(dot(r0.xyz,p),dot(r1.xyz,p),dot(r2.xyz,p));}
/* outside a leg that gets thinner downward. Soft: the cloth begins to give a little before it is touched */
vec3 cap(vec3 p,vec4 a,vec4 b,float k){vec3 u=b.xyz-a.xyz,q=p-a.xyz;float t=clamp(dot(q,u)/max(dot(u,u),1e-5),0.,1.);vec3 d=q-u*t;float l=length(d),o=mix(a.w,b.w,t)-l;return p+d*(.5*(o+sqrt(o*o+.00012))/max(l,.004)*k);}
/* a long skirt (a habit, a gown): uRb is the height of its waist, 0 for everybody else. No blend of bones brings such cloth over a raised knee (measured on the sewn habit: 9 to 25 cm off at best, bare thighs). So each thread of it is taken
   as what it is: it hangs from the waist, goes over the knee if the knee is before it, over the calf if that is kicked back behind it, and falls straight from there. It keeps its length, so the hem rises when he kneels. Between the knees the
   cloth spans from one to the other. All of it is reckoned from the place at rest, so a patch, its stitches and the end of the rope go where the cloth under them goes. T: which way the thread runs, for the light */
vec3 rb(vec3 A,vec3 H,vec3 K,vec3 d,float l,float w,inout vec3 T){vec3 v=K-A;float f=dot(v,d);w*=smoothstep(0.,.07,f);if(w<.002)return H;float L=max(length(v),.01);w*=1.-smoothstep(.0,.25,v.y);T=mix(T,v/L,w*(1.-smoothstep(L-.05,L+.05,l)));return mix(H,l<L?A+v*(l/L):K-vec3(0.,l-L,0.),w);}
/* what of the leg is still outside such a skirt (a foot kicked back, a shin in a run) lifts it outwards, away from the middle of the skirt (e), as a hand under it would: from a little above the place, all the way down below it, and to both sides.
   Pushed out of the leg the short way instead, as hose are, one thread went to the left of it and the next to the right, and the habit tore at every running step */
vec3 out_(vec3 p,vec3 e,vec3 c,float r){vec3 v=c-p;v.y=0.;float f=dot(v,e)+r;v-=e*dot(v,e);return p+e*(.5*(f+sqrt(f*f+.0004))*(1.-smoothstep(r,r*2.7,length(v)))*(1.-smoothstep(c.y-.02,c.y+.30,p.y)));}
vec3 rt(vec3 n,vec3 T){vec3 v=vec3(-T.z,0.,T.x);return n*-T.y+cross(v,n)+v*dot(v,n)/(1.02-T.y);}
void main(){
 vec3 n0=aN.xyz,p0=aP;float s=aM.x,gap=aM.z*.051,mi=floor(aM.y*255.+.5);vec2 m=aU.xy*uUv;int k=int(mi+.5);vec4 A=uMa[k],B=uMb[k],C=uMc[k],D=uMd[k];
 // wet cloth lies down on the skin, not everywhere: ridges stay up between
 float wn=.5+.5*sin(m.x*61.+3.*sin(m.y*23.+1.7))*sin(m.y*47.+2.*sin(m.x*31.));float ly=0.;if(uWv>.001){float c=uWv*(.55+.45*wn)*(1.-.35*s)*step(C.w,3.5);if(uSee.z>0.)c*=smoothstep(uSee.x-.02,uSee.x+.05,aP.y)*(1.-smoothstep(uSee.y+.23,uSee.y+.26,aP.y));/* what is tied on, at the knee and at the waist, lies there already */float to=uSee.z>0.?min(gap,.013):gap;p0-=n0*to*c*.92;ly=c*.92*to/max(gap,1e-5);}
 r0=r1=r2=vec4(0.);jt(aJ.x,aW.x);jt(aJ.y,aW.y);if(aW.z>0.)jt(aJ.z,aW.z);if(aW.w>0.)jt(aJ.w,aW.w);if(aW2.x>0.){float w=1.-dot(aW2,vec4(1.));r0*=w;r1*=w;r2*=w;jt(aJ2.x,aW2.x);if(aW2.y>0.)jt(aJ2.y,aW2.y);if(aW2.z>0.)jt(aJ2.z,aW2.z);if(aW2.w>0.)jt(aJ2.w,aW2.w);}vec3 p=mv(p0),n=normalize(md(n0))${sun ? '' : ',tg=normalize(md(aT.xyz))'};
 // a forearm that turns keeps its thickness, sleeve and skin alike (055zzz7a)
 vec4 tw=vec4(equal(aJ,vec4(18.)))+vec4(equal(aJ,vec4(20.))),lo=vec4(equal(aJ,vec4(4.)))+vec4(equal(aJ,vec4(6.)));float wt=dot(tw,aW),wl=dot(lo,aW);
 if(wt>.004&&wl>.004){float e=dot(vec4(equal(aJ,vec4(20.))),aW)>0.?2.:0.;r0=r1=r2=vec4(0.);jt(18.+e,1.);vec3 c=mv(uO[int(18.5+e)]),q=mv(p0)-c,y=normalize(vec3(r0.y,r1.y,r2.y));r0=r1=r2=vec4(0.);jt(4.+e,1.);vec3 h=mv(p0)-c;q-=y*dot(q,y);h-=y*dot(h,y);vec3 r=mix(h,q,wt/(wt+wl));float L=length(q);p+=r*(L/max(length(r),L*.25)-1.)*(wt+wl);}
 // how far the joint here is closed, felt on its inner side: that is where cloth is pushed together
 float bend=0.,ja=aJ.x,jb=aJ.y,jh=aJ.x>25.5?aJ.x:aJ.y>25.5?aJ.y:0.,jw=aW.x*aW.y*4.4;
 if(jh>0.){ja=jh<26.5?3.:jh<27.5?5.:jh<29.5?0.:jh<30.5?7.:9.;jb=jh<26.5?4.:jh<27.5?6.:jh<28.5?7.:jh<29.5?9.:jh<30.5?8.:10.;jw=max(jw,(aJ.x>25.5?aW.x:aW.y)*1.5);if(jh>31.5){ja=mod(jh,2.)<.5?3.:5.;jb=1.;jw=.6*(1.-smoothstep(.045,.10,length(p0-uO[int(ja+.5)])));}}
 if(jw>.044){int a=int(ja*3.+.5),b=int(jb*3.+.5);vec3 tl=vec3(uJ[a].y-uJ[b].y,uJ[a+1].y-uJ[b+1].y,uJ[a+2].y-uJ[b+2].y);float up=uO[int(ja+.5)].y>uO[int(jb+.5)].y?1.:-1.,ar=max(step(2.5,ja)*step(ja,6.5)+step(17.5,ja)*step(ja,21.5),step(2.5,jb)*step(jb,6.5)+step(17.5,jb)*step(jb,21.5));
  bend=smoothstep(.10,.95,mix(dot(tl,n)*up,length(tl)*.65,min(ar,1.)*.6))*min(1.,jw);p+=n*bend*(.0022*sin(m.y*170.+2.*sin(m.x*37.)));}
 float kr=0.;
 if(uRb>0.&&p0.y<uRb&&D.w<399.5){kr=dot(vec4(equal(aJ,vec4(0.))),aW)*(1.-smoothstep(uRb-.09,uRb,p0.y));if(kr>.004){
  r0=r1=r2=vec4(0.);jt(0.,1.);float l=uRb-p0.y,hg=uHg.x,z=uO[0].z-p0.z,xl=uO[8].x,xr=uO[10].x,a=smoothstep(.18,.82,(p0.x-xr)/(xl-xr));vec3 A=mv(vec3(p0.x,uRb,p0.z)),bz=vec3(r0.z,0.,r2.z),sd=vec3(r0.x,0.,r2.x);bz/=max(length(bz),.05);sd/=max(length(sd),.05);
  vec3 H=mix(mv(p0),A-vec3(0.,l,0.),hg),T=vec3(0.,-1.,0.),o=sd*(p0.x-mix(xr,xl,a))*.85;float r=mix(uLg[4].w,uLg[1].w,a)+.012;
  vec3 K=mix(uLg[4].xyz,uLg[1].xyz,a)-bz*r*.85+vec3(0.,r*.8,0.)+o,G=mix(mix(uLg[4].xyz,uLg[5].xyz,.80),mix(uLg[1].xyz,uLg[2].xyz,.80),a)+bz*r*.8+vec3(0.,r*.5,0.)+o;
  vec3 q=rb(A,H,K,-bz,l,smoothstep(-.12,.10,z)*hg,T);q=rb(A,q,G,bz,l,smoothstep(-.10,.12,-z)*hg,T);T/=max(length(T),.05);
  vec3 e=sd*(p0.x-.5*(xl+xr))*.4+bz*(p0.z-uO[0].z);/* .4: a leg swings forward and back, so what hangs before it goes forward, not half to the side */e/=max(length(e),.02);r+=.006;q=out_(q,e,uLg[1].xyz,r);q=out_(q,e,uLg[4].xyz,r);r+=.026;/* the calf stands out behind the bone, and a foot is longer than an ankle is thick */for(int i=0;i<2;i++){vec4 k_=i==0?uLg[1]:uLg[4],a_=i==0?uLg[2]:uLg[5];q=out_(q,e,mix(k_.xyz,a_.xyz,.35),r);q=out_(q,e,mix(k_.xyz,a_.xyz,.70),r);q=out_(q,e,a_.xyz,a_.w+.045);}
  p=mix(p,q,kr);vec3 nn=rt(mix(md(n0),sd*n0.x+vec3(0.,n0.y,0.)+bz*n0.z,hg),T);n=normalize(mix(n,nn,kr));${sun ? '' : 'vec3 t0=aT.xyz;tg=normalize(mix(tg,rt(mix(md(t0),sd*t0.x+vec3(0.,t0.y,0.)+bz*t0.z,hg),T),kr));'}
 }}
 if(s>.004||kr>.004){
  float ch=step(12.5,aJ.x)*step(aJ.x,17.5)+step(.5,aJ.x)*step(aJ.x,6.5)+step(25.5,aJ.x)*step(aJ.x,27.5)+step(31.5,aJ.x),j=ch>.5?13.:0.,y0=ch>.5?uO[13].y:uO[11].y,hg=(ch>.5?uHg.y:uHg.x)*smoothstep(0.,.55,s)*(1.-kr);
  // hanging: straight down from where the body lets go of it, however that body leans
  if(hg>.001&&p0.y<y0){r0=r1=r2=vec4(0.);jt(j,1.);vec3 h=mv(vec3(p0.x,y0,p0.z));h.y+=p0.y-y0;p=mix(p,h,hg);n=normalize(mix(n,md(n0),hg*.5));}
  float f=s*s,wx=p0.x+p0.z*.8,g=sin(wx*9.+uWi.y*5.3)*.6+sin(wx*21.-uWi.y*8.7+p0.y*6.)*.4;vec3 c=mix(uLg[0].xyz,uLg[3].xyz,.5),q=p-c;
  p+=uSw*mix(s,f,.5)+n*g*uWi.x*f;p.xz+=vec2(q.z,-q.x)*uWi.z*f+q.xz*uWi.w*f;p.y+=dot(uSw,uSw)*2.2*f+length(q.xz)*uWi.w*.35*f;
  if(ch<.5||p0.y<uO[0].y){float e=smoothstep(.02,.22,s)*(1.-kr);p=cap(p,uLg[0],uLg[1],e);p=cap(p,uLg[1],uLg[2],e);p=cap(p,uLg[3],uLg[4],e);p=cap(p,uLg[4],uLg[5],e);}
  p.y=max(p.y,uHg.z+.004);}${sun ? 'gl_Position=uL*vec4(p,1.);}' : `
 // where people sweat: under the arms, down the middle of the back, the breast, the band of a cap
 float ax=min(length((p0-uO[3]-vec3(.035,-.075,.01))*vec3(1.,.72,1.)),length((p0-uO[5]-vec3(-.035,-.075,.01))*vec3(1.,.72,1.))),bk=length(vec2(p0.x*1.5,(p0.y-mix(uO[13].y,uO[11].y,.35))*.42))+step(n0.z,.2)*.5,br=length(vec2(p0.x*1.3,(p0.y-uO[13].y+.12)*.8))+step(-.2,n0.z)*.5;
 vE=vec4(max(1.-smoothstep(.035,.115,ax),max(.75*(1.-smoothstep(.03,.13,bk)),.55*(1.-smoothstep(.02,.10,br)))),mi,D.x*aM.w,floor(D.z*63.+.5)*2.+.5+D.y*.9);
 vN=vec4(n,bend);vT=vec4(tg,aT.w);vU=vec4(m,aU.zw);float dw=mod(D.w,400.),ov=step(199.5,dw);dw-=200.*ov;float la=floor(dw*.1),up=ov*.007;vM=vec4(aN.w*.5+.5,s,gap*(1.-ly)*1000.,dw-la*10.);if(uSee.z>0.)vM.z+=3.6*uWv*(1.-smoothstep(uSee.x,uSee.x+.11,aP.y)*(1.-smoothstep(uSee.y-.13,uSee.y,aP.y)));vA=A;vB=B;vC=C;vP=vec4(p,length(p-uCam));
 if(uTop>.5&&p0.y>uO[14].y-.02)vM.x=-9.;   // from the wearer's own eyes: nothing round the neck and head
 // under a lifted arm coat, doublet and shirt are pressed on each other; four joints a point cannot keep them apart to the millimetre. There the outer one is reckoned nearer (la), so it stays the outer one; only where it faces us, or the inside of a sleeve would come through what lies in it
 {float g=dot(step(vec4(31.5),aJ)+vec4(equal(aJ,vec4(3.)))+vec4(equal(aJ,vec4(5.))),aW);if(g>.02&&la>.5){int a=p0.x<0.?9:15;up=max(up,smoothstep(.12,.7,1.-dot(vec3(uJ[a].y,uJ[a+1].y,uJ[a+2].y),vec3(uJ[3].y,uJ[4].y,uJ[5].y)))*smoothstep(.02,.35,g)*la*.0018*smoothstep(0.,.12,dot(n,normalize(uCam-p))));}}
 gl_Position=uVP*vec4(p,1.);vec3 z=p+(uCam-p)*(min(.0025+up,vP.w*.02)/max(vP.w,.05));vec4 zz=uVP*vec4(z,1.);gl_Position.z=zz.z/zz.w*gl_Position.w;}`}`;
  const FS = `${LS.ext}${lod_ ? '#extension GL_EXT_shader_texture_lod : enable\n' : ''}precision highp float;
uniform sampler2D uFold,uF0,uF1,uF2,uF3,uF4;uniform vec3 uCam;uniform float uDirt,uBlood,uWet,uAlpha,uFeet,uTop,uCalm;uniform vec4 uWe,uSee;uniform vec3 uSkn;   // uWe: sweat, salt, hours in the sun, a number of their own. uSee: between which heights wet linen lets the skin through, and how much; uSkn: that skin. uSee.w: 1 on him
varying vec4 vN,vT,vP,vU,vM,vA,vB,vC,vE;${FOGF}${LS.glsl}
float wH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wH(i),wH(i+vec2(1.,0.)),f.x),mix(wH(i+vec2(0.,1.)),wH(i+vec2(1.,1.)),f.x),f.y);}
/* the weave here: relief and how light the thread is. The branches follow the material, which is one for a whole triangle */
vec3 weave(float s,vec2 q){if(s<.5)return texture2D(uF0,q).xyz;if(s<1.5)return texture2D(uF1,q).xyz;if(s<2.5)return texture2D(uF2,q).xyz;if(s<3.5)return texture2D(uF3,q).xyz;if(s>7.5)return vec3(.5);
 vec2 o=vec2(mod(s,2.),step(5.5,s));
${lod_ ? ' vec2 x=dFdx(q),y=dFdy(q);return texture2DGradEXT(uF4,(o+(32.+fract(q)*448.)/512.)*.5,x*.4375,y*.4375).xyz;}' : ' return texture2D(uF4,(o+(32.+fract(q)*448.)/512.)*.5).xyz;}'}
/* mended: here and there a square of other cloth sewn on with an overcast stitch, or a worn spot darned across and across. x where in it, 0 none, 1 patch, 2 darn; yz place in it, metres; w how far to the edge */
vec4 mended(vec2 m,float much,float who){vec2 g=vec2(.17,.21),i=floor(m/g),h=vec2(wH(i+who),wH(i+who+7.7));if(h.x>much)return vec4(0.);float da=step(.55,h.y),a=(wH(i+3.1)-.5)*.5,c=cos(a),s=sin(a);vec2 z=da>.5?vec2(.011+.008*wH(i+9.),.012+.010*wH(i+5.)):vec2(.022+.014*wH(i+9.),.026+.016*wH(i+5.)),q=m-(i+.5+(vec2(wH(i+1.3),wH(i+2.9))-.5)*.45)*g;q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
 q+=(vec2(wN(m*190.),wN(m*190.+40.))-.5)*.0022;vec2 d=z-abs(q);return vec4(1.+da+(d.x<d.y?.25:0.),q,min(d.x,d.y));}
vec3 lightOn(vec3 al,vec3 n,vec3 ng,vec3 v,float ro,float oc,float sh,float tr,float fl,float wet,vec3 me,vec3 tx,vec3 ty){
 // shade is lit by the whole sky and by what the ground throws back, so it is only a little blue: a red coat stays red in it
 vec3 hm=lsHem(n.y),am=hm+lsP,su=(2.*hm+lsC)*lsC,fi=(2.*hm+lsE)*lsE;am*=am;{float q=dot(am,vec3(.30,.59,.11));am=mix(am,q*vec3(1.05,1.,.90),.60);}float nl=dot(n,lsD),nq=dot(n,lsQ),nv=clamp(dot(n,v),0.,1.),wr=mix(.05,.28,sh),d=clamp((nl+wr)/(1.+wr),0.,1.),dq=clamp((nq+wr)/(1.+wr),0.,1.),so=mix(1.,oc,.45);d*=so;dq*=so;
 // pile standing up: looked into it is dark, looked across it is light
 if(fl>1.5&&fl<2.5)al*=mix(.42,1.,wet)+mix(1.55,0.,wet)*pow(1.-nv,2.2);
 vec3 l=al*(am*lsAO(oc,al)+su*(d*lsS)+fi*(dq*lsU));
 // loose fibres at the edge of what we see, lit from the side and from behind
 float rim=pow(1.-nv,3.2),bk=clamp(dot(-v,lsD)*.5+.5,0.,1.);l+=(al*1.1+.018)*(sh*rim)*(am*oc*.75+su*(lsS*(.30*d+1.25*bk*bk*smoothstep(-.55,.25,nl)))+fi*(lsU*dq*.6));
 // the sun through thin cloth that stands off the body
 if(tr>.004){float t=clamp(-nl*1.15+.12,0.,1.);l+=al*sqrt(max(al,vec3(0.)))*su*(t*tr*lsT*.62);}
 float nh=1.;vec3 r=reflect(-v,n);
 if(fl>4.5&&fl<5.5){vec3 e=mix(lsG,lsF,smoothstep(-.45,.35,r.y));e*=mix(.35,1.25,smoothstep(-.1,.75,r.y));l=al*.10*(am*oc+su*(d*lsS)+fi*(dq*lsU))+me*(e*e*oc*1.15+lsSpec(su,n,v,ro,0.,.9,.35)*1.1);return l;}
 vec3 sp=lsSpec(su,n,v,ro,oc,mix(.035,.045,wet),.12);float ks=fl<1.5?mix(.45,.10,sh):fl<2.5?.06:fl<3.5?.55:fl<4.5?mix(.42,.05,smoothstep(.55,.85,ro)):1.;l+=sp*mix(ks,fl<.5?.6:1.,wet);
 if(fl>2.5&&fl<3.5){   // silk: the shine runs along the floating threads; the gilt strip shines in its own colour
  vec3 h=normalize(lsD+v);float a=dot(ty,h),b=pow(max(0.,1.-a*a),46.)*smoothstep(-.1,.25,nl);l+=su*(al*1.6+.012)*(b*lsS*.75)*(1.-me.x*.5);a=dot(ty,r);l+=al*lsF*lsF*pow(max(0.,1.-a*a),6.)*.22*oc;
  if(me.x>.001){float g=pow(max(0.,1.-pow(dot(tx,h),2.)),26.)*smoothstep(-.15,.3,nl);vec3 e=mix(lsG,lsF,smoothstep(-.4,.4,r.y));l+=me*(e*e*oc*.75+su*(lsS*(g*.9+.10*d))+fi*(lsU*.35*dq));}}
 return l;}
void main(){if(vM.x<-.5)discard;if(uTop>.5&&vP.w<.135)discard;
 vec3 v=normalize(uCam-vP.xyz),g=normalize(vN.xyz);float in_=gl_FrontFacing||dot(g,v)>.12?0.:1.,/* a sliver that a lifted arm tips over is not the inside of the cloth: the cloth there still faces us */fl=vC.w,who=vE.y*3.7+uWe.w;vec2 m=vU.xy;
 // folds and seams of the dense cloth, deeper where a joint is closed
 vec3 f=texture2D(uFold,vU.zw).xyz,T=normalize(vT.xyz-g*dot(g,vT.xyz)),Bt=cross(g,T)*sign(vT.w);float be=vN.w;vec2 fb=(f.xy*2.-1.004)*(1.+.55*be);vec3 n=normalize(g*sqrt(max(.08,1.-dot(fb,fb)))+T*fb.x+Bt*fb.y);
 float oc=clamp(vM.x,0.,1.)*mix(1.,clamp(f.z*1.02,0.,1.),.92);if(in_>.5)oc*=.55;
 // mending goes on before anything is seen of the weave
 float mend=clamp((mod(vE.w,2.)-.5)/.9-.003,0.,1.),salt=floor(vE.w*.5)/63.;vec4 pa=vec4(0.);if(mend>.001&&in_<.5&&vP.w<9.&&fl<3.5)pa=mended(m,mend,who);float inp=pa.x>.5?smoothstep(-.0004,.0004,pa.w):0.;vec2 q=m;if(pa.x>.5&&pa.x<1.5&&pa.w>0.)q=pa.yz.yx*vec2(1.,-1.)+vec2(.031,.017);
 vec3 t=weave(vA.w,q*vB.w);float lv=t.z*2.,n1=wN(m*vec2(31.,27.)+who),n2=wN(m*vec2(7.3,6.1)+who*1.7),n3=wN(m*vec2(163.,151.)+who),h=vP.y-uFeet,wear=clamp(vE.z,0.,1.),fine=1.-smoothstep(1.2,5.,vP.w);vec2 b=(t.xy*2.-1.004)*vM.w;
 vec3 al,me=vec3(0.);float ro=vC.x,sh=vC.y,tr=vC.z*smoothstep(2.,14.,vM.z+vM.y*20.);
 if(fl>2.5&&fl<3.5){float k=mix(clamp((t.z-.30)/.54,0.,1.),smoothstep(.46,.55,t.z),fine);vec3 gd=vA.rgb*(min(t.z,.45)/.30),gi=vB.rgb*(max(t.z-.56,0.)/.28);if(in_>.5)k=1.-k;al=mix(gd,gi*.45,k);me=gi*(k*.75);ro=mix(ro,.42,k);lv=1.;}
 else{al=vA.rgb*lv;if(fl>4.5&&fl<5.5){me=vA.rgb*(.55+.45*lv)*mix(1.,.45,smoothstep(.45,.8,n2)*.8);al*=.35;ro=mix(ro,.62,smoothstep(.4,.8,n2));}}
 // dye never takes quite evenly, and no two lengths alike
 al*=(.90+.12*n2+.08*n1)*mix(1.,.88+.24*n3,.5*fine);
 // rubbed: the dye goes first from the threads that stand up, and the undyed heart of the wool shows
 float fz=wear*1.25+(lv-1.)*.55*wear+(n1-.5)*.42*step(.02,wear)+(n3-.5)*.16;fz=smoothstep(.22,.98,fz)*step(.02,wear);float gy=dot(al,vec3(.3,.59,.11));if(fl<3.5){al=mix(al,mix(al,vec3(gy)*vec3(1.12,1.,.82),.42)*1.30+vec3(.016,.013,.009),fz*.85);sh*=1.-.55*fz;me*=1.-.65*fz;}else if(fl<4.5){al=mix(al,al*1.55+vec3(.020,.012,.006),fz*.75);ro=mix(ro,.40,fz*.5);}
 float sun=clamp(g.y,0.,1.)*uWe.z;al=mix(al,vec3(dot(al,vec3(.3,.59,.11)))*vec3(1.1,1.,.86)*1.12,sun*.30*(.6+.8*n2)*step(fl,3.5));
 float cl_=1.;${der ? 'lsFrame(vP.xyz,m);' : ''}
 if(pa.x>.5){float e=pa.w,far=1.-smoothstep(.0012,.0045,${der ? 'length(fwidth(m))' : 'vP.w*.001'});
  if(pa.x<1.5){float st=1.-smoothstep(.12,.26,abs(fract((fract(pa.x)>.1?pa.z:pa.y)/.0052+e*110.)-.5));float on=(1.-smoothstep(.0014,.0021,abs(e-.0004)))*st*far;vec3 pc=mix(al*vec3(.80,.92,1.10),vec3(gy)*vec3(1.42,.94,.60)*(.62+.72*wH(floor(m/vec2(.17,.21))+11.)),.62);al=mix(al,pc,inp);
   float ed=exp(-e*e/.0000030);al*=1.-.45*ed*(1.-inp)*step(e,0.);oc*=1.-.35*ed*(1.-inp);b+=normalize(pa.yz+1e-5)*ed*.55*(1.-on);al=mix(al,vec3(.30,.235,.15),on*.85);b=mix(b,b*.3,on);sh*=1.-on*.6;}
  else{float st=smoothstep(-.001,.002,e),c1=sin(pa.y*5200.),c2=sin(pa.z*4300.),o=step(0.,sin(pa.y*2600.)*sin(pa.z*2150.));vec3 y=mix(al,vec3(gy)*vec3(1.45,.90,.62)+.004,.34)*(.78+.34*mix(c1*c1,c2*c2,o)*far+.1);al=mix(al,y,st*.85);b=mix(b,vec2(o>.5?0.:c1*.35,o>.5?c2*.35:0.)*far,st);}}
 // short folds pushed together on the inside of a bent joint
 if(be>.02&&fl<4.5){float qf=m.y*165.+sin(m.x*37.)*1.7+(n1-.5)*5.,w=sin(qf),c=cos(qf),k=be*smoothstep(-.35,.6,wN(m*vec2(19.,41.)+3.)-.12);b.y+=c*k*.50;b.x+=c*k*.18*sin(m.x*43.+n1*4.);oc*=1.-k*.40*(.5-.5*w);if(fl>3.5)al*=1.-k*.18*(.5-.5*w);}
 // the body warms it: sweat. Then what comes from outside
 float sw=clamp(uWe.x*vE.x*(.65+.7*n2)*1.2-.12,0.,1.)*step(fl,4.5);if(uWe.x>.01&&fl<3.5){float rg=abs(uWe.x*vE.x*(.65+.7*n2)*1.2-.17);al=mix(al,al*.75+.10,(1.-smoothstep(.0,.045,rg))*.22*salt);}
 vec3 c=pow(max(al,vec3(0.)),vec3(.4545));
 // boots: walked in, and this island's sand is black, so the foot is darker than the leg and has lost its shine
 float hem=1.-smoothstep(.06,.55,h+(n1-.5)*.22+(n2-.5)*.30),di=clamp(uDirt*(.12+.46*n1+.42*n2)*(.25+.9*(1.-smoothstep(.1,.9,h)))+hem*(.20+.35*wear)*(.5+.8*n2)+wear*.10*n1,0.,.80);vec3 du=mix(c*vec3(.60,.52,.42),vec3(.33,.27,.20),.42+.30*smoothstep(.9,1.4,lv));if(fl>3.5&&fl<4.5){float fo=1.-smoothstep(.09,.30,h+(n1-.5)*.12);c*=1.-.42*fo;du=mix(du,c*vec3(.62,.58,.54),fo);ro=mix(ro,.92,fo*.7);sh*=1.-fo;}c=mix(c,du,di*mix(1.,.55,step(3.5,fl)));ro=mix(ro,.88,di*.6);sh*=1.-.6*di;me*=1.-di;
 // salt: where the sea stood and dried, a pale line; and another where the next tide stood
 if(salt*uWe.y>.02&&fl<4.5){float z=h+(n2-.5)*.16+(n1-.5)*.05+(n3-.5)*.012,a=exp(-pow((z-.43)/.0065,2.))+.7*exp(-pow((z-.66)/.005,2.))*step(.45,n2)+.16*smoothstep(.43,.30,z)*smoothstep(.45,.75,n3)+.08*smoothstep(.55,.8,n1)*smoothstep(1.1,.4,h);c=mix(c,vec3(.74,.72,.67),clamp(a*salt*uWe.y,0.,1.)*.42*(1.-uWet));}
${'\n#define step(a,b) 1.\n'}float bz=uBlood*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h)),bn=n2*.46+n1*.34+n3*.20+.18-1.05+bz*.8;if(bz>.01){c=mix(c,c*vec3(.66,.24,.19),smoothstep(0.,.10,bn)*.9);c=mix(c,vec3(.23,.022,.016)*(.75+.5*n3),smoothstep(.10,.34,bn)*.88);}
#undef step
 float w0=clamp(uWet*.16*6.25,0.,1.),wet=max(clamp(w0*1.75-.75*mix(n2,n1,.35)-.35*smoothstep(0.,1.3,h)*(1.-w0),0.,1.)*step(.001,w0),sw*.75);al=c*c*(c*.2+.8);
 float dk=fl<3.5?mix(.40,.50,step(.5,fl)*step(fl,1.5)):.62;al*=mix(1.,dk,wet*(1.-step(4.5,fl)));al=mix(al,al*al/(dot(al,vec3(.3,.59,.11))+1e-4),wet*.22);
 // where wet linen lies on the thigh there is water instead of air between thread and skin: some of the skin's own colour comes through
 if(uSee.z>0.&&fl<.5)al=mix(al,uSkn*(.72+.28*lv),uSee.z*wet*(1.-smoothstep(.2,3.5,vM.z))*(.65+.55*n1)*smoothstep(.05,.2,vC.z));
 ro=mix(ro,fl<.5?.54:.40,wet*.80);sh*=1.-wet*.85;tr*=1.-wet;b*=1.-.55*wet;oc=mix(oc,oc*oc,.25);
 float hol=clamp((1.-lv)*.8,0.,.5)*step(fl,2.5);oc*=1.-hol*fine;
 ${der ? 'vec3 nt=normalize(n+lsT_*b.x+lsB_*b.y);' : 'vec3 nt=n;'}if(in_>.5){nt=-nt;n=-n;g=-g;}if(dot(nt,v)<.02)nt=normalize(nt+v*(.03-dot(nt,v)));
 ro=clamp(ro+(1.-fine)*.05,.22,1.);lsLight(tr);
 // on him the same eye as on his skin (055zzz7a, lsSkin): a near flame loses some of its orange, the night some of its blue, or his linen stands there painted beside him [G]
 if(uSee.w>.5)lsEye();${'' /* a low, quiet sheen of water only where it really runs */}
 vec3 l=lightOn(al,nt,g,v,ro,clamp(oc,0.,1.),sh,tr,fl,wet,me,${der ? 'lsT_,lsB_' : 'vec3(1.,0.,0.),vec3(0.,1.,0.)'});
 gl_FragColor=vec4(post(lsOut(l),vP.w),uAlpha);}`;
  api._vs = VS; api.program = program; function program() { if (prog) return prog.p ? prog : null; try { prog = mkProg(VS(false), FS); const u = prog.u, n = gl.getProgramParameter(prog.p, gl.ACTIVE_UNIFORMS); let t = 0; for (let i = 0; i < n; i++) if (gl.getActiveUniform(prog.p, i).type === gl.SAMPLER_2D) t++; api.stat.pictures = t; } catch (e) { fail('program', e && e.message || e); prog = { p: null }; } return prog.p ? prog : null; }
  /* ================= 5. how it moves ================= */
  const HANG = new Float32Array(3), people = new WeakMap(), JM = new Float32Array(624), LEG = new Float32Array(24), JN = [7, 8, 22, 9, 10, 24], RI = [0, 1, 2, 0, 1, 2];
  const fresh = () => ({ n: 0, wet: 0, dirt: 0, blood: 0, rain: 0, salt: .4, t: 0, x: 0, y: 0, z: 0, vx: 0, vz: 0, ox: 0, oy: 0, oz: 0, ux: 0, uz: 0, a: 0, w: 0, tw: 0, tv: 0, fl: 0, vy: 0, uy: 0 });
  const rd = k => { const hp = HU.prog; return hp && hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0; };
  function step(R, B, t, opts, L) {   /* a hem on a spring: it is left behind when the body starts, and runs on when it stops. Heavier and lazier when wet */
    const x = B[12], y = B[13], z = B[14], a = Math.atan2(B[8], B[10]), now = performance.now() / 1000; let dt = now - R.t; if (dt < .004) return; const cut = dt > .5 || Math.hypot(x - R.x, z - R.z) > 1.2; R.t = now;
    if (cut) { R.ux = R.uz = R.ox = R.oz = R.oy = R.uy = R.tw = R.tv = R.vx = R.vz = R.vy = R.w = 0; R.x = x; R.y = y; R.z = z; R.a = a; return; } dt = Math.min(dt, .05);
    let da = a - R.a; da -= Math.round(da / 6.2831853) * 6.2831853; const k = 1 - Math.exp(-dt * 18), vx = R.vx + ((x - R.x) / dt - R.vx) * k, vz = R.vz + ((z - R.z) / dt - R.vz) * k, vy = R.vy + ((y - R.y) / dt - R.vy) * k, w = R.w + (da / dt - R.w) * k, ax = (vx - R.vx) / dt, az = (vz - R.vz) / dt, ay = (vy - R.vy) / dt, aw = (w - R.w) / dt; R.x = x; R.y = y; R.z = z; R.a = a; R.vx = vx; R.vz = vz; R.vy = vy; R.w = w;
    const q = Math.max(R.wet, R.rain * .9), f = 7.2 - 1.6 * q, c = 2 * (.34 + .3 * q) * f, air = 1.15 - .5 * q, br = typeof hBreeze === 'function' ? hBreeze(t, opts) : null, wx = br ? br[0] * 1.6 * (1 - .6 * q) : 0, wz = br ? br[2] * 1.6 * (1 - .6 * q) : 0, n = dt > .02 ? 2 : 1, h = dt / n; R.wind = br ? Math.hypot(br[0], br[2]) : 0;
    for (let i = 0; i < n; i++) { R.ux += (-f * f * (R.ox - wx + vx * .018 * air) - c * R.ux - cl(ax, -22, 22) * .55) * h; R.uz += (-f * f * (R.oz - wz + vz * .018 * air) - c * R.uz - cl(az, -22, 22) * .55) * h; R.uy += (-90 * R.oy - 11 * R.uy - cl(ay, -18, 18) * .30) * h; R.ox += R.ux * h; R.oz += R.uz * h; R.oy += R.uy * h; R.tv += (-46 * R.tw - 5.2 * R.tv - cl(aw, -60, 60) * .40) * h; R.tw += R.tv * h; }
    const l = Math.hypot(R.ox, R.oz), M = .17 - .06 * q; if (l > M) { R.ox *= M / l; R.oz *= M / l; R.ux *= .6; R.uz *= .6; } R.oy = cl(R.oy, -.012, .05); R.tw = cl(R.tw, -.42, .42);
    if (!Number.isFinite(R.ox + R.oz + R.oy + R.tw)) { R.ox = R.oz = R.oy = R.tw = R.ux = R.uz = R.uy = R.tv = 0; }
  }
  /* ================= 6. drawing =================
     p: the person (PEOPLE16's entry, or anything with O, the 26 joints at rest). o: wet, dirt, blood, eyes16, armsOnly, legsOnly, off, feet, dn, opts, t, dist */
  const none = {}, HALF = [3, 4, 5, 6, 0, 7, 0, 9, 7, 8, 9, 10], REL = new Float64Array(9), WHOLE = new WeakMap();
  /* the 26 joints at rest and the six between: made once for each body */
  function full(O) { if (O.length === 96) return O; let f = WHOLE.get(O); if (!f) { f = new Float32Array(96); f.set(O.subarray(0, 78)); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) f[78 + i * 3 + k] = O[HALF[i * 2 + 1] * 3 + k]; WHOLE.set(O, f); } return f; }
  /* elbow, hip and knee turned half way between their two bones, as in his skin (055zzz7q), so the cloth bends in the same two steps and the skin of a bent hip or knee stays under it. With R the turn from the one bone (A) to the
     other (B), t its angle, n its axis and c = cos(t/2): the half turn is (A + B) / 2c + (c - 1)/c (A n) n'. Only sets whose points name these joints pay for it (`half` in the json) */
  function halves(B, O) {
    for (let i = 0; i < 6; i++) {
      const a = HALF[i * 2] * 16, b = HALF[i * 2 + 1] * 16, o = 78 + i * 3, a0 = B[a], a1 = B[a + 1], a2 = B[a + 2], b0 = B[a + 4], b1 = B[a + 5], b2 = B[a + 6], c0 = B[a + 8], c1 = B[a + 9], c2 = B[a + 10], n0 = b1 * c2 - b2 * c1, n1 = b2 * c0 - b0 * c2, n2 = b0 * c1 - b1 * c0, d = 1 / (a0 * n0 + a1 * n1 + a2 * n2 || 1);
      for (let k = 0; k < 3; k++) { const x = B[b + k * 4] * d, y = B[b + k * 4 + 1] * d, z = B[b + k * 4 + 2] * d; REL[k] = n0 * x + n1 * y + n2 * z; REL[3 + k] = (c1 * a2 - c2 * a1) * x + (c2 * a0 - c0 * a2) * y + (c0 * a1 - c1 * a0) * z; REL[6 + k] = (a1 * b2 - a2 * b1) * x + (a2 * b0 - a0 * b2) * y + (a0 * b1 - a1 * b0) * z; }
      const c = Math.sqrt(Math.max(.02, (1 + REL[0] + REL[4] + REL[8]) / 4)), h = .5 / c; let x = REL[7] - REL[5], y = REL[2] - REL[6], z = REL[3] - REL[1]; const l = Math.hypot(x, y, z), g = l > 1e-5 ? (c - 1) / (c * l * l) : 0;
      for (let r = 0; r < 3; r++) { const k = 312 + i * 12 + r * 4, w = (B[a + r] * x + B[a + 4 + r] * y + B[a + 8 + r] * z) * g, p = (B[a + r] + B[b + r]) * h + w * x, q = (B[a + 4 + r] + B[b + 4 + r]) * h + w * y, s = (B[a + 8 + r] + B[b + 8 + r]) * h + w * z; JM[k] = p; JM[k + 1] = q; JM[k + 2] = s; JM[k + 3] = B[b + 12 + r] - p * O[o] - q * O[o + 1] - s * O[o + 2]; }
    }
  }
  api.draw = function (e, p, L, o) {
    if (typeof e === 'string') e = api.take(e, p && p.name, 0); if (!e || e.state !== 1) return false; const pr = program(); if (!pr) return false; grown(e); L = L || none; o = o || none; const u = pr.u, a = pr.a, B = HU.bones, t0 = performance.now(), O = full(p && p.O || e.O);
    let R = o.dn ? people.get(o.dn) : e.R; if (!R) { R = fresh(); if (o.dn) people.set(o.dn, R); else e.R = R; } if (o.wet !== undefined) R.wet = o.dn && e.slug === 'mateo' && typeof MATEO16 !== 'undefined' && MATEO16.water ? Math.max(o.wet, MATEO16.water.wet) : o.wet;   /* on him it is as wet as he is: the river, a swim, the rain (055zzz7l), and dries with him */ if (o.dirt !== undefined) R.dirt = o.dirt; if (o.blood !== undefined) R.blood = o.blood;
    R.rain = cl(R.rain + (typeof WX !== 'undefined' && WX && WX.r > .25 && !(typeof mIn !== 'undefined' && L.vp === mIn) ? .004 : -.0009), 0, 1); const wet = Math.max(R.wet, R.rain * .9), sea = R.wet > .3 && !(typeof RIVER_BATH !== 'undefined' && RIVER_BATH.active); R.salt = cl(R.salt + (sea ? .01 : R.rain > .5 ? -.002 : 0), .15, 1); step(R, B, o.t ?? performance.now() / 1000, o.opts, L);
    for (let j = 0; j < 26; j++) { const b = j * 16, q = j * 12, x = O[j * 3], y = O[j * 3 + 1], z = O[j * 3 + 2]; for (let r = 0; r < 3; r++) { const k = q + r * 4, c0 = B[b + r], c1 = B[b + 4 + r], c2 = B[b + 8 + r]; JM[k] = c0; JM[k + 1] = c1; JM[k + 2] = c2; JM[k + 3] = B[b + 12 + r] - c0 * x - c1 * y - c2 * z; } }
    if (e.J.half) halves(B, O); if (e.J.girdle) { const c = !o.side && typeof BODYJOINT16 !== 'undefined' && BODYJOINT16.cloth ? BODYJOINT16.cloth(p) : null; if (c) JM.set(c, 384); else for (let i = 0; i < 240; i++) JM[384 + i] = JM[(o.side || e.J.girdle[(i / 12 | 0) >> 1] ? (i / 12 | 0) & 1 ? 60 : 36 : 12) + i % 12]; }   /* without them each joint does what the bone nearest to it does. o.side, 1 or 2: his left or right arm by itself before his own eyes (055zzz7t), turned as no shoulder turns: the whole sleeve goes with the upper arm */
    const sc = Math.hypot(B[0], B[1], B[2]) || 1; for (let i = 0; i < 6; i++) { const b = JN[i] * 16 + 12; LEG[i * 4] = B[b]; LEG[i * 4 + 1] = B[b + 1]; LEG[i * 4 + 2] = B[b + 2]; LEG[i * 4 + 3] = (e.leg[RI[i]] + .004) * sc; }
    LS._pr = pr; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); gl.uniform4fv(u['uJ[0]'], JM); gl.uniform3fv(u['uO[0]'], O); gl.uniform4fv(u['uLg[0]'], LEG); gl.uniform4fv(u['uMa[0]'], e.mA); gl.uniform4fv(u['uMb[0]'], e.mB); gl.uniform4fv(u['uMc[0]'], e.mC); gl.uniform4fv(u['uMd[0]'], e.mD); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L);
    const up = B[5] / (Math.hypot(B[4], B[5], B[6]) || 1), uc = B[13 * 16 + 5] / (Math.hypot(B[13 * 16 + 4], B[13 * 16 + 5], B[13 * 16 + 6]) || 1), hang = v => { v = cl((v - .25) / .4, 0, 1); return v * v * (3 - 2 * v); }, calm = S.reduce ? .35 : 1, at = o.feet ?? Math.min(LEG[9], LEG[21]) - .08, lowest = Math.min(B[13], B[29], B[45]), feet = at - 2 * cl((at + .05 - lowest) / .12, 0, 1);   /* a diver is below the point they are drawn from: that is no ground, and the hem stood up on it like a box */
    gl.uniform3f(u.uSw, R.ox * calm, R.oy * calm, R.oz * calm); gl.uniform4f(u.uWi, cl((R.wind || 0) * .42 + Math.hypot(R.vx, R.vz) * .0016, 0, .022) * calm * (1 - .75 * wet), (o.t ?? performance.now() / 1000) % 628.3185, R.tw * calm, cl(R.w * R.w * .012, 0, .16) * calm); HANG[0] = hang(up); HANG[1] = hang(uc); HANG[2] = feet; gl.uniform4f(u.uHg, HANG[0], HANG[1], feet, 0); gl.uniform1f(u.uRb, e.robe);
    if (u.uSee) { const q = e.J.see, his = e.slug === 'mateo' ? 1 : 0; if (q) { gl.uniform4f(u.uSee, q[0], q[1], q[2], his); gl.uniform3f(u.uSkn, e.J.skin[0], e.J.skin[1], e.J.skin[2]); } else gl.uniform4f(u.uSee, 0, 0, 0, his); } gl.uniform1f(u.uWv, wet); gl.uniform1f(u.uUv, e.J.uvScale || 8); gl.uniform1f(u.uTop, o.eyes16 ? 1 : 0); gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, feet); gl.uniform1f(u.uDirt, R.dirt); gl.uniform1f(u.uBlood, R.blood); gl.uniform1f(u.uWet, wet); gl.uniform4f(u.uWe, cl(o.sweat ?? e.J.sweat ?? .25, 0, 1), R.salt, e.J.sun ?? .5, ((o.dn && o.dn.uid | 0) % 97) * .31);
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); for (let i = 0; i < 6; i++) { gl.activeTexture(gl.TEXTURE0 + i); KEEP[i] = gl.getParameter(gl.TEXTURE_BINDING_2D); const n = i === 0 ? null : i === 5 ? 'trim' : e.pics[i - 1], q = n ? picture(n) : null; if (q) q.used = t0; gl.bindTexture(gl.TEXTURE_2D, i === 0 ? e.fold : q && q.t || blank()); gl.uniform1i(u[SAMP[i]], i); }
    if (!o.eyes16 && !o.armsOnly && !o.legsOnly && !L.lab) cast(e, R, O, o);
    if (cull) gl.disable(gl.CULL_FACE); if (e.mb) enableAttrs(a.aP, a.aN, a.aT, a.aU, a.aJ, a.aW, a.aM, a.aJ2, a.aW2); else enableAttrs(a.aP, a.aN, a.aT, a.aU, a.aJ, a.aW, a.aM); more(e, a); gl.bindBuffer(gl.ARRAY_BUFFER, e.vb);
    gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, STRIDE, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, STRIDE, 12); gl.vertexAttribPointer(a.aT, 4, gl.BYTE, true, STRIDE, 16); gl.vertexAttribPointer(a.aU, 4, gl.UNSIGNED_SHORT, true, STRIDE, 20); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, STRIDE, 28); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, STRIDE, 32); gl.vertexAttribPointer(a.aM, 4, gl.UNSIGNED_BYTE, true, STRIDE, 36);
    let n = 0; if (o.armsOnly || o.legsOnly) { const q = some(e, o.armsOnly ? 'arms' : 'legs'); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.b); const from = o.armsOnly && o.side === 2 ? q.half : 0; n = (o.armsOnly && o.side === 1 ? q.half : q.n) - from; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, from * 2); api.draws++; }
    else { const far = (o.dist ?? 0) > (low() ? 2.6 : 5), off = (o.off || 0) & 0x7fffffff | (o.off < 0 ? e.cap : 0) | (o.eyes16 ? e.cap : 0); let from = -1, len = 0; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e.ib);
      for (const g of e.groups) { const r = far ? g.far : g.near; if (g.bit & off || g.un && !(g.un & off) || !r[1]) continue; const s = r[0] + (far ? e.nearN : 0); if (from >= 0 && from + len === s) len += r[1]; else { if (len) { gl.drawElements(gl.TRIANGLES, len, gl.UNSIGNED_SHORT, from * 2); api.draws++; n += len; } from = s; len = r[1]; } } if (len) { gl.drawElements(gl.TRIANGLES, len, gl.UNSIGNED_SHORT, from * 2); api.draws++; n += len; } }
    for (let i = 5; i >= 0; i--) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, KEEP[i]); KEEP[i] = null; } gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); api.tris += n / 3; api.ms += performance.now() - t0; api.last = e.key; return true;
  };
  /* the list of further joints, if this garment has one; if not, none for any point */
  function more(e, a) { if (e.mb) { gl.bindBuffer(gl.ARRAY_BUFFER, e.mb); gl.vertexAttribPointer(a.aJ2, 4, gl.UNSIGNED_BYTE, false, 8, 0); gl.vertexAttribPointer(a.aW2, 4, gl.UNSIGNED_BYTE, true, 8, 4); } else if (a.aW2 !== undefined) gl.vertexAttrib4f(a.aW2, 0, 0, 0, 0); }
  const KEEP = [null, null, null, null, null, null], SAMP = ['uFold', 'uF0', 'uF1', 'uF2', 'uF3', 'uF4'];
  /* and their shadow in the sun's map: the short list, standing as they stood in the last picture. Twelve people at most, kept in fixed places */
  const CAST = []; for (let i = 0; i < 12; i++) CAST.push({ e: null, O: null, off: 0, f: -9, J: new Float32Array(624), G: new Float32Array(24), v: new Float32Array(12) }); let ncast = 0, count = 0, sprog = null;
  function cast(e, R, O, o) { if (ncast >= 12) return; const c = CAST[ncast++]; c.e = e; c.O = O; c.off = (o.off || 0) & 0x7fffffff | (o.off < 0 ? e.cap : 0); c.f = count; c.J.set(JM); c.G.set(LEG); const v = c.v; v[0] = R.ox; v[1] = R.oy; v[2] = R.oz; v[3] = R.tw; v[4] = cl(R.w * R.w * .012, 0, .16); v[5] = HANG[0]; v[6] = HANG[1]; v[7] = HANG[2]; v[8] = (o.t ?? 0) % 628.3185; }
  if (typeof HH !== 'undefined') HH.on('light116:shadow', function (M, PK) {
    try { if (!api.usable() || low() || !PK) return; if (!sprog) try { sprog = L116.mk0(VS(true), PK); } catch (x) { sprog = { p: null }; fail('shadow', x && x.message || x); } if (!sprog.p) return; const u = sprog.u, a = sprog.a; let first = true;
      for (const c of CAST) { const e = c.e; if (!e || e.state !== 1 || c.f < count - 2) continue; if (first) { first = false; gl.useProgram(sprog.p); gl.uniformMatrix4fv(u.uL, false, M); gl.uniform1f(u.uWv, 0); if (u.uSee) gl.uniform4f(u.uSee, 0, 0, 0, 0); }
        const v = c.v; gl.uniform4fv(u['uJ[0]'], c.J); gl.uniform3fv(u['uO[0]'], c.O); gl.uniform4fv(u['uLg[0]'], c.G); gl.uniform4fv(u['uMc[0]'], e.mC); gl.uniform1f(u.uUv, 8); gl.uniform3f(u.uSw, v[0], v[1], v[2]); gl.uniform4f(u.uWi, 0, v[8], v[3], v[4]); gl.uniform4f(u.uHg, v[5], v[6], v[7], 0); gl.uniform1f(u.uRb, e.robe);
        if (e.mb) enableAttrs(a.aP, a.aN, a.aU, a.aJ, a.aW, a.aM, a.aJ2, a.aW2); else enableAttrs(a.aP, a.aN, a.aU, a.aJ, a.aW, a.aM); more(e, a);
        gl.bindBuffer(gl.ARRAY_BUFFER, e.vb); gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, STRIDE, 0); if (a.aN >= 0) gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, STRIDE, 12); if (a.aU >= 0) gl.vertexAttribPointer(a.aU, 4, gl.UNSIGNED_SHORT, true, STRIDE, 20); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, STRIDE, 28); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, STRIDE, 32); gl.vertexAttribPointer(a.aM, 4, gl.UNSIGNED_BYTE, true, STRIDE, 36);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e.ib); for (const g of e.groups) if (!(g.bit & c.off) && g.far[1]) gl.drawElements(gl.TRIANGLES, g.far[1], gl.UNSIGNED_SHORT, (g.far[0] + e.nearN) * 2); } } catch (x) { fail('shadow', x); }
  }, { id: 'light116-shadow@wear16', owner: 'claudeB' });
  /* the skin of whoever wears it, without what lies hidden: swapped into their entry for this one picture. E: PEOPLE16's own form (vb, ib, fb, J) */
  api.under = function (e, E) { const k = e && e.skin; if (!k || !E || !E.J) return false; if (k.of !== E.J) { k.of = E.J; k.J = Object.assign(Object.create(E.J), { head: k.head, n: k.n, farHead: k.farHead, far: k.far }); } if (E.keep16) api.back(E); E.keep16 = SWAP; SWAP.vb = E.vb; SWAP.ib = E.ib; SWAP.fb = E.fb; SWAP.J = E.J; E.vb = k.vb; E.ib = k.ib; E.fb = k.fb; E.J = k.J; return true; };
  api.back = E => { const k = E && E.keep16; if (!k) return; E.vb = k.vb; E.ib = k.ib; E.fb = k.fb; E.J = k.J; E.keep16 = null; }; const SWAP = { vb: null, ib: null, fb: null, J: null };
  /* ================= 7. in the game: everybody with a model of their own ================= */
  let cur = null, dress = null, body = null, taken = null, bare = null; const ONLY = new Set(['gil', 'raider', 'arkaitz', 'samuel', 'battista', 'ines', 'diego', 'fray-tomas']);   /* people whose old clothes were never cut for their new body: both at once, or neither (until the files are here, past the range, and where new clothes are off) */
  const plan = { set: null, slug: null, off: 0 }, DO = { dn: null, wet: 0, dirt: 0, blood: 0, off: 0, feet: 0, dist: 0, t: 0, opts: null, eyes16: false, armsOnly: false, legsOnly: false, sweat: undefined };
  api.wearing = dn => !!dn && cur === dn; api.dressOf = dn => dn && cur === dn ? dress : null;
  /* for the two leads, whose own modules draw them: the set they have on, loaded and near enough, or null (then their old clothes) */
  api.worn = function (dn, age, ok, dist, out) { try { if (!api.usable() || dist > api.range() * 1.9) return null; const p = api.setOf(dn, age, ok, out || plan); if (!p) return null; const e = api.take(p.set, p.slug, dist); return e && e.state === 1 && dist < api.range() ? e : null; } catch (x) { fail('worn', x); return null; } };
  if (typeof HH !== 'undefined' && typeof PEOPLE16 !== 'undefined') {
    const take0 = PEOPLE16.take, drop0 = PEOPLE16.drop; PEOPLE16.take = function (dn) { if (bare && bare === dn) { take0.apply(this, arguments); drop0.call(this); taken = null; return null; } const e = take0.apply(this, arguments); taken = e || null; return e; }; PEOPLE16.drop = function () { taken = null; return drop0.apply(this, arguments); };
    if (typeof GARB16 !== 'undefined') { const u0 = GARB16.usable; GARB16.usable = function () { return cur && taken ? false : u0.apply(this, arguments); }; }
    if (typeof isw117Draw === 'function') { const w0 = isw117Draw; isw117Draw = function (dn) { if (dress && dn && dn === cur) return; return w0.apply(this, arguments); }; }   /* nothing of the old hanging clothes either */
    HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {   /* before anybody else asks: is this someone in new clothes, and are those here? */
      if (body) { api.back(body); body = null; } cur = dress = bare = null; taken = null; if (dn && ONLY.has(slugOf(dn))) bare = dn; if (!dn || !api.usable() || opts && (opts.eyes16 || opts.armsOnly63 || opts.legsOnly1411 || opts.pale)) return;
      try { const p = api.setOf(dn, age ?? 30, ok, plan); if (!p || p.slug === 'mateo' && typeof MATEO16 !== 'undefined' || p.slug === 'lisuna') return; const d = Math.hypot(x - camEx, z - camEz); if (d > api.range() * 1.9) return; const e = api.take(p.set, p.slug, d, dn.face16 ? dn : null); if (e && e.state === 1 && d < api.range()) { dress = e; cur = dn; bare = null; } } catch (q) { fail('before', q); }
    }, { id: 'drawHumanMesh@wear16-first', owner: 'claudeB', order: 899998 });
    HH.on('drawHumanMesh:before', function () {
      if (!dress) return; if (!taken) { cur = dress = null; return; } const u = HU.prog && HU.prog.u; body = taken; if (!api.under(dress, body)) body = null; if (u && u.uGarb16) { gl.useProgram(HU.prog.p); gl.uniform1f(u.uGarb16, 2); HU.now16 = HU.over16 = cur; }
    }, { id: 'drawHumanMesh@wear16', owner: 'claudeB', order: 900002 });
    HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
      const e = dress, b = body, E = taken; dress = body = null; cur = null; if (b) api.back(b); if (!e || !dn) return; let R = people.get(dn); if (!R) people.set(dn, R = fresh()); if ((R.n++ & 15) === 0) { R.wet = rd('uBathWet'); R.dirt = rd('uDirt'); R.blood = rd('uBlood'); }
      DO.dn = dn; DO.wet = R.wet; DO.dirt = R.dirt; DO.blood = R.blood; DO.off = plan.off; DO.feet = y; DO.t = t; DO.opts = opts; const B = HU.bones; DO.dist = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz); DO.sweat = e.J.sweat;
      try { if (!api.draw(e, E, L, DO)) e.state = -1; } catch (q) { e.state = -1; fail('draw', q); } PEOPLEHAIR16.handBack(dn, age, ok, eff);
    }, { id: 'drawHumanMesh@wear16after', owner: 'claudeB', order: 900021 });
    if (typeof c117Cast === 'function') { const c0 = c117Cast; c117Cast = function () { const a = c0.apply(this, arguments); if (a && a.hat && api.capped(a.dna, a.age, a.ok)) a.hat = null; return a; }; }
    /* how long clothes have not been worn counts only while there are pictures: come back to the game after some minutes elsewhere, all were let go, and he stood in his old ones until they had loaded again */
    let sweep = 0, seen = 0; HH.on('render:before', function () { api.lastDraws = api.draws; api.lastTris = api.tris; api.lastMs = api.ms; count++; ncast = 0; api.draws = api.tris = api.ms = 0; clock = performance.now(); const idle = seen ? clock - seen : 0; seen = clock; if (idle > 1500) { for (const e of api.sets.values()) e.used += idle; for (const p of PIC.values()) p.used += idle; } if (clock - sweep < 5000) return; sweep = clock; const keep = (S.quality ?? 1) === 0 ? 40000 : 300000;   /* longer than any memory or cut to another place: room() already limits how many there are */ for (const [k, e] of api.sets) if (e.state === 1 && (clock - e.used > keep || S.wear16 === false)) { free(e); api.sets.delete(k); } for (const [k, p] of PIC) if (p.t && p.n <= 0 && clock - p.used > keep) { gl.deleteTexture(p.t); PIC.delete(k); } }, { id: 'render@wear16', owner: 'claudeB', order: 10, stage: 'render#light116' });
  }
  try { window.WEAR16 = api; } catch (_) {} return api;
})();
