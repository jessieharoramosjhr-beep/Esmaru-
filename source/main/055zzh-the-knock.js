/* KNOCK16 — the knock at night. Someone is at your door after dark asking to come in, and you don't know if it is a person
   who really needs help or a Pale One.
   Why: Jessie's design: "what makes the lady outside your door even scarier is that you don't know if it's a pale one or
   someone who genuinely needs help, either from other npcs, wildlife or weather."
   The real visitors come from the real systems, never from a script:
   - caught by the cold or a storm (MORTAL16: a villager outdoors, soaked or cold);
   - sick, or carrying someone sick (SICK16);
   - chased by wolves (FAUNA72) or fleeing captivity (the enslaved).
   The Pale come the way they already do (the kin who tap at old household doors, kinBrain70).
   At first they are the same: the same knock, the same pleas, the same shape in the dark. Only the tells differ, and every
   tell comes from a system: breath shows in cold air (the Pale breathe none) [G]; the cold shiver and drip; the hurt bleed
   and limp; wolves can be heard behind the hunted; the Pale flinch from a raised lamp; a person answers questions with what
   the game knows about them; a Pale One answers with fragments of the people it took, worst of all in the voice of someone
   you lost. The odds are never shown.
   Consequences: refuse a real person on a cold night and you may find them dead at your door at dawn (ROT16), and the
   village and your crew remember it; open to a Pale One and the danger is inside (breachHome70). */
const KNOCK16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const PLEAS = ['Please. It’s so cold. Let me in.', 'Is anyone there? Please, open the door.', 'For the love of God, let me in.', 'I can’t stay out here. Please.'];
  const STATS = { knocks: 0, real: 0, pale: 0, opened: 0, barred: 0, deadAtDoor: 0, breached: 0, asked: 0, looked: 0, blanket: 0, sent: 0 };
  let K = null, nightOf = -1, checkT = 0;
  const hr = () => typeof gameHour === 'function' ? gameHour() : 12;
  const isNight = () => hr() >= 21 || hr() < 5;
  const nightId = () => hr() < 12 ? dayCount - 1 : dayCount;
  /* the door you are behind */
  function myDoor() {
    try { if (typeof campaignOn70 === 'function' && campaignOn70() && CAMP70.homes) { let best = null, bd = 14; for (const h of CAMP70.homes) { if (!h.door) continue; const d = Math.hypot(h.door.x - P.x, h.door.z - P.z); if (d < bd) { bd = d; best = h; } } if (best) return { x: best.door.x, y: best.door.y, z: best.door.z, home: best, name: best.name }; } } catch (_) {}
    if (IN.on) return { x: P.x + 2, y: P.y, z: P.z, home: null, name: 'your door' };
    return null;
  }
  function airTemp(x, z) { try { if (typeof WEB16 !== 'undefined' && WEB16.F.built) return WEB16.tempAt(WEB16.ci(x, z)); } catch (_) {} return 14; }
  /* ---------- who is out there: the real systems first ---------- */
  function findReal(door) {
    let best = null, bw = 0;
    for (const e of ents) {
      if (e.dead || e.type !== 'villager' || !e.v || e.v.inside || e.v.sleeping || e.hidden) continue; const d = Math.hypot(e.x - door.x, e.z - door.z); if (d > 140) continue;
      const b = e.v.m16, s = e.v.s16; let why = '', w = 0;
      if (b && (b.stage === 'cold' || b.stage === 'umbles' || b.wet > .55 && b.core < 36.6)) { why = 'cold'; w = 3; }
      else if (s && s.sev > .4) { why = 'sick'; w = 2; }
      else if (e.v.captive && e.v.escaped16) { why = 'escaped'; w = 2; }
      else if (ents.some(o => !o.dead && o.hostile && /wolf|dog/.test(o.type || '') && Math.hypot(o.x - e.x, o.z - e.z) < 25)) { why = 'wolves'; w = 3; }
      if (w && w + Math.random() > bw) { bw = w + Math.random(); best = { e, why }; }
    }
    return best;
  }
  function findPale(door) {
    let best = null, bd = 200;
    for (const e of ents) { if (e.dead || !(e.kinHome70 !== undefined || e.type === 'husk' || e.pale)) continue; const d = Math.hypot(e.x - door.x, e.z - door.z); if (d < bd) { bd = d; best = e; } }
    return best;
  }
  function lostName() {
    try { const crew = (town.deadNames || []).slice().reverse(); const kin = crew.find(n => typeof FIFTEEN72 !== 'undefined' && FIFTEEN72[n]) || crew[0]; return kin || ''; } catch (_) { return ''; }
  }
  /* ---------- the knock ---------- */
  function knock(kind, opt) {
    opt = opt || {}; const door = opt.door || myDoor(); if (!door) return null;
    let v = null;
    if (kind === 'pale') { const e = opt.e || findPale(door); v = { kind: 'pale', e, lost: opt.lost != null ? opt.lost : lostName(), why: 'pale' }; }
    else { const r = opt.e ? { e: opt.e, why: opt.why || 'cold' } : findReal(door); if (!r) return null; v = { kind: 'real', e: r.e, why: r.why, name: r.e.v.name }; }
    v.door = door; v.night = nightId(); v.t0 = performance.now(); v.plea = PLEAS[(Math.random() * PLEAS.length) | 0]; v.told = []; v.done = false;
    if (v.e) { v.e.x = door.x + .2; v.e.z = door.z + 1.1; v.e.y = groundY(Math.floor(v.e.x), Math.floor(v.e.z)) + 1; if (v.e.v) { v.e.v.knock16 = v.night; v.e.v.inside = false; v.e.v.sleeping = false; } }
    K = v; nightOf = v.night; STATS.knocks++; STATS[v.kind]++;
    try { if (typeof noiseHit === 'function') { noiseHit(.08, .25, 160); setTimeout(() => noiseHit(.08, .22, 150), 380); setTimeout(() => noiseHit(.08, .26, 170), 760); } } catch (_) {}
    try { caption('[ three knocks at the door ]') } catch (_) {}
    if (!opt.silent) open();
    return v;
  }
  /* ---------- the tells ---------- */
  function tells(v) {
    const t = airTemp(v.door.x, v.door.z), out = [];
    /* breath shows below ~10 C, and higher in wet, still or rainy air (more vapour near saturation) [G] */
    const wetAir = typeof WEB16 !== 'undefined' && WEB16.W && (WEB16.W.reg === 'front' || WEB16.W.reg === 'still'), cold = t < (wetAir ? 13 : 10);
    if (v.kind === 'real') {
      const e = v.e, b = e.v.m16 || {};
      if (cold) out.push('Their breath smokes in the lamplight, fast and ragged.');
      if (v.why === 'cold' || b.wet > .5) out.push('They are soaked through and shaking so hard their teeth knock.');
      if (v.why === 'sick') out.push('Behind the voice, a child coughing, a wet, tearing cough.');
      if (v.why === 'wolves') out.push('Out in the dark, past them, something pants and circles. A torn sleeve, blood on the hand at the shutter.');
      if (v.why === 'escaped') out.push('Bare feet cut to ribbons. A raw ring round one wrist.');
      out.push('When the light lands on their face they squint and lift a hand against it.');
    } else {
      out.push(cold ? 'The night is cold enough to see your own breath. Theirs does not show at all.' : 'It stands very still. It does not shift its weight the way a cold person does.');
      out.push('The clothes hang wet, but nothing drips.');
      out.push('When the light lands on its face it turns away — too fast, all at once.');
      try { if (typeof PETS !== 'undefined' || typeof myDog === 'function') out.push('Somewhere close a dog is barking itself hoarse.'); } catch (_) {}
    }
    return out;
  }
  function answer(v) {
    if (v.kind === 'real') {
      const e = v.e, dir = (() => { try { const b = propById(e.v.home); return b ? dirTo(b.cx, b.cz) : 'nowhere, now'; } catch (_) { return 'the camp'; } })();
      const why = { cold: 'I was caught out on the hill when the rain came. I can’t feel my legs.', sick: 'My little one is burning up. Please — is there a healer?', wolves: 'Wolves. They followed me from the barranco. Please!', escaped: 'I ran. They’ll be after me. Please, hide me.' }[v.why] || 'Please.';
      return '“It’s ' + e.v.name + '. From ' + dir + '. ' + why + '”';
    }
    if (v.lost) return '“It’s me. ' + v.lost + '. You know me. Why won’t you open the door? It’s so cold where I’ve been.”';
    return '“A traveller. Only a traveller. Nobody. Let me in.”';
  }
  /* ---------- the choice ---------- */
  function open() {
    if (!K) return; inMenu = true; paused = true; try { setHud(false) } catch (_) {}
    const v = K, lines = v.told.map(s => '<p class="knock16-t">' + s + '</p>').join('');
    showScreen('<div class="panel"><h2>A knock at ' + (v.door.name || 'the door') + '</h2><p>A voice on the other side: “' + v.plea + '”</p>' + lines +
      '<button class="btn" data-k16="ask">Ask who they are</button><button class="btn" data-k16="look">Look through the shutter with the lamp</button>' +
      '<button class="btn" data-k16="blanket">Pass a blanket through the gap</button><button class="btn" data-k16="hall">Tell them to go to the hall</button>' +
      '<button class="btn pri" data-k16="open">Open the door</button><button class="btn" data-k16="bar">Keep the bar down</button></div>');
    scr.onclick = ev => { const b = ev.target.closest('[data-k16]'); if (!b) return; choose(b.dataset.k16); };
  }
  function close() { scr.onclick = null; try { closePanel() } catch (_) { hideScreen(); inMenu = false; paused = false; } }
  function choose(k) {
    const v = K; if (!v || v.done) { close(); return; }
    if (k === 'ask') { STATS.asked++; v.told.push(answer(v)); open(); return; }
    if (k === 'look') { STATS.looked++; for (const s of tells(v)) if (!v.told.includes(s)) v.told.push(s); open(); return; }
    v.done = true; v.choice = k; close();
    if (v.kind === 'real') resolveReal(v, k); else resolvePale(v, k);
    try { if (typeof COMP16 !== 'undefined') COMP16.door(k, v.kind, v.result); } catch (_) {} /* the company sees what you did at the door */
  }
  function say(e, s) { try { npcSay(e, s, 3200) } catch (_) {} }
  function resolveReal(v, k) {
    const e = v.e, b = e.v.m16 || (typeof MORTAL16 !== 'undefined' ? MORTAL16.body(e) : null);
    if (k === 'open') { STATS.opened++; e.x = P.x + .8; e.z = P.z + .4; e.v.inside = true; if (b) { b.warmT = 8; b.wet = 0; } say(e, 'Thank you. Thank you. I thought I would die out there.');
      try { deed72('door16', 8, 'You opened your door to ' + e.v.name + ' on a bad night.', P, [e]); } catch (_) {} try { remember68(e, 'door16', 'They opened their door to me in the night.') } catch (_) {} v.result = 'sheltered'; }
    else if (k === 'blanket') { STATS.blanket++; if (b) { b.warmT = 6; b.wet = Math.min(b.wet, .3); } say(e, 'God keep you.'); v.result = 'blanket'; v.watch = true; }
    else if (k === 'hall') { STATS.sent++; e.v.cur = null; if (b && (b.stage === 'umbles' || b.stage === 'severe')) { v.watch = true; say(e, 'I… can’t… the hall’s too far…'); v.result = 'sent-too-far'; } else { if (b) b.warmT = 3; say(e, 'The hall. Yes. I’ll try.'); v.result = 'sent'; } }
    else { STATS.barred++; say(e, 'Please… please…'); v.watch = true; v.result = 'barred'; }
    if (v.watch) { e.v.knock16stay = v.night; }
  }
  function resolvePale(v, k) {
    if (k === 'open') { STATS.opened++; STATS.breached++; v.result = 'breach';
      try { caption('It was not ' + (v.lost || 'a traveller') + '.') } catch (_) {}
      try { if (v.door.home && typeof breachHome70 === 'function' && v.e) breachHome70(v.e, campaignHome70(v.e.kinHome70) || v.door.home, v.door.home); else if (v.e) { v.e.hostile = true; v.e.sm = 'attack'; v.e.state = 'hunt'; } } catch (err) { console.warn('knock16', err); }
    } else if (k === 'blanket') { STATS.blanket++; v.result = 'blanket-taken'; try { caption('The blanket is drawn through the gap, slowly. Nothing more.') } catch (_) {} }
    else { if (k === 'bar') STATS.barred++; v.result = k === 'bar' ? 'held' : 'lingers'; try { caption(k === 'bar' ? 'The tapping goes on until the sky greys. Then nothing.' : 'It does not go to the hall. It stays at the door.') } catch (_) {} }
  }
  /* ---------- through the night: the turned-away stay near the door (cold, lost, too weak), then dawn tells ---------- */
  function hold(v) {
    if (!v || v.kind !== 'real' || !v.watch || !v.e || v.e.dead) return; const e = v.e;
    if (Math.hypot(e.x - v.door.x, e.z - v.door.z) > 3) { e.x = v.door.x + .3; e.z = v.door.z + 1.3; }
    e.v.inside = false; e.v.sleeping = false; e.hidden = false; e.dirx = e.dirz = 0; /* out in the weather, not tucked in a house */
  }
  function dawn(v) {
    if (!v || v.kind !== 'real' || v.dawned) return; v.dawned = true; const e = v.e;
    if (e.dead) { STATS.deadAtDoor++;
      const p = props.find(p => p.tid === 'body' && p.victim === e.v.name); if (p) p.atDoor16 = v.door.name;
      try { crier(e.v.name + ' was found dead at ' + (v.door.name || 'a door') + ' at dawn. They had knocked in the night.') } catch (_) {}
      try { deed72('door16', -15, 'You left ' + e.v.name + ' outside your door to die in the night.'); } catch (_) {}
      try { for (const o of villagers()) { const hh = typeof household72 === 'function' ? household72(o) : null; if (o.v.name !== e.v.name && (hh && hh === household72(e) || Math.hypot(o.x - v.door.x, o.z - v.door.z) < 30)) remember68(o, 'door16', e.v.name + ' died at a barred door in the night.'); } } catch (_) {}
      v.result = 'dead at the door';
    } else if (v.result === 'barred') { try { remember68(e, 'door16', 'They kept the bar down on me that night.') } catch (_) {} try { deed72('door16', -6, 'You barred your door against ' + e.v.name + '.'); } catch (_) {} }
  }
  /* ---------- the night's chance of a knock ---------- */
  HH.on('tick:filter', function (r, dt) {
    if (!running || typeof bmOn !== 'undefined' && bmOn || S.knock16 === false) return r;
    try {
      if (K) { if (!K.done && !inMenu && performance.now() - K.t0 > 4000) open(); hold(K); if (!isNight() && hr() < 9 && K.done && K.night !== nightId() - 0 || hr() >= 6 && hr() < 9) dawn(K); if (hr() >= 9 && hr() < 20) K = null; }
      checkT -= dt; if (checkT > 0 || inMenu || K || !isNight() || nightOf === nightId()) return r; checkT = 20;
      const door = myDoor(); if (!door) return r;
      const pale = typeof campaignOn70 === 'function' && campaignOn70() && findPale(door), real = findReal(door);
      if (!pale && !real) return r;
      if (Math.random() < .25) { nightOf = nightId(); if (pale && (!real || Math.random() < .45)) knock('pale', { door, e: pale }); else knock('real', { door, e: real.e, why: real.why }); }
    } catch (err) { if (!STATS.err) { STATS.err = String(err && err.stack || err); console.warn('knock16', err); } }
    return r;
  }, { id: 'lead/knock16:tick', owner: 'lead', order: 99450 });
  /* the real visitor waits at the door instead of wandering off while you decide */
  const cw0 = civicWant;
  civicWant = function (e, want, hr_) { const v = K; if (v && v.e === e && (!v.done || v.watch) && v.kind === 'real') return 'idle'; return cw0.apply(this, arguments); };
  return { knock, tells, answer, choose, open, dawn, hold, STATS, get current() { return K; }, set current(v) { K = v; } };
})();
window.KNOCK16 = KNOCK16; /* for the debug harness and tests */
