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

  Object.assign(api, { him, mend, ownAgain }); window.HEIRFACE16 = api; return api;
})();
