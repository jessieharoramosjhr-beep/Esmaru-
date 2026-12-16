/* Take a house with someone in your hands (the Dark Path).
   Jessie, 16 Dec 2026: "You can't claim a house while holding someone, you should be able to pick a woman and house on the
   spot when in dark path". Two holds blocked it:
   - carrying a living person: actionsFor (011, v101:11744) returned only "Put X down", so no other action could show;
   - the grapple hold: Triangle means throw or choke, and the prompt offered nothing else.
   Now, at the door of a house you could take (darkHouseAt108, 027), Y while carrying, or Triangle while gripping, offers
   to take the house and the person with it, on the spot, behind the same confirmation the plain take uses. Dragging
   someone already let the menu through; it gains the same "and bring them in".
   The captive goes through the house-captive system (st116Take, 030), the way someone set down tied at your house
   already did: the household's grief, their memory of it and the vale's anger follow from there. */
const DARKHOLD16 = (() => {
  const api = { n: 0, err: null, last: null };
  const on = () => { try { return typeof dark108On === 'function' && dark108On() && typeof darkHouseAt108 === 'function'; } catch (_) { return false; } };
  const first = e => { try { return typeof st114First === 'function' ? st114First(e) : String(e.v.name).split(' ')[0]; } catch (_) { return 'them'; } };
  /* who is in your hands, and how */
  function inHands() {
    try {
      if (BODY63.carry && BODY63.carry.living63 && !BODY63.phase) { const e = typeof carryEntity63 === 'function' ? carryEntity63() : null; return e && e.v ? { e, how: 'carry' } : null; }
      if (CB.grap && CB.grap.type === 'hold' && CB.grap.e && CB.grap.e.v && !CB.grap.e.dead) return { e: CB.grap.e, how: 'grip' };
      if (typeof CARRY72 !== 'undefined' && CARRY72.e && CARRY72.e.v && !CARRY72.e.dead && !CARRY72.e.carcass72) return { e: CARRY72.e, how: 'drag' };
    } catch (_) {}
    return null;
  }
  /* an untaken house at the door you stand at */
  function door() { if (!on()) return null; const L = (CAMP70.dark && CAMP70.dark.list) || {}; if (L.house) return null; const i = darkHouseAt108(); return i == null ? null : i; }
  function held(e) { try { return typeof st115Held === 'function' && st115Held(e); } catch (_) { return false; } }
  /* the person goes into the house as its captive: set down, bound, kept there */
  function bring(e, how) {
    if (!e || held(e)) return;
    if (how === 'grip') { CB.grap = null; try { if (e.brawl) cbEndBrawl(e, ''); } catch (_) {} }
    if (how === 'drag') try { dropDrag72(); } catch (_) {}
    if (how === 'carry') { e.darkTake16 = dayCount; try { setBodyDown63(false); } catch (_) {} return; } /* taken once she is on the ground (tick below) */
    e.hold63 = e.hold63 || { left: 1e9, incident: null, custody: true }; take(e);
  }
  function take(e) {
    try { if (typeof st116Take === 'function') st116Take(e, 'house'); else if (typeof st115TakeHostage === 'function') st115TakeHostage(e, st115MyHouse()); } catch (err) { api.err = String(err && err.message); }
    try { remember68(e, 'dark16-taken-with-house', 'They took the house and me with it, on the same breath.', playerDNA().uid); } catch (_) {}
    api.last = { who: e.v.name, held: held(e) };
  }
  function takeWith(i, hand) {
    const h = darkHouse108(i), e = hand && hand.e, who = e ? first(e) : null;
    const body = '<p>' + htmlText67(darkThings108({ family: darkFamily108(h) })) + '</p><p>' + htmlText67('Whoever lives here will not sleep here again. You can take only one house.' + (e ? ' ' + who + ' goes in with you, and is kept there.' : '')) + '</p>';
    panel70('Take ' + h.name.replace(/^The /, 'the ') + (e ? ', and ' + who + '?' : '?'), body,
      [['darkTake16', e ? 'Take them both' : 'Take it', () => { closePanel(); if (!darkTakeHouse108(i)) return; api.n++; const now = inHands(); if (e && now && now.e === e) bring(e, now.how); else if (e) { e.hold63 = e.hold63 || { left: 1e9, incident: null, custody: true }; take(e); } }],
       ['darkLeave16', 'Not this one', closePanel]]);
  }
  api.takeWith = takeWith; api.inHands = inHands; api.door = door;

  /* carrying: Y offers the house beside "Put X down" (the carry list is built outside the filters, so this wraps it) */
  { const old = actionsFor; actionsFor = function () {
      const a = old.apply(this, arguments);
      try { const i = door(); if (i == null || !Array.isArray(a)) return a; const hand = inHands(); if (!hand) return a; const h = darkHouse108(i);
        for (let k = a.length - 1; k >= 0; k--) if (a[k] && /^Take this house · /.test(a[k].n || '')) a.splice(k, 1);
        a.unshift({ n: 'Take this house · ' + h.name + ', with ' + first(hand.e), ic: '', fn: () => takeWith(i, inHands() || hand) }); /* the hold can be mid-phase once the menu opens: keep who was offered (fix, 16 Dec) */ } catch (err) { api.err = String(err && err.message); }
      return a; }; }
  /* carrying, on the pad: Y is bound straight to "Put her down" (011 bodyUse63 through st116Use), and the carry prompt shows
     only that, so the house could not be chosen without a mouse (seen in holding-house, 16 Dec). At such a door Y now opens
     the choice, as the cave offering and the cave house do for their carries (054n, 054q) */
  if (typeof st116Use === 'function') { const old = st116Use; st116Use = function () {
      try { const i = door(), hand = inHands(); if (i != null && hand && hand.e && BODY63.carry && !BODY63.phase) { const h = darkHouse108(i), who = first(hand.e);
          const o = [{ n: 'Take this house · ' + h.name + ', with ' + who, ic: '', fn: () => takeWith(i, inHands() || hand) }, { n: 'Put ' + who + ' down', ic: '', fn: () => setBodyDown63(false) }];
          o.name = who; openPie(o); return true; } } catch (err) { api.err = String(err && err.message); }
      return old.apply(this, arguments); }; }
  if (typeof st116Label === 'function') { const old = st116Label; st116Label = function () {
      try { const i = door(), hand = inHands(); if (i != null && hand && hand.e && BODY63.carry) return 'Take this house, or set ' + first(hand.e) + ' down'; } catch (_) {}
      return old.apply(this, arguments); }; }
  /* gripping: the second Triangle at such a door takes the house instead of throwing (before the fire throw and the plain throw) */
  { const old = cbGrapple; cbGrapple = function () {
      try { const i = door(), hand = inHands(); if (i != null && hand && hand.how === 'grip') { takeWith(i, hand); return; } } catch (err) { api.err = String(err && err.message); }
      return old.apply(this, arguments); }; }
  /* and the prompt says so */
  { const old = promptContext70; promptContext70 = function () {
      const r = old.apply(this, arguments);
      try { if (r && r.rows && CB.grap && CB.grap.type === 'hold' && door() != null) { const who = first(CB.grap.e); r.rows = r.rows.map(q => q[0] === 3 ? [3, 'Tap: take this house, with ' + who + ' · hold: choke'] : q); } } catch (_) {}
      return r; }; }
  /* the carried one is taken once she is set down at the house */
  HH.on('tick:filter', function (r) {
    try { if (!api.n) return r; for (const e of ents) { if (!e.darkTake16 || e.dead || e.carried63) continue; if (dayCount - e.darkTake16 > 1) { e.darkTake16 = 0; continue; }
        if (BODY63.phase) continue; e.darkTake16 = 0; if (!held(e)) { e.hold63 = e.hold63 || { left: 1e9, incident: null, custody: true }; take(e); } } } catch (err) { api.err = String(err && err.message); }
    return r; }, { id: 'lead/darkhold16:tick', owner: 'lead', order: 99499 });
  window.DARKHOLD16 = api; return api;
})();
