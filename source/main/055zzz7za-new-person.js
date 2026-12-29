/* NEWPERSON16: a new character out of a short description, in minutes.
   What: make(q) turns a few plain words (whose people, woman or man, how old, and whatever is wanted of face, skin, eyes, hair and body) into the genes of a person: the
   same ones the character creator writes (MADE16, BODYPARTS16, FEATURES16, PAGES16), so whoever is made here stands on our own realistic heads, skins, hair and bodies like
   everybody new. What is left out is drawn by chance out of what that people looks like, from the number `seed`, and comes out the same every time. CAST is the list of those made
   so far; each stands beside the named people of the story (CAST_SPEC112), and spawn() puts one on the ground.
   Why: Jessie, 28 Dec 2026: "It should be so that everything is basically customizable and so that if another agent is making a new character, it's like easy and it takes minutes."
   How to use it: docs/NEW-CHARACTER.md. The list is written by tools/creator/new.cjs, never by hand: one line a person, and their number stays theirs.
   Rules it keeps: no word is guessed (a wrong one stops with the words there are); the Keilan only browns; no beard and no chosen body under 18; nobody under 16 has a made face.
   Cost: nothing in play. The lines are read once at the start. Owner claude1. */
const NEWPERSON16 = (() => {
  const CAST = {
/*CAST*/
/*END*/
  };
  const api = { CAST, err: null }, P9 = ['brows', 'eyes', 'nose', 'mouth', 'jaw', 'chin', 'cheeks', 'ears', 'forehead'], clamp = (v, a, b) => v < a ? a : v > b ? b : v, low = s => String(s).trim().toLowerCase();
  const stop = (what, got, L) => { throw new Error(`${what}: "${typeof got === 'string' ? got : JSON.stringify(got)}" is not known here. There is: ${L.join(' | ')}`); };
  const num = (what, v, a, b) => { const n = Number(v); if (!Number.isFinite(n) || n < a || n > b) throw new Error(`${what}: a number from ${a} to ${b}, not ${JSON.stringify(v)}`); return n; };
  const only = (what, o, L) => { for (const k in o || {}) if (!L.includes(k)) stop(what, k, L); };
  /* the two peoples whose looks have been researched and drawn (055zzz7w). Anybody else's features can be picked part by part */
  const PEOPLE = { keilan: 'keilan', originals: 'keilan', original: 'keilan', castilian: 'castilian', castilians: 'castilian' }, KEY = { keilan: 'keilan', castilian: 'settler' };
  /* the words there are, for the tool, for the guide and for anybody who asks */
  api.words = () => {
    const P = PAGES16, st = Object.keys(MADE16.J.styles), beards = ((MADEDRAW16.parts() || {}).beards || []).map(b => b.id);
    return { people: ['keilan', 'castilian'], skin: P.DEPTH.map(q => q[1]), tint: P.UNDER.map(q => q[1]), eyes: P.EYEWORD.slice(), hairColour: P.HAIRCOL.map(c => c.word), hair: st.map(k => [k, P.styleOf(k).name]), beard: ['none', ...beards], face: P9.concat('shape', 'head'), givers: MADE16.GIVERS.map(g => g.id), pull: MADE16.KEYS.map(k => { const s = MADE16.SHAPES[k]; return [k, s.less, s.more, s.min, s.max]; }), parts: [...BODYPARTS16.ORDER, 'bust'], bodies: BODYPARTS16.ALL.map(b => b.id), shape: BODYFORM16.LIST.map(f => [f.k, f.less, f.more]) };
  };
  const middle = (T, i) => { const a = i ? T[i - 1][0] : 0, b = Math.min(T[i][0], T === PAGES16.DEPTH ? 1300 : 100); return (a + b) / 2; };
  const hairNo = w => { const L = PAGES16.HAIRCOL, i = L.findIndex(c => c.word === low(w)); if (i < 0) stop('colour of hair', w, L.map(c => c.word)); return i; };
  const eyeNo = w => { const g = /^of (g\d+)$/.exec(low(w)); if (g) { const n = MADE16.GIVERS.findIndex(q => q.id === g[1]); if (n < 0) stop('eyes of', g[1], MADE16.GIVERS.map(q => q.id)); return 10 + n; } const i = PAGES16.EYEWORD.indexOf(low(w)); if (i < 0) stop('eyes', w, [...PAGES16.EYEWORD, 'of g01 and so on']); return i; };
  const styleId = w => { const S = MADE16.J.styles, L = Object.keys(S), k = L.includes(w) ? w : L.find(q => low(PAGES16.styleOf(q).name) === low(w)); if (!k) stop('hairstyle', w, L.map(q => `${q} (${PAGES16.styleOf(q).name})`)); return k; };

  /* q: see docs/NEW-CHARACTER.md. Needs the files of the creator: await NEWPERSON16.ready() first. Gives the whole person: { id, name, sex, age, people, dna } */
  api.ready = async () => { await MADEDRAW16.load(); await BODYPARTS16.need(); return MADE16.ready && BODYPARTS16.ready; };
  api.make = q => {
    only('the person', q, ['id', 'name', 'sex', 'age', 'people', 'seed', 'face', 'pull', 'skin', 'eyes', 'brows', 'hair', 'beard', 'body', 'voice', 'walk', 'dna', 'note']);
    const id = low(q.id || ''); if (!/^[a-z0-9]+([.-][a-z0-9]+)*$/.test(id)) throw new Error('id: small letters and dashes, like "orig.somebody-dune"'); if (!q.name) throw new Error('name: everybody has one, and new names wait for Jessie\'s yes');
    const sex = { f: 'f', m: 'm', woman: 'f', man: 'm', female: 'f', male: 'm' }[low(q.sex)]; if (!sex) stop('sex', q.sex, ['f', 'm']); const people = PEOPLE[low(q.people)]; if (!people) stop('people', q.people, Object.keys(PEOPLE)); const age = num('age', q.age, 16, 99), adult = age >= 18, keilan = people === 'keilan';
    const F = FEATURES16, seed = q.seed != null ? num('seed', q.seed, 1, 4294967295) >>> 0 : F.seedOf('person:' + id) || 1, d = castDNA112('made.' + id, sex, null); delete d._v; d.sex = sex; d.frame = sex === 'f' ? .12 : .88; d.uid = 0;
    /* the face: by chance, then what was picked, then what was pulled */
    let r = MADE16.random({ people: KEY[people], sex, seed, age }); const f = q.face || {}, ids = MADE16.GIVERS.map(g => g.id); only('face', f, P9.concat('shape', 'head'));
    for (const k of ['head', 'shape', ...P9]) if (f[k]) { if (!ids.includes(f[k])) stop('face.' + k, f[k], ids); r = MADE16.pick(r, k === 'shape' ? 'face' : k, f[k]); }
    if (q.pull) { r.sh = Object.assign({}, r.sh); for (const k in q.pull) { const s = MADE16.SHAPES[k]; if (!s) stop('pull', k, MADE16.KEYS); const v = q.pull[k], one = x => Math.round(num('pull ' + k, x, s.min, s.max)); r.sh[k] = Array.isArray(v) ? [one(v[0]), one(v[1])] : one(v); } }
    /* colours */
    const sk = r.skin, s = q.skin; if (s != null) {
      const o = typeof s === 'string' ? { colour: s } : Array.isArray(s) ? { depth: s[0], tint: s[1] } : s, P = PAGES16; only('skin', o, ['colour', 'depth', 'tint', 'freckles', 'sun', 'moles', 'lips', 'tired', 'lines', 'marks', 'scar', 'mole']);
      if (o.colour) { const [a, b] = low(o.colour).split(/\s*,\s*/), i = P.DEPTH.findIndex(x => x[1] === a); if (i < 0) stop('skin', a, P.DEPTH.map(x => x[1])); sk.m = middle(P.DEPTH, i); if (b) { const j = P.UNDER.findIndex(x => x[1] === b); if (j < 0) stop('skin, tint', b, P.UNDER.map(x => x[1])); sk.b = middle(P.UNDER, j); } }
      if (o.depth != null) sk.m = num('skin depth', o.depth, 100, 1300); if (o.tint != null) sk.b = num('skin tint', o.tint, 0, 100); for (const [k, g, a, b] of [['freckles', 'fr', 0, 100], ['sun', 'su', 0, 100], ['moles', 'mo', 0, 6], ['lips', 'lip', -50, 50], ['tired', 'tired', 0, 100], ['lines', 'ln', 0, 100], ['marks', 'ss', 0, 100], ['scar', 'sc', 0, 5], ['mole', 'bm', 0, 6]]) if (o[k] != null) sk[g] = Math.round(num('skin ' + k, o[k], a, b)); }
    if (keilan && sk.m < 600) throw new Error('skin: the Keilan are brown, from "light brown" on (depth 600 to 1300)'); sk.m = Math.round(sk.m); sk.b = Math.round(sk.b);
    if (q.eyes != null) { const e = (Array.isArray(q.eyes) ? q.eyes : [q.eyes]).map(eyeNo); r.eye = [e[0], e[1] ?? e[0]]; } if (keilan && r.eye.some(e => e === 3 || e === 4)) throw new Error('eyes: no blue or grey among the Keilan');
    const h = typeof q.hair === 'string' ? { style: q.hair } : q.hair || {}; only('hair', h, ['style', 'colour', 'sun', 'grey', 'line', 'full']); if (h.style) r.hair.style = styleId(h.style);
    if (h.colour || h.sun != null) { const i = h.colour ? hairNo(h.colour) : PAGES16.hairIs(r.hair)[0], c = PAGES16.hairOf(i, h.sun != null ? num('hair sun', h.sun, 0, 100) : 0); r.hair.root = c.root; r.hair.tip = c.tip; } if (h.grey != null) r.hair.grey = Math.round(num('hair grey', h.grey, 0, 100));
    if (h.line != null) { const l = (Array.isArray(h.line) ? h.line : [h.line]).map(v => Math.round(num('hair line', v, -100, 100))); r.hair.line = [0, 1, 2, 3].map(i => l[i] || 0); } if (h.full != null) r.hair.vol = Math.round(num('hair full', h.full, -100, 100));
    if (q.brows != null) r.browCol = low(q.brows) === 'as the hair' ? -1 : hairNo(q.brows);
    if (q.beard != null) { const b = typeof q.beard === 'string' ? { style: q.beard } : q.beard, L = ['none', ...((MADEDRAW16.parts() || {}).beards || []).map(x => x.id)]; only('beard', b, ['style', 'length']); if (!L.includes(b.style)) stop('beard', b.style, L); if (b.style === 'none') delete r.beard; else { if (!adult) throw new Error('beard: nobody under 18 has one'); r.beard = { style: b.style }; if (b.length != null) r.beard.len = Math.round(num('beard length', b.length, 0, 100)); } }
    r = MADE16.mend(r);
    /* the body: a mix out of our finished bodies, or one of them, or part by part; and the sliders */
    F.outfit(d, people); F.body(d, people, sex, seed); const b = q.body || {}, B = BODYPARTS16; only('body', b, ['whole', 'parts', 'width', 'fat', 'muscle', 'arms', 'legs', 'height', 'weight', 'fitness', 'starved', 'shoulders', 'bust', 'hips', 'shape']); if (!adult) { if (q.body) throw new Error('body: chosen from 18 on'); B.plain(d); }
    const body = (w, v) => { const x = /^b?\d+$/.test(v) ? 'b' + String(v).replace(/^b/, '').padStart(2, '0') : v; if (!B.ALL.some(a => a.id === x)) stop(w, v, B.ALL.map(a => a.id)); return x; }, part = (w, k, L = B.ORDER) => { if (!L.includes(k)) stop(w, k, L); return k; };
    if (b.whole) B.whole(d, body('body.whole', b.whole)); for (const k in b.parts || {}) B.take(d, part('body.parts', k, [...B.ORDER, 'bust']), body('body.parts.' + k, b.parts[k])); for (const w of ['width', 'fat', 'muscle']) for (const k in b[w] || {}) B.slider(d, part('body.' + w, k), w, num(`body.${w}.${k}`, b[w][k], 0, 100) / 100);
    for (const [k, g] of [['weight', ['fat', 'baseFat']], ['fitness', ['fit', 'baseFit']], ['height', ['height']], ['legs', ['legs']], ['arms', ['al']], ['starved', ['starve1']], ['shoulders', ['shoulders']], ['bust', ['chest']], ['hips', ['hips']]]) if (b[k] != null) for (const x of g) d[x] = num('body.' + k, b[k], 0, 100) / 100;
    for (const k in b.shape || {}) { if (!BODYFORM16.BY.has(k)) stop('body.shape', k, [...BODYFORM16.BY.keys()]); BODYFORM16.set(d, k, num('body.shape.' + k, b.shape[k], -100, 100)); }
    /* the old genes that stand nearest, for far away and for an older game */
    d.face16 = r; if (!r.beard) d.beard = 'none'; MADE16.shapesToGenes(r, d); PAGES16.genes(r, d); if (q.voice) d.voice16 = q.voice; if (q.walk) d.walk = q.walk; Object.assign(d, q.dna || {}); delete d.uid; delete d.castId; d._v = 1;
    return { id, name: String(q.name), sex, age, people, dna: JSON.parse(JSON.stringify(d)) };
  };

  /* ---------- those who are made: beside the people of the story ---------- */
  api.add = p => { CAST[p.id] = p; if (typeof CAST_SPEC112 !== 'undefined') CAST_SPEC112[p.id] = { name: p.name, sex: p.sex, age: p.age, dna: p.dna }; return p.id; };
  for (const id in CAST) try { api.add(CAST[id]); } catch (e) { api.err = String(e && e.message || e); }
  /* one of them on the ground at x, y, z: a villager like any other, with this name, age and look. Nobody twice: whoever is already here is given back */
  api.spawn = (id, x, y, z) => { const p = CAST[id]; if (!p) stop('nobody called', id, Object.keys(CAST)); const was = ents.find(e => e.v && e.v.castId112 === id && !e.dead); if (was) return was; const e = spawnMob('villager', x, y, z); initVillager(e); Object.assign(e.v, { name: p.name, sex: p.sex, age: p.age, castId112: id, native63: p.people === 'keilan' }); e.v.dna = castDNA112(id, p.sex, e.v.dna); return e; };
  try { window.NEWPERSON16 = api; } catch (_) {} return api;
})();
