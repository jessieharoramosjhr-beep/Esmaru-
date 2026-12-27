/* 055zzzd THE BITE (PALEBITE16): a Pale bite infects; the infection kills about nineteen times in twenty; dying infected, of
   anything, means waking Pale; the one way through is to eat a bearer, the whole person, alive, before you turn.
   What, as Jessie decided on 18 Dec 2026 (docs/PALE-BITE.md, docs/LISUNA-DAYS.md section 11):
   - Turning Pale means you died. When an infection runs its course the person dies of it (a death, a body, the record,
     the household's grief) and wakes Pale from that body or grave at night, through the existing rising (rise72) instead
     of switching into a Pale on the spot. The player dies and gets the canon choice (death63 turned, 044).
   - Dying with the infection, of anything (a fall, a knife, hunger), makes you Pale: the record is marked to rise.
   - The infection kills about 95 percent of the time: a roll at the end of the course. Island care slows the course and
     eases it, which buys time for the cure; it never changes the odds.
   - Who carries it (Jessie, 22 Dec): "one set cure for the story and then two random ones": Lina Fen, the healer,
     always, plus med71's two Originals drawn at landfall from everyone else (see setBearer below).
   - The cure is med71's own: a bearer (med71 bearers), eaten whole and alive, before you turn (feedLiving71). The bearer
     dies of it and the one who ate becomes the bearer; a bearer already dead cures nothing. Jessie, 22 Dec: "They have to
     eat the whole person, not just drink a little bit of blood." (A blood cure built here on 18 Dec from a misread line
     was taken out on 22 Dec: no bowl, no asking, no taking blood from the dead.)
   - A bite shows as a festering wound fever (SICK16's wound rot, held open until the crisis): bowed, the bitten forearm
     held to the chest, shivers at the height of it, keeping to bed, nursed; lines at each stage; Keilan warnings; the
     household's reaction when they die. The player hears their own pulse at the height of the fever.
   Why: Jessie's answers in the Lisuna session. Research: docs/PALE-BITE.md (human bites infect often and late [S]; Canarian
   wound care: flint cuts, fire, goat butter [S]); everything else there is marked [G].
   Hooks into med71/72 (courses, bearers, knowledge, rise72), SICK16 (case, nursing, pose, keeping home), KEILAN72,
   remember68, event71, death63 and actionsFor (its actions, and SICK16's Nurse for the bitten, lead the Y list, which
   pages three at a time). No second sickness system. Save: med71 records carry the new optional
   fields (bite16, cleared16, rise72.infected16). Older saves may carry a bite16 bowl in extSave: it is ignored.
   Performance: one scan every two seconds with no per-frame work; the pose layer reads a uid map rebuilt at most every
   0.7 s, like SICK16's. Scripted bites (Asha, Lisuna) come from 055zzzc through PALEBITE16.bite. */
const PALEBITE16 = (() => {
  const api = { odds: .95, err: null, last: null, deaths: 0, cured: 0, survived: 0 };
  const err = (x, w) => { if (!api.err) api.err = w + ': ' + String(x && x.stack || x); };
  const D = () => { try { return typeof med71 === 'function' ? med71() : null; } catch (_) { return null; } };
  const adult = e => { try { return identity71(e).age >= 18; } catch (_) { return true; } };
  const ill = s => s === 'incubating' || s === 'symptoms';
  const infected = s => ill(s) || s === 'carrier';
  const near = (a, b, r) => Math.abs(a.x - b.x) < r && Math.abs(a.z - b.z) < r && Math.hypot(a.x - b.x, a.z - b.z) < r;
  const say = (e, t, ms) => { try { if (e && e.v && near(e, P, 30)) npcSay(e, t, ms || 3400); } catch (_) {} };
  const kei = (e, id) => { try { return !!(e && e.v && e.v.native63 && islanderSay72(e, id)); } catch (_) { return false; } };
  const wit = e => { try { return visibleWitnesses71(e); } catch (_) { return []; } };
  /* Keilan lines, provisional until Jessie checks them (the same rule as KEILAN72's other new phrases). */
  const W = (f, lemma, sfx) => ({ f, lemma, sfx: sfx || [] });
  const LINES = [
    { id: 'bite16Blood', k: 'Kosla vosasa aaka.', gloss: 'sickness blood-in be-worked.out', en: 'The sickness is in the blood. I can tell.', use: 'An islander beside someone bitten (Jessie to check)',
      words: [W('Kosla', 'kosla'), W('vosasa', 'vosa', ['sa']), W('aaka', 'aa', ['ka'])] },
    { id: 'bite16Home', k: 'Ta nuveruu.', gloss: 'they come.home-the.dead.say', en: 'They will come home. The dead say so.', use: 'An islander when someone dies infected (Jessie to check)',
      words: [W('Ta', 'ta'), W('nuveruu', 'nuve', ['ruu'])] }
  ];
  try { for (const p of LINES) if (!KEILAN72.phrases.some(q => q.id === p.id)) KEILAN72.phrases.push(p); } catch (_) {}
  /* English lines by stage. Lisuna hides hers (Jessie: "Hides it; it can kill her"). */
  const SAY = {
    incubating: ['It’s only a bite. It’s hot, that’s all.', 'It throbs when I hold it down.', 'Don’t look at it. I’ve looked at it.'],
    symptoms: ['There are red lines going up my arm.', 'I can’t get warm. I can’t get cool.', 'Sit with me. Don’t let me sleep yet.'],
    lisuna: ['It’s nothing. A goat caught me on the wall.', 'Don’t tell my mother. She already knows.'],
    die: ['Bar the door tonight. Whatever comes back, it isn’t them.', 'Don’t sit with the body after dark.', 'Leave the lamp lit and the door barred.'],
    survived: ['I should be dead. Most are.', 'The fever broke. I don’t know why I’m still here.'],
    cured: ['The heat’s going out of it.', 'I can feel my hand again.']
  };
  const pick = (L, seed) => L[(seed >>> 0) % L.length];
  /* ---------- the bite starts a course ---------- */
  // A scripted bite (055zzzc: Asha or Lisuna under the fold). Natural bites come through med71's own exposure
  // (biteContact71); the scan below marks them the same way.
  // The fold reminder runs repeatedly for the villagers. Keep that
  // one-shot marker. A recovered player can receive a new bite.
  api.bite = function (e, by, where) {
    try {
      const d = D(); if (!d || !e || e.dead) return false;
      const q = record71(e); if (!q || !q.alive || (q.bite16 && e !== P) || q.course || q.role === 'immune' || q.role === 'pale' || q.role === 'hybrid') return false;
      q.course = { stage: 'incubating', elapsed: 0, exposedAt: now71(), lastAt: now71(), careUntil: 0, route: 'bite', source: by ? 'Bitten by ' + by : 'Bitten' };
      q.bite16 = { by: by || null, where: where || null, day: dayCount, at: now71() };
      event71('established', { person: q.id, source: 0, route: 'bite', witnesses: wit(e) });
      return true;
    } catch (x) { err(x, 'bite'); return false; }
  };
  // The player's bite runs over days too (med71 had two hours and six). The story campaign keeps Jessie's 23 Nov rule
  // (ill but never turned before the finale), which courseTimes72 already returns there.
  const PLAYER_BITE = Object.freeze({ incubation: 12, symptoms: 60 });
  const times0 = courseTimes72;
  courseTimes72 = function (q) {
    const T = times0.apply(this, arguments);
    try { if (q && q.course && q.course.route === 'bite' && q.id === id71(P) && !(typeof st114Story === 'function' && st114Story())) return PLAYER_BITE; } catch (_) {}
    return T;
  };
  /* ---------- the end of the course: nineteen in twenty die of it ---------- */
  // Only the end of a course is a crisis; a deliberate turning (a story fixture, a child's latent course) stays as it was.
  let inCourse = false;
  const tick0 = courseTick71;
  courseTick71 = function () { inCourse = true; try { return tick0.apply(this, arguments); } finally { inCourse = false; } };
  const turn0 = turnPerson71;
  turnPerson71 = function (e, q) {
    try {
      if (!inCourse || !D() || !e || !q || !q.alive || q.role === 'pale' || q.role === 'hybrid' || !q.course || !ill(q.course.stage) || !adult(e)) return turn0.apply(this, arguments);
      const r = random71(), dies = r < api.odds;
      api.last = { id: q.id, r, dies, at: now71(), route: q.course.route || null };
      if (!dies) { survive(e, q); return false; }
      if (e === P) return turn0.apply(this, arguments); /* death63(true): the player dies of it and chooses (044) */
      die(e, q.course.route === 'bite' ? 'a Pale bite' : 'the Pale sickness'); return false;
    } catch (x) { err(x, 'turn'); return turn0.apply(this, arguments); }
  };
  function die(e, cause) {
    e.v.deathCause69 = cause; if (e.v.s16 && e.v.s16.pale16) e.v.s16 = null;
    mourn(e); api.deaths++;
    villagerDies(e); /* villagerDies:before -> deathRecord71 -> the rise is marked below */
  }
  function clear(e, q, how, from) {
    // A deferred turn or accumulated dose belongs to the course that ended.
    q.turnPending = false; q.dose = 0;
    q.course = null; q.cleared16 = { at: now71(), day: dayCount, how, from: from || null };
    if (e === P) { SURV63.infection = 0; SURV63.stage = 0; }
    else if (e.v) { if (e.v.s16 && e.v.s16.pale16) e.v.s16 = null; e.v.sick = 0; }
  }
  function survive(e, q) {
    clear(e, q, 'survived'); api.survived++;
    try { event71('survived16', { person: q.id, witnesses: wit(e) }); } catch (_) {}
    if (e === P) { try { toast('bite16', 'The fever breaks. You should be dead. Most are.', 6500); } catch (_) {} }
    else say(e, pick(SAY.survived, q.id));
  }
  /* ---------- dying infected: they wake Pale ---------- */
  function mark(q, where, cause, absent) {
    if (q.rise72) return;
    q.rise72 = { at: now71(), absent: !!absent, where, cause, infected16: true };
    try { event71('diedInfected16', { person: q.id, cause }); } catch (_) {}
  }
  function eligible(e, q) { return !!(q && q.alive && e !== P && q.role !== 'pale' && q.role !== 'hybrid' && q.course && infected(q.course.stage) && adult(e)); }
  const rec0 = deathRecord71;
  deathRecord71 = function (e) {
    let q = null; try { const d = D(); q = d ? d.people[id71(e)] : null; if (!eligible(e, q)) q = null; } catch (_) { q = null; }
    const r = rec0.apply(this, arguments);
    try { if (r && q) mark(q, { x: e.x, y: e.y, z: e.z }, q.deathCause, false); } catch (x) { err(x, 'death'); }
    return r;
  };
  const abs0 = absentDeath71;
  absentDeath71 = function (id) {
    let q = null; try { const d = D(); q = d ? d.people[Number(id)] : null; if (!(q && q.alive && q.role !== 'pale' && q.role !== 'hybrid' && q.course && infected(q.course.stage) && (q.identity.age ?? 30) >= 18)) q = null; } catch (_) { q = null; }
    const r = abs0.apply(this, arguments);
    try { if (r && q) mark(q, q.last || null, q.deathCause, true); } catch (x) { err(x, 'absent'); }
    return r;
  };
  // The rising itself is rise72's (at night, six hours on, from the body or the grave). Its record said "as a hybrid".
  const rise0 = riseRecord72;
  riseRecord72 = function (q) {
    const r = rise0.apply(this, arguments);
    try {
      if (q && q.rise72 && q.rise72.infected16) {
        q.course.source = 'Died infected and woke Pale'; if (q.mindBase72 == null) q.mindBase72 = 2;
        if (!q.identity.native63 && typeof scapegoat72 === 'function') scapegoat72(q.identity.name + ' came back. “Their sickness, their island.”', 4);
      }
    } catch (x) { err(x, 'rise'); }
    return r;
  };
  // The player: dying infected is the canon choice, whatever killed you ("When you die infected, you choose", Jessie).
  const d63 = death63;
  death63 = function (turned) {
    try { if (!turned && D() && !isPalePlayer71() && sick71(id71(P))) { const q = D().people[id71(P)]; if (q && q.course && infected(q.course.stage)) return d63.call(this, true); } } catch (_) {}
    return d63.apply(this, arguments);
  };
  /* ---------- the household when someone dies of it ---------- */
  function mourn(e) {
    try {
      let n = 0;
      for (const o of villagers()) {
        if (o === e || o.dead || !o.v || !near(o, e, 14)) continue;
        const kin = (() => { try { return household72(o) === household72(e); } catch (_) { return false; } })();
        if (!kin && !near(o, e, 6)) continue;
        if (n === 0 && !kei(o, 'bite16Home')) say(o, pick(SAY.die, uid68(e)));
        else if (n === 1 && !kei(o, 'noDoor')) say(o, pick(SAY.die, uid68(e) + 1));
        try { remember68(o, 'bite16-died', e.v.name + ' died of the sickness. We barred the door that night.', e); } catch (_) {}
        if (++n >= 3) break;
      }
    } catch (x) { err(x, 'mourn'); }
  }
  /* ---------- the fever, shown: a slow scan ---------- */
  let acc = 0, pulse = 0;
  HH.on('tick:after', function (dt) {
    if (!running || inMenu || paused || (acc += dt || 0) < 2) return; acc = 0;
    try { const d = D(); if (d) scan(d); } catch (x) { err(x, 'scan'); }
  }, { id: 'bite16/scan', owner: 'claudeA', order: 190010 });
  function scan(d) {
    for (const k in d.people) {
      // 24 Dec: a course taken by eating (DOSE16, 055zzzzzp) shows the same fever as a bite. Jessie: "if it's put in
      // water or food it's flesh", and it is the same sickness, so it keeps the same stages, lines and 95% roll.
      const q = d.people[k]; if (!q.alive || !q.course || (q.course.route !== 'bite' && q.course.route !== 'flesh') || !ill(q.course.stage)) continue;
      if (!q.bite16) q.bite16 = { by: null, where: null, day: dayCount, at: q.course.exposedAt ?? now71() };
      const e = entity71(q.id); if (!e) continue;
      if (e === P) { player(q); continue; }
      if (!e.v) continue;
      const sym = q.course.stage === 'symptoms', s = e.v.s16;
      // SICK16 draws it, keeps them home and offers Nurse. Its own course never ends this one (len 99): the crisis does.
      if (!s) e.v.s16 = { k: 'wound', day: dayCount, len: 99, sev: sym ? .5 : .2, pale16: 1 };
      else if (s.pale16 && sym && s.sev < .5) s.sev = .5;
      // Nursing slows the course (med71's care), as a poultice does: time to find the cure.
      if (e.v.cared16 === dayCount && q.course.cared16 !== dayCount) { q.course.cared16 = dayCount; q.course.careUntil = Math.max(q.course.careUntil || 0, now71() + 8); }
      speak(e, q, sym);
    }
  }
  function speak(e, q, sym) {
    const c = q.course, bit = sym ? 2 : 1;
    if (((c.said16 || 0) & bit) || !near(e, P, 12)) return;
    c.said16 = (c.said16 || 0) | bit;
    const lis = e.v.name === 'Lisuna';
    say(e, pick(lis ? SAY.lisuna : sym ? SAY.symptoms : SAY.incubating, q.id + bit));
    if (sym) { try { for (const o of villagers()) if (o !== e && !o.dead && o.v && o.v.native63 && near(o, e, 5)) { kei(o, 'bite16Blood'); break; } } catch (_) {} }
  }
  const PLAYER_SAY = [
    'The bite is hot and tight. Most who are bitten die of it. The only cure is a bearer, eaten whole and alive, before you turn.',
    'Fever. Red lines run up from the bite.',
    'You are dying of this. Unless you find a bearer, and eat them, all of them, while they live.'
  ];
  function player(q) {
    const c = q.course; let T = null; try { T = courseTimes72(q); } catch (_) { return; }
    const p = c.elapsed / Math.max(1, T.incubation + T.symptoms), stage = c.stage === 'incubating' ? 0 : p < .8 ? 1 : 2, bit = 1 << stage;
    if (!((c.said16 || 0) & bit)) { c.said16 = (c.said16 || 0) | bit; try { toast('bite16', PLAYER_SAY[stage], 7000); } catch (_) {} }
    // At the height of the fever the player hears their own pulse, quick and uneven: two soft low knocks.
    if (stage >= 1 && (pulse = (pulse + 1) % 3) === 0) {
      try { tone(52, .09, .22, 'sine'); setTimeout(() => { try { tone(48, .08, .16, 'sine'); } catch (_) {} }, 190); } catch (_) {}
      if (stage === 2) try { if (S.captions) toast('bite16Cap', '[ your heartbeat, too fast ]', 2200); } catch (_) {}
    }
  }
  /* ---------- the body shows it: the bitten forearm held in, shivers at the height ---------- */
  const held = new Map(); let heldT = 0;
  function index() { const t = performance.now(); if (t - heldT < 700) return; heldT = t; held.clear(); for (const e of ents) if (e.v && e.v.s16 && e.v.s16.pale16 && e.v.dna && !e.dead) held.set(e.v.dna.uid, e.v.s16); }
  HH.on('poseBones:pose', function (A, D_, dn, o) {
    if (!dn || o && (o.fight || o.player63 || o.corpse63)) return; index(); const s = held.get(dn.uid); if (!s) return;
    const k = Math.min(1, .55 + s.sev * .45);
    if (!(HH.stand16 && HH.stand16.hold(A, D_, dn, o, 'cradleL', k, .8))) { A.la += (.8 - A.la) * k; A.lf += (2.15 - A.lf) * k; } /* forearm cradled against the chest */
    if (s.sev > .45) { const t = performance.now() / 1000, sh = Math.sin(t * 29 + (+dn.uid || 3)) * .02 * s.sev; A.T1[2] += sh; A.H1[2] += sh * 1.5; }
  }, { id: 'bite16/pose', owner: 'claudeA', order: 99446 });
  /* ---------- the cure: a bearer, eaten whole and alive, before you turn ----------
     Jessie, 22 Dec: "They have to eat the whole person, not just drink a little bit of blood." The act is med71's own
     (feedLiving71, offered as "Consider feeding on …" when you hold someone): the bearer dies of it, and the one who ate
     becomes the bearer. A bearer already dead cures nothing (eatCorpse71). Here the bite's course closes with it, and
     while you are bitten the act leads the Y list, as the pad needs (the list pages three at a time). */
  const feed0 = feedLiving71;
  feedLiving71 = function (eater, victim) {
    let q = null, had = false, from = null;
    try { const d = D(); q = d && eater ? d.people[id71(eater)] : null; had = !!(q && q.alive && q.course && infected(q.course.stage)); from = victim ? id71(victim) : null; } catch (_) {}
    const r = feed0.apply(this, arguments);
    try {
      // med71 makes the eater a bearer (immune, course closed) only when the one eaten carried the cure.
      if (r && had && q && q.alive && q.role === 'immune' && !q.course) {
        clear(eater, q, 'eaten', from); api.cured++;
        event71('cured16', { person: q.id, from, how: 'eaten', witnesses: wit(eater) });
        if (eater === P) toast('bite16', 'By morning the fever has gone. What they carried, you carry now.', 6500);
        else if (eater.v) say(eater, pick(SAY.cured, q.id));
      }
    } catch (x) { err(x, 'eaten'); }
    return r;
  };
  HH.on('actionsFor:filter', function (a) {
    try {
      const d = D(); if (!d || IN.on || (typeof bmOn !== 'undefined' && bmOn)) return a;
      const lead = [], mine = d.people[id71(P)];
      // Bitten, the one cure comes first: med71's "Consider feeding on" someone you hold.
      if (mine && mine.alive && mine.course && infected(mine.course.stage))
        for (let i = 0; i < a.length; i++) if (a[i] && typeof a[i].n === 'string' && a[i].n.startsWith('Consider feeding on ')) { lead.push(a.splice(i, 1)[0]); break; }
      // SICK16's Nurse, when someone in reach is fevered from a Pale bite, joins them at the front.
      let bitten = false;
      for (const e of ents) { if (!e.dead && e.v && e.v.s16 && e.v.s16.pale16 && Math.abs(e.x - P.x) < 2.6 && Math.abs(e.z - P.z) < 2.6) { bitten = true; break; } }
      if (bitten) for (let i = 0; i < a.length; i++) if (a[i] && typeof a[i].n === 'string' && a[i].n.startsWith('Nurse ')) { lead.push(a.splice(i, 1)[0]); break; }
      if (lead.length) a.unshift(...lead);
    } catch (x) { err(x, 'acts'); }
    return a;
  }, { id: 'bite16/acts', owner: 'claudeA', order: 99447 });
  /* ---------- the set bearer: Lina Fen (Jessie, 22 Dec) ---------- */
  // "Have one set cure for the story and then have two random ones." In a story campaign Lina Fen, the healer, always
  // carries the cure, and med71's two Originals drawn at landfall are drawn from everyone else. Chosen by Jessie from four
  // (Lina, Asha, Oren, Ralena): Lina is the one who, asked for a cure, says only "There may be"; the Game Bible: a bearer
  // hides it, because being known for it is dangerous. Saved as d.setBearer16 (her id, or null if she was already dead);
  // a save from before this gets her on its next load. Half her children inherit it, as for any bearer (med71).
  const SET_BEARER = 'Lina Fen';
  function setBearer(d) {
    if (!d || d.setBearer16 !== undefined) return d;
    const all = villagers(), lina = all.find(e => e.v && e.v.name === SET_BEARER);
    if (!lina) return d;                                   // not in this world yet: the next call tries again
    const id = id71(lina), q = d.people[id] || record71(lina);
    if (!q || !q.alive || lina.dead) { d.setBearer16 = null; return d; }
    const initial = Object.values(d.cures || {}).filter(c => c.source === 'initial' && c.status === 'living'), hers = initial.find(c => c.person === id);
    if (hers) {                                            // the draw picked her: hers becomes the set one, and one more is drawn
      hers.source = 'story';
      const hybrids = (typeof CAMP70 !== 'undefined' && CAMP70.secrets && CAMP70.secrets.hybrids) || [];
      const pool = all.filter(e => e !== lina && e.v && e.v.native63 && !e.dead && !hybrids.includes(uid68(e)) && !bearers71(id71(e)).length);
      if (pool.length) addBearer71(id71(pool[Math.floor(random71() * pool.length)]), 'initial');
    } else if (!bearers71(id).length) addBearer71(id, 'story');
    d.setBearer16 = id;
    try { event71('setBearer', { person: id, name: SET_BEARER, source: 'Jessie, 22 Dec: one set cure for the story' }); } catch (_) {}
    return d;
  }
  if (typeof ensureMedical71 === 'function') {
    const oldEnsure = ensureMedical71;
    ensureMedical71 = function () { const d = oldEnsure.apply(this, arguments); try { setBearer(d); } catch (x) { err(x, 'set bearer'); } return d; };
  }
  api.setBearer = setBearer; api.SET_BEARER = SET_BEARER;
  api.lines = LINES;
  return api;
})();
window.PALEBITE16 = PALEBITE16; /* for the debug harness and tests */
