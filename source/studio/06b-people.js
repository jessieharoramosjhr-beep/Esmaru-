/* ===================== [PHOTO PEOPLE 16] BEGIN · owner claudeA · HH.photoPeople16 =====================
   Somebody new, made in the studio, and the child of any two people who stand there.

   Jessie, 30 Dec 2026: "I want you to also be able to like create new characters on the spot right there. Like say like you have two characters, like be able to create their kid right there. Or like, just like create a character
   and then add it to the photo or to the scene".

   fresh({ sex, age, from, seed, name }) makes a person: from 'keilan', 'castilian' or 'both'. child(a, b, { sex, age, seed, name }) makes the child of two of the shot. Both give what a shot keeps about somebody:
   made { id, name, sex, age, from, seed, dna, parents }. It travels in the shot and in the scene, so whoever opens them has the same person; the library (people) keeps those worth keeping. The island and its story know
   nothing of them.

   Rules that hold here as everywhere: skin, hair and eyes come from the people the island has (the Keilan are never white; no blue eyes among them); clothes are not chosen, they are those of the people somebody comes from, by chance;
   how much a child takes from each parent is chance too, and sometimes it is nearly all one of them (Jessie, 29 Dec 2026). The same number (seed) always makes the same person; another number, another one. Older or younger is
   the same person at another age.
   Two makers: the parts of our own sculpted heads (MADE16, NEWPERSON16: the creator, claude/serene-gauss-3elky8) as soon as the game has them, and until then the game's own sliders and its inheritance (043, LIN119). */
HH.photoPeople16 = (() => {
  'use strict';
  const S = HH.photo16, M = { err: null }; if (!S || !S.open) return M; const { min, max, floor, round, abs } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  M.FROM = { keilan: 'Keilan', castilian: 'Castilian', both: 'Both peoples' };
  /* chance that can be asked for again: everything the makers draw comes from one number */
  const roll = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const withSeed = (seed, f) => { const was = Math.random; Math.random = roll(seed); try { return f(Math.random); } finally { Math.random = was; } };
  M.seed = () => 1 + floor(Math.random() * 2147483000);
  /* the people the colours come from */
  const KEI = ['Willa Reed', 'Toma Fen', 'Oren Clay', 'Dara Wren', 'Asha Wren', 'Soren Moss', 'Lina Fen', 'Ivo Reed', 'Lisuna', 'Kellan Fen'], CAS = ['Gil', 'player', 'Battista', 'Inés', 'Samuel', 'Diego'];
  const of = n => { try { return c117Dna(S.alias && S.alias[n] || n).dna; } catch (_) { return null; } }, rgb = d => { try { return (Array.isArray(d.skinRGB) ? d.skinRGB : skinCol(d)).slice(0, 3); } catch (_) { return null; } };
  function colours(d, L, r) { const A = L.map(of).filter(Boolean); if (!A.length) return; const a = A[floor(r() * A.length)], b = A[floor(r() * A.length)], x = rgb(a), y = rgb(b), t = r(); if (x && y) d.skinRGB = [0, 1, 2].map(i => +cl(x[i] * t + y[i] * (1 - t) + (r() - .5) * .024, 0, 1).toFixed(3)); if (a.skin != null && b.skin != null) d.skin = a.skin * t + b.skin * (1 - t);
    const e = (r() < .5 ? a : b).eye; if (Number.isInteger(e)) d.eye = e; const h = (r() < .5 ? a : b).hair, own = h && h.col; if (Number.isInteger(own) && own < 9) d.hair.col = own; }
  const tidy = d => { for (const k in d) if (typeof d[k] === 'number' && !Number.isInteger(d[k])) d[k] = +d[k].toFixed(3); return d; }, idOf = (p, seed) => p + '-' + (seed >>> 0).toString(36);
  const uid = id => { let h = 7; for (let i = 0; i < id.length; i++) h = h * 31 + id.charCodeAt(i) | 0; return 720000 + abs(h) % 70000; };
  const newer = () => typeof NEWPERSON16 !== 'undefined' && typeof MADE16 !== 'undefined';
  /* grey comes with the years, as in the island: not before forty, white after seventy */
  const years = (d, age, r) => { if (d.nat16 == null) d.nat16 = d.hair ? d.hair.col : 1; if (!d.hair) return; const k = r(); d.hair.col = age > 70 - k * 8 ? 10 : age > 58 - k * 12 ? 9 : d.nat16; };

  M.fresh = async function (o) {
    o = Object.assign({ from: 'keilan', sex: Math.random() < .5 ? 'f' : 'm', age: 28 }, o); const seed = o.seed || M.seed(), id = idOf('new', seed), age = cl(+o.age || 28, 1, 99); let d = null;
    if (newer() && o.from !== 'both') try { await NEWPERSON16.ready(); d = NEWPERSON16.make({ id: 'studio.' + id, name: o.name || 'Somebody', sex: o.sex, age: max(16, age), people: o.from, seed }).dna; } catch (e) { M.err = String(e && e.message || e); d = null; }
    if (!d) d = withSeed(seed, r => { const q = randomDNA(o.sex, {}); q.uid = uid(id); if (typeof LIN119 !== 'undefined') LIN119.widen(q, id); const kei = o.from === 'keilan' || o.from === 'both' && r() < .5; colours(q, kei ? KEI : CAS, r); if (o.from === 'both') { const x = {}; x.hair = Object.assign({}, q.hair); colours(x, kei ? CAS : KEI, r); if (x.skinRGB && q.skinRGB) q.skinRGB = q.skinRGB.map((v, i) => +((v + x.skinRGB[i]) / 2).toFixed(3)); } q.sex = o.sex; years(q, age, r); return q; });
    d.uid = uid(id); if (o.from !== 'castilian') d.islandBorn115 = true; if (o.from === 'both') d.mix118 = 1 + seed % 90; return { id, name: o.name || (o.sex === 'f' ? age < 14 ? 'New girl' : 'New woman' : age < 14 ? 'New boy' : 'New man'), sex: o.sex, age, from: o.from, seed, dna: tidy(d) }; };
  const people = d => { const k = typeof LIN119 !== 'undefined' ? LIN119.peopleOf(d) : ''; return d.mix118 ? 'both' : d.islandBorn115 || k === 'original' || k === 'keistila' || k === 'pale' ? 'keilan' : 'castilian'; };
  /* a, b: two of the shot (their number, id or name), or two that were made */
  M.child = async function (a, b, o) {
    const A = one(a), B = one(b); if (!A || !B || A === B) return null; o = Object.assign({ sex: Math.random() < .5 ? 'f' : 'm', age: 8 }, o); const seed = o.seed || M.seed(), id = idOf('kid', seed), age = cl(+o.age || 8, 1, 99), pa = people(A.dna), pb = people(B.dna), from = pa === pb ? pa : 'both';
    const d = withSeed(seed, r => { const q = randomDNA(o.sex, {}); q.uid = uid(id); const c = typeof LIN119 !== 'undefined' ? LIN119.mix(q, A.dna, B.dna, {}) || q : inheritDNA(A.dna, B.dna, o.sex); c.uid = q.uid; c.frame = q.frame; c.sex = o.sex; delete c.castId; delete c.storyWear16; delete c.cann; years(c, age, r); return c; });
    if (typeof MADE16 !== 'undefined' && MADE16.child) try { if (typeof MADEDRAW16 !== 'undefined') await MADEDRAW16.load(); const sh = q => q.face16 ? null : MADE16.genesToShapes(q), f = MADE16.child(A.dna.face16 || null, B.dna.face16 || null, { sex: o.sex, seed, people: from === 'castilian' ? 'settler' : 'keilan', mShapes: sh(A.dna), fShapes: sh(B.dna) }), rec = f && (f.recipe || f); if (rec) { d.face16 = rec; if (MADE16.shapesToGenes) MADE16.shapesToGenes(rec, d); } } catch (e) { M.err = String(e && e.message || e); }
    if (from !== 'castilian') d.islandBorn115 = true; if (from === 'both') d.mix118 = 1 + seed % 90; if (age < 17) d.beard = 'none';
    return { id, name: o.name || (o.sex === 'f' ? 'Daughter of ' : 'Son of ') + A.name + ' and ' + B.name, sex: o.sex, age, from, seed, parents: [A.name, B.name], dna: tidy(d) }; };
  function one(q) { if (q && q.dna) return { dna: q.dna, name: q.name || q.id }; const i = S.who(q), a = S.cast[i]; return a ? { dna: a.dna, name: a.p.made ? a.p.made.name : a.p.who } : null; }
  /* into the shot, in front of the lens, or where told. Gives the entry of the shot */
  M.add = (m, p) => { const q = S.add(m.name, p, m); if (m.parents) { const w = m.parents.map(n => S.cast.find(a => (a.p.made ? a.p.made.name : a.p.who) === n)).filter(Boolean); if (!p && w.length === 2) { const A = w[0].p.p || [0, 0, 0], B = w[1].p.p || [0, 0, 0], c = S.shot.cam, l = Math.hypot((c.p ? c.p[0] : 0) - (A[0] + B[0]) / 2, (c.p ? c.p[2] : 3) - (A[2] + B[2]) / 2) || 1; q.p = [+((A[0] + B[0]) / 2 + ((c.p ? c.p[0] : 0) - (A[0] + B[0]) / 2) / l * .55).toFixed(3), null, +((A[2] + B[2]) / 2 + ((c.p ? c.p[2] : 3) - (A[2] + B[2]) / 2) / l * .55).toFixed(3)]; } } S.dress(); return q; };
  /* another by the same words: the next number */
  M.again = async function (p) { const m = p.made; if (!m) return null; const o = { sex: m.sex, age: m.age, from: m.from, name: /^(New |Daughter of |Son of )/.test(m.name) ? undefined : m.name }, n = m.parents ? await M.child(m.parents[0], m.parents[1], o) : await M.fresh(o); if (!n) return null; swap(p, n); return n; };
  M.set = async function (p, o) { const m = p.made; if (!m) return null; if (o.age != null && Object.keys(o).length === 1) { m.age = cl(+o.age, 1, 99); const r = roll(m.seed ^ 77); years(m.dna, m.age, r); m.dna._v = (m.dna._v || 1) + 1; fresh1(p); return m; } if (o.name != null && Object.keys(o).length === 1) { if (p.who === m.name) p.who = o.name; m.name = o.name; S.dress(); return m; } const q = Object.assign({ sex: m.sex, age: m.age, from: m.from, seed: m.seed }, o), n = m.parents ? await M.child(m.parents[0], m.parents[1], q) : await M.fresh(q); if (n) swap(p, n); return n; };
  /* the body is built again: the old one is of another age or another person */
  function fresh1(p) { const a = S.cast.find(q => q.p === p); if (a) { a.D = null; drop(a.dna.uid); } S.dress(); } const drop = u => { try { for (const k of [...HU.cache.keys()]) if (String(k).startsWith(u + ':')) { disposeHumanMesh66(HU.cache.get(k)); HU.cache.delete(k); } } catch (_) {} };
  function swap(p, n) { const old = p.made; if (p.who === old.name) p.who = n.name; p.made = n; if (old.dna.uid !== n.dna.uid) drop(old.dna.uid); fresh1(p); }
  /* kept for other shots and scenes: the library's own shelf */
  M.keep = p => p.made && HH.photoLib16 ? HH.photoLib16.keep('people', { id: p.made.id, n: p.made.name, made: JSON.parse(JSON.stringify(p.made)), at: new Date().toISOString().slice(0, 10) }) : null;
  M.kept = () => HH.photoLib16 && HH.photoLib16.all.people || [];
  S.closing.push(() => { for (const a of S.cast) if (a.p.made) drop(a.dna.uid); });
  return M;
})();
/* ===================== [PHOTO PEOPLE 16] END ===================== */
