/* BODYTYPES16: the body types, to choose in the character customization.
   What: one list for every place where a person is made: starving, half-starved, slim, average, strong, sturdy, heavy, very heavy. The
   live customization (Create a Sim, the tab Body, the row "Body type") reads it here, and so does the heirs' creator when it goes live.
   Why: Jessie, 28 Dec 2026: "All of these things need to be added to the character customization so it can be used and make customization
   more dynamic", then "Add the body types to the character customization". Until now the row had four, all of the old middle shapes.
   How: a type is flesh, not bones: it sets fat and muscle in kilograms (HUNGER16, 055zzj) and leaves height, shoulders, hips and legs as they
   were chosen. The starved two end at the bodies drawn over a real skeleton (055zzh, tools/people/starved), the very heavy one at Jessie's
   max-weight sculpt. It is only where somebody begins: what they eat, carry and suffer goes on changing them, so whoever begins starving is
   starving, slow and cold, and has to eat their way back, a little at a time (docs/BODY-SHAPE.md; Keys 1950).
   Who: adults. Under 18 the row keeps the middle types only.
   Saves: nothing of its own. The row says what the body is by its numbers, so an old save reads as the type it is nearest to.
   Cost: nothing in play. */
const BODYTYPES16 = (() => {
  /* w: weight against this person's healthy weight, for the types below it (HUNGER16: under .95 thin, .85 wasting, .75 starving, .62 dying) */
  const TYPES = [
    { id: 'starving', word: 'Starving', says: 'Skin over bone. You begin weak, and have to eat your way back.', w: .635, thin: 1 },
    { id: 'half', word: 'Half-starved', says: 'Months of too little. The ribs show, and the hips.', w: .785, thin: 1 },
    { id: 'slim', word: 'Slim', says: 'Little to spare.', fat: .18, fit: .35, kid: 1 },
    { id: 'average', word: 'Average', says: 'Enough to eat, enough to do.', fat: .37, fit: .4, kid: 1 },
    { id: 'strong', word: 'Strong', says: 'Years of hard work, and food to match it.', fat: .22, fit: .9, kid: 1 },
    { id: 'sturdy', word: 'Sturdy', says: 'Solid: muscle with fat over it.', fat: .52, fit: .72, kid: 1 },
    { id: 'heavy', word: 'Heavy', says: 'More than enough, for a long time.', fat: .76, fit: .45 },
    { id: 'max', word: 'Very heavy', says: 'As heavy as a body gets on this island.', fat: 1, fit: .42 } ];
  const api = { TYPES, get: id => TYPES.find(t => t.id === id) || null };
  api.list = age => TYPES.filter(t => (age ?? 30) >= 18 || t.kid);
  /* flesh only; whoever calls it bumps the mesh (casDirty here, bump in the heirs' creator) */
  api.set = (d, id) => {
    const t = api.get(id); if (!t || !d) return false; delete d.starve1; delete d.bm16; delete d._s16;
    if (!t.thin) { d.fat = d.baseFat = t.fat; d.fit = d.baseFit = t.fit; return true; }
    d.fat = d.baseFat = .3; d.fit = d.baseFit = .4; const b = HUNGER16.bm(d), v = d._v; b.fm = +(b.wh * (.035 + .05 * (t.w - .6))).toFixed(3); b.ffm = +(b.wh * t.w - b.fm).toFixed(3); b.low = t.w; HUNGER16.sync(d); d._v = v; return true;
  };
  /* what the numbers say: the nearest type, or none when the sliders have left all of them */
  api.of = d => {
    if (!d) return ''; const st = d.starve1 || 0; if (st > .25) return st > .72 ? 'starving' : 'half';
    let best = '', near = .012; for (const t of TYPES) { if (t.thin) continue; const e = (t.fat - (d.fat ?? .35)) ** 2 + (t.fit - (d.fit ?? .4)) ** 2; if (e < near) { near = e; best = t.id; } } return best;
  };

  /* the live customization: the tab Body (in the story too, after the parents: Jessie, 28 Dec 2026) and the first page, where the row says man or woman as well */
  const _rows = casRows; casRows = function (tab) {
    const Rw = _rows.apply(this, arguments); if (tab !== 'body' && tab !== 'quick' || !CAS.on || CAS.opts.limited) return Rw;
    try {
      const d = CAS.draft, age = CAS.holder && CAS.holder.age ? CAS.holder.age() : 30, L = api.list(age); if (d.castId || d.asFounder16 || age < 13) return Rw;
      if (tab === 'quick') { const i = Rw.findIndex(r => r.l === 'Body' && r.t === 'c'); if (i < 0) return Rw; const s = () => (d.frame ?? .5) < .5 ? 'f' : 'm';
        Rw[i] = rC('Body', [['', 'Your own (fine-tuned)'], ...['f', 'm'].flatMap(x => L.map(t => [x + ':' + t.id, (x === 'f' ? 'Woman, ' : 'Man, ') + t.word.toLowerCase()]))], () => { const o = api.of(d); return o ? s() + ':' + o : ''; },
          v => { if (!v) return; const [x, id] = v.split(':'); if (x !== s()) { d.frame = x === 'f' ? .12 : .88; if (x === 'f' && d.beard !== 'none') d.beard = 'none'; } api.set(d, id); }, 'quick'); return Rw; }
      let i = Rw.findIndex(r => r.l === 'Body type'); const row = rC('Body type', [['', 'Your own'], ...L.map(t => [t.id, t.word])], () => api.of(d), id => { if (id) api.set(d, id); });
      if (i >= 0) Rw[i] = row; else { Rw.push(row); for (const [k, l] of BODY_SLIDERS) if (!Rw.some(r => r.k === k)) Rw.push(rS(k, l)); }
      /* the weight by hand: a starving body that is given weight is not starving any more, and the kilograms are counted anew */
      for (const r of Rw) if (r.k === 'fat' || r.k === 'fit') { const set = r.set; r.set = v => { set(v); if (r.k === 'fat') delete d.starve1; delete d.bm16; delete d._s16; }; }
    } catch (e) { console.warn('body types', e); }
    return Rw;
  };
  /* "Your own" is a word for what the sliders made, not a type: stepping past it goes on to the next */
  const _step = cbStep; cbStep = function (i, dir, mult) {
    const r = CBT.rows[i]; if (!r || r.t !== 'c' || !(r.l === 'Body type' && CBT.tab === 'body' || r.l === 'Body' && CBT.tab === 'quick') || !r.o.length || r.o[0][0]) return _step.apply(this, arguments);
    const L = r.o.filter(q => q[0]), at = L.findIndex(q => q[0] === r.get()), n = at < 0 ? (dir > 0 ? 0 : L.length - 1) : (at + dir + L.length) % L.length; cbChange(i, q => q.set(L[n][0])); try { sfx.ui && sfx.ui(); } catch (_) {}
  };
  const _rand = casRandTab; casRandTab = function (t) { if (t === 'body' || t === 'all') { const d = CAS.draft; delete d.starve1; delete d.bm16; delete d._s16; } return _rand.apply(this, arguments); };
  return api;
})();
try { window.BODYTYPES16 = BODYTYPES16; } catch (_) {}
