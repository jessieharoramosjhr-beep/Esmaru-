/* =====================================================================================================================
   055zzz7g MADEDRAW16: a person made in the creator, brought into the world.
   What: takes the recipe of a made face (dna.face16) and the head MADE16 (055zzz7f) works out from it, and makes of them exactly what the
   game already draws for its photoreal people (PEOPLE16, 055zzz7b): every point of skin, eyes, lashes, brows, teeth, hands, one skin from
   crown to foot in any tone, and any of the hairstyles fitted to that head. Talking, blinking, cold, blood, wet, clothes, wind in the hair
   and death then work because it is the same code, not a copy of it.
   Why: Jessie, 25 Dec 2026: "Make sure the create a character never gives anyone a full character model but instead a random mix of
   features ... that the character can pick and adjust using that of our existing models"; hair of everyone "reusable", "different skin tones",
   and "I want photorealism, not just realism".
   How (docs/HEIR-CREATOR.md, "Into the picture"):
     - one finished body for everybody (parts/one.bin, tools/creator/onebody.py). The game's own coarse body, already shaped by height, fat, muscle,
       hunger and age (011), is carried over to its fine skin through a table, so nobody needs a body file of their own;
     - the head, at the size this body has, on the head bone, chin at the joint; between the two the neck hangs like a skin between its two rims;
     - the skin: one shared colour picture without anybody's tone, times the tone chosen, in linear light, then the creases and lips of whoever gave
       each part, then blood, sun, freckles, moles, brows, roots of the hair worn. Baked once, so in play it costs what everyone's skin costs;
     - hair: the shift from the head a style was grown on to this one, kept by direction from the middle of the skull (72 x 36), added to every hair,
       its guides and its bumpers.
   Frame rules: nothing is made new in a draw. All the heavy work is in show(), which changes nothing on screen until the new one is whole. If a file is
   missing, or S.made16 is false, the person the game always built is drawn. Points of a pull go up as one short range.
   ===================================================================================================================== */
const MADEDRAW16 = (() => {
  const LS = LEADSKIN16, ROOT = 'characters/parts/', NH = 13471, NONE = [], NEAR = 46;
  const api = { on: true, err: null, ms: {}, pose: null, builds: 0, bakes: 0, can: { fr: 1, su: 1, mo: 1, bm: 1, sc: 1, ss: 1, tired: 1, lip: 1, tip: 1, grey: 1, get ln() { return parts && Object.values(parts.bases || {}).some(b => b.years) ? 1 : 0; }, get beard() { return parts && parts.beards && parts.beards.length ? 1 : 0; } } };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, srgb = c => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
  const maker = () => typeof MADE16 !== 'undefined' ? MADE16 : null, frame = () => new Promise(r => requestAnimationFrame(r)), clock = (k, t) => { api.ms[k] = Math.round((performance.now() - t) * 100) / 100; };
  const small = () => (S.quality ?? 1) === 0 || HU.res < .7;

  /* ---------- files, once for everybody ---------- */
  let one = null, parts = null, coming = null, bad = 0; const got = new Map();
  const ask = u => fetch(ROOT + u).then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r; });
  function bytes(u) { const k = u.split('?')[0]; let p = got.get(k); if (!p) { p = ask(u.includes('?') ? u : u + '?v=' + (parts && parts.mark || 0)).then(r => r.arrayBuffer()); got.set(k, p); p.catch(() => got.delete(k)); } return p; }
  function load() {
    if (one) return Promise.resolve(); if (coming) return coming; const t = performance.now();
    return coming = (async () => {
      const J = await ask('one.json').then(r => r.json()); parts = await ask('parts.json').then(r => r.json()); const M = maker(); if (!M) throw Error('MADE16 is not here');
      const [b] = await Promise.all([bytes('one.bin?v=' + J.mark), M.ready ? 0 : M.load(bytes)]); const pb = await bytes('parts.bin?v=' + parts.mark); await frame(); one = prepare(J, b, pb); bad = 0; clock('load', t);
    })().catch(x => { bad = performance.now(); api.err = String(x && x.stack || x).slice(0, 300); throw x; }).finally(() => { coming = null; });
  }
  api.load = load; api.files = () => one ? 1 : bad ? -1 : 0; api.parts = () => parts;
  function buffer(target, data, use) { const at = target === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING, old = gl.getParameter(at), b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, use || gl.STATIC_DRAW); gl.bindBuffer(target, old); return b; }
  function refill(b, off, data) { const old = gl.getParameter(gl.ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, off, data); gl.bindBuffer(gl.ARRAY_BUFFER, old); }
  function prepare(J, b, pb) {
    const T = { u8: Uint8Array, i8: Int8Array, u16: Uint16Array, i16: Int16Array, u32: Uint32Array, f32: Float32Array }, A = k => new T[J.blocks[k][2]](b, J.blocks[k][0], J.blocks[k][1]), n = J.n, o = { J, n, nb: J.nb, mouth0: NH + J.nb, N: n };
    for (const k of ['fix', 'ao', 'nrm', 'idx', 'far', 'twin', 'off', 'ba_ptr', 'ba_ind', 'ba_w', 'neck_at', 'neck_rim', 'neck_w', 'neck0', 'rim_ids', 'rim0', 'eyeI', 'lashI', 'lash_of', 'lash_tie', 'lash_w', 'ring', 'gc', 'hv']) o[k] = A(k);
    o.eye = new Uint8Array(b, J.blocks.eye[0], J.blocks.eye[1] * 16); o.lash = new Uint8Array(b, J.blocks.lash[0], J.blocks.lash[1] * 32); o.nl = J.blocks.lash[1]; o.ne = J.blocks.eye[1];
    const f = k => Float32Array.from(A(k), v => v * J.unit); o.head0 = f('head0'); o.mouth = f('mouth'); o.lashP = new Float32Array(o.nl * 3); { const v = new DataView(b, J.blocks.lash[0]); for (let i = 0; i < o.nl; i++) for (let c = 0; c < 3; c++) o.lashP[i * 3 + c] = v.getFloat32(i * 32 + c * 4, true); }
    o.eyeP = new Float32Array(o.ne * 3); { const v = new DataView(b, J.blocks.eye[0]); for (let i = 0; i < o.ne; i++) for (let c = 0; c < 3; c++) o.eyeP[i * 3 + c] = v.getFloat32(i * 16 + c * 4, true); }
    o.part = new Uint8Array(n); for (let i = 0; i < n; i++) o.part[i] = Math.round(o.fix[i * 32 + 27] / 20); let top = 0; for (let i = 0; i < NH; i++) top = Math.max(top, o.head0[i * 3 + 1]); o.tall = top; { const q = parts.blocks.mean, m = new Int16Array(pb, q[0], q[1]); let t = 0; for (let i = 0; i < NH; i++) if (!o.part[i]) t = Math.max(t, m[i * 3 + 1]); o.mean = t * parts.unit; }   /* chin to crown: the chin sits on the head's joint, as with our people (tools/people/person.py) */
    /* where each point takes its place from: the head's own point if there is one there, else a point of the body, else the neck between */
    const src = o.src = new Uint32Array(n), first = new Int32Array(n).fill(-1); for (let i = NH; i < o.mouth0; i++) { const g = o.twin[i]; if (g >= NH && first[g] < 0 && o.ba_ptr[i - NH + 1] > o.ba_ptr[i - NH]) first[g] = i; }
    for (let i = 0; i < n; i++) { const g = o.twin[i]; src[i] = i >= o.mouth0 ? i : g < NH ? g : first[g] >= 0 ? first[g] : g; }
    const row = new Int16Array(n).fill(-1); o.rim_ids.forEach((q, i) => { row[q] = i; }); o.neck_row = Uint16Array.from(o.neck_rim, q => row[q]); o.rimHead = []; o.rimBody = []; o.rim_ids.forEach((q, i) => (q < NH ? o.rimHead : o.rimBody).push(i)); let z = 0; for (const i of o.rimHead) z += o.rim0[i * 3 + 2]; o.rimZ = z / o.rimHead.length;
    /* the lids: the line where skin meets the socket, near the middle of each eye */
    o.lids = [0, 1].map(s => { const e = J.eyes0[s], inner = new Set(), q = []; for (let i = 0; i < NH; i++) if (o.part[i] === 2) inner.add(o.twin[i]); for (let i = 0; i < NH; i++) if (o.part[i] === 0 && inner.has(o.twin[i]) && Math.abs(o.head0[i * 3] - e[0]) < .0055 && Math.abs(o.head0[i * 3 + 1] - e[1]) < .014) q.push(i); return q; }); o.gape = o.lids.map(q => gape(o.head0, q));
    o.lining = []; for (let i = 0; i < NH; i++) if (o.part[i] === 3) o.lining.push(i);
    /* the forearms of the game's body, as edges to cut through */
    mhbInit(); o.arms = [1, -1].map(sg => { const E = new Set(), V = [], [r0, rn] = MB.R.b0, k = i => o.gc[i] >= 4 && o.gc[i] <= 6 && MB.pos[i * 3] * sg > 0; for (let i = 0; i < MB.n; i++) if (k(i)) V.push(i); for (let t = r0; t < r0 + rn; t += 3) { const a = MB.idx[t], c = MB.idx[t + 1], d = MB.idx[t + 2]; if (k(a) && k(c) && k(d)) for (const [p, q] of [[a, c], [c, d], [d, a]]) E.add(p < q ? p * 65536 + q : q * 65536 + p); } return { sg, V: Uint16Array.from(V), E: Uint16Array.from([...E].flatMap(v => [Math.floor(v / 65536), v % 65536])) }; });
    /* what never changes from one person to the next, once on the graphics chip: places of the pictures, bones, smiles, thinness, sky */
    const vb = new Uint8Array(n * 48); for (let i = 0; i < n; i++) vb.set(o.fix.subarray(i * 32, i * 32 + 32), i * 48 + 16); const V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER;
    o.vb = buffer(V, vb); o.ib = buffer(E, o.idx); o.fb = buffer(E, o.far); o.eyeIB = buffer(E, o.eyeI);
    /* the heads the hairstyles were grown on */
    o.pj = parts; o.pb = pb; o.ref = k => { const q = parts.blocks[k]; return q ? Float32Array.from(new Int16Array(pb, q[0], q[1]), v => v * parts.unit) : null; }; return o;
  }
  /* how far the lids stand open: the mean of the upper line less the mean of the lower */
  function gape(P, q) { let m = 0, a = 0, b = 0, na = 0, nb = 0; for (const i of q) m += P[i * 3 + 1]; m /= q.length; for (const i of q) { const y = P[i * 3 + 1]; if (y > m) { a += y; na++; } else { b += y; nb++; } } return na && nb ? a / na - b / nb : .01; }

  /* ---------- the people made ---------- */
  const people = new Map(); api.people = people;
  const slot = name => { let e = PEOPLE16.sets.get(name); if (!e) { e = { name, state: -1, J: null, used: 0, d: 1e9, drawn: -1e9, at: 1e9, gpu: [], tex: [], hands: null, face: null, O: null, made: true }; PEOPLE16.sets.set(name, e); } if (!e.state) e.state = -1; return e; };
  function person(dn) {
    let r = people.get(dn.uid); if (r) { r.dn = dn; return r; }
    r = { uid: dn.uid, name: 'made:' + dn.uid, dn, age: 30, seen: 0, e: null, v: null, ab: -1, of: null, call: 0, busy: null, head: null, G: null, at: new Float32Array(4), bone: new Float32Array(16), drawn: 0, hair: null, wear: null, glide: null, fail: 0 }; people.set(dn.uid, r); return r;
  }
  const grown = a => true;             /* children too since 29 Dec 2026: their head grows (MADE16, younger), their body is the game's own of that age under the fine skin */
  api.name = dn => { const r = person(dn); r.e = slot(r.name); if (typeof STRAND16 !== 'undefined' && !STRAND16.sets.has(r.name)) STRAND16.sets.set(r.name, r.hair || { name: r.name, state: 0, J: null, near: null, far: null, model: null }); return r.name; };
  api.wants = function (dn, age) {
    if (!dn || !dn.face16 || !api.on || S.made16 === false || !maker() || bad && performance.now() - bad < 60000) return false; const r = person(dn); if (age != null) r.age = age; return grown(r.age);
  };
  const byName = n => { for (const r of people.values()) if (r.name === n) return r; return null; };
  api.entry = n => { const r = byName(n); return r ? r.e : null; };
  api.ready = dn => { const r = dn && people.get(dn.uid); return !!(r && r.e && r.e.state === 1 && r.hair && r.hair.state === 1 && r.of); };
  api.head = dn => { const r = people.get(dn.uid); return r ? r.head : null; };
  api.free = function (n) { const r = byName(n); if (!r) return; r.call++; if (r.e && r.e.state === 1) PEOPLE16.free(r.e); else if (typeof STRAND16 !== 'undefined') STRAND16.drop(n); if (r.beard) lose(r.beard); PEOPLE16.sets.delete(n); if (typeof STRAND16 !== 'undefined') STRAND16.sets.delete(n); people.delete(r.uid); };
  /* the creator works on a copy with a number of its own; on Done the copy becomes the person */
  api.rename = function (a, b) {
    const r = people.get(a); if (!r || a === b) return; const old = people.get(b); if (old) api.free(old.name); people.delete(a); PEOPLE16.sets.delete(r.name); const h = typeof STRAND16 !== 'undefined' ? STRAND16.sets.get(r.name) : null; if (h) STRAND16.sets.delete(r.name);
    r.uid = b; r.name = 'made:' + b; if (r.e) { r.e.name = r.name; PEOPLE16.sets.set(r.name, r.e); } if (h) { h.name = r.name; STRAND16.sets.set(r.name, h); } people.set(b, r); if (typeof WEAR16 !== 'undefined' && WEAR16.rename) WEAR16.rename(a, b);
  };

  /* ---------- the body: the game's own, carried over to the fine skin ---------- */
  let W = null, Q = null;
  /* how much of a child somebody still is: 1 at one year, 0 at sixteen. Fine shapes that were sculpted at a grown person's size shrink with it, the throat is smoother, brows are finer, lips paler, and sun and moles come with the years */
  const childOf = age => age < 16 ? cl((16 - age) / 15, 0, 1) : 0;
  /* Boys' faces are later than girls': nose and jaw grow until about eighteen (docs/CHILDREN.md, [S]). From ten on a boy's face is a little younger than he is, and at sixteen, when his body is done, his face is not yet */
  const boy = dn => dn.sex ? dn.sex === 'm' : (dn.frame ?? .5) >= .5, faceAge = r => r.age > 10 && r.age < 18 && boy(r.dn) ? 10 + (r.age - 10) * .75 : r.age, lateOf = r => r.age >= 16 && r.age < 18 && boy(r.dn) ? Math.floor(r.age) : 0;
  function body(r, dn, age) {
    const ab = ageBucket(age), B = mhbShape(dn, ab), D = bodyDims(dn, ab), O = rig97Origins(D).map(q => q.slice()), s = D.mbS || .1, zc = D.mbZ || 0, f = B.foot, P = B.P, o = one; if (!W) { W = new Float32Array(MB.n * 3); Q = new Float32Array(o.nb * 3); }
    for (let i = 0; i < MB.n; i++) { W[i * 3] = -P[i * 3] * s; W[i * 3 + 1] = (P[i * 3 + 1] - f) * s; W[i * 3 + 2] = -(P[i * 3 + 2] - zc) * s; }
    /* the narrowest part of each wrist is brought to the wrist joint and onto the line of the bones, so the sculpted hand sits square on it (tools/people/person.py, arms) */
    for (const { sg, V, E } of o.arms) {
      const el = B.J[sg > 0 ? 'elL' : 'elR'], wr = B.J[sg > 0 ? 'wrL' : 'wrR'], ax = -el[0] * s, ay = (el[1] - f) * s, az = -(el[2] - zc) * s, y0 = (wr[1] - f) * s, A = O[sg > 0 ? 4 : 6], C = O[sg > 0 ? 19 : 21]; let best = 9, bx = -wr[0] * s, by = y0, bz = -(wr[2] - zc) * s;
      for (let k = 0; k < 40; k++) {
        const y = y0 + .45 * (ay - y0) * k / 39; let x0 = 9, x1 = -9, z0 = 9, z1 = -9;
        for (let q = 0; q < E.length; q += 2) { const a = E[q] * 3, b = E[q + 1] * 3, ya = W[a + 1], yb = W[b + 1]; if (ya > y === yb > y) continue; const t = (y - ya) / (yb - ya), x = W[a] + (W[b] - W[a]) * t, z = W[a + 2] + (W[b + 2] - W[a + 2]) * t; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        const w = x1 - x0 + z1 - z0; if (w > 0 && w < best) { best = w; bx = (x0 + x1) / 2; by = y; bz = (z0 + z1) / 2; }
      }
      for (const i of V) { const y = W[i * 3 + 1], t = (ay - y) / (ay - by), u = cl(t, 0, 1), g = ss(-.6, 0, t); W[i * 3] += (1 - u) * (A[0] - ax) * g + u * (C[0] - bx); W[i * 3 + 2] += (1 - u) * (A[2] - az) * g + u * (C[2] - bz); if (t > 0) W[i * 3 + 1] = A[1] + (C[1] - A[1]) * t; }
    }
    const q = r.body || (r.body = new Float32Array(o.nb * 3)), sm = ab < 16 ? Math.min(1, D.H / 1.68) : 1; for (let i = 0; i < o.nb; i++) { let x = o.off[i * 3] * sm, y = o.off[i * 3 + 1] * sm, z = o.off[i * 3 + 2] * sm; for (let k = o.ba_ptr[i]; k < o.ba_ptr[i + 1]; k++) { const a = o.ba_ind[k] * 3, w = o.ba_w[k]; x += W[a] * w; y += W[a + 1] * w; z += W[a + 2] * w; } q[i * 3] = x; q[i * 3 + 1] = y; q[i * 3 + 2] = z; }
    settleArms(q, O, D.H / 1.75); return r.G = { D, O, ab };
  }
  /* Under the arms the shared body has a small fold that lies over itself, and a step runs from it across the shoulder blade: with the arm hanging it stood on the bare back as a dark slit (29 Dec 2026).
     The points there settle among their neighbours, all of it in the armpit, less and less up to a hand's width away. Which points and how much is worked out once */
  let AP = null;
  function settleArms(q, O, K) {
    const o = one, S = o.src; if (!AP) {
      const I = o.idx, F = o.fix, apex = [[0, 0, 0, 0, -9], [0, 0, 0, 0, -9]], see = [[], []]; for (let i = NH; i < o.mouth0; i++) {
        if (o.part[i] !== 1 || S[i] !== i || (F[i * 32 + 31] << 24 >> 24) < 100) continue; let w = 0; for (let k = 0; k < 4; k++) { const b = F[i * 32 + 4 + k]; if (b >= 3 && b <= 6) w += F[i * 32 + 8 + k] / 255; } const a = (i - NH) * 3; if (w < .1 || w > .9 || q[a + 1] < O[1][1]) continue; const e = q[a] > 0 ? 0 : 1; see[e].push(a); if (q[a + 1] > apex[e][4]) apex[e][4] = q[a + 1]; }
      for (const e of [0, 1]) { const A = apex[e]; for (const a of see[e]) if (q[a + 1] > A[4] - .02 * K) { for (let c = 0; c < 3; c++) A[c] += q[a + c]; A[3]++; } for (let c = 0; c < 3; c++) A[c] /= A[3] || 1; }
      const at = new Map(); for (let i = NH; i < o.mouth0; i++) { if (o.part[i] !== 1 || S[i] !== i) continue; const a = (i - NH) * 3; let w = 0; for (const A of apex) if (A[3]) w = Math.max(w, 1 - ss(.03, .10, Math.hypot(q[a] - A[0], (q[a + 1] - A[1]) * 1.1, (q[a + 2] - A[2]) * .8) / K)); if (w > .004) at.set(i, { w: w * .6, of: new Set() }); }
      for (let t = 0; t < I.length; t += 3) for (let u = 0; u < 3; u++) { const g = at.get(S[I[t + u]]); if (g) for (let v = 1; v < 3; v++) { const h = S[I[t + (u + v) % 3]]; if (h >= NH && h < o.mouth0) g.of.add(h); } }
      const V = [...at].filter(v => v[1].of.size > 2); AP = { at: Uint32Array.from(V, v => (v[0] - NH) * 3), w: Float32Array.from(V, v => v[1].w), n: Uint8Array.from(V, v => v[1].of.size), of: Uint32Array.from(V.flatMap(v => [...v[1].of].map(h => (h - NH) * 3))), t: new Float32Array(V.length * 3) }; api.arms = V.length;
    }
    const { at, w, n, of, t } = AP; for (let pass = 0; pass < 12; pass++) { for (let j = 0, k = 0; j < at.length; j++) { const m = n[j], a = at[j]; let x = 0, y = 0, z = 0; for (let u = 0; u < m; u++, k++) { const b = of[k]; x += q[b]; y += q[b + 1]; z += q[b + 2]; } t[j * 3] = q[a] + (x / m - q[a]) * w[j]; t[j * 3 + 1] = q[a + 1] + (y / m - q[a + 1]) * w[j]; t[j * 3 + 2] = q[a + 2] + (z / m - q[a + 2]) * w[j]; } for (let j = 0; j < at.length; j++) { const a = at[j]; q[a] = t[j * 3]; q[a + 1] = t[j * 3 + 1]; q[a + 2] = t[j * 3 + 2]; } }
  }

  /* ---------- every point of a person ---------- */
  let sum = null;
  /* the game's own body gives a child of three to eleven too small a head, and one of fifteen a larger head than a grown person has. The head is long at once: 87 of a hundred parts at one year, close to all of it
     from five on [S: docs/CHILDREN.md]; what lies between is drawn through those [G]. Year and what the body's head is multiplied by */
  const HEADS = [1, .967, 2, 1, 3, 1.04, 5, 1.05, 11, 1.053, 13, 1, 15, .955, 16, .96];
  const headGrown = a => { if (!(a < 16)) return 1; let i = 0; while (i < HEADS.length - 4 && HEADS[i + 2] < a) i += 2; const t = cl((a - HEADS[i]) / (HEADS[i + 2] - HEADS[i]), 0, 1); return HEADS[i + 1] + (HEADS[i + 3] - HEADS[i + 1]) * t; };
  function points(r) {
    const o = one, n = o.n, H = r.head, G = r.G, P = r.pos || (r.pos = new Float32Array(n * 3)), k = G.D.headH * .985 / o.mean * headGrown(r.age), O2 = G.O[2]; P.set(r.body, NH * 3);
    for (let i = NH; i < o.mouth0; i++) { const s = o.src[i]; if (s >= NH && s !== i) for (let c = 0; c < 3; c++) P[i * 3 + c] = r.body[(s - NH) * 3 + c]; }
    /* forward or back: the lower edge of the head over the neck of this body, as on the finished body */
    let zb = 0, zh = 0; for (const i of o.rimBody) zb += P[o.rim_ids[i] * 3 + 2] - o.rim0[i * 3 + 2]; zb /= o.rimBody.length; for (const i of o.rimHead) zh += H.P[o.rim_ids[i] * 3 + 2] * k; zh /= o.rimHead.length;
    const A = r.at; A[0] = O2[0]; A[1] = O2[1]; A[2] = o.rimZ + zb - zh; A[3] = k; headPlaces(r, 0, NH); for (let i = NH; i < o.mouth0; i++) { const s = o.src[i]; if (s < NH) for (let c = 0; c < 3; c++) P[i * 3 + c] = P[s * 3 + c]; } neck(r); yoke(r); mouth(r); return P;
  }
  function headPlaces(r, a, b) { const P = r.pos, H = r.head.P, A = r.at, k = A[3]; for (let i = a; i < b; i++) { P[i * 3] = H[i * 3] * k + A[0]; P[i * 3 + 1] = H[i * 3 + 1] * k + A[1]; P[i * 3 + 2] = H[i * 3 + 2] * k + A[2]; } }
  const dr = new Float32Array(3 * 400);
  function neck(r) {
    const o = one, P = r.pos; for (let i = 0; i < o.rim_ids.length; i++) for (let c = 0; c < 3; c++) dr[i * 3 + c] = P[o.rim_ids[i] * 3 + c] - o.rim0[i * 3 + c];
    for (let j = 0; j < o.neck_at.length; j++) { let x = 0, y = 0, z = 0; for (let k = j * 12; k < j * 12 + 12; k++) { const w = o.neck_w[k], q = o.neck_row[k] * 3; x += dr[q] * w; y += dr[q + 1] * w; z += dr[q + 2] * w; } const a = o.neck_at[j] * 3; P[a] = o.neck0[j * 3] + x; P[a + 1] = o.neck0[j * 3 + 1] + y; P[a + 2] = o.neck0[j * 3 + 2] + z; }
    /* the throat of the shared body has small pits; stretched to another head they show in a low light, so its points settle among their neighbours */
    const S = o.neckRound || (o.neckRound = around()), t = S.t, turns = 6 + Math.round(childOf(r.age) * 26); for (let pass = 0; pass < turns; pass++) { for (let j = 0, k = 0; j < S.at.length; j++) { const m = S.n[j], a = S.at[j] * 3; let x = 0, y = 0, z = 0; for (let q = 0; q < m; q++, k++) { const b = S.of[k] * 3; x += P[b]; y += P[b + 1]; z += P[b + 2]; } t[j * 3] = P[a] + (x / m - P[a]) * .5; t[j * 3 + 1] = P[a + 1] + (y / m - P[a + 1]) * .5; t[j * 3 + 2] = P[a + 2] + (z / m - P[a + 2]) * .5; } for (let j = 0; j < S.at.length; j++) { const a = S.at[j] * 3; P[a] = t[j * 3]; P[a + 1] = t[j * 3 + 1]; P[a + 2] = t[j * 3 + 2]; } }
    for (let i = 0; i < S.same.length; i += 2) for (let c = 0; c < 3; c++) P[S.same[i] * 3 + c] = P[S.same[i + 1] * 3 + c];
    for (let i = NH; i < o.mouth0; i++) { const s = o.src[i]; if (s !== i && s >= NH) { P[i * 3] = P[s * 3]; P[i * 3 + 1] = P[s * 3 + 1]; P[i * 3 + 2] = P[s * 3 + 2]; } }
  }
  /* the points of the neck that move, each place once, and which places lie round it */
  function around() {
    const o = one, T = o.twin, I = o.idx, set = new Map(), same = []; for (const i of o.neck_at) { const g = T[i]; if (!set.has(g)) set.set(g, { at: i, of: new Set() }); else same.push(i, set.get(g).at); }
    const live = g => set.has(g) ? set.get(g).at : g; for (let k = 0; k < I.length; k += 3) for (let a = 0; a < 3; a++) { const g = T[I[k + a]], q = set.get(g); if (q) for (let b = 0; b < 3; b++) { const h = T[I[k + b]]; if (h !== g) q.of.add(live(h)); } }
    const V = [...set.values()].filter(q => q.of.size > 2); return { at: Uint16Array.from(V, q => q.at), n: Uint8Array.from(V, q => q.of.size), of: Uint16Array.from(V.flatMap(q => [...q.of])), same: Uint16Array.from(same), t: new Float32Array(V.length * 3) };
  }
  /* a child's head is large for its neck, and the neck is short: where the two skins meet, the points were pushed together and stood in small folds beside the throat (29 Dec 2026). The band round the seam, seven rows
     to either side, settles until it is smooth; every second turn pushes back a little, so the neck keeps its girth. The band is worked out once, for the first child */
  function yoke(r) {
    const turns = Math.round(childOf(r.age) * 44); if (!turns) return; const o = one, P = r.pos, T = o.twin; let B = o.yoke;
    if (!B) {
      const I = o.idx, near = new Map(), ring = new Map(); let edge = new Set(); for (const i of o.neck_at) edge.add(T[i]); for (const i of o.rim_ids) edge.add(T[i]);
      const all = Array.from({ length: o.n }, () => null); for (let k = 0; k < I.length; k += 3) for (let a = 0; a < 3; a++) { const g = T[I[k + a]], s = all[g] || (all[g] = new Set()); s.add(T[I[k + (a + 1) % 3]]); s.add(T[I[k + (a + 2) % 3]]); }
      for (let n = 0; n < 8; n++) { const next = new Set(); for (const g of edge) if (!ring.has(g)) { ring.set(g, n); for (const h of all[g] || []) if (!ring.has(h)) next.add(h); } edge = next; }
      for (const [g, n] of ring) if (n < 8 && all[g]) near.set(g, [...all[g]].filter(h => h !== g)); const G = [...near.keys()].filter(g => near.get(g).length > 2 && g < o.mouth0), own = new Set(G), pair = []; for (let i = 0; i < o.mouth0; i++) if (T[i] !== i && own.has(T[i])) pair.push(i, T[i]);
      B = o.yoke = { at: Uint32Array.from(G), w: Float32Array.from(G, g => 1 - ss(1, 8, ring.get(g))), n: Uint8Array.from(G, g => Math.min(255, near.get(g).length)), of: Uint32Array.from(G.flatMap(g => near.get(g).slice(0, 255))), pair: Uint32Array.from(pair), t: new Float32Array(G.length * 3) };
    }
    const { at, w, n, of, t, pair } = B; for (let q = 0; q < turns; q++) { const u = q & 1 ? -.44 : .5; for (let j = 0, k = 0; j < at.length; j++) { const m = n[j], a = at[j] * 3, v = u * w[j] / m; let x = 0, y = 0, z = 0; for (let e = 0; e < m; e++, k++) { const b = of[k] * 3; x += P[b] - P[a]; y += P[b + 1] - P[a + 1]; z += P[b + 2] - P[a + 2]; } t[j * 3] = P[a] + x * v; t[j * 3 + 1] = P[a + 1] + y * v; t[j * 3 + 2] = P[a + 2] + z * v; } for (let j = 0; j < at.length; j++) { const a = at[j] * 3; P[a] = t[j * 3]; P[a + 1] = t[j * 3 + 1]; P[a + 2] = t[j * 3 + 2]; } }
    for (let i = 0; i < pair.length; i += 2) { const a = pair[i] * 3, b = pair[i + 1] * 3; P[a] = P[b]; P[a + 1] = P[b + 1]; P[a + 2] = P[b + 2]; }
  }
  /* teeth and tongue go with the lining of the mouth: its middle and its width */
  function mouth(r) {
    const o = one, P = r.pos, q = o.lining, m0 = [0, 0, 0], m1 = [0, 0, 0]; let v0 = 0, v1 = 0; for (const i of q) for (let c = 0; c < 3; c++) { m0[c] += o.head0[i * 3 + c] / q.length; m1[c] += P[i * 3 + c] / q.length; } for (const i of q) { v0 += (o.head0[i * 3] - m0[0]) ** 2; v1 += (P[i * 3] - m1[0]) ** 2; }
    const e = r.size = r.at[3] * o.mean / o.tall, s = cl(Math.sqrt(v1 / v0), e * .88, e * 1.14) * (r.age < 12 ? .80 + .20 * cl((r.age - 1) / 11, 0, 1) : 1);      /* milk teeth in a short jaw */ for (let i = 0; i < o.mouth.length / 3; i++) for (let c = 0; c < 3; c++) P[(o.mouth0 + i) * 3 + c] = m1[c] + (o.mouth[i * 3 + c] - m0[c]) * s; r.mouth = m1;
  }
  /* which way each point faces, from the whole skin, so no seam shows between head, neck and body */
  function normals(r, out) {
    const o = one, P = r.pos, n = o.n, I = o.idx, T = o.twin; if (!sum) sum = new Float32Array(n * 3); sum.fill(0);
    for (let t = 0; t < I.length; t += 3) { if (I[t] >= o.mouth0) continue; const a = T[I[t]] * 3, b = T[I[t + 1]] * 3, c = T[I[t + 2]] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; sum[a] += x; sum[a + 1] += y; sum[a + 2] += z; sum[b] += x; sum[b + 1] += y; sum[b + 2] += z; sum[c] += x; sum[c + 1] += y; sum[c + 2] += z; }
    if (!o.sign) { let v = 0; for (let i = 0; i < NH; i++) { const g = T[i] * 3; if (!o.part[i]) v += sum[g] * (P[i * 3] - r.at[0]) + sum[g + 2] * (P[i * 3 + 2] - r.at[2]); } o.sign = v < 0 ? -127 : 127; }
    for (let i = 0; i < o.mouth0; i++) { const g = T[i] * 3, l = o.sign / (Math.hypot(sum[g], sum[g + 1], sum[g + 2]) || 1); out[i * 3] = sum[g] * l; out[i * 3 + 1] = sum[g + 1] * l; out[i * 3 + 2] = sum[g + 2] * l; } for (let i = o.mouth0 * 3, k = 0; i < n * 3; i++, k++) out[i] = o.nrm[k]; return out;
  }
  /* 16 bytes a point (place, normal, open sky), then 4 bytes a point (bend, thin, shade of the hair worn, part) */
  function pack(r) { const o = one; if (!r.data) { r.data = new ArrayBuffer(o.n * 20); r.f = new Float32Array(r.data, 0, o.n * 4); r.bytes = new Uint8Array(r.data, 0, o.n * 16); r.b = new Int8Array(r.data); r.k = new Uint8Array(r.data, o.n * 16); r.nor = new Int8Array(o.n * 3); for (let i = 0; i < o.n; i++) { r.b[i * 16 + 15] = o.ao[i]; for (let c = 0; c < 4; c++) r.k[i * 4 + c] = o.fix[i * 32 + 24 + c]; } } normals(r, r.nor); put(r, 0, o.n); }
  function put(r, a, b) { const { f, pos: P, nor: N } = r, y = r.b; for (let i = a; i < b; i++) { f[i * 4] = P[i * 3]; f[i * 4 + 1] = P[i * 3 + 1]; f[i * 4 + 2] = P[i * 3 + 2]; y[i * 16 + 12] = N[i * 3]; y[i * 16 + 13] = N[i * 3 + 1]; y[i * 16 + 14] = N[i * 3 + 2]; } pressed(r, a, b); }
  /* what the clothes draw in at their edges (MADECLOTHES16, 055zzz7u): { at: which points, by: how far } */
  function pressed(r, a, b) { const c = r.push; if (!c) return; const f = r.f, q = c.at; for (let k = 0; k < q.length; k++) { const i = q[k]; if (i >= a && i < b) for (let s = 0; s < 3; s++) f[i * 4 + s] += c.by[k * 3 + s]; } }
  api.push = function (r, c) { r.push = c; if (!r.data || !r.e || !r.e.pb) return; const P = r.glide ? r.glide.now : r.pos, f = r.f; for (let i = 0; i < one.n; i++) for (let s = 0; s < 3; s++) f[i * 4 + s] = P[i * 3 + s]; pressed(r, 0, one.n); refill(r.e.pb, 0, r.bytes); };
  api.shared = () => one;

  /* ---------- eyes, lashes, brows ---------- */
  function eyes(r) {
    const o = one, A = r.at, H = r.head, V = r.eyeV || (r.eyeV = new Uint8Array(o.eye)), f = r.eyeF || (r.eyeF = new Float32Array(V.buffer)), E = r.eyeE || (r.eyeE = [new Float32Array(4), new Float32Array(4)]);
    for (let s = 0; s < 2; s++) { const e = H.eyes[s] || H.eyes.slice(s * 4, s * 4 + 4); E[s][0] = e[0] * A[3] + A[0]; E[s][1] = e[1] * A[3] + A[1]; E[s][2] = e[2] * A[3] + A[2]; E[s][3] = e[3] * A[3]; }
    balls(r, E);
  }
  function balls(r, E) { const o = one, V = r.eyeV, f = r.eyeF; for (let i = 0; i < o.ne; i++) { const e = E[V[i * 16 + 13] ? 1 : 0]; for (let c = 0; c < 3; c++) f[i * 4 + c] = o.eyeP[i * 3 + c] * e[3] + e[c]; } }
  /* the brows of whoever gave them, as real hairs: each stands on the point of the skin nearest its root and goes where that goes */
  const brows = new Map(), MB6 = [0, 0, 1, 1, 2, 2, 2, 3, 4, 4, 5, 5];
  function browOf(g) {
    if (!g || !g.brow) return Promise.resolve(null); let p = brows.get(g.id); if (p) return p;
    p = bytes(g.id + '-brow.bin').then(ab => {
      const { n, ni } = g.brow, v = new DataView(ab), o = one, M = parts.blocks, gi = parts.givers.indexOf(g), mean = new Int16Array(o.pb, M.mean[0], NH * 3), heads = gi < 0 ? new Int16Array(NH * 3) : new Int16Array(o.pb, M.heads[0] + gi * NH * 6, NH * 3), q = { id: g.id, n, ni, d: new Float32Array(n * 3), h: new Uint16Array(n), raw: new Uint8Array(n * 32), I: new Uint16Array(ab, n * 16, ni) }, S8 = new Int8Array(q.raw.buffer), F8 = new Int8Array(o.fix.buffer, o.fix.byteOffset), A = o.J.morph, B = o.J.fineMorph;
      for (let i = 0; i < n; i++) { const h = q.h[i] = v.getUint16(i * 16 + 6, true); for (let c = 0; c < 3; c++) q.d[i * 3 + c] = (v.getInt16(i * 16 + c * 2, true) - mean[h * 3 + c] - heads[h * 3 + c]) * parts.unit; for (let c = 0; c < 4; c++) { S8[i * 32 + 12 + c] = v.getInt8(i * 16 + 8 + c); q.raw[i * 32 + 28 + c] = v.getUint8(i * 16 + 12 + c); } for (let c = 0; c < 12; c++) S8[i * 32 + 16 + c] = cl(Math.round(F8[h * 32 + 12 + c] * A[MB6[c]] / B[MB6[c]]), -127, 127); }
      return q;
    }).catch(() => { brows.delete(g.id); return null; }); brows.set(g.id, p); return p;
  }
  /* one buffer for lashes and brows; where the scar cuts a brow nothing grows */
  function hairs(r, q) {
    const o = one, n = o.nl + (q ? q.n : 0), young = childOf(r.age), key = (q ? q.id : '') + ':' + (r.dn.face16.skin && r.dn.face16.skin.sc || 0) + ':' + Math.round(young * 15); if (r.hairsOf === key) return; r.hairsOf = key; r.brow = q; r.lash = new Uint8Array(n * 32); r.lash.set(o.lash); r.lashF = new Float32Array(r.lash.buffer); r.lashI = o.lashI;
    if (!q) return; r.lash.set(q.raw, o.nl * 32); if (young) for (let i = 0; i < q.n; i++) r.lash[(o.nl + i) * 32 + 31] *= 1 - .74 * young;      /* a child's brows are thin and soft */ const I = r.lashI = new Uint16Array(o.lashI.length + q.ni); I.set(o.lashI); for (let i = 0; i < q.ni; i++) I[o.lashI.length + i] = q.I[i] + o.nl;
    if (!marks(r, r.dn.face16.skin || {})) return; for (let i = 0; i < q.n; i++) { const u = uvAt(q.h[i], 0), v = uvAt(q.h[i], 1); for (let k = 0; k < 3; k++) { const ax = CUT[k * 2], ay = CUT[k * 2 + 1], ex = CUT[k * 2 + 2] - ax, ey = CUT[k * 2 + 3] - ay, t = cl(((u - ax) * ex + (v - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1); if (Math.hypot(u - ax - ex * t, v - ay - ey * t) < .0062) r.lash[(o.nl + i) * 32 + 31] = 0; } }
  }
  function lashes(r) {
    const o = one, P = r.pos, f = r.lashF, nh = o.lash_tie.length / 4, D = r.lashD || (r.lashD = new Float32Array(nh * 6)), k = r.size;
    for (let h = 0; h < nh; h++) { for (let c = 0; c < 3; c++) { let a = 0, b = 0; for (let q = h * 4; q < h * 4 + 4; q++) { const i = o.lash_tie[q] * 3 + c, w = o.lash_w[q]; a += o.head0[i] * w; b += P[i] * w; } D[h * 6 + c] = a; D[h * 6 + 3 + c] = b; } }
    for (let i = 0; i < o.nl; i++) { const h = o.lash_of[i] * 6; for (let c = 0; c < 3; c++) f[i * 8 + c] = D[h + 3 + c] + (o.lashP[i * 3 + c] - D[h + c]) * k; }
    const q = r.brow, z = r.at[3]; if (q) for (let i = 0; i < q.n; i++) { const h = q.h[i] * 3, a = (o.nl + i) * 8; f[a] = P[h] + q.d[i * 3] * z; f[a + 1] = P[h + 1] + q.d[i * 3 + 1] * z; f[a + 2] = P[h + 2] + q.d[i * 3 + 2] * z; }
  }

  /* ---------- the skin, baked in linear light ---------- */
  const pics = new Map();
  function picture(u) { let p = pics.get(u); if (p) { p.used = performance.now(); return p.wait; } p = { t: null, used: performance.now() }; pics.set(u, p); p.wait = new Promise((res, rej) => { const im = new Image(); im.onload = () => { p.t = texture(im); if (u.startsWith('root-')) p.shade = shadeFrom(im); res(p.t); }; im.onerror = () => { pics.delete(u); rej(Error(u)); }; im.src = ROOT + u + '?v=' + parts.mark; }); return p.wait; }
  /* how much light the hair worn lets through to each point of the skin, read once from the picture of its roots */
  function shadeFrom(im) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 256, 256); const D = g.getImageData(0, 0, 256, 256).data, q = new Uint8Array(NH); for (let i = 0; i < NH; i++) q[i] = one.part[i] ? 255 : D[(cl(Math.floor(uvAt(i, 1) * 256), 0, 255) * 256 + cl(Math.floor(uvAt(i, 0) * 256), 0, 255)) * 4 + 1]; return q; }
  function shade(r, F) { if (!r.k) return false; const a = F.rootName && pics.get(F.rootName), b = F.beardName && pics.get(F.beardName), L = a && r.styleRef ? lineOf(r) : null, key = (F.rootName || '') + (F.beardName || '') + (L ? L.id + '/' + r.posN : ''); if (r.shaded === key) return false; r.shaded = key; const W = L ? sources(r, skullNow(r), L).W : null; const near = MADE16._ && MADE16._.fade;
    /* the body's own neck begins where the head's skin ends and knows nothing of the hair: the shade runs out over the last 28 mm, or tied hair left a ragged edge right across the neck (29 Dec 2026) */
    for (let i = 0; i < NH; i++) if (!one.part[i]) { const s = Math.min(a && a.shade ? a.shade[W ? W[i] : i] : 255, b && b.shade ? 128 + b.shade[i] / 2 : 255); r.k[i * 4 + 2] = near ? 255 - (255 - s) * near[i] : s; } return true; }
  function texture(im) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  function blank(size, mips) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const an = mips && gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t;
  }
  let pr = null, fbo = null, quad = null, grey1 = null;
  const LIN = 'vec3 toL(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}vec3 toS(vec3 c){c=max(c,vec3(0.));return mix(1.055*pow(max(c,vec3(1e-6)),vec3(.41667))-.055,c*12.92,step(c,vec3(.0031308)));}';
  function programs() {
    if (pr) return pr; quad = buffer(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); fbo = gl.createFramebuffer(); pr = {}; const p = {};
    const V = 'precision highp float;attribute vec2 aQ;varying vec2 v;void main(){v=aQ;gl_Position=vec4(aQ*2.-1.,0.,1.);}', H = 'precision highp float;varying vec2 v;', noise = 'float dn(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5;}';
    /* small spots in the skin, one or none in each cell of a net: freckles, sun marks. s cells to the picture, k how many of the cells have one */
    const spots = 'vec4 h4(vec2 c){return fract(sin(vec4(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(113.5,271.9)),dot(c,vec2(246.1,124.6))))*43758.5453);}float spots(vec2 p,float s,float k,float lo,float hi,float soft){vec2 q=p*s,i=floor(q),f=q-i;float d=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec4 r=h4(i+g+uSeed);if(r.x<k){vec2 o=(g+.12+.76*r.yz-f)*vec2(1.,.8+.45*r.y);float R=mix(lo,hi,r.w*r.w),w=.16*sin(o.x*17./hi*.3+r.w*40.)*sin(o.y*15./hi*.3+r.z*30.);d=max(d,(1.-smoothstep(R*soft,R*1.15,length(o)*(1.+w)))*(.35+.65*(1.-r.x/max(k,.01))));}}return d;}';
    /* a scar: how near a point lies to its line, thin at both ends. x how much, y which side (for its little ridge) */
    const scar = 'vec2 mark(vec2 p){float d=9.,sd=0.,t=0.;for(int i=0;i<3;i++){vec2 a=uScar[i],b=uScar[i+1],e=b-a,w=p-a;float h=clamp(dot(w,e)/max(dot(e,e),1e-9),0.,1.);vec2 r=w-e*h;float l=length(r);if(l<d){d=l;t=(float(i)+h)/3.;sd=sign(e.x*w.y-e.y*w.x);}}float W=uCut*(.25+.75*sin(3.1416*clamp(t,.03,.97)))*(1.+.35*sin(p.y*900.+p.x*500.));return vec2(1.-smoothstep(W*.45,W,d),sd*d/max(W,1e-6));}';
    /* the skin. uA nobody's skin with its tone divided out (r/2), uH what keeps its own colour whatever the tone (teeth, gums, the wet pink of the eye),
       uM where eyes, nose, mouth are (a: round the lips), uF what the givers' own skin adds there, uY what age adds, uZ blood, sun, freckles, under the eye */
    p.skin = [V, `${H}uniform sampler2D uA,uH,uM,uZ,uF0,uF1,uF2,uY;uniform vec3 uTone,uDo,uDo2;uniform vec4 uMole[6];uniform vec2 uScar[4];uniform float uSeed,uCut,uLip,uYears,uRosy;${LIN}${noise}${spots}${scar}
 void main(){vec3 c=toL(texture2D(uA,v).rgb);vec4 m=texture2D(uM,v),z=texture2D(uZ,v);float own=texture2D(uH,v).r,hue=c.b/max(c.r,1e-4),lip=smoothstep(1.10,1.34,hue)*m.a*(1.-own);
 vec3 w=m.rgb/max(1.,m.r+m.g+m.b),b=c;float f=1.+w.r*(texture2D(uF0,v).r*1.9922-1.)+w.g*(texture2D(uF1,v).r*1.9922-1.)+w.b*(texture2D(uF2,v).r*1.9922-1.);f*=1.+uYears*(texture2D(uY,v).b*1.9922-1.);
 c*=2.*uTone*max(f,.2);float deep=mix(.55,1.,smoothstep(.02,.22,uTone.g));
 c*=exp(-z.r*uRosy*vec3(.01,.13,.11));c*=exp(-z.g*uDo.y*vec3(.16,.27,.34));c*=exp(-z.a*uDo2.x*vec3(.26,.40,.27)*(1.-lip));
 float fr=0.;if(uDo.x>.001){fr=spots(v,118.,z.b*uDo.x*.80,.11,.32,.3);fr=max(fr,.75*spots(v+.37,196.,z.b*uDo.x*.62,.14,.36,.3));}
 float ss=0.;if(uDo.z>.001)ss=spots(v+.71,36.,clamp(z.g*1.3-.35,0.,1.)*(.35+.65*z.b)*uDo.z*.62,.09,.27,.55);
 c*=exp(-fr*deep*(.55+.45*uDo.x)*(1.-lip)*vec3(.36,.62,.80));c*=exp(-ss*deep*(1.-lip)*vec3(.34,.56,.72));
 for(int i=0;i<6;i++){vec4 q=uMole[i];if(q.w>0.){vec2 o=(v-q.xy)/q.z;float e=1.-smoothstep(.62,1.08,length(o)*(1.+.10*sin(o.x*5.+q.x*90.)+.08*sin(o.y*7.)));c=mix(c,c*vec3(.30,.21,.17)+uTone*.012,e*q.w);}}
 if(uCut>0.){float s=mark(v).x*(1.-own);vec3 sk=uTone*vec3(1.30,1.10,1.08)+vec3(.012,.004,.004);c=mix(c,sk,s*.62);}
 c*=mix(vec3(1.),vec3(1.10,.80,.70),lip*mix(.35,1.,smoothstep(.04,.14,uTone.g)));
 vec3 red=c*vec3(1.05,.72,.74),pale=mix(c,uTone*vec3(1.02,.86,.88),.55);c=mix(c,uLip>0.?red:pale,lip*abs(uLip));
 c=mix(c,b,own);gl_FragColor=vec4(toS(c)+dn(gl_FragCoord.xy)/255.,1.);}`];
    /* the body: tone, sun, a few spots where the sun gets; uH.g is linen painted on it, which keeps its colour */
    p.body = [V, `${H}uniform sampler2D uA,uH,uZ;uniform vec3 uTone,uDo;uniform float uSeed;${LIN}${noise}${spots}
 void main(){vec3 c=toL(texture2D(uA,v).rgb),b=c;vec4 z=texture2D(uZ,v);float own=texture2D(uH,v).g,deep=mix(.55,1.,smoothstep(.02,.22,uTone.g));c*=2.*uTone;c*=exp(-z.g*uDo.y*vec3(.16,.27,.34));
 float up=clamp(z.g*1.5-.55,0.,1.),s=0.;if(uDo.x+uDo.z>.001)s=max(spots(v,230.,up*uDo.x*.5,.15,.36,.3),spots(v+.5,120.,up*uDo.z*.4,.14,.34,.5));c*=exp(-s*deep*.7*vec3(.36,.62,.80));gl_FragColor=vec4(toS(mix(c,b,own))+dn(gl_FragCoord.xy)/255.,1.);}`];
    /* how it bends the light, and how rough it is */
    p.bend = [V, `${H}uniform sampler2D uA,uM,uF0,uF1,uF2,uY;uniform vec3 uHas;uniform vec4 uMole[6];uniform vec2 uScar[4];uniform float uSeed,uCut,uYears;${scar}
 void main(){vec3 c=texture2D(uA,v).rgb;vec4 m=texture2D(uM,v);vec3 w=m.rgb*uHas;w/=max(1.,w.r+w.g+w.b);c=c*(1.-w.r-w.g-w.b)+texture2D(uF0,v).rgb*w.r+texture2D(uF1,v).rgb*w.g+texture2D(uF2,v).rgb*w.b;c.rg+=(texture2D(uY,v).rg-.50196)*uYears;
 for(int i=0;i<6;i++){vec4 q=uMole[i];if(q.w>0.){vec2 o=(v-q.xy)/q.z;float l=length(o),e=smoothstep(.45,.8,l)*(1.-smoothstep(.8,1.2,l));c.rg-=o/max(l,.01)*e*.10*q.w;}}
 if(uCut>0.){vec2 s=mark(v);c.b=mix(c.b,.36,s.x*.7);vec2 e=uScar[3]-uScar[0];e=normalize(vec2(-e.y,e.x)+1e-6);c.rg-=e*s.y*(1.-smoothstep(.7,1.2,abs(s.y)))*.12;}
 gl_FragColor=vec4(c,1.);}`];
    /* what grows on it: brow, beard, the roots of the hair worn. Laid over the skin: colour and how much of the skin it lets through. The dark lets more through than
       plain mixing in the picture's own light would, hence the power */
    p.grow = [V, `${H}uniform sampler2D uF0,uF1,uF2;uniform vec4 uBox;uniform vec3 uC0,uC1,uC2,uHas;uniform float uRough;${LIN}
 void lay(inout vec3 c,inout float t,vec3 k,float a){a=1.-pow(1.-clamp(a,0.,.995),.4545);c=c*(1.-a)+k*a;t*=1.-a;}
 void main(){vec3 c=vec3(0.);float t=1.;vec2 q=(v-uBox.xy)/(uBox.zw-uBox.xy);vec2 b=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.?texture2D(uF0,q).rg*uHas.x:vec2(0.);if(uRough<.5)t*=pow(exp(-1.17*b.y),.4545);
 lay(c,t,uRough>.5?vec3(.60):toS(uC0),b.x*.94);lay(c,t,uRough>.5?vec3(.95):toS(uC1),texture2D(uF1,v).r*uHas.y*.93);lay(c,t,uRough>.5?vec3(.62):toS(uC2),texture2D(uF2,v).r*uHas.z*.985);gl_FragColor=vec4(c,1.-t);}`];
    p.copy = [V, H + 'uniform sampler2D uA;void main(){gl_FragColor=vec4(texture2D(uA,v).rgb,1.);}'];
    p.slide = ['precision highp float;attribute vec2 aQ,aC;varying vec2 c;void main(){c=aC;gl_Position=vec4(aQ*2.-1.,0.,1.);}', 'precision highp float;varying vec2 c;uniform sampler2D uA;void main(){gl_FragColor=vec4(texture2D(uA,c).rgb,1.);}'];
    /* what is known a point, spread out on the picture */
    p.map = ['precision highp float;attribute vec2 aQ;attribute vec4 aC;varying vec4 c;void main(){c=aC;gl_Position=vec4(aQ*2.-1.,0.,1.);}', 'precision highp float;varying vec4 c;void main(){gl_FragColor=c;}'];
    for (const k in p) pr[k] = mkProg(p[k][0], p[k][1]); return pr;
  }
  /* everything between begin and end goes into textures; the picture on screen is left as it was */
  const kept = { tex: [] };
  function begin() {
    const p = programs(), G = gl; kept.fb = G.getParameter(G.FRAMEBUFFER_BINDING); kept.vp = G.getParameter(G.VIEWPORT); kept.pr = G.getParameter(G.CURRENT_PROGRAM); kept.unit = G.getParameter(G.ACTIVE_TEXTURE); kept.ab = G.getParameter(G.ARRAY_BUFFER_BINDING); kept.eb = G.getParameter(G.ELEMENT_ARRAY_BUFFER_BINDING); kept.cc = G.getParameter(G.COLOR_CLEAR_VALUE);
    kept.bf = [G.BLEND_SRC_RGB, G.BLEND_DST_RGB, G.BLEND_SRC_ALPHA, G.BLEND_DST_ALPHA].map(k => G.getParameter(k)); kept.on = [G.BLEND, G.DEPTH_TEST, G.CULL_FACE, G.SCISSOR_TEST].map(k => [k, G.isEnabled(k)]); kept.mask = G.getParameter(G.COLOR_WRITEMASK); for (let i = 7; i >= 0; i--) { G.activeTexture(G.TEXTURE0 + i); kept.tex[i] = G.getParameter(G.TEXTURE_BINDING_2D); }
    for (const [k] of kept.on) G.disable(k); G.colorMask(true, true, true, true); G.bindFramebuffer(G.FRAMEBUFFER, fbo);
    if (!grey1) { grey1 = G.createTexture(); G.bindTexture(G.TEXTURE_2D, grey1); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, 1, 1, 0, G.RGBA, G.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255])); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.NEAREST); } return p;
  }
  function end() { const G = gl; G.bindFramebuffer(G.FRAMEBUFFER, kept.fb); G.viewport(...kept.vp); G.useProgram(kept.pr); G.blendFuncSeparate(...kept.bf); G.clearColor(...kept.cc); for (const [k, v] of kept.on) (v ? G.enable : G.disable).call(G, k); G.colorMask(...kept.mask); for (let i = 7; i >= 0; i--) { G.activeTexture(G.TEXTURE0 + i); G.bindTexture(G.TEXTURE_2D, kept.tex[i]); } G.activeTexture(kept.unit); G.bindBuffer(G.ARRAY_BUFFER, kept.ab); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, kept.eb); }
  const onto = (t, size, x, y) => { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(x || 0, y || 0, size, size); };
  const NAMES = ['uA', 'uH', 'uM', 'uZ', 'uF0', 'uF1', 'uF2', 'uY'];
  /* one picture out of others: t names the pictures, set gives the numbers */
  function pass(p, t, set) { gl.useProgram(p.p); enableAttrs(p.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(p.a.aQ, 2, gl.FLOAT, false, 0, 0); let i = 0; for (const n of NAMES) if (p.u[n]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t[n] || grey1); gl.uniform1i(p.u[n], i++); } set(p.u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.activeTexture(gl.TEXTURE0); }
  /* where on the face things are: eyes, nose, mouth, lips; blood, sun, freckles, under the eye. Worked out once, on the shared head, for everybody */
  const bump = (x, y, a, b) => Math.exp(-x * x / (a * a) - y * y / (b * b));
  function places(r) {
    const o = one; if (o.zones) return o.zones; const n = o.n, D = new Uint8Array(n * 8), M = parts.blocks.masks, R = parts.regions, mk = new Uint8Array(o.pb, M[0], NH * R.length), at = k => { const i = R.indexOf(k); return q => i < 0 ? 0 : mk[i * NH + q] / 255; }, ey = at('eyes'), no = at('nose'), mo = at('mouth'), ea = at('ears');
    const E = o.J.eyes0[1], ly = o.J.lipM[1], U = E[1] - ly, ex = Math.abs(E[0]), put = (i, k, v) => { D[i * 8 + k] = cl(v, 0, 1) * 255 + .5; };
    for (let i = 0; i < n; i++) {
      const up = r.nor[i * 3 + 1] / 127, fr = -r.nor[i * 3 + 2] / 127, sun = cl(.34 + .52 * up + .22 * fr, .04, 1); if (i >= NH) { put(i, 5, sun); continue; } if (o.part[i]) continue; const x = o.head0[i * 3], ax = Math.abs(x), y = o.head0[i * 3 + 1] - ly, z = o.head0[i * 3 + 2], f = ss(-.02, -.05, z), ear = ea(i);
      put(i, 0, ss(.02, .30, ey(i))); put(i, 1, ss(.02, .30, no(i))); put(i, 2, ss(.02, .30, mo(i))); put(i, 3, f * ss(1.3 * ex, 1.12 * ex, ax) * ss(.30 * U, .22 * U, Math.abs(y)));
      put(i, 4, f * (bump(ax - 1.42 * ex, y - .52 * U, .019, .016) + .8 * bump(x, y - .43 * U, .012, .011) + .35 * bump(x, y + .55 * U, .014, .011)) + .75 * ear); put(i, 5, Math.max(sun, ear * .8));
      put(i, 6, f * (bump(ax - 1.15 * ex, y - .60 * U, .027, .021) + .9 * bump(x, y - .62 * U, .015, .024) + .30 * bump(x, y - 1.75 * U, .05, .022)) + .10 * sun); put(i, 7, f * (bump(ax - .92 * ex, y - (U - .0135), .0135, .0060) + .6 * bump(ax - .50 * ex, y - (U - .0065), .0055, .0075)));
    }
    const p = begin(), b = buffer(gl.ARRAY_BUFFER, D); let out = null; try {
      const draw = (from, count, off) => { const t = blank(512, false); onto(t, 512); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p.map.p); enableAttrs(p.map.a.aQ, p.map.a.aC); gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.vertexAttribPointer(p.map.a.aQ, 2, gl.UNSIGNED_SHORT, true, 48, 16); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(p.map.a.aC, 4, gl.UNSIGNED_BYTE, true, 8, off); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); for (const [x, y] of [[-3, -3], [3, -3], [-3, 3], [3, 3], [-2, 0], [2, 0], [0, -2], [0, 2], [0, 0]]) { gl.viewport(x, y, 512, 512); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2); } return t; };
      const J = o.J; out = { m: draw(0, J.head, 0), z: draw(0, J.head, 4), b: draw(J.head, J.all - J.head, 4) };
    } finally { end(); gl.deleteBuffer(b); } return o.zones = out;
  }
  const RGB = new Float32Array(3), rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* tone: linear, never so blue that the shader would take it for linen (055zzz7a tells the two apart by blue against red) */
  function toneOf(m, b, out) { const M = maker(), t = out || RGB; if (M && M.tone) M.tone(m, b, t); else { t[0] = .19; t[1] = .085; t[2] = .04; } const most = lin((.60 + .06 * cl((600 - m) / 400, 0, 1) - .21 * cl((m - 950) / 350, 0, 1)) * srgb(t[0])), deep = cl((m - 900) / 400, 0, 1); t[1] *= 1 + .22 * deep;      /* brown skin holds little blue; fair skin holds more, or it turns green; the darkest holds least and leans to yellow, or the sky shining on it turns it violet (Monk scale 7 to 9: hue 18 to 26 degrees) */ if (t[2] > most) t[2] = most; return t; }
  const baseOf = r => { const b = parts.bases || {}, k = r.dn.face16.skin && r.dn.face16.skin.base; return k && (b[k] || !Object.keys(b).length) ? k : Object.keys(b).find(q => b[q].sex === (r.dn.frame >= .5 ? 'm' : 'f')) || (r.dn.frame >= .5 ? 's2' : 's1'); };
  const giver = id => id && parts.givers.find(g => g.id === id) || null, partOf = (of, k) => of.parts && of.parts[k];
  /* whose brows: those picked by themselves (parts.json brows, on nobody's head) or the giver's */
  const browsOf = of => { const q = of.brow && (parts.brows || []).find(b => b.id === of.brow); return q ? { id: q.id, brow: q } : giver(partOf(of, 'brows')); };
  const boxOf = B => B && B.brow && (B.browBox || B.brow.box || parts.browBox) || null;
  /* the pictures this face needs; whatever is not made yet is simply left out */
  async function skinFiles(r) {
    const b = baseOf(r), of = r.dn.face16, F = { b, base: (parts.bases || {})[b] || {} }, E = giver(partOf(of, 'eyes')), N = giver(partOf(of, 'nose')), M = giver(partOf(of, 'mouth')), B = browsOf(of), st = parts.styles[r.wear || of.hair && of.hair.style || 'tied-back'] || {}, bd = beardOf(r), get = (k, u) => u ? picture(u).then(t => { F[k] = t; }) : 0;
    await Promise.all([get('skin', 'skin-' + b + '.jpg'), get('bend', 'bend-' + b + '.jpg'), get('body', 'body-' + b + '.jpg'), get('hold', 'hold-' + b + '.png'), ...[E, N, M].flatMap((g, i) => g ? [get('f' + i, g.fine && g.id + '-fine.jpg'), get('n' + i, g.bend && g.id + '-bend.jpg')] : []), get('years', F.base.years && 'years-' + b + '.jpg'), get('brow', boxOf(B) && B.id + '-brow.jpg'), get('root', st.root), get('beard', bd && bd.root)]);
    F.browBox = boxOf(B); F.rootName = st.root; F.beardName = bd && bd.root; F.beardLen = bd ? cl((of.beard && of.beard.len !== undefined ? of.beard.len : 60) / 100, 0, 1) : 0; return F;
  }
  const beardOf = r => { const b = r.dn.face16.beard; return b && b.style && b.style !== 'none' && (parts.beards || []).find(q => q.id === b.style) || null; };
  /* moles and the scar: places on the head, chosen once by the person's own number */
  const MOLES = new Float32Array(24), CUT = new Float32Array(8), uvAt = (i, k) => (one.fix[i * 32 + k * 2] + one.fix[i * 32 + k * 2 + 1] * 256) / 65535;
  const SCARS = [null, [[.60, 1.44], [.68, 1.32], [.66, 1.23], [.73, 1.14]], [[1.62, .74], [1.45, .56], [1.32, .42], [1.12, .30]], [[.42, .34], [.38, .22], [.40, .10], [.36, -.02]], [[-.30, -.34], [-.12, -.46], [.08, -.52], [.26, -.62]], [[-.22, .92], [-.06, .86], [.12, .82], [.30, .74]]];
  /* one dark mole where everybody sees it (Halen Reed has the first; Jessie, 29 Dec 2026: "even his like little details on his face, like the freckles and stuff" are to be had one by one): out from the middle in half eye-widths, + her left; up from the lips to the eyes; how broad */
  const SPOTS = [null, [1.42, .76, .0052], [-1.42, .76, .0052], [.62, .16, .0044], [-.30, -.42, .0044], [1.62, 1.12, .0046], [-.12, .86, .0040]];
  function marks(r, sk) {
    const o = one, E = o.J.eyes0[1], ly = o.J.lipM[1], U = E[1] - ly, X = Math.abs(E[0]); MOLES.fill(0); const n = cl(Math.round((sk.mo || 0) * (1 - childOf(r.age))), 0, 6), R = rnd((r.dn.face16.seed || 1) * 31 + 7), H = o.head0, bm = SPOTS[cl(Math.round(sk.bm || 0), 0, 6)]; let guard = 0;
    const at = (a, b) => { let bi = 0, bd = 9; for (let i = 0; i < NH; i++) { if (o.part[i] || H[i * 3 + 2] > -.03) continue; const d = (H[i * 3] + a * X) ** 2 + (H[i * 3 + 1] - ly - b * U) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
    if (bm) { const q = at(bm[0], bm[1]); MOLES[20] = uvAt(q, 0); MOLES[21] = uvAt(q, 1); MOLES[22] = bm[2]; MOLES[23] = .95; }      /* the sixth place is its own; with six others the last of them gives way */
    for (let i = 0; i < (bm ? Math.min(n, 5) : n) && guard++ < 4000;) { const q = Math.floor(R() * NH), x = H[q * 3], y = H[q * 3 + 1] - ly, z = H[q * 3 + 2]; if (o.part[q] || z > -.01 || y > 1.9 * U || y < -1.6 * U || Math.abs(y) < .2 * U && Math.abs(x) < X || Math.abs(y - U) < .012 && Math.abs(Math.abs(x) - X) < .019 || Math.abs(x) < .012 && y > .2 * U && y < .6 * U) continue; let near = false; for (let k = 0; k < i; k++) if (Math.hypot(MOLES[k * 4] - uvAt(q, 0), MOLES[k * 4 + 1] - uvAt(q, 1)) < .05) near = true; if (near) continue; MOLES[i * 4] = uvAt(q, 0); MOLES[i * 4 + 1] = uvAt(q, 1); MOLES[i * 4 + 2] = .0026 + .0036 * R() * R(); MOLES[i * 4 + 3] = .55 + .4 * R(); i++; }
    const s = SCARS[cl(Math.round(sk.sc || 0), 0, 5)]; if (!s) return 0; const side = R() < .5 ? -1 : 1; s.forEach(([a, b], k) => { let bi = 0, bd = 9; for (let i = 0; i < NH; i++) { if (o.part[i] || H[i * 3 + 2] > -.03) continue; const d = (H[i * 3] - a * X * side) ** 2 + (H[i * 3 + 1] - ly - b * U) ** 2; if (d < bd) { bd = d; bi = i; } } CUT[k * 2] = uvAt(bi, 0); CUT[k * 2 + 1] = uvAt(bi, 1); }); return .0042;
  }
  /* freckles are born with, and fade in the second half of a life; the flat brown marks of sun come with its years (docs/HEIR-CREATOR.md) */
  /* years, 0 to 1, from the person's age or the lines they asked for, whichever is more */
  const yearsOf = (r, sk) => cl(Math.max(ss(26, 84, r.age ?? 30) * .92, (sk.ln || 0) / 100), 0, 1);
  function bake(r, F, size, quick, tone) {
    const t0 = performance.now(), of = r.dn.face16, sk = of.skin || {}, c = tone || toneOf(sk.m ?? 700, sk.b ?? 40), out = [], Z = places(r), h = r.colour || hairCol(r, null), cut = marks(r, sk), seed = (of.seed || 1) % 997, yr = F.years ? yearsOf(r, sk) : 0, age = r.age ?? 30, young = childOf(age), fr = cl((sk.fr || 0) / 100, 0, 1) * (1 - .5 * ss(40, 80, age)) * (1 - .8 * young), spot = Math.max(cl((sk.ss || 0) / 100, 0, 1), .45 * ss(48, 85, age)), p = begin();
    try {
      const root = slidRoot(r, F, p);      /* where the hairline was moved by hand */
      const skin = out[0] = blank(size, !quick); onto(skin, size); pass(p.skin, { uA: F.skin, uH: F.hold, uM: Z.m, uZ: Z.z, uF0: F.f0, uF1: F.f1, uF2: F.f2, uY: F.years }, u => { gl.uniform3fv(u.uTone, c); gl.uniform3f(u.uDo, fr, cl((sk.su || 0) / 100, 0, 1) * (1 - .6 * young), spot); gl.uniform3f(u.uDo2, cl((sk.tired || 0) / 100, 0, 1), 0, 0); gl.uniform1f(u.uRosy, .35 + .9 * cl((sk.b ?? 40) / 100, 0, 1)); gl.uniform4fv(u['uMole[0]'], MOLES); gl.uniform2fv(u['uScar[0]'], CUT); gl.uniform1f(u.uSeed, seed); gl.uniform1f(u.uCut, cut); gl.uniform1f(u.uLip, cl((sk.lip || 0) / 100 - .85 * young, -1, 1)); gl.uniform1f(u.uYears, yr); });
      const grow = rough => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.colorMask(!rough, !rough, true, false); const bc = h.brow, rc = h.scalp, dc = h.beard.map(v => v * .55);      /* a hair cut short is seen end on, with its shadow and its root in the skin: darker than the same hair grown out, or stubble on a fair man cannot be seen */ pass(p.grow, { uF0: F.brow, uF1: F.beard, uF2: root }, u => { const x = F.browBox || [0, 0, 1, 1]; gl.uniform4f(u.uBox, x[0], x[1], x[2], x[3]); gl.uniform3f(u.uC0, bc[0], bc[1], bc[2]); gl.uniform3f(u.uC1, dc[0], dc[1], dc[2]); gl.uniform3f(u.uC2, rc[0], rc[1], rc[2]); gl.uniform3f(u.uHas, F.brow ? 1 - .86 * young : 0, F.beard ? .35 + .65 * F.beardLen : 0, F.root ? 1 : 0); gl.uniform1f(u.uRough, rough ? 1 : 0); }); gl.colorMask(true, true, true, true); gl.disable(gl.BLEND); };
      grow(false); const bs = quick ? size >> 1 : size; out[2] = blank(bs, !quick); onto(out[2], bs); pass(p.body, { uA: F.body, uH: F.hold, uZ: Z.b }, u => { gl.uniform3fv(u.uTone, c); gl.uniform3f(u.uDo, fr, cl((sk.su || 0) / 100, 0, 1) * (1 - .6 * young), spot); gl.uniform1f(u.uSeed, seed); });
      if (api.lay) api.lay(r, out, { F, Z, size, bs, quick, tone: c, seed, pass, onto, blank, one });      /* what death and hunger do to it (the Pale, 055zzzzzzze) */
      if (!quick) { out[1] = blank(size, true); onto(out[1], size); pass(p.bend, { uA: F.bend, uM: Z.m, uF0: F.n0, uF1: F.n1, uF2: F.n2, uY: F.years }, u => { gl.uniform3f(u.uHas, F.n0 ? 1 : 0, F.n1 ? 1 : 0, F.n2 ? 1 : 0); gl.uniform4fv(u['uMole[0]'], MOLES); gl.uniform2fv(u['uScar[0]'], CUT); gl.uniform1f(u.uSeed, seed); gl.uniform1f(u.uCut, cut); gl.uniform1f(u.uYears, yr); }); if (api.smooth) api.smooth(r, out, { F, Z, size, one }); grow(true); for (const t of out) { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); } }
      if (!r.tone) r.tone = new Float32Array(3); r.tone.set(c); r.sun = cl((sk.su || 0) / 100, 0, 1); api.bakes++;
    } finally { end(); } clock(quick ? 'bakeQuick' : 'bake', t0); return out;
  }

  /* ---------- hair: any style on any head ---------- */
  const styles = new Map(), NA = 72, NT = 36, STR = 24;
  async function style(k, own) {
    let s = styles.get(k); if (s) { s.used = performance.now(); return s.wait; } const q = own || parts.styles[k] || parts.styles['tied-back']; s = { k, used: performance.now() }; styles.set(k, s);
    for (const [n, v] of styles) if (styles.size > 4 && v !== s && v.used === Math.min(...[...styles.values()].map(z => z.used))) styles.delete(n);
    return s.wait = Promise.all([ask((own ? '' : '../hair/') + q.file + '.json' + (own ? '?v=' + parts.mark : '')).then(r => r.json()), ask((own ? '' : '../hair/') + q.file + '.bin' + (own ? '?v=' + parts.mark : '')).then(r => r.arrayBuffer())]).then(async ([J, b]) => { if (J.pic) { const p = STRAND16.picture(J.pic.n); await p.wait; if (!p.t) throw Error('no picture ' + J.pic.n); s.pic = p; }      /* waves and short crops are painted on pictures of their own (055zzz6za) */
      s.J = J; s.b = new Uint8Array(b); s.ref = refHead(q.ref); let at = 0; for (const f of ['near', 'far']) if (J[f]) { const [n, m] = J[f]; s[f] = { n, m, at }; at += n * STR + m * 2; grid(s, s[f]); } if (J.tie) { const T = new Uint16Array(b, J.tie[0], J.tie[1]); let i = 0; for (const f of ['near', 'far']) if (s[f]) { s[f].tie = T.subarray(i, i + s[f].n); i += s[f].n; } } return s; }).catch(x => { styles.delete(k); throw x; });
  }
  /* the middle of a skull and its size, always in the terms of the first head hair was grown on (tools/people/person.py, skull) */
  const refs = new Map();
  function refHead(k) {
    let h = refs.get(k); if (h) return h; const A = refs.get('ref-a') || (refs.set('ref-a', { P: one.ref('ref-a') }), refs.get('ref-a')); if (!one.skull) one.skull = Uint32Array.from({ length: NH }, (_, i) => i).filter(i => !one.part[i] && A.P[i * 3 + 1] > .0956);
    if (!A.C) { Object.assign(A, stats(A.P)); A.C = [0, .0976, 0]; } if (k === 'ref-a') return A; h = { P: one.ref(k) || A.P }; Object.assign(h, stats(h.P)); h.C = middle(A, h); refs.set(k, h); return h;
  }
  function stats(P) { const q = one.skull, m = [0, 0, 0]; let v = 0; for (const i of q) for (let c = 0; c < 3; c++) m[c] += P[i * 3 + c] / q.length; for (const i of q) for (let c = 0; c < 3; c++) v += (P[i * 3 + c] - m[c]) ** 2; return { m, v }; }
  const middle = (A, B) => { const s = Math.sqrt(B.v / A.v); return A.C.map((c, i) => (c - A.m[i]) * s + B.m[i]); };
  const cell = (x, y, z, out) => { const l = Math.sqrt(x * x + y * y + z * z) || 1, v = cl(Math.acos(cl(y / l, -1, 1)) / Math.PI * NT - .5, 0, NT - 1.001), u = ((Math.atan2(x, z) / (2 * Math.PI) + .5) * NA - .5 + NA) % NA, a = Math.floor(v), b = Math.floor(u); out[0] = a; out[1] = b; out[2] = v - a; out[3] = u - b; };
  const c4 = [0, 0, 0, 0];
  function grid(s, f) {   /* each hair point's place in the table of directions, worked out once a style */
    const D = new DataView(s.b.buffer, f.at), lo = s.J.box[0], hi = s.J.box[1], O = s.J.origin, C = s.ref.C; f.q = new Float32Array(f.n * 3); f.c = new Uint16Array(f.n); f.w = new Float32Array(f.n * 2);
    for (let i = 0; i < f.n; i++) { for (let c = 0; c < 3; c++) f.q[i * 3 + c] = lo[c] + D.getUint16(i * STR + c * 2, true) / 65535 * (hi[c] - lo[c]) - O[c]; cell(f.q[i * 3] - C[0], f.q[i * 3 + 1] - C[1], f.q[i * 3 + 2] - C[2], c4); f.c[i] = c4[0] * NA + c4[1]; f.w[i * 2] = c4[2]; f.w[i * 2 + 1] = c4[3]; }
    if (!s.J.tie) roots(s, f);
  }
  /* what lies on the skin goes with the skin itself: the three nearest points of the head it was grown on, for every hair point within 14 mm of it */
  const RE = .006;
  function roots(s, f) {
    const o = one, H = s.ref, P = H.P; let G = H.near; if (!G) { G = H.near = new Map(); for (let i = 0; i < NH; i++) { if (o.part[i]) continue; const k = (Math.floor(P[i * 3] / RE) + 50) * 1e4 + (Math.floor(P[i * 3 + 1] / RE) + 50) * 100 + Math.floor(P[i * 3 + 2] / RE) + 50; const q = G.get(k); if (q) q.push(i); else G.set(k, [i]); } }
    f.r = new Uint16Array(f.n * 3); f.rw = new Float32Array(f.n * 3); f.on = new Float32Array(f.n);
    for (let i = 0; i < f.n; i++) {
      const x = f.q[i * 3], y = f.q[i * 3 + 1], z = f.q[i * 3 + 2], a = Math.floor(x / RE) + 50, b = Math.floor(y / RE) + 50, c = Math.floor(z / RE) + 50; let i0 = 0, i1 = 0, i2 = 0, d0 = 1, d1 = 1, d2 = 1;
      for (let R = 1; R < 4; R++) { if (R > 1 && d0 < (R - 1) * (R - 1) * RE * RE) break; for (let u = a - R; u <= a + R; u++) for (let v = b - R; v <= b + R; v++) for (let w = c - R; w <= c + R; w++) { if (R > 1 && Math.max(Math.abs(u - a), Math.abs(v - b), Math.abs(w - c)) < R) continue; const q = G.get(u * 1e4 + v * 100 + w); if (!q) continue; for (const j of q) { const e = (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2; if (e < d0) { d2 = d1; i2 = i1; d1 = d0; i1 = i0; d0 = e; i0 = j; } else if (e < d1) { d2 = d1; i2 = i1; d1 = e; i1 = j; } else if (e < d2) { d2 = e; i2 = j; } } } }
      const on = 1 - ss(.004, .014, Math.sqrt(d0)); f.on[i] = on; if (!on) continue; const a0 = 1 / (d0 + 1e-7), a1 = d1 < 1 ? 1 / (d1 + 1e-7) : 0, a2 = d2 < 1 ? 1 / (d2 + 1e-7) : 0, t = a0 + a1 + a2; f.r[i * 3] = i0; f.r[i * 3 + 1] = i1; f.r[i * 3 + 2] = i2; f.rw[i * 3] = a0 / t; f.rw[i * 3 + 1] = a1 / t; f.rw[i * 3 + 2] = a2 / t;
    }
  }
  /* from that head to this one: turned to a table of shifts by direction */
  function shifts(r, ref) {
    const o = one, P = r.pos, O2 = r.G.O[2], N = new Float32Array(NH * 3); for (let i = 0; i < NH; i++) for (let c = 0; c < 3; c++) N[i * 3 + c] = P[i * 3 + c] - O2[c]; const B = stats(N), s = Math.sqrt(B.v / ref.v), C = ref.C, C1 = C.map((c, i) => (c - ref.m[i]) * s + B.m[i]), R = ref.P, top = new Float32Array(NA * NT), at = new Uint16Array(NH), rad = new Float32Array(NH); let g = new Float32Array(NA * NT * 3), w = new Float32Array(NA * NT);
    for (let i = 0; i < NH; i++) { if (o.part[i]) continue; const x = R[i * 3] - C[0], y = R[i * 3 + 1] - C[1], z = R[i * 3 + 2] - C[2], l = Math.hypot(x, y, z), k = Math.min(NT - 1, Math.floor(Math.acos(cl(y / l, -1, 1)) / Math.PI * NT)) * NA + Math.floor((Math.atan2(x, z) / (2 * Math.PI) + .5) * NA) % NA; at[i] = k; rad[i] = l; if (l > top[k]) top[k] = l; }
    for (let i = 0; i < NH; i++) { if (o.part[i]) continue; const k = at[i], e = Math.exp(-(((top[k] - rad[i]) / .006) ** 2)); w[k] += e; for (let c = 0; c < 3; c++) g[k * 3 + c] += (N[i * 3 + c] - ((R[i * 3 + c] - C[c]) * s + C1[c])) * e; }
    for (let k = 0; k < w.length; k++) if (w[k] > 1e-6) { for (let c = 0; c < 3; c++) g[k * 3 + c] /= w[k]; w[k] = 1; } else w[k] = 0;
    for (let pass = 0, left = 1; left && pass < 60; pass++) { left = 0; const g1 = g.slice(), w1 = w.slice(); for (let a = 0; a < NT; a++) for (let b = 0; b < NA; b++) { const k = a * NA + b; if (w[k]) continue; left++; let n = 0; const t = [0, 0, 0]; for (const q of [a ? k - NA : k, a < NT - 1 ? k + NA : k, a * NA + (b + 1) % NA, a * NA + (b + NA - 1) % NA]) if (w[q]) { n++; for (let c = 0; c < 3; c++) t[c] += g[q * 3 + c]; } if (n) { for (let c = 0; c < 3; c++) g1[k * 3 + c] = t[c] / n; w1[k] = 1; } } g = g1; w = w1; }
    for (let pass = 0; pass < 2; pass++) { const h = g.slice(); for (let a = 0; a < NT; a++) for (let b = 0; b < NA; b++) for (let c = 0; c < 3; c++) { const k = (a * NA + b) * 3 + c, u = Math.max(0, a - 1), d = Math.min(NT - 1, a + 1); h[k] = g[k] * .5 + (g[(u * NA + b) * 3 + c] + g[(d * NA + b) * 3 + c] + g[(a * NA + (b + 1) % NA) * 3 + c] + g[(a * NA + (b + NA - 1) % NA) * 3 + c]) * .125; } g = h; }
    return { g, s, C, C1, O: O2 };
  }
  const pt = new Float32Array(3);
  function shift(F, x, y, z, k, wv, wu) {
    const g = F.g, b = k % NA, k2 = k - b + (b + 1) % NA, a0 = (1 - wv) * (1 - wu), a1 = (1 - wv) * wu, a2 = wv * (1 - wu), a3 = wv * wu, fade = ss(-.055, .005, y);
    for (let c = 0; c < 3; c++) { const v = c === 0 ? x : c === 1 ? y : z, d = g[k * 3 + c] * a0 + g[k2 * 3 + c] * a1 + g[(k + NA) * 3 + c] * a2 + g[(k2 + NA) * 3 + c] * a3, up = (v - F.C[c]) * F.s + F.C1[c] + d; pt[c] = F.O[c] + (fade >= 1 ? up : v + (up - v) * fade); } return pt;
  }
  function move(F, p) { cell(p[0] - F.C[0], p[1] - F.C[1], p[2] - F.C[2], c4); return shift(F, p[0], p[1], p[2], c4[0] * NA + c4[1], c4[2], c4[3]); }
  /* where hair point i of a style lies on this head */
  function layOn(r, s, q, F, i) {
    const x = q.q[i * 3], y = q.q[i * 3 + 1], z = q.q[i * 3 + 2], P = r.pos, R = s.ref.P; if (q.tie) { const h = q.tie[i] * 3; pt[0] = P[h] + (x - R[h]) * F.s; pt[1] = P[h + 1] + (y - R[h + 1]) * F.s; pt[2] = P[h + 2] + (z - R[h + 2]) * F.s; return pt; }
    shift(F, x, y, z, q.c[i], q.w[i * 2], q.w[i * 2 + 1]); const on = q.on ? q.on[i] : 0; if (!on) return pt; const a = q.r[i * 3] * 3, b = q.r[i * 3 + 1] * 3, c = q.r[i * 3 + 2] * 3, u = q.rw[i * 3], v = q.rw[i * 3 + 1], w = q.rw[i * 3 + 2];
    for (let k = 0; k < 3; k++) { const h = k === 0 ? x : k === 1 ? y : z, m = P[a + k] * u + P[b + k] * v + P[c + k] * w + (h - R[a + k] * u - R[b + k] * v - R[c + k] * w) * F.s; pt[k] += (m - pt[k]) * on; } return pt;
  }
  /* ---------- the hairline, moved by hand ----------
     recipe hair.line: [the whole of it, left temple, right temple, the point in the middle], each -100 to 100 (twice that without limits), more = further back; hair.vol: flatter or fuller.
     The hair is slid over this person's own skull like a wig that stretches: fast at the crown, furthest at the edge, nothing behind the ears. So no gap opens behind an edge that is pulled
     down and nothing doubles where it is pushed back. The hairs painted on the skin slide with it (slidRoot). */
  const LT = 72, LP = 144, DEG = Math.PI / 180, FLATX = 230 * DEG, FLATY = 125 * DEG, AX = [0, Math.cos(20 * DEG), Math.sin(20 * DEG)], FX = [0, Math.sin(20 * DEG), -Math.cos(20 * DEG)], nought = [0, 0, 0, 0];
  const lineOf = r => { const h = r.dn.face16.hair || {}, q = Array.isArray(h.line) ? h.line : nought, v = h.vol || 0; return q[0] || q[1] || q[2] || q[3] || v ? { q, v: v < 0 ? v * .0045 : v * .006, id: q.join() + '/' + v } : null; };
  const slideAll = a => 1 - ss(62, 100, a), slideTem = a => ss(14, 46, a) * (1 - ss(66, 98, a)), slideAt = th => ss(0, 52 * DEG, th) * (1 - ss(84 * DEG, 118 * DEG, th)), mmOf = (v, back, fore) => v > 0 ? v * back / 100 : v * fore / 100;
  /* how far the edge goes at this angle from the front, in radians: her left is on the side of -x */
  const slideBy = (q, ph, R) => { const a = Math.abs(ph) / DEG, mm = mmOf(q[0], 24, 13) * slideAll(a) + mmOf(ph < 0 ? q[1] : q[2], 22, 11) * slideTem(a) - mmOf(q[3], 9, 7) * Math.exp(-((ph / DEG / 11) ** 2)); return -mm / 1000 / R; };
  /* the skull of this person seen from its middle: how far the skin is in every direction, and which place of the picture lies there */
  function skullOf(r, F) {
    const o = one, P = r.pos, C = F.C1.map((v, i) => v + F.O[i]), R = new Float32Array(LT * LP), V = new Int32Array(LT * LP).fill(-1); if (!o.skinT) { const q = [], I = o.idx; for (let t = 0; t < o.J.head; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (a < NH && b < NH && c < NH && !o.part[a] && !o.part[b] && !o.part[c]) q.push(t); } o.skinT = Uint32Array.from(q); } const I = o.idx, a3 = [0, 0, 0], t3 = [0, 0, 0], p3 = [0, 0, 0], A = new Float32Array(NH), B = new Float32Array(NH);
    for (let i = 0; i < NH; i++) { const x = P[i * 3] - C[0], y = P[i * 3 + 1] - C[1], z = P[i * 3 + 2] - C[2], l = Math.sqrt(x * x + y * y + z * z) || 1; A[i] = Math.acos(cl((y * AX[1] + z * AX[2]) / l, -1, 1)); B[i] = Math.atan2(x, y * FX[1] + z * FX[2]); }
    for (const T of o.skinT) {
      const i = I[T], j = I[T + 1], k = I[T + 2], lo = Math.min(A[i], A[j], A[k]), hi = Math.max(A[i], A[j], A[k]); let b0 = Math.min(B[i], B[j], B[k]), b1 = Math.max(B[i], B[j], B[k]); if (b1 - b0 > Math.PI) { b0 = -Math.PI; b1 = Math.PI; if (lo > .25) { if (Math.min(Math.abs(B[i]), Math.abs(B[j]), Math.abs(B[k])) < 2.6) continue; } } if (lo < .08) { b0 = -Math.PI; b1 = Math.PI; }
      const r0 = lo < .08 ? 0 : Math.max(0, Math.ceil(lo / Math.PI * LT - .5)), r1 = Math.min(LT - 1, Math.floor(hi / Math.PI * LT - .5)), c0 = Math.max(0, Math.ceil((b0 / (2 * Math.PI) + .5) * LP - .5)), c1 = Math.min(LP - 1, Math.floor((b1 / (2 * Math.PI) + .5) * LP - .5)); if (r1 < r0 || c1 < c0) continue;
      for (let c = 0; c < 3; c++) { a3[c] = P[j * 3 + c] - P[i * 3 + c]; t3[c] = P[k * 3 + c] - P[i * 3 + c]; p3[c] = C[c] - P[i * 3 + c]; }
      for (let v = r0; v <= r1; v++) for (let h = c0; h <= c1; h++) {
        const th = (v + .5) / LT * Math.PI, ph = ((h + .5) / LP - .5) * 2 * Math.PI, sn = Math.sin(th), cs = Math.cos(th), dx = sn * Math.sin(ph), dy = cs * AX[1] + sn * Math.cos(ph) * FX[1], dz = cs * AX[2] + sn * Math.cos(ph) * FX[2];
        const hx = dy * t3[2] - dz * t3[1], hy = dz * t3[0] - dx * t3[2], hz = dx * t3[1] - dy * t3[0], de = a3[0] * hx + a3[1] * hy + a3[2] * hz; if (Math.abs(de) < 1e-12) continue; const f = 1 / de, u = f * (p3[0] * hx + p3[1] * hy + p3[2] * hz); if (u < -.02 || u > 1.02) continue;
        const qx = p3[1] * a3[2] - p3[2] * a3[1], qy = p3[2] * a3[0] - p3[0] * a3[2], qz = p3[0] * a3[1] - p3[1] * a3[0], w = f * (dx * qx + dy * qy + dz * qz); if (w < -.02 || u + w > 1.02) continue; const l = f * (t3[0] * qx + t3[1] * qy + t3[2] * qz), m = v * LP + h; if (l < .02 || R[m] && l >= R[m]) continue; R[m] = l; V[m] = u > .5 ? j : w > .5 ? k : i;
      }
    }
    const full = Uint8Array.from(R, v => v > 0 ? 1 : 0); for (let pass = 0, left = 1; left && pass < 80; pass++) { left = 0; const now = full.slice(); for (let v = 0; v < LT; v++) for (let h = 0; h < LP; h++) { const m = v * LP + h; if (now[m]) continue; left++; let n = 0, t = 0; for (const k of [v ? m - LP : -1, v < LT - 1 ? m + LP : -1, v * LP + (h + 1) % LP, v * LP + (h + LP - 1) % LP]) if (k >= 0 && now[k]) { n++; t += R[k]; V[m] = V[k]; } if (n) { R[m] = t / n; full[m] = 1; } } }
    /* the skin laid flat by direction, for the painted hairs: x round the head, y down from the crown. Ears lie over it and are left out */
    const own = new Float32Array(NH * 2), T = [], K = { C, R, V, A, B, own, tris: null }; for (let i = 0; i < NH; i++) { own[i * 2] = B[i] / FLATX + .5; own[i * 2 + 1] = A[i] / FLATY; }
    const over = new Uint8Array(NH); for (let i = 0; i < NH; i++) { const x = P[i * 3] - C[0], y = P[i * 3 + 1] - C[1], z = P[i * 3 + 2] - C[2]; over[i] = Math.sqrt(x * x + y * y + z * z) > skinAt(K, A[i], B[i]) + .004 ? 1 : 0; }
    for (const t of o.skinT) { const i = I[t], j = I[t + 1], k = I[t + 2]; if (over[i] || over[j] || over[k] || Math.min(A[i], A[j], A[k]) < 4 * DEG || Math.max(A[i], A[j], A[k]) > 124 * DEG || Math.max(Math.abs(B[i]), Math.abs(B[j]), Math.abs(B[k])) > 114 * DEG) continue; T.push(i, j, k); } K.tris = Uint16Array.from(T); return K;
  }
  function skinAt(K, th, ph) { const v = cl(th / Math.PI * LT - .5, 0, LT - 1.001), u = ((ph / (2 * Math.PI) + .5) * LP - .5 + LP) % LP, a = Math.floor(v), b = Math.floor(u), c = (b + 1) % LP, f = v - a, g = u - b, k = a * LP; return (K.R[k + b] * (1 - g) + K.R[k + c] * g) * (1 - f) + (K.R[k + LP + b] * (1 - g) + K.R[k + LP + c] * g) * f; }
  /* one point of the hair, slid. P: where it lies, out: where it goes */
  function slid(K, L, x, y, z, out) {
    x -= K.C[0]; y -= K.C[1]; z -= K.C[2]; const l = Math.sqrt(x * x + y * y + z * z) || 1, a = y * AX[1] + z * AX[2], f = y * FX[1] + z * FX[2], th = Math.acos(cl(a / l, -1, 1)), ph = Math.atan2(x, f), s = slideAt(th), dl = s ? slideBy(L.q, ph, K.mid) * s : 0, fu = L.v ? L.v * (1 - ss(95 * DEG, 130 * DEG, th)) : 0; if (!dl && !fu) return false;
    const r0 = skinAt(K, th, ph), n = th + dl, r1 = dl ? skinAt(K, n, ph) : r0, h = l - r0, m = r1 + (h > 0 ? h * (1 + fu * (1 - ss(.05, .12, h))) : h), q = Math.sqrt(x * x + f * f) || 1e-6, sn = Math.sin(n) * m / q, ca = Math.cos(n) * m, fz = f * sn;
    out[0] = K.C[0] + x * sn; out[1] = K.C[1] + ca * AX[1] + fz * FX[1]; out[2] = K.C[2] + ca * AX[2] + fz * FX[2]; return true;
  }
  const skull = (r, F) => { const K = skullOf(r, F); let t = 0, n = 0; for (let h = 48; h < 97; h++) for (let v = 20; v < 34; v++) { t += K.R[v * LP + h]; n++; } K.mid = t / n; return K; };
  /* where the painted hairs of each point of the skin come from: found backwards, by halving. S: that place laid flat, W: the nearest point there */
  function sources(r, K, L) {
    const S = K.S || (K.S = new Float32Array(NH * 2)), W = K.W || (K.W = new Int32Array(NH)); S.set(K.own); K.moved = 0;
    for (let i = 0; i < NH; i++) { W[i] = i; const by = slideBy(L.q, K.B[i], K.mid), th = K.A[i]; if (!by || Math.abs(K.B[i]) > 1.8) continue; let lo = Math.max(0, th - .6), hi = Math.min(Math.PI, th + .6); for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (m + by * slideAt(m) < th) lo = m; else hi = m; } const t = (lo + hi) / 2; if (Math.abs(t - th) < 2e-4) continue;
      S[i * 2 + 1] = t / FLATY; K.moved++; W[i] = K.V[Math.round(cl(t / Math.PI * LT - .5, 0, LT - 1)) * LP + (Math.round((K.B[i] / (2 * Math.PI) + .5) * LP - .5) + LP) % LP]; } return K;
  }
  /* the picture of the roots, slid the same way: the skin's picture is cut in pieces just behind the hairline, so it is first laid flat by direction (no cuts) and taken back from there.
     Two pictures for everybody: whoever is being made uses them at once */
  let slidT = null, flatT = null, slidV = null, slidO = null, slidI = null;
  function slidRoot(r, F, p) {
    const L = lineOf(r); if (!L || !F.root || !r.styleRef) return F.root; const K = skullNow(r), size = 1024; sources(r, K, L); if (!K.moved) return F.root; const V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER; if (!slidT) { slidT = blank(size, false); flatT = blank(size, false); slidI = buffer(E, new Uint8Array(one.J.head * 2), gl.DYNAMIC_DRAW); slidV = buffer(V, K.S, gl.DYNAMIC_DRAW); slidO = buffer(V, K.own, gl.DYNAMIC_DRAW); }
    refill(slidV, 0, K.S); refill(slidO, 0, K.own); const T = K.tris, M = K.some || (K.some = new Uint16Array(T.length)); let n = 0; for (let t = 0; t < T.length; t += 3) if (K.W[T[t]] !== T[t] || K.W[T[t + 1]] !== T[t + 1] || K.W[T[t + 2]] !== T[t + 2] || K.S[T[t] * 2 + 1] !== K.own[T[t] * 2 + 1] || K.S[T[t + 1] * 2 + 1] !== K.own[T[t + 1] * 2 + 1] || K.S[T[t + 2] * 2 + 1] !== K.own[T[t + 2] * 2 + 1]) { M[n++] = T[t]; M[n++] = T[t + 1]; M[n++] = T[t + 2]; }
    const lay = (to, from, list, count, a, b) => { onto(to, size); gl.useProgram(p.slide.p); enableAttrs(p.slide.a.aQ, p.slide.a.aC); for (const [at, flat] of [[p.slide.a.aQ, a], [p.slide.a.aC, b]]) { gl.bindBuffer(V, flat || one.vb); if (flat) gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); else gl.vertexAttribPointer(at, 2, gl.UNSIGNED_SHORT, true, 48, 16); } gl.bindBuffer(E, slidI); gl.bufferSubData(E, 0, list.subarray(0, count));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from); gl.uniform1i(p.slide.u.uA, 0); for (const [x, y] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-1, -1], [1, 1], [0, 0]]) { gl.viewport(x, y, size, size); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); } gl.viewport(0, 0, size, size); };
    onto(flatT, size); gl.clearColor(0, 1, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); lay(flatT, F.root, T, T.length, slidO, null); onto(slidT, size); pass(p.copy, { uA: F.root }, () => {}); lay(slidT, flatT, M, n, null, slidV); return slidT;
  }
  const skullNow = (r, F) => { const k = r.skullOf; if (k && r.skullPos === r.posN && r.skullRef === r.styleRef) return k; r.skullPos = r.posN; r.skullRef = r.styleRef; return r.skullOf = skull(r, F || shifts(r, r.styleRef)); };

  const l3 = a => a.map(v => lin(cl(v / 255, 0, 1)));
  /* white hairs come by themselves with the years, at the pace of this person's own number; the recipe can only add to it */
  const greyOf = r => { const of = r.dn.face16, h = of.hair || {}, own = cl((h.grey || 0) / 100, 0, 1), from = 32 + (of.seed || 1) % 17; return Math.max(own, .92 * ss(from, from + 36, r.age ?? 30)); };
  function hairCol(r, s) {
    const of = r.dn.face16, h = of.hair || {}, L = s && s.J.look || {}, root = h.root ? l3(h.root) : L.root || [.0095, .0064, .005], tip = h.tip ? l3(h.tip) : L.tip || [.019, .012, .0084], grey = greyOf(r), white = [.42, .39, .34], bi = of.browCol, P = typeof PAGES16 !== 'undefined' && PAGES16.HAIRCOL, bc = bi >= 0 && P && P[bi] ? l3(P[bi].root) : root, turn = (c, g) => c.map((v, i) => v + (white[i] * .8 - v) * g);
    return r.colour = { root, tip, grey, white, a: L.a || [.02, .024, .045], b: L.b || [.42, .34, .22], cord: s && parts.styles[s.k] && parts.styles[s.k].nape ? turn(root, grey * .5) : L.cord || [.2, .15, .09], scalp: turn(root.map(v => v * .52 + .0004), grey * .45)      /* grey hairs stand among dark ones and shade the skin under them: the roots never go as pale as the hair */, brow: turn(bc.map(v => v * 1.15 + .001), grey * .55), beard: turn(root.map((v, i) => v * [1.25, 1.12, 1.05][i] + .001), Math.min(1, grey * 1.15)) }, api.tint && api.tint(r, r.colour), r.colour;
  }
  /* ---------- hair on the neck and the back ----------
     Under the ears a style hangs exactly as it hung on the head it was grown on, over that person's neck and back; on a thicker neck or a broader back a braid's end dipped in (29 Dec 2026). So the skin's
     distance from the middle of the body is laid out by height and direction, the deepest hair of every place is found, and the hair there moves outward by what is missing, the less the further off it hangs
     already. Together: a braid keeps its roundness and locks their order. Not on the slope of the shoulders, where a distance measured sideways says nothing. */
  const TY = 60, TA = 60, TSTEP = .01, TDEEP = .05, TMOST = .045;
  function trunkOf(r) {
    const o = one, P = r.pos, O2 = r.G.O[2], y0 = O2[1] + .035, R = new Float32Array(TY * TA), z0 = new Float32Array(TY).fill(9), z1 = new Float32Array(TY).fill(-9), zc = new Float32Array(TY), I = o.idx, far = .165 * Math.min(1.15, r.G.D ? r.G.D.H / 1.68 : 1), end = NH + o.nb;
    const skin = i => i < NH ? !o.part[i] : i < end, row = y => Math.floor((y0 - y) / TSTEP); for (let i = 0; i < end; i++) { if (!skin(i) || Math.abs(P[i * 3]) > .035) continue; const v = row(P[i * 3 + 1]); if (v < 0 || v >= TY) continue; const z = P[i * 3 + 2]; if (z < z0[v]) z0[v] = z; if (z > z1[v]) z1[v] = z; }
    let last = O2[2]; for (let v = 0; v < TY; v++) { if (z1[v] > z0[v] + .05) last = (z0[v] + z1[v]) / 2; zc[v] = last; } for (let k = 0; k < 6; k++) for (let v = 1; v < TY - 1; v++) zc[v] = zc[v] * .5 + (zc[v - 1] + zc[v + 1]) * .25;
    const put = (x, y, z) => { if (Math.abs(x) > far) return; const v = row(y); if (v < 0 || v >= TY) return; const d = z - zc[v], l = Math.sqrt(x * x + d * d), k = v * TA + Math.floor((Math.atan2(x, d) / (2 * Math.PI) + .5) * TA) % TA; if (l > R[k]) R[k] = l; };
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (!skin(a) || !skin(b) || !skin(c)) continue; const y = P[a * 3 + 1]; if (y > y0 + .02 || y < y0 - TY * TSTEP - .02) continue; for (const [u, v, w] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [.34, .33, .33]]) put(P[a * 3] * u + P[b * 3] * v + P[c * 3] * w, P[a * 3 + 1] * u + P[b * 3 + 1] * v + P[c * 3 + 1] * w, P[a * 3 + 2] * u + P[b * 3 + 2] * v + P[c * 3 + 2] * w); }
    for (let k = 0; k < 4; k++) { const Q = R.slice(); for (let v = 0; v < TY; v++) for (let a = 0; a < TA; a++) if (!Q[v * TA + a]) { let n = 0, s = 0; for (const q of [v ? (v - 1) * TA + a : -1, v < TY - 1 ? (v + 1) * TA + a : -1, v * TA + (a + 1) % TA, v * TA + (a + TA - 1) % TA]) if (q >= 0 && Q[q]) { n++; s += Q[q]; } if (n) R[v * TA + a] = s / n; } }
    const calm = new Float32Array(TY * TA); for (let v = 0; v < TY; v++) for (let a = 0; a < TA; a++) { const k = v * TA + a, up = R[Math.max(0, v - 1) * TA + a], dn = R[Math.min(TY - 1, v + 1) * TA + a], l = R[v * TA + (a + TA - 1) % TA], q = R[v * TA + (a + 1) % TA]; if (up && dn && l && q) calm[k] = 1 - ss(.9, 1.5, Math.max(Math.abs(dn - up) / (2 * TSTEP), Math.abs(q - l) / (4 * Math.PI / TA * R[k]))); }
    return { y0, zc, R, calm, push: new Float32Array(TY * TA) };
  }
  const tc = [0, 0, 0, 0, 0];   /* row, column, how far between, distance from the middle */
  function trunkAt(K, x, y, z) { const v = (K.y0 - y) / TSTEP - .5; if (v < 0 || v >= TY - 1) return false; const a = Math.floor(v), f = v - a, c = K.zc[a] * (1 - f) + K.zc[a + 1] * f, d = z - c, u = ((Math.atan2(x, d) / (2 * Math.PI) + .5) * TA - .5 + TA) % TA; tc[0] = a; tc[1] = f; tc[2] = Math.floor(u); tc[3] = u - tc[2]; tc[4] = Math.sqrt(x * x + d * d) || 1e-5; return true; }
  const trunkOn = T => { const k = tc[0] * TA, b = tc[2], c = (b + 1) % TA, f = tc[1], g = tc[3]; return (T[k + b] * (1 - g) + T[k + c] * g) * (1 - f) + (T[k + TA + b] * (1 - g) + T[k + TA + c] * g) * f; };
  /* room: what lies between skin and hair: a hair's breadth on the neck, a dress and a shirt from the collar down */
  function trunkPush(K, P, n) {
    const W = K.push; for (let i = 0; i < n; i++) { if (!trunkAt(K, P[i * 3], P[i * 3 + 1], P[i * 3 + 2])) continue; const s = trunkOn(K.R); if (!s) continue; const d = tc[4] - s, low = (tc[0] + tc[1]) * TSTEP, need = (.0035 + .008 * ss(.12, .17, low) - d) * trunkOn(K.calm); if (need <= 0 || d < -TDEEP) continue; const k = (tc[0] + (tc[1] > .5 ? 1 : 0)) * TA + (tc[2] + (tc[3] > .5 ? 1 : 0)) % TA; if (need > W[k]) W[k] = Math.min(TMOST, need); }
  }
  function trunkSoft(K) {
    let W = K.push; const big = W.slice(); for (let v = 0; v < TY; v++) for (let a = 0; a < TA; a++) { let m = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = v + i; if (q < 0 || q >= TY) continue; const x = W[q * TA + (a + j + TA) % TA]; if (x > m) m = x; } big[v * TA + a] = m; }
    W = big; for (let k = 0; k < 3; k++) { const Q = W.slice(); for (let v = 0; v < TY; v++) for (let a = 0; a < TA; a++) { const u = Math.max(0, v - 1), d = Math.min(TY - 1, v + 1); Q[v * TA + a] = W[v * TA + a] * .4 + (W[u * TA + a] + W[d * TA + a] + W[v * TA + (a + 1) % TA] + W[v * TA + (a + TA - 1) % TA]) * .15; } W = Q; } K.push = W;
  }
  function trunkMove(K, p, o) { if (!trunkAt(K, p[o], p[o + 1], p[o + 2])) return; const w = trunkOn(K.push) * ss(0, .035, (tc[0] + tc[1]) * TSTEP); if (w < 1e-5) return; const c = K.zc[tc[0]] * (1 - tc[1]) + K.zc[tc[0] + 1] * tc[1], k = 1 + w * (1 - ss(-w, .01 + 2.2 * w, tc[4] - trunkOn(K.R))) / tc[4]; p[o] *= k; p[o + 2] = c + (p[o + 2] - c) * k; }
  function wearHair(r, s, beard) {
    const t0 = performance.now(), F = shifts(r, s.ref), J = s.J, O0 = J.origin, nJ = { ...J }, e = { name: r.name, state: 1, J: nJ, near: null, far: null, model: null, made: true, style: s.k }, L = beard ? null : lineOf(r), K = L ? skullNow(r, F) : null, B = beard ? null : trunkOf(r); let lo = null, hi = null; const pos = {};
    for (const f of ['near', 'far']) if (s[f]) { const q = s[f], P = pos[f] = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) { layOn(r, s, q, F, i); if (K) slid(K, L, pt[0], pt[1], pt[2], pt); P[i * 3] = pt[0]; P[i * 3 + 1] = pt[1]; P[i * 3 + 2] = pt[2]; } if (B) trunkPush(B, P, q.n); }
    if (B) trunkSoft(B); for (const f in pos) { const P = pos[f], n = P.length; lo = lo || [1e9, 1e9, 1e9]; hi = hi || [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i += 3) { if (B) trunkMove(B, P, i); for (let c = 0; c < 3; c++) { const v = P[i + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } } }
    if (api.seeHair) api.seeHair({ r, s, pos, B, F });      /* for tests: where every hair point came to lie */
    const sz = hi.map((v, c) => Math.max(1e-4, v - lo[c])), at = p => { const q = move(F, [p[0] - O0[0], p[1] - O0[1], p[2] - O0[2]]); if (K) slid(K, L, q[0], q[1], q[2], q); return q; };
    for (const f of ['near', 'far']) if (s[f]) { const q = s[f], raw = s.b.slice(q.at, q.at + q.n * STR), D = new Uint16Array(raw.buffer), P = pos[f]; for (let i = 0; i < q.n; i++) for (let c = 0; c < 3; c++) D[i * 12 + c] = (P[i * 3 + c] - lo[c]) / sz[c] * 65535 + .5; e[f] = { n: q.n, ni: q.m, runs: J[f + 'Runs'] || [0, q.m], vb: buffer(gl.ARRAY_BUFFER, raw), ib: buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(s.b.buffer, q.at + q.n * STR, q.m * 2)) }; }
    nJ.box = [lo, hi]; nJ.origin = r.G.O[2]; nJ.origins = r.G.O.slice(0, 26); if (J.guides) { const g = nJ.guides = { ...J.guides, rest: J.guides.rest.slice() }; for (let i = 0; i < g.rest.length; i += 3) { const p = at([g.rest[i], g.rest[i + 1], g.rest[i + 2]]); if (B) trunkMove(B, p, 0); g.rest[i] = p[0]; g.rest[i + 1] = p[1]; g.rest[i + 2] = p[2]; } }
    if (J.coll) nJ.coll = J.coll.map(c => { const q = c.slice(), a = at([c[1], c[2], c[3]]); q[1] = a[0]; q[2] = a[1]; q[3] = a[2]; const b = at([c[4], c[5], c[6]]); q[4] = b[0]; q[5] = b[1]; q[6] = b[2]; return q; });
    e.lo = lo; e.sz = sz; e.O = nJ.origin; e.col = hairCol(r, s); if (s.pic) e.pic = s.pic; e.shade = null; if (beard) e.col = { ...e.col, a: e.col.a.map(v => v * .35), b: e.col.b.map(v => v * .35) };      /* short stiff hairs stand every way: no sheen runs along them, and black ones on brown skin went grey with it */ clock(beard ? 'beard' : 'hair', t0); return e;
  }

  /* where a style begins on the skin, as an angle from the crown: in the middle and at the temples (50 degrees round). Worked out once a style, on the head it was grown on */
  const EDGE = { line: 0, temL: -50 * DEG, temR: 50 * DEG };
  function edgesOf(s) {
    if (s.edge) return s.edge; const q = s.near, C = s.ref.C, B = { line: [], temL: [], temR: [] }; for (let i = 0; i < q.n; i++) { if ((s.b[q.at + i * STR + 15] << 24 >> 24) > -126) continue; const x = q.q[i * 3] - C[0], y = q.q[i * 3 + 1] - C[1], z = q.q[i * 3 + 2] - C[2], f = y * FX[1] + z * FX[2], ph = Math.atan2(x, f); for (const k in EDGE) if (Math.abs(ph - EDGE[k]) < 7 * DEG) B[k].push(Math.acos(cl((y * AX[1] + z * AX[2]) / Math.sqrt(x * x + y * y + z * z), -1, 1))); }
    const E = {}; for (const k in EDGE) { const l = B[k].sort((a, b) => a - b); E[k] = l.length > 20 ? cl(l[Math.floor((l.length - 1) * .96)], 40 * DEG, 88 * DEG) : 68 * DEG; } return s.edge = E;
  }
  /* the edge of the hair on screen, for the ring that pulls it: line, temL, temR */
  api.hairAt = function (dn, id, view, out) {
    const r = people.get(dn.uid), s = r && r.styleNow; out[2] = -1; if (!s || !r.pos || !r.G || EDGE[id] === undefined || !r.styleRef) return false; const K = skullNow(r), L = lineOf(r), ph = EDGE[id]; let th = edgesOf(s)[id]; if (L) th += slideBy(L.q, ph, K.mid) * slideAt(th); const R = skinAt(K, th, ph), sn = Math.sin(th) * R, ca = Math.cos(th) * R, f = sn * Math.cos(ph), A = r.at;
    return api.toScreen(dn, (K.C[0] + sn * Math.sin(ph) - A[0]) / A[3], (K.C[1] + ca * AX[1] + f * FX[1] - A[1]) / A[3], (K.C[2] + ca * AX[2] + f * FX[2] - A[2]) / A[3], view, out)[2] > 0;
  };
  /* while the hairline is being pulled: the hair itself at once, the skin under it ten times a second. The full pictures come when it is let go (show) */
  let kit = null;
  api.slide = function (dn, end) {
    if (end) { kit = null; return; } const r = people.get(dn.uid), e = r && r.e, h = r && r.hair, s = r && r.styleNow; if (!e || e.state !== 1 || !h || !h.near || !s || !r.pos) return; const t0 = performance.now(), q = s.near;
    if (!kit || kit.r !== r || kit.h !== h) { const F = shifts(r, s.ref), P = new Float32Array(q.n * 3), raw = s.b.slice(q.at, q.at + q.n * STR), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < q.n; i++) { layOn(r, s, q, F, i); for (let c = 0; c < 3; c++) { const v = P[i * 3 + c] = pt[c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } } for (let c = 0; c < 3; c++) { lo[c] -= .05; hi[c] += .05; }
      kit = { r, h, P, raw, D: new Uint16Array(raw.buffer), lo, sz: hi.map((v, c) => v - lo[c]), hi, K: skullNow(r), files: null, baked: 0 }; const k = kit; skinFiles(r).then(f => { k.files = f; }).catch(() => {}); clock('slideKit', t0); }
    const k = kit, P = k.P, D = k.D, L = lineOf(r), lo = k.lo, sz = k.sz; for (let i = 0, j = 0; i < q.n; i++, j += 3) { if (!L || !slid(k.K, L, P[j], P[j + 1], P[j + 2], pt)) { pt[0] = P[j]; pt[1] = P[j + 1]; pt[2] = P[j + 2]; } const o = i * 12; D[o] = (pt[0] - lo[0]) / sz[0] * 65535 + .5; D[o + 1] = (pt[1] - lo[1]) / sz[1] * 65535 + .5; D[o + 2] = (pt[2] - lo[2]) / sz[2] * 65535 + .5; }
    refill(h.near.vb, 0, k.raw); h.lo = lo; h.sz = sz; h.J.box = [lo, k.hi]; clock('slide', t0); const now = performance.now();
    if (k.files && now - k.baked > 100) { k.baked = now; const T = bake(r, k.files, small() ? 768 : 1024, true); for (const i of [0, 2]) { gl.deleteTexture(e.tex[i]); e.tex[i] = T[i]; } clock('slideSkin', now); }
  };
  /* for the tests: how far (mm) the hair near the skin stands off it, before and after it was slid: [middle, 98 of 100] each */
  api.slidGap = function (dn) {
    const r = people.get(dn.uid), s = r && r.styleNow, L = r && lineOf(r); if (!s || !L) return null; const q = s.near, F = shifts(r, s.ref), K = skullNow(r), a = [], b = [], hgt = (x, y, z) => { x -= K.C[0]; y -= K.C[1]; z -= K.C[2]; const l = Math.hypot(x, y, z), f = y * FX[1] + z * FX[2]; return l - skinAt(K, Math.acos(cl((y * AX[1] + z * AX[2]) / l, -1, 1)), Math.atan2(x, f)); }, o = [0, 0, 0];
    for (let i = 0; i < q.n; i++) { if ((s.b[q.at + i * STR + 15] << 24 >> 24) > -126) continue; layOn(r, s, q, F, i); const h = hgt(pt[0], pt[1], pt[2]); if (!slid(K, L, pt[0], pt[1], pt[2], o)) continue; a.push(Math.abs(h) * 1000); b.push(Math.abs(hgt(o[0], o[1], o[2]) - h) * 1000); } a.sort((x, y) => x - y); b.sort((x, y) => x - y); const f = l => [l[l.length >> 1], l[Math.floor(l.length * .98)]].map(v => +(v || 0).toFixed(3)); return { n: a.length, off: f(a), moved: f(b) };
  };

  /* for the tests: how many mm farther from the skin a hair starts here than on the head it was grown on (98 of 100 roots are nearer) */
  api.gap = function (dn, all) {
    const r = people.get(dn.uid), s = r && r.styleNow, q = s && s.near, o = one; if (!q || !r.pos || !r.hair) return 0; const F = shifts(r, s.ref), O = r.G.O[2], d = []; const near = (P, x, y, z, a) => { let m = 9; for (let i = 0; i < NH; i++) { if (o.part[i]) continue; const u = P[i * 3] - a[0] - x, v = P[i * 3 + 1] - a[1] - y, w = P[i * 3 + 2] - a[2] - z, k = u * u + v * v + w * w; if (k < m) m = k; } return Math.sqrt(m); }, no = [0, 0, 0];
    for (let i = 0, k = 0; i < q.n; i++) { if ((s.b[q.at + i * STR + 15] << 24 >> 24) > -126 || k++ % 23) continue; const x = q.q[i * 3], y = q.q[i * 3 + 1], z = q.q[i * 3 + 2]; if (y < .02) continue; const a = near(s.ref.P, x, y, z, no); if (a > .012) continue; const h = layOn(r, s, q, F, i); d.push(near(r.pos, h[0] - O[0], h[1] - O[1], h[2] - O[2], O) - a); } d.sort((a, b) => a - b); const at = f => d.length ? d[Math.floor((d.length - 1) * f)] * 1000 : 0; return all ? [.02, .1, .5, .9, .98, 1].map(at) : at(.98);
  };

  /* and how far hair near the skin has sunk (+, mm) or risen (-) along the skin's own direction, by how far out it was: [layer, middle, worst tenth] */
  api.depth = function (dn) {
    const r = people.get(dn.uid), s = r && r.styleNow, q = s && s.near; if (!q || !q.on) return null; const F = shifts(r, s.ref), O = r.G.O[2], out = [[], [], [], [], []], R = s.ref.P, N = new Int8Array(r.data);
    for (let i = 0; i < q.n; i += 7) { const j = q.r[i * 3] * 3, x = q.q[i * 3] - R[j], y = q.q[i * 3 + 1] - R[j + 1], z = q.q[i * 3 + 2] - R[j + 2], d = Math.hypot(x, y, z); if (!q.r[i * 3] || q.q[i * 3 + 1] < .1) continue; const k = Math.min(4, Math.floor(d / .004)), n = j / 3 * 16 + 12, nx = N[n] / 127, ny = N[n + 1] / 127, nz = N[n + 2] / 127, h = layOn(r, s, q, F, i); out[k].push(((x * nx + y * ny + z * nz) * F.s - ((h[0] - r.pos[j]) * nx + (h[1] - r.pos[j + 1]) * ny + (h[2] - r.pos[j + 2]) * nz)) * 1000); }
    return out.map((a, k) => { a.sort((x, y) => x - y); return [k * 4, a.length, +(a[a.length >> 1] || 0).toFixed(2), +(a[Math.floor(a.length * .9)] || 0).toFixed(2), +(a[Math.floor(a.length * .1)] || 0).toFixed(2)]; });
  };

  /* ---------- show: bring a person up to date; nothing changes on screen before it is whole ---------- */
  const EYE = [[[.0175, .0092, .0050], [.0520, .0225, .0088]], [[.030, .021, .0095], [.112, .062, .021]], [[.026, .030, .017], [.088, .086, .036]], [[.022, .034, .052], [.090, .128, .165]], [[.034, .038, .041], [.125, .132, .134]], [[.040, .020, .0065], [.150, .070, .0155]], [[.0105, .0062, .0042], [.0270, .0125, .0062]]];
  /* 10 and on: the eyes of one of our own people, as they are painted in (parts.json givers, in their order) */
  const eyeOf = i => { const g = i > 9 ? (maker().GIVERS || [])[i - 10] : null; return g && g.iris && !g.eyes0 ? g.iris : EYE[i | 0] || EYE[0]; }; api.eyeOf = eyeOf;
  api.show = function (dn, age, what) {
    const r = person(dn), all = !what || !r.e || r.e.state !== 1 || !r.of, w = all ? { points: 1, skin: 1, hair: 1, body: 1, ms: 0 } : what, call = ++r.call; api.name(dn); if (age != null) r.age = age; if (!grown(r.age)) return Promise.resolve(false);
    if (what && what.wear !== undefined) r.wear = what.wear; else if (what && what.hair) r.wear = null;
    return r.busy = (async () => {
      await load(); const v = dn._v, of = dn.face16, k = r.wear || of.hair && of.hair.style || 'tied-back', shape = w.points || w.body, bd = beardOf(r), F = w.skin || w.hair ? await skinFiles(r) : null, br = await browOf(browsOf(of)), st = w.hair || shape ? await style(k) : null, bs = (w.hair || shape) && bd && bd.file ? await style('beard:' + bd.id, bd) : null; if (call !== r.call) return false;
      const t0 = performance.now(), M = maker(); if (shape) setOff(r, w.ms); hairs(r, br); if (shape || !r.head) { if (!r.head) r.head = M.newHead(); M.build(of, faceAge(r), r.head); clock('build', t0); const t1 = performance.now(); if (w.body || !r.body) body(r, dn, r.age); clock('body', t1); const t2 = performance.now(); points(r); r.posN = (r.posN || 0) + 1; pack(r); eyes(r); clock('points', t2); } lashes(r);
      if (st) r.styleRef = st.ref; hairCol(r, st || r.styleNow); const dark = F && shade(r, F), T = F ? bake(r, F, api.sizeOf && api.sizeOf(r) || (small() ? 768 : 1024), false) : null, h = st ? wearHair(r, st) : null, b = bs ? wearHair(r, bs, true) : null; if (st) r.styleNow = st;
      if (call !== r.call) { if (T) for (const t of T) gl.deleteTexture(t); for (const q of [h, b]) if (q) lose(q); return false; }
      settle(r, shape, T, h, b, !!st || !!w.hair, dark); if (r.next) { r.glide = r.next; r.next = null; glideStep(r, performance.now()); } r.v = v; r.ab = ageBucket(r.age); r.late = lateOf(r); r.of = of; if (w.body) r.build = buildOf(dn, r.ab); api.builds++; clock('show', t0); return true;
    })().catch(x => { api.err = String(x && x.stack || x).slice(0, 400); r.fail = performance.now(); return false; });
  };
  const lose = h => { for (const f of ['near', 'far']) if (h[f]) { gl.deleteBuffer(h[f].vb); gl.deleteBuffer(h[f].ib); h[f] = null; } h.state = 0; };
  const fresh = (e, k, b) => { const i = e.gpu.indexOf(e[k]); if (i >= 0) { gl.deleteBuffer(e[k]); e.gpu.splice(i, 1); } e[k] = b; e.gpu.push(b); return b; };
  function settle(r, shape, T, h, bd, hairy, dark) {
    const o = one, J1 = o.J, e = r.e = slot(r.name), V = gl.ARRAY_BUFFER, G = r.G, A = r.at, k = r.size, new_ = e.state !== 1; if (r.cutBody !== r.G) { r.cutBody = r.G; e.cut = '#' + (r.cuts = (r.cuts || 0) + 1); }
    if (shape || new_) {
      const O = G.O.slice(0, 26), eye = r.eyeE[1], wr = [-1, 1].map(sg => { let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (const i of o.ring) { const x = r.pos[i * 3], z = r.pos[i * 3 + 2]; if (x * sg < 0) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } return { cx: 0, cz: 0, rx: (x1 - x0) / 2, rz: (z1 - z0) / 2 }; });
      const lid = r.eyeE.reduce((a, _, s) => a + cl(gape(r.pos, o.lids[s]) / (o.gape[s] * k), .6, 1.6), 0) / 2;
      e.J = { version: 1, made: 1, origins: O, head: J1.head, n: J1.all, farHead: J1.farHead, far: J1.farAll, eyes: r.eyeE, eyeIndices: J1.eyeN, morph: J1.morph.map((v, i) => v * k * (i ? 1 : lid)), fineMorph: J1.fineMorph.map((v, i) => v * k * (i ? 1 : lid)), dims: G.D, hands: { sex: r.dn.frame >= .5 ? 'm' : 'f', wr, ring: null, sk: null },
        eyeM: [eye[0], eye[1] - .0075 * k, eye[2] - .0145 * k, J1.eyeM[3] * k], lipM: [r.mouth[0] + J1.lipM[0] * k, r.mouth[1] + .002, r.mouth[2] - .012 * k, J1.lipM[3] * k] };
      e.vb = o.vb; e.ib = o.ib; e.fb = o.fb; if (new_ || !e.pb) { fresh(e, 'pb', buffer(V, new Uint8Array(r.data), gl.DYNAMIC_DRAW)); fresh(e, 'eyeV', buffer(V, r.eyeV, gl.DYNAMIC_DRAW)); } else { refill(e.pb, 0, new Uint8Array(r.data)); refill(e.eyeV, 0, r.eyeV); }
      e.face = { eyeV: e.eyeV, eyeI: o.eyeIB, eyeN: J1.eyeN, eyes: r.eyeE, fineV: null, fineI: null, fineN: 0, lashN: J1.lashN, head: new Float32Array(O[2]), fineMorph: e.J.fineMorph, iris: [new Float32Array(3), new Float32Array(3)], white: new Float32Array([.43, .375, .315]), tones: new Float32Array(6) };
      e.O = new Float32Array(78); /* a new list, not the old one written over: WEAR16 keeps the six joints between with the list it read, and a child who had grown hung its clothes on last year's bones (29 Dec 2026) */ O.forEach((q, i) => e.O.set(q, i * 3)); hands(e); r.ver = (r.ver || 0) + 1;
    }
    if (r.sentHairs !== r.hairsOf || new_ || !e.fineV) { r.sentHairs = r.hairsOf; fresh(e, 'fineV', buffer(V, r.lash, gl.DYNAMIC_DRAW)); fresh(e, 'fineI', buffer(gl.ELEMENT_ARRAY_BUFFER, r.lashI)); } else refill(e.fineV, 0, r.lash);
    e.face.fineV = e.fineV; e.face.fineI = e.fineI; e.face.fineN = r.lashI.length; if (dark && !shape && !new_) refill(e.pb, o.n * 16, r.k);
    const of = r.dn.face16, ey = of.eye || [0, 0], c = eyeOf(ey[0]), c2 = eyeOf(ey[1] ?? ey[0]); e.face.iris[0].set(c[0]); e.face.iris[1].set(c[1]); if (c2 === c) e.face.iris2 = null; else { const q = e.face.iris2 || (e.face.iris2 = [new Float32Array(3), new Float32Array(3)]); q[0].set(c2[0]); q[1].set(c2[1]); } if (api.eyed) api.eyed(r, e);
    if (T) { T.forEach((t, i) => { if (e.tex[i]) gl.deleteTexture(e.tex[i]); e.tex[i] = t; }); hands(e); }
    if (r.tone) skinWord(r, e);
    if (h) { const old = r.hair; if (typeof STRAND16 !== 'undefined') { if (old && old.state === 1) STRAND16.drop(r.name); STRAND16.sets.set(r.name, h); STRAND16.picture(); } r.hair = h; }
    if (hairy) { if (r.beard && r.beard !== bd) lose(r.beard); r.beard = bd; } const hc = r.colour; if (hc) { e.face.tones.set([.0070, .0050, .0041, hc.brow[0] * 1.15 + .001, hc.brow[1] * 1.15 + .0008, hc.brow[2] * 1.15 + .0005]); if (r.hair) r.hair.col = hc; if (r.beard) { const c = r.beard.col; c.root = hc.beard; c.tip = hc.beard.map((v, i) => v * .6 + hc.tip[i] * .5); c.grey = Math.min(1, hc.grey * 1.15); } }
    e.state = 1; e.used = performance.now();
  }
  /* the colour of the skin at the wrist, for her hands (055va) and whoever asks */
  const SUN = [.16, .27, .34]; function skinWord(r, e) { let sk = SUN.map((q, i) => srgb(r.tone[i] * Math.exp(-.45 * q * (r.sun || 0)))); if (api.word) sk = api.word(r, sk); e.J.hands.sk = sk; e.J.hands.ring = [0, 1].map(() => Array.from({ length: 12 }, () => sk)); e.J.tone = sk; }
  function hands(e) { if (e.hands) for (const l of e.hands.lod) { gl.deleteBuffer(l.vb); gl.deleteBuffer(l.ib); } e.hands = null; }

  /* ---------- from the face on screen to the new one: the points glide, they do not jump ---------- */
  function setOff(r, ms) {   /* before anything is worked out: where everything stands now */
    if (!(ms > 0) || !r.pos || !r.e || r.e.state !== 1 || !r.eyeE) { r.glide = null; return; } const n = one.n * 3, g = r.glider || (r.glider = { p: new Float32Array(n), now: new Float32Array(n), E: new Float32Array(8), e: [new Float32Array(4), new Float32Array(4)], t: 0, ms: 0 });
    g.p.set(r.glide ? g.now : r.pos); const E = r.glide ? g.e : r.eyeE; g.E.set(E[0], 0); g.E.set(E[1], 4); g.ms = ms; g.t = -1; r.glide = null; r.next = g;
  }
  function glideStep(r, now) {
    const g = r.glide, e = r.e; if (g.t < 0) g.t = now; const u0 = (now - g.t) / g.ms, u = u0 >= 1 ? 1 : ss(0, 1, u0), B = r.pos, P = g.now, f = r.f, n = one.n; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const k = i * 3 + c; f[i * 4 + c] = P[k] = g.p[k] + (B[k] - g.p[k]) * u; } pressed(r, 0, n);
    refill(e.pb, 0, r.bytes); for (let s = 0; s < 2; s++) for (let c = 0; c < 4; c++) g.e[s][c] = g.E[s * 4 + c] + (r.eyeE[s][c] - g.E[s * 4 + c]) * u; balls(r, g.e); refill(e.eyeV, 0, r.eyeV); r.pos = P; lashes(r); r.pos = B; refill(e.fineV, 0, r.lash); e.face.eyes = u >= 1 ? r.eyeE : g.e; if (u >= 1) r.glide = null;
  }
  const arrive = r => { if (r.glide) { r.glide.t = 0; r.glide.ms = 1; glideStep(r, 1e9); } };

  /* ---------- while a finger pulls ---------- */
  api.live = function (dn, grip) {
    const r = people.get(dn.uid), e = r && r.e; if (!e || e.state !== 1 || !r.pos || !grip) return; arrive(r); const H = r.head, A = r.at, P = r.pos, N = r.nor; let lo = NH, hi = 0;
    for (const list of [grip.idx, grip.ring || NONE]) for (let q = 0; q < list.length; q++) { const i = list[q]; P[i * 3] = H.P[i * 3] * A[3] + A[0]; P[i * 3 + 1] = H.P[i * 3 + 1] * A[3] + A[1]; P[i * 3 + 2] = H.P[i * 3 + 2] * A[3] + A[2]; if (H.N) for (let c = 0; c < 3; c++) N[i * 3 + c] = H.N[i * 4 + c]; put(r, i, i + 1); if (i < lo) lo = i; if (i > hi) hi = i; }
    if (hi >= lo) refill(e.pb, lo * 16, new Uint8Array(r.data, lo * 16, (hi - lo + 1) * 16)); eyes(r); refill(e.eyeV, 0, r.eyeV); lashes(r); refill(e.fineV, 0, r.lash);
  };
  /* the tone while the finger is still down: a small picture without its smaller copies */
  let files = null;
  api.tone = function (dn, m, b) { const r = people.get(dn.uid), e = r && r.e; if (!e || e.state !== 1) return; if (!files) { skinFiles(r).then(f => { files = f; files.of = r; }).catch(() => {}); return; } if (files.of !== r) { files = null; return; } const T = bake(r, files, 512, true, toneOf(m, b)); for (const i of [0, 2]) { gl.deleteTexture(e.tex[i]); e.tex[i] = T[i]; } skinWord(r, e); if (e.hands) e.hands.sk = e.J.hands.sk; };
  api.toScreen = function (dn, x, y, z, view, out) {
    const r = people.get(dn.uid); if (!r || !r.G) return out; const A = r.at, O = r.G.O[2], B = r.bone, a = x * A[3] + A[0] - O[0], b = y * A[3] + A[1] - O[1], c = z * A[3] + A[2] - O[2], X = B[0] * a + B[4] * b + B[8] * c + B[12], Y = B[1] * a + B[5] * b + B[9] * c + B[13], Z = B[2] * a + B[6] * b + B[10] * c + B[14], V = view.vp, w = V[3] * X + V[7] * Y + V[11] * Z + V[15];
    out[0] = view.x + ((V[0] * X + V[4] * Y + V[8] * Z + V[12]) / w * .5 + .5) * view.w; out[1] = view.y + (.5 - (V[1] * X + V[5] * Y + V[9] * Z + V[13]) / w * .5) * view.h; out[2] = w; return out;
  };
  /* how high the eyes of this person are now, standing on the ground (m), for whoever looks them in the face; 0 while nobody is drawn */
  api.eyesUp = function (dn) { const r = people.get(dn.uid), h = r && r.head, e = h && h.eyes; if (!e || !r.G || !r.drawn) return 0; const A = r.at, O = r.G.O[2], B = r.bone, a = (e[0][0] + e[1][0]) / 2 * A[3] + A[0] - O[0], b = (e[0][1] + e[1][1]) / 2 * A[3] + A[1] - O[1], c = (e[0][2] + e[1][2]) / 2 * A[3] + A[2] - O[2]; return B[1] * a + B[5] * b + B[9] * c + B[13]; };
  /* the skin below the neck, for whoever cuts clothes to it (GARB16, 055zzz7d): the same form as its own modelBody gives */
  let cutI = null;
  api.bodyOf = function (name) {
    const r = byName(name), o = one; if (!r || !r.pos || !r.G) return null; const J = o.J; if (!cutI) { const at = new Int32Array(o.n).fill(-1), T = new Int32Array(J.all - J.head), v = []; for (let i = J.head; i < J.all; i++) { const k = o.idx[i]; if (at[k] < 0) { at[k] = v.length; v.push(k); } T[i - J.head] = at[k]; } cutI = { T, v: Uint16Array.from(v) }; }
    const n = cutI.v.length, P = new Float32Array(n * 3), JJ = new Uint8Array(n * 4), W = new Uint8Array(n * 4), O = new Float32Array(78); for (let m = 0; m < n; m++) { const i = cutI.v[m]; for (let k = 0; k < 3; k++) P[m * 3 + k] = r.pos[i * 3 + k]; for (let k = 0; k < 4; k++) { JJ[m * 4 + k] = o.fix[i * 32 + 4 + k]; W[m * 4 + k] = o.fix[i * 32 + 8 + k]; } }
    for (let i = 0; i < 26; i++) for (let c = 0; c < 3; c++) O[i * 3 + c] = r.G.O[i][c]; const ty = O[40] - .035; let best = 1e9, spot = null; for (let m = 0; m < n; m++) { const i = cutI.v[m], dx = Math.abs(P[m * 3]) - .03, dy = P[m * 3 + 1] - ty, d = dx * dx + dy * dy + (P[m * 3 + 2] < O[41] ? 0 : .2); if (d < best) { best = d; const b = i * 32; spot = [(o.fix[b] + o.fix[b + 1] * 256) / 65535, (o.fix[b + 2] + o.fix[b + 3] * 256) / 65535]; } }
    return { spot: r.dn.cann ? null : spot      /* the Pale: their own skin is laid over the painted linen (055zzzzzzze), nothing to hide */, P, J: JJ, W, T: cutI.T, n, O, K: (O[7] + .22) / 1.75 };
  };
  /* PEOPLE16's draw: places, normals and shade are this person's own, the rest is everybody's */
  api.bind = function (a, e) { gl.bindBuffer(gl.ARRAY_BUFFER, e.pb); gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 16, 12); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, 4, one.n * 16); };

  /* ---------- in the world ---------- */
  if (typeof PEOPLE16 !== 'undefined') {
    const has = PEOPLE16.own.has; PEOPLE16.own.has = function (n) { return has.call(this, n) || typeof n === 'string' && n.startsWith('made:'); };
    const take0 = PEOPLE16.take, drop0 = PEOPLE16.drop; PEOPLE16.take = function (dn, name, dist) { shown = null; const made = typeof name === 'string' && name.startsWith('made:'); if (made) stir(person(dn), dist); const e = take0.apply(this, arguments); if (made && people.has(dn.uid)) { const m = people.get(dn.uid).e; if (m) m.own = typeof FAM !== 'undefined' && dn === FAM.dna; } if (made && e) shown = people.get(dn.uid); return e; }; PEOPLE16.drop = function () { shown = null; return drop0.apply(this, arguments); };
    /* what the face does while the creator is open */
    const read0 = LS.read; LS.read = function (f, d, talk, now) { const q = api.pose; if (!q || !d || !d.face16 || !people.has(d.uid)) return read0.apply(this, arguments); read0.call(this, f, d, talk || q.talk, now); if (q.lx != null) f.gx = q.lx; if (q.ly != null) f.gy = q.ly; if (q.lid != null) f.lid = q.lid; if (q.smile != null) f.smile = q.smile; if (q.brow != null) f.brow = q.brow; if (q.still) f.jaw = f.pucker = 0; return f; };
  }
  /* another hairstyle for someone made: written in the recipe, then fitted (HAIRSET16, 055zzz7e, does it for the rest) */
  if (typeof HAIRSET16 !== 'undefined') { const d0 = HAIRSET16.dress, o0 = HAIRSET16.of; HAIRSET16.dress = function (who, style) { if (!who || typeof who !== 'object' || !who.face16) return d0.apply(this, arguments); who.face16 = { ...who.face16, hair: { ...who.face16.hair, style: parts && parts.styles[style] ? style : 'tied-back' } }; api.show(who, null, { hair: 1 }); return who.face16.hair.style; }; HAIRSET16.of = function (who) { return who && typeof who === 'object' && who.face16 ? who.face16.hair && who.face16.hair.style || null : o0.apply(this, arguments); }; }
  /* a beard is a second head of hair of the same person: it lies on the jaw and goes with it */
  let shown = null; const bo = { sim: false, wet: 0, dirt: 0, t: 0, hat: null, face: null };
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    const r = shown; shown = null; if (!r || !r.beard || r.beard.state !== 1 || r.dn !== dn || typeof STRAND16 === 'undefined' || !STRAND16.on() || !STRAND16.pictured()) return;
    try { if (!r.beardState) r.beardState = { st: null }; bo.t = performance.now() / 1000; bo.face = PEOPLE16.look; STRAND16.draw(r.beard, r.beardState, HU.bones, r.e.J.origins, y, L || {}, bo); PEOPLEHAIR16.handBack(dn, age, ok, eff); } catch (x) { api.err = 'beard ' + String(x && x.stack || x).slice(0, 300); r.beard.state = -1; }
  }, { id: 'drawHumanMesh@made16beard', owner: 'claudeA', order: 900012 });
  /* what the body is made of, as one word: fat or thin in twentieths, so hunger does not rebuild it every hour */
  const SHAPED = new Set(['bp', 'bw', 'bf', 'rf', 'rm', 'fatMap', 'musMap']); const NOT = new Set(['uid', '_v', 'castId', 'gen', 'born']); function buildOf(dn, ab) { let k = ab + ''; for (const q in dn) { const v = dn[q]; if (typeof v === 'number') { if (!NOT.has(q)) k += ',' + q + Math.round(v * 20); } else if (SHAPED.has(q) && v) k += q + JSON.stringify(v); } return k; }
  /* near enough to be seen soon, and not the person the recipe says any more: made again, quietly */
  function stir(r, dist) { if (r.busy && r.running || dist > NEAR || r.fail && performance.now() - r.fail < 20000) return; const dn = r.dn, e = r.e, ok = e && e.state === 1 && r.of; if (ok && r.held) return; const ab = ageBucket(r.age), old = !ok || r.of !== dn.face16 || r.ab !== ab || (r.late || 0) !== lateOf(r); if (!old && r.v === dn._v) return; if (!old && r.build === buildOf(dn, ab)) { r.v = dn._v; return; }   /* other clothes, not another body */
    r.running = true; api.show(dn, r.age, old ? null : { body: 1 }).finally(() => { r.running = false; }); }
  HH.on('drawHumanMesh:before', function (dn, age) { if (!dn || !dn.face16) return; const r = people.get(dn.uid); if (!r) return; if (age != null) r.age = age; if (r.glide && r.e && r.e.state === 1) glideStep(r, performance.now()); }, { id: 'drawHumanMesh@made16', owner: 'claudeA', order: 899990 });
  HH.on('drawHumanMesh:after', function (dn) { if (!dn || !dn.face16) return; const r = people.get(dn.uid); if (r) { for (let i = 0; i < 16; i++) r.bone[i] = HU.bones[32 + i]; r.drawn++; } }, { id: 'drawHumanMesh@made16after', owner: 'claudeA', order: 899991 });
  if (typeof window !== 'undefined') window.MADEDRAW16 = api; return api;
})();
