/* ===================== [THE CLAIM v1.12.5] BEGIN ===================== */
/* owner claudeA. Jessie: "the switch from first light to dark heir felt so boring too, me claiming the land is mine wouldn't
   simply mean that it is, that's boring and also tone deaf."
   Claiming a household's used parcel was one confirm panel: post the claim, the title is yours, the Dark Path begins. A claim
   read from a paper does not move anyone. Now:
   - the claim is made on the field, in front of the household: you read the charter aloud, the owner answers, and you can
     still roll it up again (that is remembered too);
   - if you press it, the claim is posted and the Dark Path begins, but the household does not leave. By day they hold
     their field: they walk to it and stand there, with their goats, and nothing can be built on them;
   - the first night someone pulls up the claim stakes and lays them by your fire;
   - to make the claim true you must choose how, and each is its own act with its own record: have the crew drive them off,
     send to the Crown magistrate for a writ and wait for soldiers to watch them carry their things away, or withdraw the
     claim from that field and build somewhere else.
   The existing seizure (HH.housing17.seize: route commit, standing, memory) still does the bookkeeping at the moment of
   commitment. State is saved as claim1125. */
(function () {
  'use strict';
  const fresh = () => ({ v: 1, on: 0, owner: '', ownerName: '', plot: null, since: 0, stakes: 0, writ: 0, writDue: 0, end: '', ended: 0, tried: 0 });
  let K = fresh(), bypass = false, scan = 0;
  const first = a => String((a && a.v && a.v.name) || '').split(' ')[0];
  const H = () => HH.housing17;
  const Q = () => { try { return H().model().state(); } catch (_) { return null; } };
  const owner = () => { try { return H().person(K.owner || (Q() || {}).owner); } catch (_) { return null; } };
  const note = s => { try { campaignEvent70('claim1125', s); } catch (_) {} try { hearthEvent63('community', s); } catch (_) {} };
  const stand = (g, n, why) => { try { if (!isCreative()) addStanding(g, n, why, { public: true }); } catch (_) {} };
  const scene = q => playStoryScene69(q);
  const day = () => gameHour() >= 7 && gameHour() < 19;
  /* 052 turns any scene with a Keilan speaker into the gesture exchange when nobody can translate, unless its id starts
     contact18-. With no interpreter the claim is still read, untranslated, so those scenes carry that prefix. */
  const heard = a => { try { return !HH.contact18 || HH.contact18.canUnderstand(a); } catch (_) { return true; } };
  const sid = (a, id) => (heard(a) ? '' : 'contact18-') + id;
  function household() { const o = owner(); if (!o) return []; let h = null; try { h = H().homeOf(o); } catch (_) {}
    return villagers().filter(e => e && e.v && !e.dead && !e.hidden && !e.v.captive && (e === o || (h && (() => { const p = propById(e.v.home); return p && p.x >= h.x - 1 && p.x < h.x + h.W + 1 && p.z >= h.z - 1 && p.z < h.z + h.D + 1; })()))).slice(0, 5); }
  function onField() { if (!K.on || !K.plot) return []; return household().filter(e => Math.hypot(e.x - K.plot.x, e.z - K.plot.z) < K.plot.r + 2); }
  function bring(o) { /* the owner comes up the path when word reaches them */
    try { if (!o) return; try { if (nearStoryActor69(o)) return; } catch (_) {} const a = P.yaw || 0; for (const r of [2.5, 3, 4]) for (let k = 0; k < 8; k++) { const ang = a + k * .785, x = P.x - Math.sin(ang) * r, z = P.z - Math.cos(ang) * r, y = groundY(Math.floor(x), Math.floor(z)) + 1; if (y > SEA && Math.abs(y - P.y) < 2 && standOK(Math.floor(x), y, Math.floor(z))) { Object.assign(o, { x, y: y + .02, z, vx: 0, vz: 0 }); o.v.path = null; o.v.gk = null; return; } } } catch (_) {}
  }
  function backOut(o, at) { K.tried = dayCount || 1; stand('originals', -3, 'Threatened a household with a claim on its used ground');
    try { addFriend(o, -6); remember68(o, 'claimthreat', 'The steward read a claim to our field, then rolled it up again.', P); } catch (_) {}
    note('You read ' + (at === 'read' ? 'the charter to ' : 'out the start of a claim on ') + first(o) + '’s field, then rolled it up again. The household will remember that it was read.');
    try { saveGame(false); } catch (_) {} endStoryScene69();
  }
  /* the reading */
  function reading() {
    const st = Q(), o = owner(); if (!st || !o) { bypass = true; try { return H().confirmSeize(); } finally { bypass = false; } }
    bring(o);
    const soft = (() => { try { return HH.contact1125 && HH.contact1125.state().interp === 'soften'; } catch (_) { return false; } })();
    let ok = false; try { ok = safeSceneActor69(o); } catch (_) {}
    if (!ok) { bypass = true; try { return H().confirmSeize(); } finally { bypass = false; } } /* nobody safe to read to: the plain panel, as before */
    if (!heard(o)) { let k = ''; try { const p = phrase72('welcome'); k = p.k + '\n\n'; } catch (_) {}
      return scene({ id: sid(o, 'claim1125-read'), actor: o, title: o.v.name + ' · the claim', gesture: 'palm',
        line: '(You unroll the charter at the edge of the field and read it aloud in Castilian. ' + first(o) + ' watches your mouth, not the paper. Not one word of it reaches them. On these islands claims like this were read exactly so, to people who could not understand them.)\n\n' + k +
          '(They say something. You do not understand it either.)',
        choices: [
          { id: 'post', text: 'Post the claim anyway. Nobody here can tell them what it says.', run: () => commit(o) },
          { id: 'stop', text: 'Roll the charter up again.', run: () => backOut(o, 'start') }
        ] }); }
    return scene({ id: 'claim1125-read', actor: o, title: o.v.name + ' · the claim', gesture: 'palm',
      line: '(You unroll the charter at the edge of the field. The words are Castilian and the seal is a king’s. Behind you the household’s goats go on grazing.)\n\n' +
        'Word came up the path that you mean to read us a paper. Go on, then. Read it to the field.',
      choices: [
        { id: 'read', text: 'Read the charter aloud: this ground is granted to the company under the Crown.', run: () => answer(o, soft) },
        { id: 'stop', text: 'Roll the charter up again.', run: () => backOut(o, 'start') }
      ] });
  }
  function answer(o, soft) {
    return scene({ id: 'claim1125-answer', actor: o, title: o.v.name + ' · the claim', gesture: 'point',
      line: (soft ? '(The interpreter translates every word, exactly as they warned you they would.)\n\n' : '') +
        'You read a paper to my field. My field did not answer.\n\n' +
        'My grandmother’s grandmother cleared these stones. We bury our dead on that rise. A king who has never seen this valley cannot give it to you, and you cannot take it by saying so.\n\n' +
        'If you want it, you will have to move us. Are you going to move us?',
      choices: [
        { id: 'move', text: '“If I have to. The claim stands.”', run: () => commit(o) },
        { id: 'stop', text: '“No. I won’t.” Roll the charter up.', run: () => backOut(o, 'read') }
      ] });
  }
  function commit(o) {
    const st = Q(); endStoryScene69(false);
    let r = false; bypass = true; try { r = H().seize(); } finally { bypass = false; }
    if (!r && !(Q() && Q().terms === 'seized')) return false;
    K = { ...fresh(), on: 1, owner: String(uid68(o)), ownerName: o.v.name, plot: st && st.plot ? { x: st.plot.x, z: st.plot.z, y: st.plot.y, r: st.plot.r || 13 } : { x: o.x, z: o.z, y: o.y, r: 10 }, since: dayCount || 1, stakes: 0 };
    note('The claim on ' + first(o) + '’s field was posted under the charter. The household did not leave.');
    try { saveGame(false); } catch (_) {}
    setTimeout(() => { try { closePanel(); } catch (_) {}
      scene({ id: sid(o, 'claim1125-after'), actor: o, title: o.v.name + ' · the claim', gesture: 'listen',
        line: heard(o) ? 'Then we will be here at dawn with the goats, the way we were before your ship came.\n\nYour paper can sleep in the field with us.'
          : '(You drive the claim stakes in at the corners. ' + first(o) + ' watches every one go in. Then they sit down on the field, among the goats, and do not get up.)',
        choices: [{ id: 'ok', text: 'Leave them standing in the field.', run: () => { endStoryScene69(); toast('claim1125', 'The claim is posted, and ' + first(o) + '’s household is still on its land. A claim is only words until someone makes it true.', 7500); } }] }); }, 140);
    return true;
  }
  /* making it true, or not */
  function order(a) { const o = owner() || a;
    return scene({ id: sid(a, 'claim1125-order'), actor: a, title: a.v.name + ' · the field', gesture: 'palm',
      line: !heard(a) ? '(' + first(a) + ' plants their feet and shakes their head. No interpreter is needed for this.)' : a === o ? 'No.\n\n(' + first(a) + ' does not raise their voice. The others step closer to them.)' : 'Ask ' + first(o) + '. Then ask the rest of us. The answer is no.',
      choices: [
        { id: 'force', text: 'Have the crew drive them off the field.', run: () => drive(a) },
        { id: 'writ', text: K.writ ? 'Wait for the Crown writ.' : 'Send to the Crown magistrate for a writ · 20 coin', run: () => { endStoryScene69(); askWrit(); } },
        { id: 'withdraw', text: 'Withdraw the claim on this field.', run: () => withdraw(a) },
        { id: 'leave', text: 'Walk away for now.', run: endStoryScene69 }
      ] });
  }
  function finish(how, line) { K.end = how; K.ended = dayCount || 1; K.on = 0; for (const e of household()) { e.v.path = null; e.v.gk = null; }
    note(line); try { saveGame(false); } catch (_) {} }
  function drive(a) { endStoryScene69();
    const V = household(); stand('originals', -8, 'Had a household driven off its field');
    for (const e of V) { try { addFriend(e, -14); bumpFeel(e, 'fear', 30, 'driven off'); bumpFeel(e, 'anger', 30, 'driven off'); remember68(e, 'drivenoff', 'The company drove us off our field with staves and shouting.', P); } catch (_) {}
      e.v.path = null; e.v.gk = null; }
    finish('force', 'The crew drove ' + K.ownerName + '’s household off the field with staves and shouting. Nobody was killed. Everybody saw.');
    toast('claim1125', 'The household is driven off the field. The ground is yours to build on, and the valley saw how it was done.', 7500);
  }
  function askWrit() {
    if (K.writ) { toast('claim1125', 'The writ is on its way. The magistrate’s answer comes on day ' + K.writDue + '.', 5000); return; }
    if (!isCreative() && (town.coin || 0) < 20) { toast('claim1125', 'The magistrate’s clerk wants 20 coin to write the writ. Nothing was sent.', 5000); return; }
    if (!isCreative()) town.coin -= 20; K.writ = dayCount || 1; K.writDue = (dayCount || 1) + 2;
    note('You sent 20 coin to the Crown magistrate for a writ against ' + K.ownerName + '’s household.'); try { saveGame(false); } catch (_) {}
    toast('claim1125', 'A rider takes your letter to the magistrate. The writ, if it comes, will come with soldiers, in two days.', 6500);
  }
  function writArrives() {
    const V = household(); stand('crown', 3, 'The magistrate upheld the company’s charter'); stand('originals', -6, 'A household was put off its field under a Crown writ');
    for (const e of V) { try { addFriend(e, -10); remember68(e, 'writ', 'Two soldiers stood at our field while we carried our things away. The paper said it was lawful.', P); } catch (_) {} }
    finish('writ', 'The Crown writ came with two soldiers. They stood at the field while ' + K.ownerName + '’s household carried its things away. The paper says it was lawful.');
    toast('claim1125', 'The writ has come. Two soldiers watch ' + K.ownerName + '’s household carry its things off the field. On paper, it is lawful now.', 8000);
  }
  function withdraw(a) { endStoryScene69(); stand('originals', 3, 'Withdrew a claim on a household’s field');
    try { addFriend(a, 4); remember68(a, 'claimwithdrawn', 'The steward took the claim off our field. They had still posted it.', P); } catch (_) {}
    finish('withdrawn', 'You withdrew the claim on ' + K.ownerName + '’s field. The household keeps it. The Dark Path does not end because you changed your mind, and they will not forget that you tried.');
    toast('claim1125', 'You withdraw the claim on that field. Build somewhere nobody is standing.', 6500);
  }

  /* the confirm panel becomes the reading */
  const oldRender = cmxRender;
  cmxRender = function (title) { try { if (!bypass && title === 'Claim occupied-use land?' && running && !demo94IsSandbox()) { const st = Q(); if (st && !st.terms && owner()) { try { closePanel(); } catch (_) {} setTimeout(reading, 60); return; } } } catch (err) { try { console.warn('claim1125', err); } catch (_) {} } return oldRender.apply(this, arguments); };
  /* nobody builds on people */
  { const old = placeBP; placeBP = function (type, rot, cx, cz) { try { if (K.on && K.plot && Math.hypot(cx - K.plot.x, cz - K.plot.z) < K.plot.r + 3) { const V = onField(); if (V.length) { toast('claim1125', first(V[0]) + '’s household is standing on that field. Nothing gets built on people.', 5000); return false; } if (K.end === 'withdrawn') { toast('claim1125', 'You withdrew the claim on this field.', 4000); return false; } } else if (K.end === 'withdrawn' && K.plot && Math.hypot(cx - K.plot.x, cz - K.plot.z) < K.plot.r) { toast('claim1125', 'You withdrew the claim on this field. Build somewhere else.', 4500); return false; } } catch (_) {} return old.apply(this, arguments); }; }
  /* the household holds its field by day */
  { const old = villagerAI; villagerAI = function (a, dt) { try { if (K.on && K.plot && day() && a && a.v && !a.dead && !a.hidden && !a.v.sleeping && !a.v.captive && !a.flee && !a.brawl && !a.ko72 && !a.hold63 && !a.carried63) {
      const V = household(); const i = V.indexOf(a); if (i >= 0) { const ang = i * 1.3, x = K.plot.x + Math.cos(ang) * 2.2, z = K.plot.z + Math.sin(ang) * 2.2, y = groundY(Math.floor(x), Math.floor(z)) + 1;
        if (Math.hypot(a.x - x, a.z - z) < 1.6) { a.v.act = 'Holding their field'; a.v.cur = 'hold1125'; try { faceTo(a, P.x - a.x, P.z - a.z, 1.2, dt); } catch (_) {} return; }
        a.v.cur = 'hold1125'; goTo(a, 'hold1125', () => ({ goal: nearGoal(Math.floor(x), Math.floor(z), y, 2), gx: x, gy: y, gz: z }), dt); a.v.act = 'Going to stand on their field'; return; } } } catch (_) {}
    return old.apply(this, arguments); }; }
  HH.on('actionsFor:filter', list => { try { if (!Array.isArray(list) || !K.on) return list; const a = tgtEnt; if (a && household().includes(a)) list.unshift({ n: 'The claim on their field', story105: true, fn: () => order(a) }); } catch (_) {} return list; }, { id: 'claim1125/actions', owner: 'claudeA' });
  HH.on('tick:after', dt => { try { if (!K.on || !running) return; scan -= (+dt || .016); if (scan > 0) return; scan = 1;
      if (!K.stakes && dayCount > K.since && gameHour() >= 6) { K.stakes = dayCount; note('In the night someone pulled up the claim stakes on ' + K.ownerName + '’s field and laid them by your fire.'); toast('claim1125', 'In the night someone pulled up your claim stakes and laid them, neatly, beside your fire.', 7000); try { saveGame(false); } catch (_) {} }
      if (K.writ && dayCount >= K.writDue && day()) writArrives();
      if (!owner()) finish('gone', 'The claim on ' + K.ownerName + '’s field stands. There is no one left to hold it.');
    } catch (_) {} }, { id: 'claim1125/tick', owner: 'claudeA' });
  HH.on('extSave:filter', d => { if (d) d.claim1125 = { ...K }; return d; }, { id: 'claim1125/save', owner: 'claudeA' });
  HH.on('extLoad:after', d => { K = { ...fresh(), ...(d && d.claim1125 || {}) }; scan = 0; }, { id: 'claim1125/load', owner: 'claudeA' });
  { const old = extReset; extReset = function () { const r = old.apply(this, arguments); K = fresh(); return r; }; }
  HH.claim1125 = { state: () => ({ ...K }), reading, order, household, onField };
})();
/* ===================== [THE CLAIM v1.12.5] END ===================== */
