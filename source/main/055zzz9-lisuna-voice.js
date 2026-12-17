/* =====================================================================================================================
   055zzz9 LISUNA_VOICE: Lisuna speaks in the Valle, in Keilan, through the island's own language system.
   What: her lines are KEILAN72 phrases, so they show as speech bubbles, get an English gloss only the first time they
   are heard, and teach their words (hearPhrase72). She speaks on cause, not on a timer:
     - the first time the Castilian comes near: is he Castilian, and what does he know;
     - on landing day, if her warning in the night was the ship: the ship on the sea, she saw it;
     - the Castilians will come to the beach tonight (her warning, inferred: -ka);
     - at night with the Pale near her: the Pale are in the woods, come home;
     - if Mateo stands on her mother's ground after dusk: this land is her mother's, do not take it;
     - if her mother is dead: my mother died, I saw it (once a day while grief lasts);
     - otherwise, once a day: you are at my mother's house (a guest), or the hearth welcome once he is trusted.
   Each spoken event goes into her memory (remember68) and the island's (event71); trust is law.rel, the same approval
   the talk menu reads.
   Every line is built from the lexicon and endings only, and is flagged for Jessie to check (docs/LISUNA.md section 4).
   Why: plan section 2 (dialogue for each stage; the island remembers).
   Research: KEILAN72 grammar (evidentials -tha/-sen/-ka/-ruu, cases -n/-sa/-ki), docs/LISUNA.md.
   ===================================================================================================================== */
const LISUNA_VOICE = (() => {
  const W = (f, lemma, sfx) => ({ f, lemma, sfx: sfx || [] });
  const LINES = [
    { id: 'lisunaAsk', k: 'Si Kastila aane? Hen tensine?', gloss: 'you Castilian is-question? what know-question?', en: 'You are Castilian? What do you know?', use: 'Lisuna, first meeting (Jessie to check)',
      words: [W('Si', 'si'), W('Kastila', 'Kastila'), W('aane', 'aa', ['ne']), W('Hen', 'hen'), W('tensine', 'tensi', ['ne'])] },
    { id: 'lisunaShip', k: 'Venatamo venasa aatha.', gloss: 'ship sea-at exist-witnessed', en: 'A ship is on the sea. I have seen it.', use: 'Lisuna, her warning (Jessie to check)',
      words: [W('Venatamo', 'venatamo'), W('venasa', 'vena', ['sa']), W('aatha', 'aa', ['tha'])] },
    { id: 'lisunaTonight', k: 'Kastila humeisa aikonka.', gloss: 'Castilians tonight come-future-inferred', en: 'The Castilians will come tonight. I worked it out.', use: 'Lisuna, the second landing (Jessie to check)',
      words: [W('Kastila', 'Kastila'), W('humeisa', 'humeisa'), W('aikonka', 'aiko', ['on', 'ka'])] },
    { id: 'lisunaPale', k: 'Nuvetan olvunsa aatha. Tamoki nuve.', gloss: 'the-Pale woods-at exist-witnessed. home-toward return', en: 'The Pale are in the woods. I have seen them. Come home.', use: 'Lisuna, at night (Jessie to check)',
      words: [W('Nuvetan', 'nuvetan'), W('olvunsa', 'olvun', ['sa']), W('aatha', 'aa', ['tha']), W('Tamoki', 'tamo', ['ki']), W('nuve', 'nuve')] },
    { id: 'lisunaGround', k: 'Te thaal inun aatha. Ma kuthe.', gloss: 'this hearth-land mother-of exist-witnessed. not take', en: "This ground is my mother's. I have seen it. Do not take it.", use: 'Lisuna, on her mother\'s ground (Jessie to check)',
      words: [W('Te', 'te'), W('thaal', 'thaal'), W('inun', 'inu', ['n']), W('aatha', 'aa', ['tha']), W('Ma', 'ma'), W('kuthe', 'kuthe')] },
    { id: 'lisunaGrief', k: 'Nen inu hentiltha.', gloss: 'my mother die-past-witnessed', en: 'My mother died. I saw it.', use: 'Lisuna, grief (Jessie to check)',
      words: [W('Nen', 'ne', ['n']), W('inu', 'inu'), W('hentiltha', 'henta', ['il', 'tha'])] },
    { id: 'lisunaGuest', k: 'Inun tamosa si.', gloss: 'mother-of house-at you', en: "You are at my mother's house.", use: 'Lisuna, to a guest she does not trust yet (Jessie to check)',
      words: [W('Inun', 'inu', ['n']), W('tamosa', 'tamo', ['sa']), W('si', 'si')] },
    { id: 'lisunaKnock', k: 'Ne silotha.', gloss: 'I hear-witnessed', en: 'I hear it.', use: 'Lisuna, the knocks (Jessie to check)',
      words: [W('Ne', 'ne'), W('silotha', 'silo', ['tha'])] },
  ];
  try { for (const p of LINES) if (!KEILAN72.phrases.some(q => q.id === p.id)) KEILAN72.phrases.push(p); } catch (_) {}
  const api = { lines: LINES, said: [], state: { met: false, day: {}, cool: 0 } };
  const night = () => typeof tod === 'number' && (tod < .23 || tod > .8);
  const mother = () => { const m = LISUNA_HOME.mother(); return m && !m.dead ? m : null; };
  function say(e, id, memory) {
    let heard = false;
    try { heard = islanderSay72(e, id); } catch (_) {}
    if (!heard) return false;
    api.said.push(id); if (api.said.length > 24) api.said.shift();
    api.state.day[id] = dayCount; api.state.cool = 14;
    try { if (memory) remember68(e, 'lisuna:' + id, memory, 0); } catch (_) {}
    try { event71('lisunaSpoke', { line: id, x: e.x, z: e.z }); } catch (_) {}
    return true;
  }
  const once = id => api.state.day[id] === dayCount;
  function paleNear(e, r) {
    for (const o of ents) if (o && !o.dead && FOE_TYPES69.has(o.type) && Math.abs(o.x - e.x) < r && Math.abs(o.z - e.z) < r) return true;
    return false;
  }
  let acc = 0;
  function tick(dt) {
    if (!running || inMenu || paused || (acc += dt) < .5) return;
    const step = acc; acc = 0;
    const st = api.state; if (st.cool > 0) { st.cool -= step; return; }
    const e = LISUNA_HOME.entity(); if (!e || e.dead || e.hidden || LISUNA_HOME.hidden()) return;
    const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 12 || Math.abs(e.y - P.y) > 4) return;
    const m = mother(), rel = (law.rel && law.rel[e.v.name]) || 0;
    if (!m && (LISUNA_HOME.mother() || (typeof CEM63 !== 'undefined' && CEM63.people.some(g => g.n === 'Mira Vale'))) && d < 7 && !once('lisunaGrief')) {
      say(e, 'lisunaGrief', 'I told the Castilian my mother died. He listened, or he did not.'); return;
    }
    if (!st.met && d < 6) {
      if (say(e, 'lisunaAsk', 'The Castilian came near my mother\'s house. I asked him what he knows.')) { st.met = true; try { law.rel[e.v.name] = rel; } catch (_) {} }
      return;
    }
    const warn = (() => { try { const shore = HH.shore18.state(); return shore.firstArrival === dayCount ? shore.lisuna?.warning : null; } catch (_) { return null; } })();
    if (warn === 'ship' && d < 8 && !st.warned) { if (say(e, 'lisunaShip', 'I told the Castilian about the ship I saw on the sea.')) st.warned = true; return; }
    if (warn === 'boat' && d < 8 && !st.tonight) { if (say(e, 'lisunaTonight', 'I told him the others will come to the beach at night.')) st.tonight = true; return; }
    if (night() && paleNear(e, 26) && !once('lisunaPale')) { say(e, 'lisunaPale', 'The Pale came near the houses. I called the Castilian home.'); return; }
    if (night() && m && m.v.home != null && d < 5 && !once('lisunaGround')) {
      const h = (typeof homeOf === 'function') ? homeOf(e) : null, c = h && (h.door || h); /* homeOf: {x, z, door}, or [x, y, z] */
      const hx = c ? (c.x ?? c[0]) : NaN, hz = c ? (c.z ?? c[2]) : NaN;
      if (isFinite(hx) && isFinite(hz) && Math.hypot(P.x - hx, P.z - hz) < 7) {
        if (say(e, 'lisunaGround', 'The Castilian stood on my mother\'s ground after dark. I told him it is hers.')) { try { law.rel[e.v.name] = rel - 2; } catch (_) {} }
        return;
      }
    }
    if (st.met && d < 5 && !once('lisunaGuest') && !once('welcome')) say(e, rel > 20 ? 'welcome' : 'lisunaGuest', null);
  }
  const hook = id => ({ id: 'lisuna-voice/' + id, owner: 'codex', order: 180290 });
  HH.on('tick:after', tick, hook('tick'));
  HH.on('extSave:filter', d => { d.lisunaVoice16 = { met: api.state.met, warned: !!api.state.warned, tonight: !!api.state.tonight, day: api.state.day }; return d; }, hook('save'));
  HH.on('extLoad:after', d => { const v = d && d.lisunaVoice16; api.state = { met: !!(v && v.met), warned: !!(v && v.warned), tonight: !!(v && v.tonight), day: (v && v.day) || {}, cool: 0 }; }, hook('load'));
  const reset0 = extReset; extReset = function () { api.state = { met: false, day: {}, cool: 0 }; api.said.length = 0; return reset0.apply(this, arguments); };
  window.LISUNA_VOICE = api;
  return api;
})();
