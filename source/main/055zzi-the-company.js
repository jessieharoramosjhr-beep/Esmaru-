/* COMP16 — the company: your crew, your family and your friends see what you do, approve or disapprove, say so, remember
   it, chip in when you talk to people, and talk the day over by the fire when you sleep.
   Why: Jessie asked for what makes Baldur's Gate 3 feel dynamic (docs/CANARY-YEAR.md, "Baldur's Gate 3"). From it we take:
   - Approval moves with what you DO, and only the people within earshot see it (BG3: companions out of earshot gain or
     lose nothing [S, fan wiki]). Here, earshot is 18 m outdoors or the same room.
   - It shows: a small "Lina Fen approves" note, a remark, a nod or a turned back (pose layer).
   - It is bounded, so no one is ruined by one act (Larian's own reason for the system [S, GamesRadar]): each act moves
     approval by a few points on law.rel (-60..60). Warnings come at -25 and -40 and the person leaves at -50 (BG3 warns
     twice before a companion leaves at -50 [S, fan wiki]). Climb back above -10 and they come back.
   - Camp nights: each rest the game looks at what happened since the last one and plays the single most important scene
     (BG3 picks the eligible camp event with the highest priority [S, fan wiki]). The scenes come from the real systems:
     a death (MORTAL16, SICK16, ROT16), a door kept shut (KNOCK16), a Pale One let in, a sick friend, a rescue, and the
     weather tomorrow (WEB16).
   - Failing forward: someone who trusts you (approval 35+) teaches you what they carry (FIFTEEN72), so if they die it is
     not wholly lost (lossRecord72 reads regard72().learned).
   - Interjections: when you talk to someone, a companion nearby who knows something about their trouble speaks up.
   Temperaments come from each person's role: the healer weighs nursing and rescue, the watcher weighs the door at night,
   the keeper of names weighs burying and naming the dead. Family: a Pale One let into the house is the worst thing.
   Owner 'lead'. S.company16=false turns it off. */
const COMP16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const EAR = 18, STATS = { reacts: 0, notes: 0, warned: 0, left: 0, back: 0, scenes: 0, taught: 0, inter: 0, poses: 0 };
  /* what each act is worth to an ordinary decent person */
  const BASE = { rescue: 4, shelter: 3, diedDoor: -5, openNight: -1, barNight: 0, blanket: 1, pale: -6, paleHeld: 2, grave: 3, nurse: 3, share: 2, sold: -8, expel: -5, take: -5, free: 5, plot: -2, leftdie: -3 };
  /* temperaments: what each role weighs differently (added to BASE) and what they say */
  const T = {
    keeping: { k: { openNight: -2, barNight: 1, blanket: 2, pale: -4, diedDoor: 2 }, say: { openNight: 'Not after dark. Never after dark.', blanket: 'That’s the old way. Help through the gap, and the bar stays down.', pale: 'I told you what keeps a door.' } },
    paths: { k: { rescue: 2, leftdie: -2 }, say: { rescue: 'You read that right. Most don’t.', leftdie: 'We walked past him. On that ridge, in that wind.' } },
    herbs: { k: { nurse: 4, rescue: 1, barNight: -3, diedDoor: -3, openNight: 3 }, say: { nurse: 'Keep them drinking. Small sips, often.', barNight: 'Whoever it is, they’re cold. Listen to them.', diedDoor: 'We heard them. We heard them all night.' } },
    counts: { k: { grave: -4, share: -2, sold: -2 }, say: { grave: 'Three coins. For a stranger.', share: 'That’s three days’ bread, given away.' } },
    stones: { k: { grave: 2 }, say: { grave: 'A stone for them. Good.' } },
    nameKeeping: { k: { grave: 4, leftdie: -2, diedDoor: -2 }, say: { grave: 'I’ll write the name in the book tonight.', leftdie: 'Someone has to know where he lies.' } },
    songs: { k: { share: 2, sold: -4, expel: -3 }, say: { share: 'That’s a thing worth a song.', sold: 'There’s no song for that.' } },
    feeders: { k: { pale: 4, paleHeld: -1 }, say: { pale: 'They were someone’s, once.' } },
    pottery: { k: {} }, coat: { k: {} },
    roads: { k: { rescue: 1 }, say: { rescue: 'Good. Now get them moving before the light goes.' } },
    table: { k: { share: 4, shelter: 3, openNight: 3, barNight: -2 }, say: { shelter: 'There’s always room at the table.', share: 'Sit, eat. There’s enough.' } },
    ledger: { k: { sold: -6, free: 4 }, say: { sold: 'I’ll write that down too. All of it.', free: 'Write her name in the ledger as free.' } },
    roofs: { k: { shelter: 1 }, say: { shelter: 'Roof’s good for one more.' } },
    routes: { k: { openNight: -4, barNight: 3, pale: -6, shelter: -2, paleHeld: 2, diedDoor: 3 }, say: { openNight: 'You don’t open. Not till you know.', barNight: 'Good. We wait for light.', pale: 'It was in the house. In the house.' } },
    partner: { k: { pale: -6, shelter: 1, rescue: 2, diedDoor: -1 }, say: { pale: 'Our children were asleep in there.', rescue: 'You went back for them. Of course you did.' } },
    child: { k: { openNight: 2, barNight: -2, pale: -8, diedDoor: -4, share: 2 }, say: { barNight: 'Who’s out there? Why won’t you let them in?', pale: 'I saw it. I saw its face.', diedDoor: 'Is that the lady who knocked?' } },
    friend: { k: {} }
  };
  const GEN = { /* what anyone says when a temperament has nothing of its own */
    rescue: ['You saved their life.', 'Too slow. Too slow.'], shelter: ['Good. Nobody should be out tonight.', 'You let a stranger in. At night.'],
    diedDoor: ['', 'They were knocking. And now look.'], openNight: ['', 'You don’t know who that is.'], barNight: ['Better safe.', 'They’ll freeze out there.'],
    blanket: ['That’s something.', ''], pale: ['', 'God help us. It was inside.'], paleHeld: ['You kept it out.', ''],
    grave: ['They deserve a grave.', 'Money for the dead, and the living hungry.'], nurse: ['You stayed with them.', ''], share: ['That was kind.', 'We needed that.'],
    sold: ['', 'You sold a person.'], expel: ['', 'You drove them out.'], take: ['', 'That wasn’t ours to take.'], free: ['You set them free.', ''],
    plot: ['', 'This will get us killed.'], leftdie: ['', 'We could have stopped.']
  };
  /* ---------- who is in your company ---------- */
  const ROLEKEY = n => typeof FIFTEEN72 !== 'undefined' && FIFTEEN72[n] ? FIFTEEN72[n].key : null;
  function temperOf(e) {
    const n = e.v.name, k = ROLEKEY(n); if (k && T[k]) return k;
    if (typeof FAM !== 'undefined' && FAM.partner && FAM.partner === n) return 'partner';
    if (typeof isKid === 'function' && isKid(e)) return 'child';
    return 'friend';
  }
  const rel = e => typeof law !== 'undefined' && law.rel ? law.rel[e.v.name] || 0 : 0;
  function isMember(e) {
    if (!e || e.dead || !e.v || e.type !== 'villager' || e.v.captive || e.outlaw) return false;
    const n = e.v.name; return !!(ROLEKEY(n) || typeof FAM !== 'undefined' && FAM.partner === n || typeof isKid === 'function' && isKid(e) || rel(e) >= 30 || e.v.left16 != null);
  }
  function members(withLeft) { const out = []; for (const e of ents) if (isMember(e) && (withLeft || e.v.left16 == null)) out.push(e); return out; }
  function hears(e, at) {
    if (e.v.sleeping || e.hidden) return false;
    if (IN.on && at === P) return !!(IN.sc && IN.sc.npcs && IN.sc.npcs.some(n => n.e === e));
    return Math.hypot(e.x - at.x, e.z - at.z) <= EAR;
  }
  const worth = (e, kind) => { const t = T[temperOf(e)]; const b = BASE[kind] || 0, k = t && t.k[kind] || 0; return clamp(b + k, -10, 10); };
  const LOG = []; /* what happened, for the camp nights: {day, kind, text, who, n, used} */
  function log(kind, text, who, n) { LOG.push({ day: dayCount, kind, text, who: who || '', n: n || 0, used: false }); if (LOG.length > 40) LOG.shift(); }
  /* ---------- the visible note, the line, the nod or the turned back ---------- */
  let box = null; const pool = [];
  function note(e, d, why) {
    try {
      if (!box) { box = document.createElement('div'); box.id = 'comp16'; box.style.cssText = 'position:fixed;left:16px;bottom:150px;z-index:40;display:flex;flex-direction:column;gap:4px;pointer-events:none;font:13px/1.3 Georgia,serif'; document.body.appendChild(box); }
      let el = pool.find(x => !x._on); if (!el) { if (pool.length >= 5) el = pool[0]; else { el = document.createElement('div'); pool.push(el); box.appendChild(el); } }
      const up = d > 0, w = Math.abs(d) >= 6 ? (up ? 'greatly approves' : 'greatly disapproves') : up ? 'approves' : 'disapproves';
      el.style.cssText = 'padding:4px 9px;border-radius:4px;background:rgba(18,14,10,.82);color:' + (up ? '#cfe3a8' : '#f0a99a') + ';border-left:3px solid ' + (up ? '#8fb35a' : '#c0573f') + ';transition:opacity .6s;opacity:1';
      el.textContent = e.v.name + ' ' + w + (why ? ' — ' + why : ''); el._on = true; clearTimeout(el._t);
      el._t = setTimeout(() => { el.style.opacity = '0'; el._t = setTimeout(() => { el._on = false; el.textContent = ''; }, 650); }, 4200);
      STATS.notes++;
    } catch (_) {}
  }
  const react = new Map(); /* dna uid → {t, s} for the pose layer */
  function line(e, kind, d) {
    const t = T[temperOf(e)], own = t && t.say && t.say[kind], g = GEN[kind] || ['', ''];
    const s = own && (d > 0) === (worth(e, kind) > 0) ? own : d > 0 ? g[0] : g[1];
    if (s) try { npcSay(e, s, 3200) } catch (_) {}
  }
  function thresholds(e, before) {
    const now = rel(e), n = e.v.name;
    if (e.v.left16 != null) { if (now > -10) { e.v.left16 = null; STATS.back++; try { npcSay(e, 'All right. I’ll sit at your fire again.', 3200) } catch (_) {} log('back', n + ' came back to the fire.', n); } return; }
    if (before > -25 && now <= -25) { STATS.warned++; try { npcSay(e, 'I don’t know you any more.', 3200) } catch (_) {} log('warn', n + ' said they don’t know you any more.', n); }
    if (before > -40 && now <= -40) { STATS.warned++; try { npcSay(e, 'Once more. Do it once more and I’m gone.', 3400) } catch (_) {} log('warn', n + ' warned you they would leave.', n); }
    if (before > -50 && now <= -50) { e.v.left16 = dayCount; STATS.left++; try { npcSay(e, 'I’m done. I’ll find my own fire.', 3400) } catch (_) {}
      try { socLog72('company16', n + ' left your company.') } catch (_) {} try { crier(n + ' has left ' + (typeof FAM !== 'undefined' && FAM.me ? FAM.me + '’s' : 'your') + ' fire.') } catch (_) {} log('left', n + ' left your company.', n); }
  }
  /* one act, seen by the company within earshot */
  function deed(kind, text, opt) {
    if (typeof S !== 'undefined' && S.company16 === false) return 0; opt = opt || {};
    const at = opt.where || P, skip = opt.skip || null; let n = 0;
    for (const e of members(true)) {
      if (e === skip || !(opt.wake ? Math.hypot(e.x - at.x, e.z - at.z) <= EAR || near71(P, e, EAR) : hears(e, at))) continue; /* a knock at night wakes the house */ if (opt.noIslanders && (e.v.native63 || e.v.islandBorn115)) continue;
      const d = worth(e, kind); if (!d) continue; const before = rel(e);
      try { addFriend(e, d) } catch (_) { law.rel[e.v.name] = clamp(before + d, -60, 60); }
      try { remember68(e, 'comp16-' + kind, text || kind, typeof playerDNA === 'function' ? playerDNA().uid : 0) } catch (_) {}
      if (e.v.left16 == null || d > 0) { note(e, d, opt.why || ''); line(e, kind, d); }
      try { react.set(dnaOf(e).uid, { t: performance.now() / 1000, s: d > 0 ? 1 : -1 }) } catch (_) {}
      thresholds(e, before); n++; STATS.reacts++;
    }
    log(kind, text || kind, opt.who || '', n); return n;
  }
  /* every existing deed (deed72) also reaches the company, mapped to what it means to them */
  const MAP = { rescue16: 'rescue', grave16: 'grave', care: 'rescue', free: 'free', sold72: 'sold', expel: 'expel', take80: 'take', table: 'share', foodways: 'share', plot: 'plot' };
  {
    const old = deed72; deed72 = function (kind, delta, text, where) {
      const r = old.apply(this, arguments);
      try { let k = MAP[kind]; if (kind === 'door16') k = delta > 0 ? 'shelter' : delta <= -10 ? 'diedDoor' : null;
        if (k) deed(k, text, { where: where && where !== P ? where : P, noIslanders: !!r, why: why(k), wake: kind === 'door16' }); } catch (_) {}
      return r;
    };
  }
  function why(k) { return { rescue: 'you saved a life', shelter: 'you opened your door', diedDoor: 'someone died at your door', grave: 'you paid for a grave', free: 'you freed someone', sold: 'you sold a person', expel: 'you drove someone out', take: 'you took what wasn’t yours', share: 'you shared food', plot: 'the plot', nurse: 'you nursed the sick', openNight: 'you opened the door at night', barNight: 'you kept the bar down', blanket: 'you passed a blanket', pale: 'a Pale One got inside', paleHeld: 'you kept it out', leftdie: 'someone died and you walked on' }[k] || ''; }
  /* deaths: who, of what, and whether you were there */
  {
    const old = villagerDies; villagerDies = function (e) {
      const was = e && !e.dead, name = e && e.v && e.v.name, mem = was && isMember(e), near = was && Math.hypot(e.x - P.x, e.z - P.z) < 35;
      const r = old.apply(this, arguments);
      try { if (was && e.dead) { const cause = e.v.deathCause69 || 'death';
        log(mem ? 'memberDied' : 'died', name + (cause !== 'death' ? ' died of ' + cause : ' died') + '.', name, mem ? 1 : 0);
        if (near && !mem && /cold|heat|thirst|flood|drown/.test(cause) && !e.v.knock16stay) deed('leftdie', name + ' died of the ' + cause + ' close by.', { where: { x: e.x, y: e.y, z: e.z }, why: why('leftdie'), who: name });
        for (const o of members()) if (o !== e && mem) { try { remember68(o, 'comp16-loss', name + ' is gone.') } catch (_) {} }
      } } catch (_) {}
      return r;
    };
  }
  /* ---------- pose: a nod for approval, a turned head and folded arms for disapproval ---------- */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!react.size || !dn || o && (o.fight || o.player63 || o.corpse63 || o.carry63)) return; const q = react.get(dn.uid); if (!q) return;
    const a = performance.now() / 1000 - q.t; if (a > 2.6) { react.delete(dn.uid); return; } const w = Math.min(1, a * 4) * Math.min(1, (2.6 - a) * 2); STATS.poses++;
    if (q.s > 0) { A.H1[0] += Math.sin(a * 9) * .14 * w * (a < 1.2 ? 1 : 0); A.T1[0] += .03 * w; }
    else { A.H1[1] += .5 * w; A.T1[1] += .18 * w; if (!(HH.stand16 && HH.stand16.hold(A, D, dn, o, 'fold', w, .55))) { A.la += (.7 - A.la) * w; A.ra += (.7 - A.ra) * w; A.lf += (1.95 - A.lf) * w; A.rf += (1.95 - A.rf) * w; } }
  }, { id: 'lead/comp16:pose', owner: 'lead', order: 99461 });
  /* ---------- interjections: someone beside you speaks up when you talk to a person in trouble ---------- */
  const said = new Map();
  function interject(target) {
    if (!target || !target.v) return null;
    const near = members().filter(e => e !== target && near71(P, e, 10)); if (!near.length) return null;
    const by = k => near.find(e => temperOf(e) === k) || null, v = target.v, m = v.m16, s = v.s16;
    let who = null, text = '';
    if (m && /cold|umbles|severe/.test(m.stage || '')) { who = by('paths') || by('herbs') || near[0]; text = 'Fire first. Talk after — look at their hands.'; }
    else if (m && /hot|heatstroke/.test(m.stage || '')) { who = by('herbs') || near[0]; text = 'Get them in the shade and give them water. Slowly.'; }
    else if (s && s.k === 'flux') { who = by('herbs') || near[0]; text = 'Ask where they’ve been drinking. Which spring.'; }
    else if (s && (s.k === 'chest' || s.k === 'plague')) { who = by('herbs') || near[0]; text = 'Keep back from the cough. Ask who else sleeps in that house.'; }
    else if (v.captive) { who = by('ledger') || by('songs') || near[0]; text = 'Ask her name. Her own name, not the one they gave her.'; }
    else if (v.native63) { who = by('nameKeeping') || by('songs') || null; text = 'Greet him properly. Use his word for it.'; }
    else if (typeof props !== 'undefined' && props.some(p => p.tid === 'body' && !p.buried && Math.hypot(p.cx - P.x, p.cz - P.z) < 40)) { who = by('nameKeeping') || near[0]; text = 'Ask if they know who’s lying back there by the path.'; }
    else if (typeof WEB16 !== 'undefined' && WEB16.W && WEB16.W.reg === 'front') { who = by('paths') || null; text = 'Ask if the barranco runs when it rains like this.'; }
    if (!who || !text) return null; const key = v.name + '|' + dayCount; if (said.get(key)) return null; said.set(key, 1); if (said.size > 60) said.clear();
    STATS.inter++; try { npcSay(who, text, 3600) } catch (_) {}
    try { const p = scr && scr.querySelector('.panel'); if (p) { const el = document.createElement('p'); el.className = 'small comp16i'; el.innerHTML = '<i><b>' + who.v.name + '</b>, beside you: “' + text + '”</i>'; const h = p.querySelector('h2,h3'); h ? h.after(el) : p.prepend(el); } } catch (_) {}
    return { who: who.v.name, text };
  }
  { const old = openTalk; openTalk = function (e) { const r = old.apply(this, arguments); try { if (S.company16 !== false && running && inMenu) interject(e); } catch (_) {} return r; }; }
  /* ---------- camp nights: after a real sleep, one scene from what happened ---------- */
  function present() { return members().filter(e => near71(P, e, 60)); }
  function opposed(kind, ppl) { let a = null, b = null; for (const e of ppl) { const w = worth(e, kind); if (!a || w > worth(a, kind)) a = e; if (!b || w < worth(b, kind)) b = e; } return a && b && a !== b && worth(a, kind) > 0 && worth(b, kind) < 0 ? [a, b] : null; }
  function scene() {
    const ppl = present(); if (!ppl.length) return null; const since = dayCount - 1, fresh = LOG.filter(q => !q.used && q.day >= since);
    const pick = k => fresh.find(q => q.kind === k);
    const lore = loreLine(); let sc = null;
    const pw = (who, d) => ({ who, d });
    const md = pick('memberDied') || pick('died');
    if (md) { const sp = ppl.find(e => temperOf(e) === 'nameKeeping') || ppl[0]; sc = { pri: 9, q: md, title: 'Nobody says it at first',
      lines: [[sp, 'Nobody’s said ' + md.who + '’s name since.'], [ppl[1] || sp, md.text]],
      opts: [{ t: 'Say their name, and one thing they did', fx: ppl.map(e => pw(e, temperOf(e) === 'counts' ? 0 : 2)) }, { t: 'Sleep. There’s work at first light', fx: ppl.map(e => pw(e, temperOf(e) === 'counts' ? 1 : -2)) }] }; }
    const dd = pick('diedDoor'); const pair = dd && opposed('barNight', ppl);
    if (dd && (!sc || sc.pri < 8)) { const [a, b] = pair || [ppl[0], ppl[1] || ppl[0]];
      sc = { pri: 8, q: dd, title: 'The door', lines: [[b, 'They knocked, and we let them die out there.'], [a, 'And if it had been one of them? We’d all be dead.']],
        opts: [{ t: b.v.name + ' is right', fx: [pw(b, 4), pw(a, -3)] }, { t: a.v.name + ' is right', fx: [pw(a, 4), pw(b, -3)] }, { t: 'Say nothing', fx: [] }] }; }
    const pl = pick('pale');
    if (pl && (!sc || sc.pri < 8)) { const w = ppl.find(e => temperOf(e) === 'routes') || ppl[0];
      sc = { pri: 8, q: pl, title: 'It wore a voice', lines: [[w, 'It knew the name. It knew the voice.'], [ppl.find(e => e !== w) || w, 'How do we tell, next time?']],
        opts: [{ t: 'From now on we ask, and we look, before we open', fx: ppl.map(e => pw(e, ['routes', 'keeping', 'child', 'partner'].includes(temperOf(e)) ? 3 : 1)) }, { t: 'We can’t bar the door to everyone', fx: ppl.map(e => pw(e, ['herbs', 'table'].includes(temperOf(e)) ? 3 : temperOf(e) === 'routes' ? -3 : 0)) }] }; }
    const ld = pick('leftdie');
    if (ld && (!sc || sc.pri < 6)) { const s = ppl.find(e => temperOf(e) === 'paths') || ppl[0];
      sc = { pri: 6, q: ld, title: 'We walked past', lines: [[s, ld.text + ' We were close enough to hear.'], [s, 'In this season you don’t stop on the high ground, and you don’t leave anyone there.']],
        opts: [{ t: 'Next time we stop', fx: ppl.map(e => pw(e, 2)) }, { t: 'We couldn’t have saved them', fx: ppl.map(e => pw(e, temperOf(e) === 'paths' ? -2 : 0)) }] }; }
    const sick = ppl.find(e => e.v.s16);
    if (sick && (!sc || sc.pri < 5)) { const h = ppl.find(e => temperOf(e) === 'herbs' && e !== sick) || ppl.find(e => e !== sick) || sick;
      sc = { pri: 5, q: null, title: 'The fever', lines: [[h, sick.v.name + ' is burning up. Somebody should sit with them tonight.']],
        opts: [{ t: 'I’ll sit up with ' + sick.v.name, fx: [pw(sick, 4), pw(h, 3)], then: () => { sick.v.cared16 = dayCount; } }, { t: 'Let them rest', fx: [pw(h, -1)] }] }; }
    const rs = pick('rescue') || pick('shelter');
    if (rs && (!sc || sc.pri < 4)) { const s = ppl[0]; sc = { pri: 4, q: rs, title: 'Around the fire', lines: [[s, 'You went back for them today. I saw it.']], opts: [{ t: 'Anyone would have', fx: ppl.map(e => pw(e, 1)) }] }; }
    const tch = ppl.find(e => rel(e) >= 35 && ROLEKEY(e.v.name) && e.v.taught16 == null);
    if (tch && (!sc || sc.pri < 3)) { const F = FIFTEEN72[tch.v.name];
      sc = { pri: 3, q: null, title: 'What they carry', lines: [[tch, 'You should know this, in case something happens to me.'], [tch, 'Listen: ' + F.carries + '.']],
        opts: [{ t: 'Listen, and remember it', fx: [pw(tch, 2)], then: () => teach(tch) }, { t: 'Not tonight', fx: [pw(tch, -1)] }] }; }
    if (!sc && lore) { const s = ppl.find(e => e.v.native63) || ppl.find(e => temperOf(e) === 'paths') || ppl[0];
      sc = { pri: 1, q: null, title: 'Tomorrow', lines: [[s, lore]], opts: [{ t: 'Get some sleep', fx: [] }] }; }
    return sc;
  }
  function loreLine() {
    try { const W = WEB16.W, se = WEB16.season ? WEB16.season() : (typeof treeSeason === 'function' ? treeSeason() : 0);
      const sky = { trades: 'The trades will hold. Cloud on the north slopes by noon, and the forest dripping.', front: 'Rain coming in from the northwest. Keep out of the barrancos tomorrow — they run without warning.', calima: 'Dust on the wind from the south. Tomorrow will burn. Work early, rest at noon, drink before you’re thirsty.', still: 'No wind at all. Fog by morning, maybe. Sound carries in fog — keep the children close.' }[W.reg] || 'Quiet sky.';
      const sea = ['The sea will lie down soon. Boats will come.', 'Calm sea. Ships will come.', 'The swell is rising on the north side.', 'The north coast will kill anyone who lands there now.'][se] || '';
      return sky + ' ' + sea; } catch (_) { return ''; }
  }
  function teach(e) {
    const F = FIFTEEN72[e.v.name]; if (!F) return; e.v.taught16 = dayCount; STATS.taught++;
    try { const R = typeof regard72 === 'function' ? regard72() : null; if (R) { R.learned = R.learned || {}; R.learned[F.key] = true; } } catch (_) {}
    try { remember68(e, 'comp16-taught', 'I taught them ' + F.carries + '.') } catch (_) {}
    try { toast('comp16t', 'You learned from ' + e.v.name + ': ' + F.carries + '. If they are lost, it won’t be.', 5200) } catch (_) {}
  }
  let current = null;
  function campNight(force) {
    if (!force && (typeof S !== 'undefined' && S.company16 === false)) return null;
    const sc = scene(); if (!sc) return null; current = sc; STATS.scenes++; if (sc.q) sc.q.used = true;
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {}
    inMenu = true; paused = true; try { setHud(false) } catch (_) {}
    const where = IN.on ? 'At the hearth' : 'By the fire';
    showScreen('<div class="panel comp16"><h2>' + where + ' — ' + sc.title + '</h2>' + sc.lines.map(([e, s]) => '<p><b>' + e.v.name + ':</b> “' + s + '”</p>').join('') +
      sc.opts.map((o, i) => '<button class="btn' + (i ? '' : ' pri') + '" data-c16="' + i + '">' + o.t + '</button>').join('') + '</div>');
    scr.onclick = ev => { const b = ev.target.closest('[data-c16]'); if (!b) return; choose(+b.dataset.c16); };
    return sc;
  }
  function choose(i) {
    const sc = current; if (!sc) return; current = null; const o = sc.opts[i] || sc.opts[0];
    scr.onclick = null; try { closePanel() } catch (_) { hideScreen(); inMenu = false; paused = false; }
    for (const { who, d } of o.fx) { if (!d || !who) continue; const before = rel(who); try { addFriend(who, d) } catch (_) {} note(who, d, ''); thresholds(who, before); }
    try { o.then && o.then() } catch (_) {}
    return o.t;
  }
  {
    const old = finishSleep65; finishSleep65 = function (reason, keep) {
      const real = SLEEP65.phase === 'running' && SLEEP65.kind !== 'wait', start = SLEEP65.start;
      const r = old.apply(this, arguments);
      try { const hrs = typeof sleepClock65 === 'function' ? sleepClock65() - start : 0; if (real && !reason && !keep && hrs >= 3 && !P.dead && !(SURV63 && SURV63.pending)) campNight(); } catch (err) { console.warn('comp16', err); }
      return r;
    };
  }
  /* the knock: what the company makes of the door at night (KNOCK16 calls in) */
  function door(choice, kind, result) {
    const o = k => ({ why: why(k), wake: true }); /* the knocking woke the house: everyone inside heard what you did */
    if (choice === 'open') deed('openNight', 'You opened the door after dark.', o('openNight'));
    else if (choice === 'bar') deed('barNight', 'You kept the bar down.', o('barNight'));
    else if (choice === 'blanket') deed('blanket', 'You passed a blanket through the gap.', o('blanket'));
    if (result === 'breach') deed('pale', 'A Pale One came in through your door.', o('pale'));
    else if (kind === 'pale' && choice === 'bar') deed('paleHeld', 'You kept a Pale One out.', o('paleHeld'));
  }
  /* save: approval itself is law.rel (saved); left16 and taught16 ride on e.v; the log rides here */
  HH.on('extSave:filter', function (d) { d.comp16 = LOG.slice(-30); return d; }, { id: 'lead/comp16:save', owner: 'lead', order: 99462 });
  HH.on('extLoad:after', function (d) { LOG.length = 0; const a = d && d.comp16; if (Array.isArray(a)) for (const q of a) LOG.push(q); }, { id: 'lead/comp16:load', owner: 'lead', order: 99463 });
  return { members, isMember, temperOf, worth, deed, door, interject, campNight, choose, scene, teach, loreLine, LOG, STATS, T, BASE, react, get current() { return current; } };
})();
window.COMP16 = COMP16;
