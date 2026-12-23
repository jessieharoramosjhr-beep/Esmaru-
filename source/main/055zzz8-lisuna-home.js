/* =====================================================================================================================
   055zzz8 LISUNA_HOME: Lisuna lives in the Valle, in the Reed House, as Mira Vale's daughter.
   What: a new story seeds her with the Originals (age 18, a woman, Mira's skin, castId 'orig.lisuna', so 055zzz7 draws
   her own body on the native rig). She is one of the Originals: the household, the census, memory and witnesses
   (originalPeople68, event71, remember68), sickness, hunger and death all take her as they take any Original, because she
   is an ordinary villager entity. She sleeps under Mira's roof; if Mira dies the Reed House is still hers. Old saves gain
   her once, at Mira's door, unless the save already holds her or her body.
   While Codex's shore actor (055zzz5) is watching or running on the landing path, the resident is not drawn, so there is
   never a second Lisuna. When the shore actor is gone she is at home.
   Why: Jessie, 17 Dec: Ralena is Mira Vale; Lisuna is her daughter and a main character. Plan section 2.
   Research: docs/LISUNA.md (the household and matrilineal land [S]/[G]; her name and the unknown esen [gap]).
   ===================================================================================================================== */
const LISUNA_HOME = (() => {
  const NAME = 'Lisuna', ID = 'orig.lisuna', MOTHER = 'Mira Vale';
  const api = { name: NAME, id: ID, added: 0 };
  /* her cast record, beside the others (story/cast.json is embedded as CAST_JSON112; CAST_SPEC112 is keyed by id) */
  const spec = { id: ID, group: 'original', status: 'jessie-2026-12-17', name: NAME, age: 18, sex: 'f',
    home: 'house2 · The Reed House', role: 'daughter of the Reed House; she keeps the coast watch on the near path',
    esen: null, kin: [['orig.mira-vale', 'mother', 'jessie-2026-12-17']],
    languages: { keilan: 'native', castilian: 'a few words (from her mother)' },
    look: ['jessie', 'Her own supplied model: Balanced Form, Woven Warrior, Midnight Waves (tools/lisuna).'] };
  try {
    if (typeof CAST_SPEC112 !== 'undefined' && !CAST_SPEC112[ID]) CAST_SPEC112[ID] = spec;
    if (typeof CAST_JSON112 !== 'undefined') {
      if (!CAST_JSON112.people.some(p => p.id === ID)) CAST_JSON112.people.push(spec);
      const h = CAST_JSON112.houses && CAST_JSON112.houses.house2; if (h && !h.residents.includes(ID)) h.residents.push(ID);
    }
  } catch (_) {}
  const findV = name => { for (const e of villagers()) if (e.v && e.v.name === name) return e; return null; };
  api.entity = () => findV(NAME);
  api.mother = () => findV(MOTHER);
  const is = e => !!(e && e.v && e.v.name === NAME && e.v.native63);
  api.is = is;

  function spawnBeside(m) {
    const x = m ? m.x + .9 : (VALE63.structures[2] ? VALE63.structures[2].x + 2 : P.x + 3);
    const z = m ? m.z + .6 : (VALE63.structures[2] ? VALE63.structures[2].z + VALE63.structures[2].D + 1.5 : P.z);
    const y = groundY(Math.floor(x), Math.floor(z)) + 1;
    const e = spawnMob('villager', x, y, z); initVillager(e);
    e.v.name = NAME; e.v.age = 18; e.v.sex = 'f'; e.v.native63 = true;
    dress(e, m); api.added++;
    if (!(VALE63.natives || (VALE63.natives = [])).includes(NAME)) VALE63.natives.push(NAME);
    return e;
  }
  /* her DNA: the fixed cast DNA (055zzz7 draws her supplied model from its castId), her mother's skin */
  function dress(e, m) {
    const old = dnaOf(e);
    const d = typeof castDNA112 === 'function' ? castDNA112(ID, 'f', old) : old;
    d.castId = ID; const mo = m && dnaOf(m);
    d.skinRGB = (mo && mo.skinRGB ? mo.skinRGB : old.skinRGB || [.43, .27, .17]).slice(); d._v = (d._v || 0) + 1;
    e.v.dna = d; e.v.castId112 = ID; e.v.sex = 'f'; e.v.age = 18;
  }
  /* a new world: the Originals are seeded, then her */
  const seed0 = seedValeResidents63;
  seedValeResidents63 = function () {
    const fresh = !(VALE63.natives || []).length, r = seed0.apply(this, arguments);
    if (fresh && !findV(NAME)) spawnBeside(findV(MOTHER));
    return r;
  };
  /* a new story re-rolls the Originals by name (castCampaign70) and then applies the cast (fixCast112): keep her a woman of
     18 with her own body */
  if (typeof castCampaign70 === 'function') {
    const cc0 = castCampaign70;
    castCampaign70 = function () { const r = cc0.apply(this, arguments); const e = findV(NAME); if (e) dress(e, findV(MOTHER)); return r; };
  }
  if (typeof fixCast112 === 'function') {
    const fc0 = fixCast112;
    fixCast112 = function () { const r = fc0.apply(this, arguments); const e = findV(NAME); if (e) dress(e, findV(MOTHER)); return r; };
  }
  /* she sleeps under her mother's roof (checked every few seconds: homes are reassigned when houses change) */
  let check = 0;
  function keepHome(dt) {
    if (!running || (check -= dt) > 0) return; check = 3;
    const e = findV(NAME); if (!e) return;
    if (dnaOf(e).castId !== ID) dress(e, findV(MOTHER));
    const m = findV(MOTHER); if (m && m.v.home != null && e.v.home !== m.v.home) e.v.home = m.v.home;
  }
  /* never two of her: the shore actor and the resident */
  api.hidden = () => { try { const a = HH.lisuna && HH.lisuna.state(); return !!(a && !a.gone && HH.shore18.early()); } catch (_) { return false; } };
  const hd0 = humanDraw;
  humanDraw = function (e) { if (is(e)) { if (api.hidden()) return false; api.drawCalls = (api.drawCalls || 0) + 1; } return hd0.apply(this, arguments); };
  /* old saves: add her once, unless she is in the save, dead or buried */
  function ensure(d) {
    if (findV(NAME) || !(VALE63.natives || []).length) return;
    if (d && d.lisunaHome16 === 'gone') return;
    try { if (CEM63.people.some(g => g.n === NAME)) return; } catch (_) {}
    spawnBeside(findV(MOTHER));
  }
  const hook = id => ({ id: 'lisuna-home/' + id, owner: 'codex', order: 180280 });
  /* in a scene she is always herself. With no resident of that name in the Valle (an old save, or she has died) the cast
     drew a stranger from random DNA in her place */
  let own = null;
  HH.on('c117Dna:filter', (r, who) => who === NAME && !(r && r.e) ? { dna: own || (own = castDNA112(ID, 'f')), age: 18 } : r,
    { id: 'lisuna-home/cast', owner: 'codex', order: 1195, stage: 'c117Dna#playfix1194' });
  HH.on('tick:after', keepHome, hook('tick'));
  HH.on('extSave:filter', d => { d.lisunaHome16 = findV(NAME) ? 'home' : 'gone'; return d; }, hook('save'));
  HH.on('extLoad:after', d => { try { ensure(d); } catch (e) { console.error('Lisuna home', e); } }, hook('load'));
  window.LISUNA_HOME = api;
  return api;
})();
