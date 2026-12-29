/* The heirs' own faces, part 1: every heir is a person of their own (HEIRFACE16).
   Jessie, 25 Dec 2026: "Create a create a character for the heirs time that allows for the player to reuse the hair styles, and
   facial features of all models in the game, interchangeably." Before anybody can be given a face, the heir has to be allowed to have one.

   What was wrong. The founder is Mateo Arnal, and his body, face and voice belong to whoever carries his marks: FAM.castId112
   'pc.founder' and FAM.trueName112. Taking over as a child (switchTo, 005) never put them down. ALVARO_KEEP (055ztb) looks after
   those marks once a second, found an unmarked body under them and wrote dna.castId 'pc.founder' on the heir. From then on a
   daughter of eighteen was drawn as her father, spoke with his voice, and 055zs wrote his numbers (height, frame, brow, jaw, skin, hair)
   over her own, for good, in the save.

   What this does
   - After switchTo the marks go to the person who is played now: none for a child, theirs for somebody of the cast, his only when it
     really is him (Creative's "Play as Álvaro, the founder").
   - The words for a woman or a man follow the person: dna.sex and FAM.sex are written together, so a son is no longer greeted as Doña
     (043 cv5Me reads dna.sex and took a missing one for a woman). A new game starts without the last heir's.
   - Old saves are mended when they load, once: an heir (or an heir who has since become a villager) who carries the founder's marks loses
     them, and every number that is still his is given back from the parents, by the same seeded mix that drew the child at birth
     (LIN119, 043). What the player changed since then stays. Hair style, build and beard at birth were not kept anywhere: those three
     are drawn again from the person's own number, and always come out the same.
   Needs nothing of the creator: works alone. Adds nothing to a save but dna.sex and FAM.sex, and takes two wrong marks out.
   Research: none needed; this is a repair. Test: tests/heir-roads.cjs stamp. */
const HEIRFACE16 = (() => {
  const F = 'pc.founder', api = { settled: 0, mended: 0, err: null, last: null };
  const fail = (where, e) => { api.err = where + ': ' + (e && e.message || e); try { logErr(api.err, 'heirsface16'); } catch (_) {} };
  const spec = () => (typeof CAST_SPEC112 !== 'undefined' && CAST_SPEC112[F]) || {};

  /* ---------- who is really the founder ---------- */
  const born = d => !!(d && (Array.isArray(d.parents) && d.parents.length || d.lin119 && Array.isArray(d.lin119.src) && d.lin119.src.length));
  const hisName = n => { const s = spec(), w = String(n || ''); return !!w && [s.name, s.title, s.trueName].includes(w); };
  /* he came by ship: he has no parents on the island, and nobody else carries his name. Creative may choose to be him (asFounder16) */
  const him = (d, name) => !!d && (!!d.asFounder16 || !born(d) && hisName(name));

  /* ---------- the person's own numbers again ---------- */
  let his = null; /* every number 055zs gives his body */
  const hisNumbers = () => { if (!his) { his = ALVARO.apply({ castId: F, hair: {} }); for (const k of ['castId', 'alvaroHeroV', '_v', 'hair', 'beard']) delete his[k]; } return his; };
  const same = (a, b) => Array.isArray(b) ? Array.isArray(a) && b.every((v, i) => Math.abs(v - a[i]) < 1e-6) : typeof b === 'number' ? typeof a === 'number' && Math.abs(a - b) < 1e-6 : a === b;
  /* randomDNA draws from Math.random: lend it the person's own numbers for that one call, so the same save is always mended the same way */
  function seeded(uid, fn) { const keep = Math.random; Math.random = LIN119.rng('heir16:' + uid); try { return fn(); } finally { Math.random = keep; } }
  const parentIds = (d, v) => [(d.lin119 || {}).src, d.parents, v && (v.parents66 || []).map(p => p && p.id)].map(L => (Array.isArray(L) ? L : []).map(Number).filter(n => n > 0)).find(L => L.length) || [];
  function parentDna(id, k) {
    const d = LIN119.dnaByUid(id); if (d) return d;
    /* the founder left the island's list when he died; his looks are in the cast */
    let c = null; try { c = city112() && city112().person('uid:' + id); } catch (_) {}
    if (c ? c.castId === F : k === 0) { const s = castDNA112(F, spec().sex || 'm', null); s.uid = id; return s; }
    return null; }
  /* a woman or a man? The written word first, then the night shirt everyone is born with (006: a chemise or a shirt), then the name.
     The frame cannot say: it is his */
  function sexOfStamped(d, v, name) { if (d.sex === 'f' || d.sex === 'm') return d.sex; if (v && (v.sex === 'f' || v.sex === 'm')) return v.sex;
    const t = d.out && d.out.sleep && d.out.sleep.top; if (t === 'chemise') return 'f'; if (t === 'shirt') return 'm'; return sexOf({ v: { name } }); }
  function ownAgain(d, v, name) {
    const H = hisNumbers(), sex = sexOfStamped(d, v, name), left = Object.keys(H).filter(k => same(d[k], H[k])), hair = d.hair && d.hair.style === 'alvaro-wave';
    delete d.castId; delete d.alvaroHeroV; d.sex = sex; if (!left.length && !hair) return 0;
    const c = seeded(d.uid, () => randomDNA(sex)), ids = parentIds(d, v), par = ids.slice(0, 2).map(parentDna).filter(Boolean), L = d.lin119 || {}; c.uid = d.uid;
    if (par.length === 2) LIN119.mix(c, par[0], par[1], L.x == null ? {} : { cross: !!L.x });
    else if (par.length === 1) { const o = LIN119.widen(JSON.parse(JSON.stringify(c)), 'other:' + d.uid); o.uid = -Number(d.uid || 1); LIN119.mix(c, par[0], o, { kind: 'one' }); }
    for (const k of left) { if (c[k] === undefined) delete d[k]; else d[k] = c[k]; }
    if (hair) d.hair = Object.assign({}, c.hair, { col: Number.isInteger(L.nh) ? L.nh : c.hair.col });
    if (c.baseFat != null && left.includes('fat')) d.baseFat = d.fat; if (c.baseFit != null && left.includes('fit')) d.baseFit = d.fit;
    d._v = (Number(d._v) || 1) + 1; return left.length; }

  /* ---------- taking over ---------- */
  function words(d, sex) { if (sex !== 'f' && sex !== 'm') return; if (d.sex !== sex) d.sex = sex; FAM.sex = sex; }
  let was = false; /* is the one about to be played truly the founder? Asked before his marks can be mixed up with hers */
  function before(e) { was = !!(e && e.v && (e.v.castId112 === F || e.v.dna && e.v.dna.castId === F) && him(e.v.dna, e.v.name)); }
  function after(e) {
    const v = e && e.v, d = FAM.dna; if (!v || !d) return;
    if (was) { FAM.castId112 = F; FAM.trueName112 = spec().trueName || null; words(d, spec().sex || 'm'); return; }
    if (d.castId === F) ownAgain(d, v, v.name);
    const c = v.castId112 || d.castId; FAM.castId112 = c && c !== F ? c : null; FAM.trueName112 = null;
    words(d, v.sex || d.sex || sexOf(e)); api.settled++; api.last = v.name; }
  HH.on('switchTo:before', function (e) { try { before(e); } catch (x) { fail('before', x); } }, { id: 'heirsface16/before', owner: 'claudeA', order: 119400 });
  HH.on('switchTo:after', function (e) { try { after(e); } catch (x) { fail('after', x); } }, { id: 'heirsface16/after', owner: 'claudeA', order: 119400 });

  /* ---------- old saves ---------- */
  function mend() {
    let n = 0; if (typeof FAM === 'undefined' || !FAM) return 0;
    const d = FAM.dna, heir = (FAM.gen || 1) > 1;
    if (heir && d && (FAM.castId112 === F || d.castId === F) && !him(d, FAM.me)) { if (d.castId === F) ownAgain(d, null, FAM.me); FAM.castId112 = d.castId || null; FAM.trueName112 = null; n++; api.last = FAM.me; }
    if (heir && d && !d.castId) words(d, d.sex || FAM.sex || ((d.frame ?? .5) < .5 ? 'f' : 'm'));
    for (const e of villagers()) { const v = e.v, q = v && v.dna; if (!q || q.castId !== F || him(q, v.name)) continue; ownAgain(q, v, v.name); if (v.castId112 === F) v.castId112 = null; n++; }
    api.mended += n; return n; }
  /* after the city's book and the peoples (30012, 118), before ALVARO_KEEP asks who the founder is (99000) */
  HH.on('extLoad:after', function (d) { if (!d) return; try { mend(); } catch (x) { fail('mend', x); } }, { id: 'heirsface16/load', owner: 'claudeA', order: 98990 });
  /* today's creator (007) moves only the frame: when somebody makes a man of a woman there, the words go along. Never on the founder */
  { const old = casClose; casClose = function (ok) { let side = null; try { if (ok && CAS.on && CAS.holder && CAS.holder.self && !CAS.opts.limited) side = (CAS.orig.frame ?? .5) < .5; } catch (_) {}
      const r = old.apply(this, arguments); try { const d = FAM.dna, now = d && (d.frame ?? .5) < .5; if (side !== null && d && d.castId !== F && (side !== now || !d.sex && (FAM.gen || 1) > 1)) words(d, now ? 'f' : 'm'); } catch (x) { fail('casClose', x); } return r; }; }
  /* famReset (005) leaves unknown fields standing: a new founder is not called what the last heir was */
  HH.on('startGame:before', function () { try { delete FAM.sex; } catch (_) {} }, { id: 'heirsface16/new-game', owner: 'claudeA', order: 98990 });

  Object.assign(api, { him, mend, ownAgain, parentIds, parentDna, words, founderNow: () => was }); window.HEIRFACE16 = api; return api;
})();

/* ==================================================================================================================================
   The heirs' own faces, part 2: when the water is held out, what the first face is made of, and what is kept.
   Jessie, 25 Dec 2026, the words it serves:
   - "make it so that you can make whoever in the game in the character customization": who takes over the story gets the creator (CREATOR16)
   - "never gives anyone a full character model but instead a random mix of features": the first face is a mix of many people, two features
     from the mother and two from the father among them, so an heir looks like somebody's child and like nobody else
   - "And they're an actual person": what is carried from whom is kept, so the island can answer the face
   What it does
   - Roads. Every way to an heir or a new person (docs/HEIR-CREATOR.md) leads to the water once: after the panel that tells the years, before
     the succession film, so the film shows the face you made. A child gets it on the 18th birthday. The founder never.
   - Nothing here can hold up the story: no files, no creator, an error or a page that hangs, and the story goes on with the inherited look.
   - The basin at home: the whole face again until the heir's first sleep, after that hair and beard only (Jessie, 25 Dec 2026). Who never got
     the page (an old save, no files) may have it there once.
   - A small copy of both parents' looks is kept with the save before the founder leaves the world.
   - Done writes the recipe and the nearest old genes together, then a checkpoint and a save. Blood, faith, law and group are not touched.
   - A page killed half way comes back: P118.face16due is in the save, the draft is CREATOR16's.
   - Children get their face from both parents (bear, MADE16.child), those of Lisuna, Mateo and the cast too. People at the door have lines for it; they are switched off.
   Switches: S.made16 === false: all of it off. api.live: false until every part of the creator is in; S.made16 === true opens it before that.
   api.lines: false until Jessie has read them (team notes, lines-to-read).
   Saves (all optional, old saves have none): dna.face16; P118.face16due {road,uid,day,wait}; P118.face16 {uid,day,done,slept}; P118.par16 {uid,m,f,held}.
   Research: docs/HEIR-CREATOR.md. [S] in families it is above all the cheekbones, the width of the face, the end of the nose, the lips and the
   inner corner of the eye that run on, so these are drawn first. [G] two parts from each, the grace of one night, every time below. */
(() => {
  const H = HEIRFACE16, F = 'pc.founder', api = H; let maker = null, screen = null;
  api.live = false; api.lines = false; api.opened = []; api.last = null;
  api.use = (creator, made) => { screen = creator; maker = made; };   /* tests: a stand-in for the screen and the face maker */
  const C = () => screen || (typeof CREATOR16 !== 'undefined' ? CREATOR16 : null), M = () => maker || (typeof MADE16 !== 'undefined' ? MADE16 : null);
  const fail = (where, e) => { api.err = where + ': ' + (e && e.message || e); try { logErr(api.err, 'heirsface16'); } catch (_) {} };
  const story = () => CINE84.on || !!CINE69.scene, ready = () => { try { return S.made16 !== false && (api.live || S.made16 === true) && !!C() && typeof C().open === 'function'; } catch (_) { return false; } };
  const uidNow = () => { try { return Number(playerDNA().uid) || 0; } catch (_) { return 0; } };
  const creative = () => { try { return isCreative(); } catch (_) { return false; } };
  const custom = () => { try { return P118.cu3 && P118.cu3.on ? P118.cu3 : null; } catch (_) { return null; } };   /* A Life on the Island (042) */
  const isHim = d => !d || d.castId === F || !!d.asFounder16;
  const sexOf16 = d => d.sex === 'f' || d.sex === 'm' ? d.sex : (d.frame ?? .5) < .5 ? 'f' : 'm';

  /* ---------- the parents: a small copy of their looks, kept before the founder leaves the world ---------- */
  const KEEP = ['uid', 'sex', 'frame', 'skin', 'skinRGB', 'skinWarm', 'eye', 'eye2', 'beard', 'freckles', 'moles', 'height', 'fat', 'fit', 'castId', 'face16', 'bp', 'bw', 'bf', 'line118', 'ethAf', 'ethAs', 'ethEu'];
  function looks(d, name, held) { const o = {}; for (const k of KEEP.concat(FACE_KEYS)) if (d[k] != null) o[k] = typeof d[k] === 'number' ? +d[k].toFixed(3) : JSON.parse(JSON.stringify(d[k])); if (d.hair) o.hair = { style: d.hair.style, col: d.hair.col }; o.sex = sexOf16(d); const g = giverOf(d); if (g) o.giver = g; if (name) o.name = name; if (held) o.held = 1; return o; }
  /* people of the cast whose features lie in the parts files: a number made from the word they go by in the cast -> the number of their features. tests/heir-roads.cjs `givers` checks it against tools/creator/kit.py */
  const WHOSE = {28677359: 'g01', 76530443: 'g02', 50021516: 'g03', 48803314: 'g04', 79171275: 'g05', 60664366: 'g06', 48608671: 'g07', 42437641: 'g08', 33469340: 'g09', 74761802: 'g10', 9696051: 'g11', 44155871: 'g12', 28501861: 'g13', 46307843: 'g14', 21869522: 'g20', 36339261: 'g21', 31111446: 'g22', 26859587: 'g23', 2811931: 'g24', 87877399: 'g25', 18512474: 'g26', 45201202: 'g27', 92584188: 'g28', 59800874: 'g29', 45510180: 'g30', 92617426: 'g31', 9395045: 'g32', 91951712: 'g33', 9508363: 'g34', 51034966: 'g35', 67812585: 'g36', 84590204: 'g37'}, num = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) % 1e8; }; api.num = num; api.whose = WHOSE; api.giverOf = d => giverOf(d);
  function giverOf(d) { try { let n = d.castId === F ? 'mateo' : String(d.castId || '').startsWith('orig.') ? d.castId.slice(5) : ''; if (!n && typeof originalWearName === 'function') n = String(originalWearName(d) || '').toLowerCase().replace(/[^a-z]+/g, '-'); return n && WHOSE[num(n)] || null; } catch (_) { return null; } }
  const entOf = uid => villagers().find(e => e.v && e.v.dna && Number(e.v.dna.uid) === Number(uid));
  function heldEnt(e) { try { return !!(e && e.v && (e.v.forced116 || typeof st116Hold === 'function' && (st116Hold(e) || {}).held)); } catch (_) { return false; } }
  /* {uid, m, f}: m = the mother, f = the father, each only when known */
  function parentsOf(d, v) {
    if (P118.par16 && Number(P118.par16.uid) === Number(d.uid)) return P118.par16;
    const out = { uid: Number(d.uid) || 0 }; let ids = H.parentIds(d, v), n = 0;
    for (const id of ids) { if (n++ > 3) break; const q = H.parentDna(id, n - 1); if (!q) continue; const e = entOf(id), who = id === uidNow() ? FAM.me : e && e.v.name || ((v && v.parents66 || []).find(p => p && Number(p.id) === id) || {}).name;
      let slot = sexOf16(q) === 'f' ? 'm' : 'f'; if (out[slot]) slot = slot === 'm' ? 'f' : 'm'; if (!out[slot]) out[slot] = looks(q, who, heldEnt(e)); }
    return out; }
  const keepParents = (d, v) => { try { const p = parentsOf(d, v); if (p.m || p.f) P118.par16 = p; } catch (x) { fail('parents', x); } };

  /* ---------- the first face ---------- */
  const RUNS = ['cheeks', 'nose', 'mouth', 'jaw', 'eyes', 'chin', 'forehead', 'brows', 'ears'];   /* what runs in families first [S] */
  function lineOf(d, self) { try { if (self) return l118Of('player'); } catch (_) {} return d.line118 || null; }
  /* whose colours are offered: words the pages know (PAGES16) */
  function kin(d, self) { const L = lineOf(d, self) || { k: 1, i: 0, m: 0 }; if (L.m >= .12) return L.i >= .12 ? 'nasi' : 'boats'; if (L.i >= .6) return 'keilan'; return L.i >= .12 ? 'two' : 'settler'; }
  /* the nearest place on the skin table for a colour that was born: darkness first, then how rosy */
  function skinPlace(rgb) { const m = M(); if (!m || !m.tone || !Array.isArray(rgb)) return null; const lin = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), w = rgb.map(lin), o = [0, 0, 0]; let best = null, bd = 1e9;
    for (let a = 100; a <= 1300; a += 20) for (let b = 0; b <= 100; b += 10) { m.tone(a, b, o); let e = 0; for (let i = 0; i < 3; i++) e += (Math.log(o[i] + .01) - Math.log(w[i] + .01)) ** 2; if (e < bd) { bd = e; best = [a, b]; } } return best; }
  const rgbOf = d => Array.isArray(d.skinRGB) ? d.skinRGB : typeof skinCol === 'function' ? skinCol(d) : null;
  /* how light and how deep this person may be on the Skin page: the browns alone for the Keilan and Vaana Nasi, two hearths from the lighter parent down, others the whole field */
  function tones(k, par) { if (k === 'keilan' || k === 'nasi') return [600, 1300]; if (k !== 'two') return [100, 1300]; let lo = 1300; for (const s of ['m', 'f']) { const c = par && par[s] && skinPlace(rgbOf(par[s])); if (c) lo = Math.min(lo, c[0]); } return [lo < 1300 ? Math.max(100, Math.min(900, lo)) : 300, 1300]; }
  /* what a parent gives with: a made face its recipe; one of our own people with a model (the number their features go by, no name) their real features; anyone else the old sliders */
  function source(q) { const m = M(); if (!q || !m) return null; if (q.face16 && q.face16.parts) return q.face16; const g = q.giver; if (g && (m.GIVERS || []).some(x => (x.id || x) === g)) { const parts = {}; for (const p of RUNS) parts[p] = g; return { v: 1, seed: 1, skull: [[g, 100]], parts, own: [0, 0, 0, 0, 0, 0, 0, 0, 0], sh: {} }; } return m.genesToShapes ? m.genesToShapes(q) : null; }
  const sources = par => { const o = {}; for (const s of ['m', 'f']) { const r = par && source(par[s]); if (r) o[s] = r; } return o; };
  /* hair to begin with: the colour that was born, and a style nobody has to explain (no cut of mourning, no old woman's curls: those are chosen, never dealt) */
  /* One list for daughters and sons: Jessie, 28 Dec 2026, "Make it so that any gender can wear any hairstyle". The cuts of the mainland only for those who have it in them */
  const PLAIN = ['tied-back', 'loose-long', 'two-braids', 'temple-plaits', 'wound-knot', 'own-long', 'short-curls', 'close-curls'], OVERSEA = ['dark-waves', 'short-waves', 'collar-curls', 'shoulder-curls', 'tied-curls', 'forward-crop', 'low-knot'];
  /* a parent's real colours: a made face has them in its recipe; one of our own people has the skin and the eyes their model is painted with, not the old numbers, which are paler (29 Dec 2026: the child of two
     brown parents came out pale and greenish). m, b: the place on the skin table; eye: a number of the eye list, ours from 10 on; dark: how brown the eye is, red over blue */
  function trueOf(p) { const m = M(); if (!p || !m) return null; if (p.face16 && p.face16.skin) return { m: p.face16.skin.m, b: p.face16.skin.b, eye: p.face16.eye }; const id = p.giver || giverOf(p), i = (m.GIVERS || []).findIndex(g => g.id === id), g = i < 0 ? null : m.GIVERS[i], c = skinPlace(g && g.tone ? g.tone.map(v => v / 255) : rgbOf(p)); return { m: c ? c[0] : 300, b: c ? c[1] : 30, eye: g && g.iris && !g.eyes0 ? [10 + i, 10 + i] : Number.isInteger(p.eye) && p.eye >= 0 && p.eye < 7 ? [p.eye, p.eye2 != null && p.eye2 >= 0 && p.eye2 < 7 ? p.eye2 : p.eye] : null }; }
  const brown = q => { const D = typeof MADEDRAW16 !== 'undefined' && MADEDRAW16.eyeOf, e = q && q.eye && D ? D(q.eye[0]) : null; return e ? e[1][0] / Math.max(1e-4, e[1][2]) : 0; };
  /* between the two of them, not always in the middle; the browner eyes three times in four, and never grey or blue among the Keilan */
  function colours(r, d, A, B, k, rnd) { const a = trueOf(A), b = trueOf(B); if (!a && !b) return r; const born = skinPlace(rgbOf(d)), p = a || b, q = a && b ? b : { m: born ? born[0] : p.m, b: born ? born[1] : p.b, eye: null }, u = .25 + rnd() * .5, lo = k === 'keilan' || k === 'nasi' ? 600 : 100; r.skin.m = Math.max(lo, Math.min(1300, Math.round(p.m + (q.m - p.m) * u + (rnd() - .5) * 60))); r.skin.b = Math.max(0, Math.min(100, Math.round(p.b + (q.b - p.b) * u)));
    const l = [p, q].filter(x => x.eye).sort((x, y) => brown(y) - brown(x)), e = l.length ? l[l.length > 1 && rnd() > .75 ? 1 : 0] : null, w = rnd(); if (e && !((k === 'keilan' || k === 'nasi') && brown(e) < 1.5) && (l.length > 1 || w < .75)) r.eye = e.eye.slice(); return r; }
  function dress(r, d, k, rnd, A, B) { const c = skinPlace(rgbOf(d)), t = tones(k, null); r.skin = Object.assign({}, r.skin); if (c) { r.skin.m = Math.min(1300, Math.max(k === 'keilan' || k === 'nasi' ? t[0] : 100, c[0])); r.skin.b = c[1]; } if (d.freckles > .02) r.skin.fr = Math.round(Math.min(1, d.freckles) * 100);
    if (Number.isInteger(d.eye) && d.eye >= 0 && d.eye < 7) r.eye = [d.eye, d.eye2 != null && d.eye2 >= 0 && d.eye2 < 7 ? d.eye2 : d.eye];
    const m = M(), have = Object.keys(m.styles || {}), l = (k === 'keilan' || k === 'nasi' ? PLAIN : PLAIN.concat(OVERSEA)).filter(s => have.includes(s)), P = typeof PAGES16 !== 'undefined' ? PAGES16 : null; r.hair = Object.assign({}, r.hair, { grey: 0 }); if (l.length) r.hair.style = l[Math.floor(rnd() * l.length)];
    if (P && P.HAIRCOL && P.hairOf && d.hair && Number.isInteger(d.hair.col)) { let q = P.HAIRCOL.map((h, i) => i).filter(i => P.HAIRCOL[i].old === d.hair.col); if (q.length) { const h = P.hairOf(q[Math.floor(rnd() * q.length)], 0); r.hair.root = h.root; r.hair.tip = h.tip; } } delete r.beard; return A || B ? colours(r, d, A, B, k, rnd) : r; }
  /* the first face. Two parents known: theirs, every part leaning to one of them (MADE16.child). One known: four parts from there, the others from the child's people. A child that grew up with a face keeps it */
  api.start = (d, par, stir) => {
    const m = M(); if (!m || typeof m.random !== 'function' || m.ready === false) return null; const self = Number(d.uid) === uidNow(), k = kin(d, self), name = 'face16:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + d.uid + ':' + (stir || 0), seed = 1 + Math.floor(LIN119.rng(name)() * 2147483646), P = sources(par), o = { sex: sexOf16(d), people: k === 'nasi' ? 'boats' : k, seed };
    let r = null; if (P.m || P.f) o.parents = P; for (let t = 0; t < 6; t++) { o.seed = seed + t * 7919; r = m.random(o); if (!r || !r.parts) return null; if (r.parts.eyes !== r.parts.brows) break; }
    /* nobody's child: all of them from the table of their people (FEATURES16, 055zzz7w), body too */
    if (!P.m && !P.f && typeof FEATURES16 !== 'undefined' && (FEATURES16.row(k) || FEATURES16.mixed(k))) { d.beard = r.beard ? d.beard : 'none'; return r; }
    return dress(r, d, k, LIN119.rng('give16:' + seed), P.m && par.m, P.f && par.f); };
  /* "your mother's" on a part, picked by hand: her real one, whole */
  api.give = (r, part, slot, par) => { const m = M(), q = source((par || parentsOf(playerDNA(), null))[slot]), o = JSON.parse(JSON.stringify(r)); if (!q || !o.parts) return r; const t = q.parts ? q.parts[part] : null; let n;
    if (t && t !== 'm' && t !== 'f') { n = m.pick(o, part, t); for (const k in q.sh || {}) if (m.SHAPES[k] && m.SHAPES[k].part === part) n.sh[k] = JSON.parse(JSON.stringify(q.sh[k])); }
    else { const src = q.parts ? q.par && q.par[t] || {} : q; o.par = o.par || {}; o.par[slot] = Object.assign({}, o.par[slot]); for (const k in src) if (m.SHAPES[k] && m.SHAPES[k].part === part) o.par[slot][k] = src[k]; if (!Object.keys(o.par[slot]).length) delete o.par[slot]; n = m.pick(o, part, slot); }
    (n.from = n.from || {})[part] = slot; return n; };
  /* what is still carried, in the order you see it */
  const SEEN = ['eyes', 'mouth', 'nose', 'jaw', 'cheeks', 'brows', 'chin', 'forehead', 'ears'];
  api.carried = d => { const r = d && d.face16; if (!r || !r.from) return []; return SEEN.filter(p => r.from[p] === 'm' || r.from[p] === 'f').map(p => ({ part: p, from: r.from[p] })); };

  /* ---------- the words on the water (drafts, off) ---------- */
  const IS = { eyes: 'eyes are', cheeks: 'cheekbones are', ears: 'ears are', brows: 'brow is', forehead: 'forehead is', mouth: 'mouth is', nose: 'nose is', jaw: 'jaw is', chin: 'chin is' };
  function firstLine(road, k) { if (road === 'mirror' || road === 'again' || road === 'creative') return '';
    if (road === 'new' || road === 'H' || road === 'free') return { keilan: 'You have seen this face in the spring since you were small.', nasi: 'Vaana Nasi knows this face. The town does not.', boats: 'Nobody on this shore has seen your mother’s face. They will see this one.' }[k] || 'Weeks of salt and lamplight. Here is water that stands still.';
    return k === 'two' ? 'Two hearths made this face. In the street they will look for one of them.' : 'Eighteen years. The water in the basin holds still long enough to show who they made.'; }
  api.secondLine = (r, par) => { const c = api.carried({ face16: r }), m = c.find(q => q.from === 'm'), f = c.find(q => q.from === 'f'), held = !!(par && par.m && par.m.held); if (!m && !f) return '';
    if (m && held) return 'The ' + IS[m.part] + ' your mother’s. The ' + (f ? IS[f.part] : 'rest is') + ' not.';
    if (m && f) return 'The ' + IS[m.part] + ' your mother’s. The ' + IS[f.part] + ' his.'; return m ? 'The ' + IS[m.part] + ' your mother’s.' : 'The ' + IS[f.part] + ' your father’s.'; };

  /* ---------- opening ---------- */
  let now = null, gen = 0, seq = 0;
  const back = () => { try { if (!IN.on && !document.querySelector('#screen .panel')) { inMenu = false; paused = false; setHud(true); } } catch (_) {} };
  function may(d, age, self) { if (!d || isHim(d)) return 'the founder'; if ((age ?? 30) < 16) return 'too young'; if (self && d.castId) return 'somebody of the cast'; return ''; }
  /* open(road, holder): resolves {done, why}. Never throws, never hangs: the story waits only while the page is really there */
  api.open = (road, holder) => {
    if (now) return now; holder = holder || holderPlayer(); const self = !!holder.self, d = holder.get(), age = holder.age(), no = !ready() ? 'not open yet' : may(d, age, self);
    if (no) { if (self && P118.face16due && !P118.face16due.wait) delete P118.face16due; return Promise.resolve({ done: false, why: no }); }
    if (self && road !== 'mirror') P118.face16due = { road, uid: Number(d.uid), day: dayCount };
    inMenu = true; paused = true; try { if (document.pointerLockElement) document.exitPointerLock(); setHud(false); const c = document.getElementById('cas'), y = document.getElementById('years1187'); if (y) y.className = ''; if (c) c.innerHTML = ''; } catch (_) {}   /* 044 looks for its old rows in there and clicks them */
    api.opened.push(road); if (api.opened.length > 20) api.opened.shift(); const mine = ++seq;
    now = run(road, holder, d, age, self).catch(x => { fail('open', x); return { done: false, why: 'error' }; }).then(r => { if (mine !== seq) return { done: false, why: 'another world' }; now = null; api.last = r; back(); return r; });
    return now; };
  async function run(road, holder, d, age, self) {
    const g = startGeneration105, par = parentsOf(d, null), k = kin(d, self), m = M(), wait = ms => new Promise(r => setTimeout(r, ms));
    try { C().fetch && C().fetch(); } catch (_) {}
    try { if (m && m.load && !m.ready) await Promise.race([Promise.resolve(m.load()).catch(() => 0), wait(6000)]); } catch (_) {}
    const fresh = !d.face16 && road !== 'mirror' && !par.m && !par.f && typeof FEATURES16 !== 'undefined' && (FEATURES16.row(k) || FEATURES16.mixed(k)), look = fresh ? FEATURES16.body(JSON.parse(JSON.stringify(d)), k, sexOf16(d), FEATURES16.seedOf('body16:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + d.uid)) : !d.face16 && road !== 'mirror' ? JSON.parse(JSON.stringify(d)) : d, recipe = d.face16 || (road === 'mirror' ? null : api.start(look, par)), adult = (age ?? 30) >= 18, words = api.lines;
    if (look !== d && typeof FEATURES16 !== 'undefined' && FEATURES16.outfit) try { FEATURES16.outfit(look, k); } catch (x) { fail('outfit', x); }   /* nobody picks clothes here: they come in what their people wear */
    /* a first name of their own people (055zzz7y) for somebody new whom an old list named; a family's name is never taken from anybody */
    const mum = [].concat(H.parentIds(d, null)).map(id => villagers().find(e => e.v && Number((e.v.dna || {}).uid) === id)).find(e => e && sexOf(e) === 'f'), mother = mum ? mum.v.name : '', had = String(holder.name() || ''), kept = had.split(' ');
    let named = kept; if (fresh && typeof NAMES17 !== 'undefined') try { named = [NAMES17.first(had, { people: k, sex: sexOf16(d), seed: FEATURES16.seedOf('name17:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + d.uid), mother, order: -1, age })]; if (kept.length > 1) named = named[0].split(' '); } catch (x) { fail('name', x); }
    let end; const gone = new Promise(r => end = r); let seen = 0, off = 0; const t0 = performance.now();
    /* it is given 40 s to appear (files on a slow line, a slow machine: with 14 the pad test's heir never saw the water); once it is there it may stay for hours; when it is gone without a word, the story goes on after 3 s */
    const eye = setInterval(() => { if (g !== startGeneration105 || !running) return end({ done: false, why: 'left the world' }); if (CAS.on) { seen = 1; off = 0; } else if (seen ? ++off > 5 : performance.now() - t0 > (api.patience || 40000)) end({ done: false, why: seen ? 'closed' : 'it did not come' }); }, 500);
    let r; try { r = await Promise.race([Promise.resolve(C().open({ dna: look, age, recipe, parents: sources(par), kin: k, people: k === 'nasi' ? 'boats' : k, tone: tones(k, par), give: (q, part, slot) => api.give(q, part, slot, par), kept: road !== 'mirror', lines: words ? [firstLine(road, k), recipe ? api.secondLine(recipe, par) : ''] : ['', ''], sexFixed: true, water: road !== 'mirror',
      pages: road === 'mirror' ? ['hair'] : adult ? null : ['face', 'skin', 'hair', 'voice', 'you'], name: named[0], familyName: kept.slice(1).join(' '), mother, order: -1 })), gone]); } finally { clearInterval(eye); }
    if (g !== startGeneration105) return { done: false, why: 'another world' };
    if (r && r.done && r.dna) { const ok = api.finish(holder, r.dna, r.name, road); return { done: ok, why: ok ? '' : 'could not be written' }; }
    if (r && r.why) { try { C().close && C().close(false); } catch (_) {} }
    if (self) { delete P118.face16due; if (road !== 'mirror' && !(P118.face16 && P118.face16.uid === Number(d.uid) && P118.face16.done)) { P118.face16 = { uid: Number(d.uid), day: dayCount, done: 0 }; try { saveGame(false); } catch (_) {} } }
    return { done: false, why: r && r.why || 'not yet' }; }

  /* ---------- Done ---------- */
  const BLOOD = ['uid', 'parents', 'lin119', 'idn118', 'line118', 'mix118', 'blend118', 'castId', 'islandBorn115', 'charlabOriginal', 'people118'];
  api.finish = (holder, dna, name, road) => {
    const was = holder.get(); if (!was || isHim(was) || !dna || !dna.face16) return false; const self = !!holder.self, d = JSON.parse(JSON.stringify(dna)), sex = sexOf16(was);
    for (const k of BLOOD) { if (was[k] === undefined) delete d[k]; else d[k] = JSON.parse(JSON.stringify(was[k])); }
    d.sex = sex; if ((d.frame ?? .5) < .5 !== (sex === 'f')) d.frame = was.frame;
    try { const m = M(); if (m && m.shapesToGenes) m.shapesToGenes(d.face16, d); } catch (x) { fail('old genes', x); }
    try { if (typeof PAGES16 !== 'undefined' && PAGES16.genes) PAGES16.genes(d.face16, d); } catch (x) { fail('old colours', x); }
    d.casMade = 1; d.look1125 = 'own'; d._v = Math.max(Number(was._v) || 1, Number(d._v) || 1) + 1; holder.set(d);
    const old = holder.name(), given = String(name || '').replace(/[<>"]/g, '').trim().slice(0, 24), rest = String(old || '').split(' ').slice(1).join(' '), full = given ? (rest && !given.includes(' ') ? given + ' ' + rest : given) : old;
    if (full && full !== old && !villagers().some(e => e.v && e.v.name === full)) { holder.setName(full); if (typeof NAMES17 !== 'undefined') NAMES17.keep(d, NAMES17.known.get(full) || NAMES17.known.get(given)); for (const e of villagers()) { if (!e.v) continue; if (e.v.parent === old) e.v.parent = full; if (e.v.spouse === old) e.v.spouse = full; } }
    if (!self) return true;
    FAM.sex = sex; if (road !== 'mirror') { const q = P118.face16; P118.face16 = { uid: Number(d.uid), day: dayCount, done: 1 }; if (q && q.uid === Number(d.uid)) { if (q.slept && !creative()) P118.face16.slept = 1; if (q.said) P118.face16.said = q.said; } } delete P118.face16due;
    try { P118.skinVer = (P118.skinVer || 0) + 1; } catch (_) {}
    try { const g = P.onGround; P.onGround = true; checkpoint63('A new steward'); P.onGround = g; } catch (_) {} try { saveGame(false); } catch (x) { fail('save', x); }
    return true; };

  /* ---------- the roads ---------- */
  /* due: this person will be asked; soon: ask as soon as nothing else is on the screen */
  function due(road, d, wait) { if (!ready() || !d || isHim(d) || d.castId) return false; P118.face16due = { road, uid: Number(d.uid), day: dayCount }; if (wait) P118.face16due.wait = 1; return true; }
  let poll = 0; function soon(road, ms) { clearTimeout(poll); const g = startGeneration105; let n = 0; const go = () => { poll = 0; if (g !== startGeneration105 || !running || now || !P118.face16due || P118.face16due.wait || P118.face16due.uid !== uidNow()) return;
      if (inMenu || story() || document.querySelector('.chapter70')) { if (n++ < 2400) poll = setTimeout(go, 250); return; } api.open(road); }; poll = setTimeout(go, ms || 0); }
  /* A, G, J and B, F: the panel that tells the years. Its "Go on" leads to the water, and what "Go on" did before comes after */
  { const old = panel70; panel70 = function (title, body, rows) { try { if (Array.isArray(rows) && ready()) rows = rows.map(q => { if (!q || !/^hr3(YearsOk|madeOk)$/.test(q[0]) || q[2] && q[2].face16) return q; const custom3 = custom(); if (custom3 && !custom3.me) return q;
        const road = q[0] === 'hr3YearsOk' ? 'A' : 'B', d = playerDNA(), f16 = P118.face16; if (f16 && f16.uid === Number(d.uid) || !due(road, d)) return q; try { C().fetch && C().fetch(); } catch (_) {}
        const go = q[2], f = () => { clearTimeout(poll); try { closePanel(); } catch (_) {} api.open(road).then(() => { if (running) go(); }); }; f.face16 = 1; return [q[0], q[1], f].concat(q.slice(3)); }); } catch (x) { fail('panel', x); }
      return old.call(this, title, body, rows, ...[].slice.call(arguments, 3)); }; }
  /* B, F: if there is nothing to tell, no panel comes: then by itself */
  let heirAt = 0; HH.on('darkPath:heir', function () { try { const c = custom(); if (c && !c.me) return; heirAt = uidNow(); if (!due('B', playerDNA())) return; const g = startGeneration105, u = heirAt, t0 = performance.now();
      const look = () => { if (g !== startGeneration105 || !running || uidNow() !== u || now || !P118.face16due || P118.face16due.uid !== u) return; if (document.getElementById('hr3madeOk')) return; if (performance.now() - t0 < 8000 || inMenu || story()) { setTimeout(look, 500); return; } api.open('B'); }; setTimeout(look, 4500); } catch (x) { fail('darkPath:heir', x); } }, { id: 'heirsface16/dark-heir', owner: 'claudeA', order: 99010 });
  /* I: "Play as". The same switch runs inside every other road, so it is asked only when none of them spoke up by the end of the turn */
  HH.on('switchTo:before', function (e) { try { if (e && e.v && e.v.dna) keepParents(e.v.dna, e.v); } catch (x) { fail('parents', x); } }, { id: 'heirsface16/parents', owner: 'claudeA', order: 119401 });
  HH.on('switchTo:after', function () { try { const u = uidNow(), g = startGeneration105; heirAt = 0; setTimeout(() => { try { if (g !== startGeneration105 || uidNow() !== u || heirAt === u || P118.face16due && P118.face16due.uid === u) return; const c = custom(); if (c || creative() || H.founderNow()) return;
        if ((FAM.age ?? 0) < 18) { due('I', playerDNA(), 1); return; } if (due('I', playerDNA())) soon('I'); } catch (x) { fail('play as', x); } }, 0); } catch (x) { fail('play as', x); } }, { id: 'heirsface16/play-as', owner: 'claudeA', order: 119402 });
  /* the 18th birthday, before the heir's time is announced (041, order 99002), so that its film waits */
  let dayWas = -1; HH.on('combatTick:after', function () { if (dayWas === dayCount) return; dayWas = dayCount; try { const q = P118.face16due; if (q && q.wait && q.uid === uidNow() && (FAM.age ?? 0) >= 18 && running && !inMenu && !story()) { delete q.wait; api.open('I'); } else if (q && q.wait) dayWas = (FAM.age ?? 0) >= 18 ? -1 : dayCount; } catch (x) { fail('birthday', x); } }, { id: 'heirsface16/birthday', owner: 'claudeA', order: 99001 });
  /* D: kin after the ending */
  { const old = completeHandover112; completeHandover112 = function () { let ask = 0; try { const c = city112(), ch = c && c.succession().chosen, e = ch && ch.kind === 'kin' && byPid112(ch.id); if (e && ready()) { keepParents(e.v.dna, e.v); ask = due('D', e.v.dna, (e.v.age ?? 20) < 16) ? Number(e.v.dna.uid) : 0; } } catch (x) { fail('ending', x); }
      const r = old.apply(this, arguments); try { if (uidNow() && (FAM.gen || 1) > 1 && !playerDNA().sex) H.words(playerDNA(), sexOf16(playerDNA())); if (ask && uidNow() === ask && !P118.face16due.wait) api.open('D'); } catch (x) { fail('ending', x); } return r; }; }
  /* C, E, H, a new free world, Creative: wherever the old page opened for the player. The mirror stays small: hair and beard, on the new page once the face is made */
  { const old = openCAS; openCAS = function (holder, opts) { try { if (!now && holder && holder.self && ready()) { const o = opts || {}, d = holder.get(); if (!o.limited && !may(d, holder.age(), true)) { const c = custom(), road = creative() ? 'creative' : c && c.me ? 'H' : (FAM.gen || 1) > 1 ? 'new' : 'free'; api.open(road, holder); return; } } } catch (x) { fail('old page', x); } return old.apply(this, arguments); }; }

  /* ---------- the basin at home: the face until the first sleep, after that hair and beard (Jessie, 25 Dec 2026: "Hair and beard only") ---------- */
  /* again: may the face still be changed? Yes until this heir has slept once with a finished face. Who was never given the page (an old save, no files, a page that did not come) may have it once */
  api.again = () => { try { if (!ready() || (FAM.gen || 1) < 2 && !P118.face16) return false; const d = playerDNA(); if (may(d, FAM.age, true)) return false; if (creative()) return true; const q = P118.face16; return !(q && q.uid === Number(d.uid) && q.done && q.slept); } catch (_) { return false; } };
  const mirrorOk = () => { try { const d = playerDNA(); return ready() && !!d.face16 && !may(d, FAM.age, true); } catch (_) { return false; } };
  { const old = homeActs; homeActs = function (sc) { const a = old.apply(this, arguments); try { if (api.again() || mirrorOk()) a.push({ x: 3.7, z: 5.4, get label() { return api.again() ? 'The basin: look at your face again' : 'The basin: hair and beard'; }, fn: () => { api.open(api.again() ? 'again' : 'mirror'); } }); if (mirrorOk()) for (const q of a) if (/^Mirror/.test(q.label || '')) q.label = 'Mirror: change your clothes'; } catch (x) { fail('basin', x); } return a; }; }
  { const old = finishSleep65; finishSleep65 = function () { const on = SLEEP65.phase === 'running', kind = SLEEP65.kind, from = SLEEP65.start; const mark = () => { const q = P118.face16; if (on && kind !== 'wait' && q && q.done && !q.slept && q.uid === uidNow() && sleepClock65() - from >= 1 && !P.dead) q.slept = 1; }; try { mark(); } catch (x) { fail('sleep', x); } return old.apply(this, arguments); }; }   /* before the sleep is saved */
  /* the old page at the mirror keeps clothes and walk; its hair rows do nothing for a made head, so they are left out */
  HH.on('cbTabs:filter', function (T) { try { if (CAS.on && CAS.opts && CAS.opts.limited && !CAS.opts.creator16 && CAS.draft && CAS.draft.face16 && ready()) return T.filter(t => t[0] !== 'hair'); } catch (_) {} return T; }, { id: 'heirsface16/mirror-tabs', owner: 'claudeA', order: 99012 });
  { const old = openCAS; openCAS = function (h, o) { const r = old.apply(this, arguments); try { if (o && o.limited && CAS.on && CAS.draft && CAS.draft.face16 && ready() && CBT.tab === 'hair') { CBT.tab = CAS.tab = 'outfit'; CBT.row = 0; CAS.focus = 'body'; casPanel(); } } catch (x) { fail('mirror', x); } return r; }; }

  /* ---------- saves ---------- */
  HH.on('startGame:before', function () { try { seq++; now = null; clearTimeout(poll); dayWas = -1; heirAt = 0; if (C() && CAS.on && C().on && C().close) C().close(false); } catch (_) {} try { delete P118.face16due; delete P118.face16; delete P118.par16; } catch (_) {} }, { id: 'heirsface16/reset', owner: 'claudeA', order: 98991 });
  /* after 044 has put the other keys of P118 back (119512): a page that was killed half way is opened again, with its draft */
  HH.on('extLoad:after', function (d) { try { if (!d) return; const q = P118.face16due; if (!q) return; if (q.uid !== uidNow() || isHim(playerDNA())) { delete P118.face16due; return; } if (!q.wait && ready()) soon(q.road, 1500); } catch (x) { fail('load', x); } }, { id: 'heirsface16/resume', owner: 'claudeA', order: 119601 });

  /* ---------- blood shows ----------
     Jessie, 29 Dec 2026: "when there is children in the game that it can actually look like both parents". A child gets a face as soon as one parent has a face of today's models: a made one, or one of our own people
     (Lisuna, Mateo, the cast), whose real features it then carries. Skin, eyes and hair are the ones it was born with (LIN119). Drawn once from who it is, the same ever after, and it grows up in it (MADE16, younger) */
  api.bear = (child, A, B) => {
    const m = M(); if (!child || child.face16 || !(A || B) || !m || !m.child || !m.ready || S.made16 === false || !(api.live || S.made16 === true)) return false;
    let mo = A, fa = B; if (A && B ? sexOf16(A) !== 'f' && sexOf16(B) === 'f' : A ? sexOf16(A) !== 'f' : sexOf16(B) === 'f') { mo = B; fa = A; }
    const a = mo && source(looks(mo)), b = fa && source(looks(fa)); if (!(a && a.parts || b && b.parts)) return false;
    const seed = 1 + Math.floor(LIN119.rng('child16:' + child.uid)() * 2147483646), k = kin(child, false), f = m.child(a && a.parts ? a : null, b && b.parts ? b : null, { sex: sexOf16(child), people: k === 'nasi' ? 'boats' : k, seed, mShapes: a && !a.parts ? a : null, fShapes: b && !b.parts ? b : null }), r = f && (f.recipe || f);
    if (!r || !r.parts) return false; child.face16 = dress(r, child, k, LIN119.rng('give16:' + seed), mo, fa);
    /* the old marks follow the new ones: her own arm in first person was a paler person's (29 Dec 2026), and far off everybody is still drawn from those */
    try { if (m.shapesToGenes) m.shapesToGenes(child.face16, child); if (typeof PAGES16 !== 'undefined' && PAGES16.genes) PAGES16.genes(child.face16, child); } catch (x) { fail('old marks', x); }
    child._v = (Number(child._v) || 1) + 1; return true; };
  { const old = LIN119.mix; LIN119.mix = function (child, A, B, o) { const r = old.apply(this, arguments); try { api.bear(child, A, B); } catch (x) { fail('child', x); } return r; }; }
  /* a birth in play mixes inside LIN119 and never comes past the line above: the child has its face from its first moment, not a second later (tests/children-pad.cjs, 29 Dec 2026) */
  { const old = LIN119.processEnt; LIN119.processEnt = function (e) { let par = null; try { const d = e && e.v && e.v.dna; if (d && !d.lin119 && !d.face16 && !d.castId && !e.v.castId112) par = LIN119.resolveParents(e); } catch (_) {} const r = old.apply(this, arguments); try { if (r && par && par.length) api.bear(e.v.dna, par[0], par[1] || null); } catch (x) { fail('birth', x); } return r; }; }
  /* the player's own child stood there as "Stranger": nobody had made friends with it yet (seen on the pad, 29 Dec 2026) */
  { const old = relLevel; relLevel = function (e) { const w = old.apply(this, arguments); if (w !== 'Stranger' || !e || !e.v) return w; try { const me = uidNow(), p = e.v.dna && e.v.dna.parents; if (e.v.kin === 'child' && e.v.parent === FAM.me || me && Array.isArray(p) && p.includes(me)) return sexOf16(e.v.dna) === 'f' ? 'Your daughter' : 'Your son'; } catch (_) {} return w; }; }
  /* children born before this (an older save), or whose parent got a model since: one look at a time, never while a story plays */
  let kidAt = 0; const asked = new Set();
  HH.on('tick:after', function () { if (!running || inMenu || performance.now() - kidAt < 900) return; kidAt = performance.now(); try { if (!ready() || story()) return; for (const e of villagers()) { const d = e.v && e.v.dna; if (!d || d.face16 || e.dead || !((e.v.age ?? 30) < 16) || asked.has(d.uid)) continue; asked.add(d.uid); const p = H.parentIds(d, e.v).slice(0, 2).map((id, i) => H.parentDna(id, i)); if (api.bear(d, p[0] || null, p[1] || null)) break; } } catch (x) { fail('children', x); } }, { id: 'heirsface16/children', owner: 'claudeA', order: 99013 });

  /* ---------- the island answers the face (drafts, off until Jessie has read them) ---------- */
  /* who, when it is true, what is said. Once each. A held mother says nothing of the father */
  const WHO = { mother: e => { const p = P118.par16; return !!(p && p.m && e.v.dna && Number(e.v.dna.uid) === Number(p.m.uid)); }, gil: e => /^Gil\b/.test(e.v.name || ''), friar: e => /^Fray Tom/.test(e.v.name || ''), elder: e => !!(e.v.native63 && (e.v.age ?? 0) >= 55), keilan: e => !!e.v.native63 };
  const has = (from, part) => api.carried(playerDNA()).some(q => q.from === from && (!part || q.part === part));
  api.LINES = [
    { id: 'mouth', who: 'mother', when: () => has('m', 'mouth') && !P118.par16.m.held, en: 'That is my mouth. Be careful with it.' },
    { id: 'nothing-m', who: 'mother', when: () => !has('m') && !P118.par16.m.held, en: 'I look for myself in you and find my grandmother.' },
    { id: 'held', who: 'mother', when: () => has('m') && !!P118.par16.m.held, en: 'You have my face. Keep it. They have had the rest.' },
    { id: 'jaw', who: 'gil', when: () => has('f', 'jaw') && !!P118.par16.f && P118.par16.f.castId === F, en: 'You have his jaw. Don’t lead with it the way he did.' },
    { id: 'nothing-f', who: 'gil', when: () => !has('f') && !!P118.par16.f && P118.par16.f.castId === F, en: 'Not a thing of his on you. Some would call that luck.' },
    { id: 'eyes', who: 'elder', when: () => ['m', 'f'].some(s => has(s, 'eyes') && P118.par16[s] && ((P118.par16[s].line118 || {}).i || 0) > .6), kei: 'Sisun kivon. Nera ainul tensitha.', en: 'The face is new. The eyes we know.' },
    { id: 'mourning', who: 'keilan', when: () => ((playerDNA().face16.hair || {}).style) === 'cropped', kei: 'Si haiki hivane?', en: 'Who are you weeping for?' },
    { id: 'two', who: 'friar', when: () => kin(playerDNA(), true) === 'two', en: 'Two hearths in one face. The book has room for one.' }];
  api.answer = e => { if (!e || !e.v || e.dead || !(P118.face16 && P118.face16.done && P118.face16.uid === uidNow()) || !P118.par16) return null; const said = P118.face16.said || {}; for (const L of api.LINES) { if (said[L.id]) continue; try { if (WHO[L.who](e) && L.when()) return L; } catch (_) {} } return null; };
  let sayAt = 0; HH.on('tick:after', function () { if (!api.lines || !running || inMenu || performance.now() - sayAt < 1500) return; sayAt = performance.now(); try { if (!P118.face16 || !P118.face16.done || story()) return; for (const e of villagers()) { const x = e.x - P.x, z = e.z - P.z; if (x * x + z * z > 12) continue; const L = api.answer(e); if (!L) continue; (P118.face16.said = P118.face16.said || {})[L.id] = dayCount; npcSay(e, L.kei ? L.kei + ' (' + L.en + ')' : L.en); sayAt += 20000; break; } } catch (x) { fail('lines', x); } }, { id: 'heirsface16/lines', owner: 'claudeA', order: 99011 });
  api.due = () => { try { return P118.face16due || null; } catch (_) { return null; } }; api.ready = ready; api.parentsOf = parentsOf; api.kin = kin; api.firstLine = firstLine; api.looks = looks; api.sources = sources; api.trueOf = trueOf;
})();
