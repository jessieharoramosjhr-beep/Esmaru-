/* ===================== [HOME ARRIVAL v118.6] END ===================== */

/* ===================== [PLAYTHROUGH v118.7] BEGIN ===================== */
/* owner lead. Fixes and additions from a full Dark Path playthrough (26 Nov 2026), in the order they were found.
   Everything is hooked from here; no other owner's block is edited. Read docs/HANDOFF-v118.7-lead.md. */
(function () {
  if (HH.play1187) return;
  const P1187 = { log: [], err: null };
  /* release label (the shared release fields; Codex owns the PWA files) */
  /* (the 119.4 release label was overwritten by every later build; removed in 119.9) */

  const err1187 = (e, where) => { P1187.err = where + ': ' + String(e && e.message || e); try { logErr?.(P1187.err, 'play1187'); } catch (_) {} };
  const H1187 = s => { try { return htmlText67(s); } catch (_) { return String(s); } };
  const first1187 = e => { try { return st114First(e); } catch (_) { return String(e?.v?.name || '').split(' ')[0]; } };
  const dark1187 = () => { try { return dark108On(); } catch (_) { return false; } };
  const down1187 = e => !!(e && e.v && !e.dead && ((typeof asleep72 === 'function' && asleep72(e)) || (e.brawl && e.brawl.ko > 0)));

  /* ---------- 1. Originals do not shout for the Castilian watch ----------
     The witness and fight barks come from LAWL (the town watch). On the island the toast text was already reworded, but the voiced
     line was not: Kellan Fen shouted "Help! The watch!" and defenders shouted "For the Crown!". Originals now use their own words. */
  const ISL1187 = {
    run: ['To the hearths! To the hearths!', 'Wake the hearths!', 'Come out! All of you, come out!'],
    'scream.murder': ['They killed them! Raise the hearths!', 'Blood on the path! Come out, all of you!', 'Murderer! I saw your face!'],
    'scream.theft': ['Thief! Put it back!', 'That is not yours!', 'Thief! Hearths, a thief!'],
    'scream.minor': ['Get off me!', 'Help me! Somebody!', 'Leave me be!'],
    'scream.assault': ['They are hurting someone! Come out!', 'Stop! Stop it!', 'Help! Somebody, help her!'],
    copSaw: ['Stop! I saw that!', 'Stand where you are, boat man!', 'You there! Do not move!'],
    copTold: ['Show me where.', 'Stay behind me.', 'Wake the others.'],
    spot: ['There! That is the one!', 'Here! He is here!', 'Over here! I have him!'],
    search: ['Where did he go?', 'Spread out.', 'Look behind the houses.', 'He cannot have gone far.'],
    arrest: ['On the ground!', 'Do not move!', 'Hands where I can see them!'],
    drop: ['Put the blade down!', 'Drop it. Now.', 'Lower that iron.'],
    resist: ['Then we do this the hard way!', 'Take him!', 'Do not let him reach the boats!'],
    kill: ['For the hearths!', 'Drive them into the sea!', 'No more of them!'],
    hit: ['Argh!', 'You will pay for that!', 'Get him!'],
    recog: ['You! We know your face.', 'That is the one from the boat!', 'Stop! We remember you!'],
    hunter: ['There is no hiding on our island.', 'Come quietly and live.'],
    brandish: ['Put that away.', 'Lower your blade. Now.', 'Not here. Not by our hearths.'],
    brave: ['You do not frighten me!', 'The hearths will hear of this!', 'Threaten me, will you?'],
    bribeNo: ['Keep your coin!', 'You cannot buy me!', 'We do not sell our dead.']
  };
  const LIST1187 = new Map();
  try { for (const [k, v] of Object.entries(LAWL)) { if (Array.isArray(v)) LIST1187.set(v, k); else if (v && typeof v === 'object') for (const [k2, v2] of Object.entries(v)) if (Array.isArray(v2)) LIST1187.set(v2, k + '.' + k2); } } catch (e) { err1187(e, 'lawl map'); }
  function islandList1187(e, list) {
    try { if (!e || !list || !original837(e) || !islandLaw837()) return list; const k = LIST1187.get(list); return (k && ISL1187[k]) || list; } catch (_) { return list; }
  }
  lawSay = (old => function (e, list, urg) { return old.call(this, e, islandList1187(e, list), urg); })(lawSay);

  /* ---------- 2. people who are unconscious do not chat ----------
     Asha Wren lay knocked out and hogtied and still said "Mind your own fence, Dara." Ambient talk from anyone who is out cold
     becomes a breath or nothing at all. Gag lines still win (st116Say runs inside npcSay). */
  npcSay = (old => function (e, text, ms) {
    try { if (e && e !== P && down1187(e)) { if (Math.random() < .25) return old.call(this, e, P1187.groan[(Math.random() * 3) | 0], 1600); return; } } catch (_) {}
    return old.apply(this, arguments);
  })(npcSay);
  P1187.groan = ['…', 'Mmh…', '(a slow breath)'];

  /* ---------- 3. the rope question waits until the fight is over, and says what is true ----------
     Knocking someone out near the dragon tree opened "Under the rope: X is bound at your feet" in the middle of the fight,
     before anyone was tied. It now waits a moment after the blow, and the line matches what actually happened. */
  st116RopeHold = (old => function (e) {
    try {
      if (e && !e.carried63 && !e.hold63 && e.ko72 && typeof now71 === 'function' && now71() - (e.ko72.at || 0) < 2.5 / 60) return true;
      const r = old.apply(this, arguments);
      const scr = document.querySelector('#screen .panel'); if (r && scr && e && !e.carried63 && !e.hold63) for (const p of scr.querySelectorAll('p')) if (/is bound at your feet/.test(p.textContent)) p.textContent = p.textContent.replace('is bound at your feet', 'is down at your feet, not yet tied');
      return r;
    } catch (err) { err1187(err, 'rope hold'); return false; }
  })(st116RopeHold);

  /* ---------- 4. the action wheel on someone who is down or tied ----------
     a) Lift was offered only inside 2.8 m while every other captive action reached 3 m, so a hogtied person on the ground often had
        no Lift at all, only "Order round houses". Lift and Untie now reach as far as the rest; the player steps in to take hold.
     b) Y (the first action) was "Untie Asha Wren" or "Order round houses". On a captive the first action is now Lift, and a full
        untie moves to the end so it is never pressed by accident.
     c) Talking actions ("Who is Asha?", "Ask to see the family book") are hidden while the person is unconscious. */
  function stepIn1187(e) {
    try { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d <= 2.5) return true; const k = (d - 2.2) / d, x = P.x + (e.x - P.x) * k, z = P.z + (e.z - P.z) * k;
      if (typeof coll === 'function' && coll(x, P.y, z, .3, 1.7)) return false; P.x = x; P.z = z; P.vx = P.vz = 0; P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z)); return true; } catch (_) { return false; }
  }
  /* a held captive had 25 entries on the wheel: the town's chat moods (Friendly, Funny, Mean, Mischief, Work), questions you
     would put to a neighbour, and props behind them. The captive's own choices stay; cruelty still lives in Speak and Beat. */
  const CLUTTER1187 = /^(Talk|Friendly|Funny|Mean|Mischief|Work|Use|Look|Warm up|Examine |Ask [A-Z][^ ]* [A-Z][^ ]* about |Ask to see the family book|Who is |Order round houses|The tree line$)/;
  const TALK1187 = /^(Who is |Ask |Talk|Speak |Order round houses|Ask about|What does the Crown|Greet|Chat|Compliment|Flirt|Insult|Joke)/;
  HH.on('actionsFor:filter', function (a) {
    try {
      if (!Array.isArray(a) || bmOn || IN.on || BODY63.carry || BODY63.phase) return a; const e = tgtEnt;
      if (!e || !e.v || e === P || e.dead || !livingPerson63(e)) return a; const d = Math.hypot(e.x - P.x, e.z - P.z);
      const held = !!e.hold63, down = down1187(e); if (!held && !down) return a;
      if (d >= 2.8 && d < 3.4 && !a.some(x => /^(Lift|Carry|Try to lift)/.test(x.n || ''))) {
        a.push({ n: 'Lift ' + e.v.name, ic: '', fn: () => { if (stepIn1187(e)) beginLiving63(e, 'lift'); } });
        if (held && !a.some(x => /^Untie /.test(x.n || ''))) a.push({ n: 'Untie ' + e.v.name, ic: '', fn: () => { if (stepIn1187(e)) beginUntie63(e); } });
      }
      const name = a.name, kept = (() => { try { return st115Held(e); } catch (_) { return false; } })();
      let out = down ? a.filter(x => !TALK1187.test(x.n || '')) : (kept || held) ? a.filter(x => !CLUTTER1187.test(x.n || '')) : a.slice();
      const feed = out.filter(x => /^Consider feeding/.test(x.n || '')); out = out.filter(x => !feed.includes(x)).concat(feed);
      const lift = out.filter(x => /^(Lift|Carry|Try to lift)/.test(x.n || '')), untie = out.filter(x => new RegExp('^Untie ' + e.v.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$').test(x.n || ''));
      out = [...lift, ...out.filter(x => !lift.includes(x) && !untie.includes(x)), ...untie];
      a.length = 0; a.push(...out); if (name) a.name = name;
    } catch (err) { err1187(err, 'captive wheel'); }
    return a;
  }, { id: 'lead1187/captive-wheel', owner: 'lead', order: 29990 });

  /* ---------- 5. a woman can be kept as a captive without the house marrying her ----------
     v118.6 made every set-down of an adult woman inside your house a marriage, which left no way to keep a woman hostage
     (the notebook's "Keep hostages"). The marriage set-down stays first (Y). A second choice sets her down as a captive. */
  HH.on('actionsFor:filter', function (a) {
    try {
      const d = BODY63.carry; if (!Array.isArray(a) || !d || !d.living63) return a;
      const i = a.findIndex(x => /down and record marriage$/.test(x.n || '')); if (i < 0) return a;
      const e = carryEntity63(); if (!e) return a;
      a.splice(i + 1, 0, { n: 'Set ' + e.v.name + ' down as a captive, not a wife', ic: '', fn: () => { const c = BODY63.carry; if (c) c.custody63 = true; setBodyDown63(false); } });
    } catch (err) { err1187(err, 'captive set-down'); }
    return a;
  }, { id: 'lead1187/captive-not-wife', owner: 'lead', order: 29991 });

  /* ---------- 6. the Dark Path notebook: nothing says "not in this build" ----------
     Break the hearths and Make it Castilian were labelled "NOT IN THIS BUILD" although the game already has the pieces:
     hearth fires (setHomeLight70), the kesmun groves (LAND80) and the Build Book. They are now real, tracked goals. */
  try { DARK_LIST108[0][2] = 'Pick any home. Whoever slept there loses it, and every Original knows whose it was.'; } catch (_) {}
  function homes1187() { try { return (CAMP70.homes || []).filter(h => !h.ruined && h.structure !== (CAMP70.dark?.list?.house?.s)); } catch (_) { return []; } }
  function hearthState1187() {
    const D = CAMP70.dark || {}, L = D.list || (D.list = {}); const B = (L.break1187 ||= { out: [], looted: [], groves: 0 });
    let groves = 0; try { for (const k in (LAND80.kesmunCut || {})) groves += LAND80.kesmunCut[k] || 0; } catch (_) {}
    B.groves = Math.max(B.groves || 0, groves); const homes = homes1187(), out = homes.filter(h => B.out.includes(h.index)).length;
    return { B, homes, out, total: homes.length, looted: B.looted.length, groves: B.groves };
  }
  function castState1187() { const L = (CAMP70.dark || {}).list || {}; return (L.cast1187 ||= { built: [] }); }
  darkState108 = (old => function (id) {
    try {
      if (id === 'hearths') { const s = hearthState1187(); if (s.total && s.out >= s.total && s.groves > 0) return 'done'; return s.out + ' of ' + s.total + ' fires out' + (s.groves ? ' · ' + s.groves + ' kesmun cut' : ''); }
      if (id === 'castilian') { const n = castState1187().built.length; return n >= 3 ? 'done' : n ? n + ' of 3 raised' : 'now'; }
    } catch (err) { err1187(err, 'notebook state'); }
    return old.apply(this, arguments);
  })(darkState108);
  try { DARK_LIST108[3][2] = 'Raise three settler buildings from the Build Book. Crews work faster here than on First Light.'; } catch (_) {}
  bpFinish = (old => function (bp) {
    const r = old.apply(this, arguments);
    try { if (dark1187() && bp && !bp.upg && !bp.round113 && !/round/i.test(String(bp.name || bp.label || ''))) { const C = castState1187(), id = bp.key || bp.name || bp.type, n = String((typeof BP_DEF !== 'undefined' && BP_DEF[id] && BP_DEF[id].label) || bp.label || id || 'a building');
      C.built.push({ n, day: dayCount }); if (C.built.length <= 3) { st114Toast('Make it Castilian · ' + C.built.length + ' of 3: ' + n + ' stands where the island did not want it.', 5200); speakCrew1187('built'); } } } catch (err) { err1187(err, 'build count'); }
    return r;
  })(bpFinish);

  /* ---------- 7. putting out a hearth and taking the stores (new, Dark Path only) ----------
     At an Original household's hearth: "Put out the X hearth" (a kneel and a hiss of steam, the house goes dark, every Original
     who sees it grieves) and "Take the X stores" (food into your bag, once per house). */
  function homeOfProp1187(p) { try { return (CAMP70.homes || []).find(h => !h.ruined && campaignHomeProp70(h, p)); } catch (_) { return null; } }
  function douse1187(h, p) {
    const s = hearthState1187(); if (s.B.out.includes(h.index)) return;
    startAct({ name: 'Putting out the hearth', icon: '', dur: 3.2, fill: {}, end: () => {
      try { setHomeLight70(h, false); } catch (_) {} s.B.out.push(h.index); h.doused1187 = dayCount;
      try { for (let i = 0; i < 26; i++) SMK831.p.push({ x: p.cx + (Math.random() - .5) * .8, y: (p.y || P.y) + .6 + Math.random() * .5, z: p.cz + (Math.random() - .5) * .8, a: 0, s: .5 + Math.random() * .6 }); } catch (_) {}
      try { SFX.splash ? SFX.splash(p.cx, p.y, p.cz) : SFX.hiss?.(p.cx, p.y, p.cz); } catch (_) {}
      try { addStandings({ originals: -5 }, 'putting out a hearth fire', { public: true }); } catch (_) {}
      const fam = (() => { try { return darkFamily108(VALE63.structures[h.structure ?? h.index]); } catch (_) { return []; } })();
      for (const o of villagers()) if (o.v?.native63 && !o.dead && !down1187(o) && Math.hypot(o.x - P.x, o.z - P.z) < 18) { try { addFriend(o, -8); } catch (_) {} }
      const w = villagers().find(o => o.v?.native63 && !o.dead && !down1187(o) && Math.hypot(o.x - P.x, o.z - P.z) < 18);
      if (w) setTimeout(() => { try { npcSay(w, pick(HEARTH_SAY1187), 4200); } catch (_) {} }, 600);
      const now = hearthState1187(); st114Toast('The ' + String(h.name || 'house').replace(/^The /, '') + ' hearth is out. ' + now.out + ' of ' + now.total + ' fires dark.' + (fam.length ? ' ' + fam.join(', ') + ' will come home to cold stones.' : ''), 5600);
      speakCrew1187('douse');
    } });
    P1187.kneel = { t: 0, dur: 3.2 };
  }
  const HEARTH_SAY1187 = ['That fire was older than your king.', 'You put out a fire my grandmother lit.', 'Cold stones. You did that.', 'The dead keep warm by that fire. Not now.'];
  function loot1187(h) {
    const s = hearthState1187(); if (s.B.looted.includes(h.index)) return;
    startAct({ name: 'Taking the stores', icon: '', dur: 2.4, fill: {}, end: () => {
      s.B.looted.push(h.index); let got = [];
      for (const [k, n] of [['bread', 2], ['berries', 3], ['cooked_meat', 1]]) { try { giveItem(k, n, true); got.push(n + ' ' + (ITEMS[k]?.name || k).toLowerCase()); } catch (_) {} }
      try { addStandings({ originals: -3 }, 'emptying a household’s stores', { public: true }); } catch (_) {}
      st114Toast('You emptied the ' + String(h.name || 'house').replace(/^The /, '') + ' stores: ' + got.join(', ') + '. Someone will go hungry this week.', 5200);
    } });
  }
  HH.on('actionsFor:filter', function (a) {
    try {
      if (!Array.isArray(a) || !dark1187() || bmOn || IN.on || BODY63.carry) return a; const p = (typeof tgt !== 'undefined' && tgt && tgt.prop) || null;
      const near = p && /hearth|firepit/.test(p.tid || '') ? p : props.find(q => /^(hearth|firepit)$/.test(q.tid || '') && Math.hypot(q.cx - P.x, q.cz - P.z) < 2.6);
      if (!near) return a; const h = homeOfProp1187(near); if (!h || h.structure === (CAMP70.dark?.list?.house?.s)) return a; const s = hearthState1187(), nm = String(h.name || 'house').replace(/^The /, '');
      if (!s.B.out.includes(h.index)) a.unshift({ n: 'Put out the ' + nm + ' hearth', ic: '', fn: () => douse1187(h, near) });
      if (!s.B.looted.includes(h.index)) a.push({ n: 'Take the ' + nm + ' stores', ic: '', fn: () => loot1187(h) });
    } catch (err) { err1187(err, 'hearth acts'); }
    return a;
  }, { id: 'lead1187/hearth-acts', owner: 'lead', order: 29992 });
  /* a doused house stays dark through save and load, and the house lights pass that runs at dusk does not relight it */
  setHomeLight70 = (old => function (h, on) { try { if (on && dark1187() && h && hearthState1187().B.out.includes(h.index)) on = false; } catch (_) {} return old.call(this, h, on); })(setHomeLight70);

  /* ---------- 8. the crew talks back ----------
     The crew followed you in silence. Short lines at the moments that matter, said by whoever is closest. */
  const CREW_SAY1187 = {
    house: { 'Gil': 'Nice house. Shame about whoever owned it.', 'Inés': 'A door that shuts. I could get used to that.', 'Arkaitz': 'Taking a house costs nothing. Holding it costs extra.', 'Fray Tomás': 'I will bless it. I would rather not.', 'Samuel': 'Burn their bedding before you sleep in it. Please.', 'Diego': 'My father slept in a house like that once. They took it back.', 'Battista': 'Stone walls. Good resale.' },
    captive: { 'Gil': 'One more mouth. You feed her, not me.', 'Inés': 'She will not stop looking at the door.', 'Arkaitz': 'A hostage is worth something. Do not waste her.', 'Fray Tomás': 'Give her water at least. God is watching this house.', 'Samuel': 'Let me look at that bruise. I will not tell anyone.', 'Diego': 'She has kin out there. They will come for her.', 'Battista': 'Keep her fed. Thin captives sell badly.' },
    wife: { 'Gil': 'Congratulations. I think.', 'Inés': 'You call that a marriage? I call it a lock.', 'Arkaitz': 'Married men fight harder. Or slower.', 'Fray Tomás': 'I said the words. I will answer for them.', 'Samuel': 'Be gentle with her. That is all I will say.', 'Diego': 'My mother was taken like that. Do not ask me to toast it.', 'Battista': 'A wife with land attached. Clever.' },
    douse: { 'Gil': 'They will be cold tonight. So will we, if they come.', 'Inés': 'You could have kept the fire and the house.', 'Arkaitz': 'Dark houses are easy to watch.', 'Fray Tomás': 'Their fire, their altar. I know what you put out.', 'Samuel': 'Smoke in a closed room. Open the door at least.', 'Diego': 'You hear that? Nobody is singing over there now.', 'Battista': 'Fewer fires, fewer people. That is how the map gets drawn.' },
    built: { 'Gil': 'Walls with corners. The island hates corners.', 'Inés': 'Finally, something that looks like home.', 'Arkaitz': 'Now there is something worth defending.', 'Fray Tomás': 'Leave room for a chapel.', 'Samuel': 'Put the well uphill of the latrine. I beg you.', 'Diego': 'They will burn it. Then we build it again.', 'Battista': 'A Castilian roof. The investors will like a drawing of that.' },
    child: { 'Gil': 'An heir. Now you have something to lose.', 'Inés': 'Let me hold it. Just for a moment.', 'Arkaitz': 'Another mouth. Another soldier, one day.', 'Fray Tomás': 'I will baptise the child. The child did nothing wrong.', 'Samuel': 'Strong lungs. Keep the little one warm.', 'Diego': 'Born on this island. That means something here.', 'Battista': 'An heir with a claim. Good for the papers.' }
  };
  function speakCrew1187(kind) {
    try { const S1 = CREW_SAY1187[kind]; if (!S1) return; const L = (P1187.said ||= {}); if (L[kind] === dayCount && kind !== 'built') return; L[kind] = dayCount;
      const crew = villagers().filter(o => o.v && !o.dead && S1[o.v.name] && Math.hypot(o.x - P.x, o.z - P.z) < 30 && !down1187(o)).sort((p, q) => Math.hypot(p.x - P.x, p.z - P.z) - Math.hypot(q.x - P.x, q.z - P.z));
      const c = crew[0]; if (c) setTimeout(() => { try { if (!c.dead) npcSay(c, S1[c.v.name], 4600); } catch (_) {} }, 2400);
    } catch (err) { err1187(err, 'crew line'); }
  }
  HH.on('story:hostage', function () { speakCrew1187('captive'); }, { id: 'lead1187/crew-hostage', owner: 'lead' });
  HH.on('story:forcedMarriage', function () { speakCrew1187('wife'); }, { id: 'lead1187/crew-wife', owner: 'lead' });
  HH.on('dark:house', function () { speakCrew1187('house'); }, { id: 'lead1187/crew-house', owner: 'lead' });

  /* ---------- 9. the notebook opens at the top ----------
     Opening it put the focus on the first button at the bottom, so the title and the current goal were scrolled out of view. */
  HH.on('openCampaign70:after', function () { try { if (!dark1187()) return; setTimeout(() => { const p = document.querySelector('#screen .panel'); if (p) p.scrollTop = 0; }, 30); } catch (_) {} }, { id: 'lead1187/notebook-top', owner: 'lead', stage: 'openCampaign70#menu94' });

  /* ---------- 10. HUD cards do not stack on top of each other ----------
     With a witness running, the rope guide card sat under the Bribe / Intimidate / Antagonize row and both were unreadable. */
  HH.on('render:before', function () {
    try { const g = document.getElementById('ropeGuide112'); if (!g || g.hidden) return; const w = document.getElementById('lawHud');
      const busy = (w && w.classList.contains('on')) || document.querySelector('.wit105.on,.witnessPrompt.on,#witPrompt.on');
      g.style.visibility = busy ? 'hidden' : ''; } catch (_) {}
  }, { id: 'lead1187/hud-stack', owner: 'lead', order: 30010 });

  /* ---------- kneel animation while putting out a hearth ---------- */
  HH.on('tick:after', function (dt) { try { const k = P1187.kneel; if (!k) return; k.t += Math.min(.1, dt || 0); if (k.t >= k.dur) { P1187.kneel = null; return; } } catch (_) {} }, { id: 'lead1187/kneel-clock', owner: 'lead', order: 30020 });


  /* ---------- 11. a hostage in your house is not "carry them to the rope" ----------
     Once Asha was held in the house, the rope guide card and the quest guide still told you to bind her and carry her to the
     dragon tree. A held hostage is a rope subject again only while you are carrying them. */
  ropePerson112 = (old => function (e) { try { if (e && !e.carried63 && typeof st115Held === 'function' && st115Held(e)) return false; } catch (_) {} return old.apply(this, arguments); })(ropePerson112);

  /* ---------- 12. no spaced dashes in text the player reads ----------
     Jessie's rule. 57 strings in the file used " — " (for example "The Settlers will remember that — and not kindly").
     Toasts and captions are cleaned as they are shown, and the standing lines are rewritten at the source. */
  const dash1187 = t => typeof t === 'string' ? t.replace(/\s+—\s+/g, ', ').replace(/(\w)—(\w)/g, '$1, $2') : t;
  toast = (old => function (key, text, ms) { return old.call(this, key, dash1187(text), ms); })(toast);
  try { for (const k of Object.keys(STRING_IDS103)) if (Array.isArray(STRING_IDS103[k])) STRING_IDS103[k] = STRING_IDS103[k].map(dash1187); } catch (_) {}
  P1187.dash = dash1187;

  /* ---------- 13. hostages kept in the house were sunk a metre into the floor ----------
     st116Place puts a house hostage at h.y + .02, but the house floor is h.y + 1. Asha Wren lay inside the floor, so the aim ray
     hit the floor first and nothing could target her (no Speak, Sit with, Make her cook). v118.6 fixed this only for the
     home-arrival wife. Every house hostage now stands or lies on the real floor. */
  st116Place = (old => function (e, H) {
    const r = old.apply(this, arguments);
    try { H = H || st116Hold(e); const h = st115MyHouse(); if (!e || !H || H.free || H.where !== 'house' || !h || e.carried63 || e.hold63?.lead || e.hold63?.tether) return r;
      const floor = h.y + 1.02; if (e.y < floor - .2) { e.y = floor; e.vy = 0; if (typeof accessColl63 === 'function' && accessColl63(e.x, e.y, e.z, e.def?.w || .28, e.def?.h || 1.7)) { const cx = h.x + h.W / 2, cz = h.z + h.D / 2; e.x = cx + .5; e.z = cz + .5; } } } catch (err) { err1187(err, 'house floor'); }
    return r;
  })(st116Place);

  /* ---------- 14. nobody can hurt you while a film or a story scene is playing ----------
     I carried Dara Wren home with five defenders on my heels, set her down, and the wedding reel began. The defenders kept
     hitting the player during the reel, and the reel ended on "The island took you". You cannot fight back during a reel,
     so no damage lands during one (CINE84 films and CINE69 story scenes). */
  const film1187 = () => { try { return !!(CINE84.on || (CINE69 && CINE69.scene) || HANG109?.on); } catch (_) { return false; } };
  damagePlayer = (old => function (n) { if (film1187()) return; return old.apply(this, arguments); })(damagePlayer);
  combatDamage105 = (old => function (dmg, by, to) { const r = old.apply(this, arguments); try { if (to === P && film1187()) return 0; } catch (_) {} return r; })(combatDamage105);

  /* ---------- 15. the Pale warning no longer sits on top of "The hearths are roused" ---------- */
  HH.on('render:before', function () {
    try { const a = document.getElementById('alert'), w = document.getElementById('lawHud'); if (!a) return;
      if (w && getComputedStyle(w).display !== 'none' && w.offsetHeight && !a.classList.contains('hidden')) { const b = Math.round(w.getBoundingClientRect().bottom + 6) + 'px'; if (a.style.top !== b) a.style.setProperty('top', b, 'important'); }
      else if (a.style.top) a.style.removeProperty('top'); } catch (_) {}
  }, { id: 'lead1187/alert-below-law', owner: 'lead', order: 30011 });

  /* ---------- 16. on the Dark Path the Originals do not talk about supper ----------
     "Talk about First Light" on Nessa Clay, after the house and a hostage were taken, answered: "We have work and a place at
     supper. Speak to Willa about the door." The free Originals now answer the man who took the vale. */
  const DT1187 = {
    open: {
      house: ['You sleep in {house} now. {fam} built that roof.', 'That was {fam}’s door you walked through. We heard you laugh in there.'],
      held: ['You have {held} in that house. We hear {her} at night.', 'Where is {held}? Do not tell me. I know which door.'],
      out: ['You put out {n} fires. The old ones lit them. Do you know how long that takes?'],
      any: ['Say what you want, boat man, and go.', 'You came with a paper. We were here before the paper.', 'I am not afraid of you. I am tired of you.']
    },
    choices: [
      { id: 'castile', text: '“This vale belongs to Castile now.”', say: ['Then Castile can come and take it, one of us at a time. That is what you are doing.', 'Castile is a word on your paper. The vale is a place. Only one of those bleeds.'], fx: e => { addStandings({ originals: -2 }, 'telling them the vale is Castile’s', { public: true }); bumpFeel?.(e, 'anger', 12, 'talk'); } },
      { id: 'tribute', text: '“Bring food to my door each morning, and nobody else is taken.”', say: ['And when the food runs out, who do you take then? I will bring it. Do not mistake it for anything else.'], fx: e => { giveItem('bread', 2, true); addStandings({ originals: -3 }, 'demanding food under threat', { public: true }); try { remember68(e, 'dark1187-tribute', 'Made to bring food to the house that was taken.', playerDNA().uid); } catch (_) {} st114Toast(first1187(e) + ' leaves two loaves on your step and does not look at you.', 4200); } },
      { id: 'leave', text: '“Go home.”', say: ['Home. You say that word like it is yours to give.', 'I would. You are sleeping in it.'], fx: e => { try { cbFlee(e, 8, 'dismissed'); } catch (_) {} } }
    ]
  };
  function darkTalk1187(e) {
    try { const L = (CAMP70.dark || {}).list || {}, held = Object.values(ST114.host || {}).filter(h => h.held && !h.free), hs = hearthState1187(), opts = [];
      if (L.house) opts.push(...DT1187.open.house.map(t => t.replace('{house}', L.house.name.replace(/^The /, 'the ')).replace('{fam}', (L.house.family || ['someone'])[0].split(' ')[0])));
      if (held.length) { const h = held[0], f = String(h.name).split(' ')[0], her = (() => { try { return st116Female(st116Ent(Object.keys(ST114.host).find(k => ST114.host[k] === h))) ? 'her' : 'him'; } catch (_) { return 'them'; } })(); opts.push(...DT1187.open.held.map(t => t.replace('{held}', f).replace('{her}', her))); }
      if (hs.out) opts.push(...DT1187.open.out.map(t => t.replace('{n}', hs.out)));
      const line = (opts.length ? opts : DT1187.open.any)[(dayCount + e.v.name.length) % (opts.length || DT1187.open.any.length)];
      return playStoryScene69({ id: 'dark1187-' + e.v.name + '-' + dayCount, actor: e, title: e.v.name, gesture: 'guarded', line,
        choices: DT1187.choices.map(c => ({ id: 'dark1187.' + c.id, text: c.text, run: () => { try { c.fx(e); } catch (_) {} storyResponse69(e, '“' + c.say[(dayCount + e.v.name.length) % c.say.length] + '”'); } })) });
    } catch (err) { err1187(err, 'dark talk'); return false; }
  }
  HH.on('actionsFor:filter', function (a) {
    try { if (!Array.isArray(a) || !dark1187()) return a; const e = tgtEnt; if (!e || !e.v || !e.v.native63 || e.dead || down1187(e) || st115Held(e)) return a;
      const i = a.findIndex(x => /^Talk about First Light$/.test(x.n || '')); if (i >= 0) a[i] = { n: 'Speak to ' + first1187(e), ic: '', fn: () => darkTalk1187(e) }; } catch (err) { err1187(err, 'dark talk acts'); }
    return a;
  }, { id: 'lead1187/dark-talk', owner: 'lead', order: 29993 });

  /* ---------- 17. animation: the bride in a forced wedding is held, not posed ----------
     Dara Wren was knocked out and tied a minute earlier, then stood through the wedding reel with her arms spread and her chin up.
     During the wedding shots a forced wife now stands with her wrists together in front of her, shoulders drawn in, head down,
     and a slow uneven breath. */
  HH.on('poseBones:pose', function (A, D, dn) {
    try { if (!CINE84.on || !dn) return; const tag = String(CINE84.shots?.[CINE84.i]?.tag || ''); if (!/^wed118/.test(tag)) return;
      const w = typeof partnerEnt === 'function' ? partnerEnt() : null; if (!w || !w.v?.forced116 || String(dnaOf(w).uid) !== String(dn.uid)) return;
      const t = cbNow(), br = Math.sin(t * 1.7) * .03 + Math.sin(t * 4.3) * .01;
      A.la = A.ra = .42; A.lf = A.rf = 1.55; A.lz = .32; A.rz = -.32; A.T1[0] -= .1 + br; A.H1[0] -= .34; A.H1[1] += Math.sin(t * .7) * .05; A.P0[0] -= .02;
    } catch (_) {}
  }, { id: 'lead1187/forced-bride-pose', owner: 'lead', order: 40000 });

  /* ---------- 18. a two-line choice no longer covers what the person just said ----------
     In the conversation view the top choice (Y) grows upward when its text wraps, and it sat on top of the spoken line
     ("Where is Asha? Do not tell me...") on a phone in landscape. The spoken line now lifts clear of the highest choice. */
  HH.on('render:before', function () {
    try { const sc = document.getElementById('scene69'); if (!sc || !sc.classList.contains('lis78')) return; const sub = sc.querySelector('.sub78'), ln = sc.querySelector('.sceneLine69'); if (!sub || !ln) return;
      const btns = [...sc.querySelectorAll('.sceneChoices69 button')].filter(b => b.offsetWidth); if (!btns.length) { if (sub.style.translate) sub.style.translate = ''; return; }
      const top = Math.min(...btns.map(b => b.getBoundingClientRect().top)), cur = parseFloat(String(sub.style.translate || '0 0').split(' ')[1]) || 0;
      const bottom = ln.getBoundingClientRect().bottom - cur, need = Math.min(0, Math.round(top - 8 - bottom));
      if (need !== cur) sub.style.translate = need ? '0 ' + need + 'px' : ''; } catch (_) {}
  }, { id: 'lead1187/scene-line-clear', owner: 'lead', order: 30012 });

  /* ---------- 19. the night bar does not lock you out of the house you took ----------
     Coming home at night carrying Dara Wren, the Reed House door was barred against me: "The latchstring is pulled in and the
     bar is down." The night-bar rule asks ownHome72(), which only knew First Light homes, so the house taken on the Dark Path
     was treated as an Original household and barred whenever its old family were listed as sleeping there. */
  function myDarkHome1187(h) { try { const L = CAMP70.dark?.list; return !!(dark1187() && L && L.house && h && (h.structure ?? h.index) === L.house.s); } catch (_) { return false; } }
  ownHome72 = (old => function (h) { return myDarkHome1187(h) || old.apply(this, arguments); })(ownHome72);
  HH.on('tick:after', function () {
    try { if (!dark1187() || !(P1187.barT = (P1187.barT || 0) + 1) || P1187.barT % 60) return; const h = (CAMP70.homes || []).find(myDarkHome1187); if (!h) return;
      const p = typeof homeDoorProp72 === 'function' ? homeDoorProp72(h) : null; if (p && NIGHT72.barred.has(p.id)) { NIGHT72.barred.delete(p.id); setBar72(p, false); } } catch (_) {}
  }, { id: 'lead1187/own-door', owner: 'lead', order: 30021 });

  /* ---------- 20. a Pale relative watching its old home does not stop you sleeping forever ----------
     At night a non-hostile Pale One (a kin watcher, the kind the alert calls "watching. Stay calm and they stay calm") stood
     outside its old house 12 m away and every attempt to sleep said "Something nearby is keeping you awake". It never moves
     on, so the player could not sleep or save at all. A calm watcher only keeps you awake from inside 6 m, or once it turns hostile. */
  sleepThreat65 = (old => function () {
    const r = old.apply(this, arguments);
    try { if (r && r.watch && r.watch !== 'fade' && !r.hostile && !(r.angry > 0) && Math.hypot(r.x - P.x, r.z - P.z) >= 6) {
        return ents.find(e => e !== r && !e.dead && !e.hidden && e.hp > 0 && Math.hypot(e.x - P.x, e.z - P.z) < 14 && ((['husk', 'wanderer', 'burster'].includes(e.type) && e.watch !== 'fade' && (!e.watch || e.hostile || e.angry > 0 || Math.hypot(e.x - P.x, e.z - P.z) < 6)) || e.outlaw && e.outlaw.st === 'fight' || e.cop && ['fight', 'chase', 'arrest'].includes(e.cop.st) || e.brawl && e.brawl.ko <= 0)) || null; } } catch (_) {}
    return r;
  })(sleepThreat65);

  /* ---------- 21. the pale sickness in the story is a slow illness, not a ban on sleep ----------
     In the story campaign a bite becomes a course measured in years (st114SickTick: stage 2 now, stage 3 after two years).
     The stage is mirrored into SURV63.infection (45, then 70). Sleep healing is switched off for any infection, and at 65 or more
     sleep is refused outright, so a bitten founder could never heal again and, two years on, never sleep or save again.
     For the story's long course, sleep heals at half the usual rate and is never refused; Survival mode's fast infection is unchanged. */
  const chronic1187 = () => { try { return st114On() && (ST114.sick?.stage || 0) >= 2; } catch (_) { return false; } };
  sleepSafety65 = (old => function () { const r = old.apply(this, arguments); return r && /The cold is spreading/.test(r) && chronic1187() ? '' : r; })(sleepSafety65);
  sleepVitals65 = (old => function (dt) {
    const before = SLEEP65.lastClock, r = old.apply(this, arguments);
    try { if (SLEEP65.kind !== 'wait' && chronic1187() && SURV63.infection && P.hunger > 30 && P.thirst > 25) { const hours = Math.max(0, SLEEP65.lastClock - before); P.hp = Math.min(100, P.hp + hours * (SLEEP65.kind === 'home' ? 3 : 2)); } } catch (_) {}
    return r;
  })(sleepVitals65);

  /* ---------- 22. the first three Dark Path days are survivable (Jessie, 26 Nov: "ease the first days") ----------
     An alert Original took about 30 landed punches (420 fight HP) while two or three others hit back, and the founder died twice
     before day 5. For the first three days after the landing, Originals have half their fight HP and hit the founder for 60%. */
  const early1187 = () => { try { const d = CAMP70.dark; return dark1187() && d && dayCount - (d.day || d.crossedDay || 1) < 3; } catch (_) { return false; } };
  cbBrawlHp105 = (old => function (e) { const h = old.apply(this, arguments); try { if (early1187() && e && e.v && e.v.native63) return Math.round(h * .5); } catch (_) {} return h; })(cbBrawlHp105);
  combatDamage105 = (old => function (dmg, by, to) { const r = old.apply(this, arguments); try { if (to === P && early1187() && by && by.v && by.v.native63) return r * .6; } catch (_) {} return r; })(combatDamage105);

  /* ---------- 23. checkpoints keep up with the story ----------
     A checkpoint needed zero infection. After the scripted night-one bite (a sickness that lasts years in the story) no checkpoint
     was ever written again, so every death returned to the landing day and erased the house, the hostages and the marriage.
     The long story sickness no longer blocks checkpoints, and one is attempted after each big moment. */
  safeCheckpoint63 = (old => function () { if (chronic1187() && SURV63.infection) { const i = SURV63.infection; SURV63.infection = 0; try { return old.apply(this, arguments); } finally { SURV63.infection = i; } } return old.apply(this, arguments); })(safeCheckpoint63);
  function moment1187(label) { setTimeout(() => { try { if (dark1187()) checkpoint63(label); } catch (_) {} }, 2500); }
  HH.on('dark:house', function () { moment1187('Your house'); }, { id: 'lead1187/cp-house', owner: 'lead' });
  HH.on('story:hostage', function (ev) { moment1187('A hostage'); }, { id: 'lead1187/cp-hostage', owner: 'lead' });
  HH.on('story:forcedMarriage', function () { moment1187('Married in the friar’s book'); }, { id: 'lead1187/cp-wed', owner: 'lead' });

  /* ---------- 24. a wife's trust takes about a week, and kindness counts (Jessie: "shorten to about a week") ----------
     Sitting with her went +5 a day and the daily drift +1, so trust took 12 to 15 days of the same button. Now each kind act
     counts once a day on top of the old gains: sitting +2 more, feeding +2 more, and a day with both and no cruelty +2 more.
     Untying her feet for good is a one-time +6. Tested: about six in-game days from the wedding (she can run, and she knows you know). Cruelty still wipes the day. */
  st116Sit = (old => function (e) { const H = st116Hold(e), b0 = H ? H.bond || 0 : 0, d0 = H && H.sat; const r = old.apply(this, arguments);
    try { if (H && H.role === 'wife' && !H.lock && d0 !== dayCount && H.sat === dayCount) { H.bond = Math.min(100, (H.bond || 0) + 2); st116BondCheck(e, H); } } catch (_) {} return r; })(st116Sit);
  cap118Feed = (old => function (e) { const H = typeof st116Hold === 'function' ? st116Hold(e) : null, f0 = H && H.fed118; const r = old.apply(this, arguments);
    try { if (H && H.role === 'wife' && !H.lock && f0 !== dayCount && H.fed118 === dayCount) { H.bond = Math.min(100, (H.bond || 0) + 2); st116BondCheck(e, H); } } catch (_) {} return r; })(cap118Feed);
  st116Daily = (old => function () {
    try { for (const H of Object.values(ST114.host || {})) if (H.held && H.role === 'wife' && !H.lock && !H.cruelToday && H.sat >= dayCount - 1 && H.fed118 >= dayCount - 1) H.bond = Math.min(100, (H.bond || 0) + 2); } catch (_) {}
    return old.apply(this, arguments);
  })(st116Daily);
  HH.on('actionsFor:filter', function (a) {
    try { if (!Array.isArray(a)) return a; const e = tgtEnt; if (!e || !e.v || e.dead) return a; const H = st116Hold(e); if (!H || H.role !== 'wife' || H.free || H.lock || !e.hold63?.feet || H.feet1187) return a;
      a.push({ n: 'Untie ' + first1187(e) + '’s feet and leave them untied', ic: '', fn: () => { H.feet1187 = dayCount; e.hold63.feet = false; H.bond = Math.min(100, (H.bond || 0) + 6); try { npcSay(e, (H.bond || 0) < 20 ? 'You think I will not run?' : 'I could run now. You know that.', 3600); } catch (_) {} st116BondCheck(e, H); } });
    } catch (_) {} return a;
  }, { id: 'lead1187/wife-feet', owner: 'lead', order: 29994 });

  /* ---------- 25. other ways to an heir (Jessie: "add other routes") ----------
     a) A captive woman who is not your wife and has come to trust you (60 or more) can be cut loose and asked to stay.
        If she stays, it is her choice: she becomes your partner with no forced flag, and a family needs only her yes.
        If her trust is lower she leaves, as "Let go" does.
     b) Courting a free woman (Inés, or a settler who arrives later) uses the town's normal Flirt, Court and Propose. That path
        already works on the Dark Path; nothing here blocks it. */
  HH.on('actionsFor:filter', function (a) {
    try { if (!Array.isArray(a) || !dark1187()) return a; const e = tgtEnt; if (!e || !e.v || e.dead || down1187(e)) return a; const H = st116Hold(e);
      if (!H || !H.held || H.free || H.role === 'wife' || FAM.partner || FAM.age < 18 || !st116Female(e) || !st116Adult(e)) return a;
      a.push({ n: 'Cut ' + first1187(e) + '’s ropes and ask her to stay', ic: '', fn: () => stay1187(e, H) });
    } catch (_) {} return a;
  }, { id: 'lead1187/ask-stay', owner: 'lead', order: 29995 });
  function stay1187(e, H) {
    const b = H.bond || 0, f = first1187(e); e.hold63 = null; H.held = false; H.left = dayCount;
    if (b < 60 || H.lock || (H.cruelty || 0) > 1) { try { addFriend(e, 6); cbFlee(e, 10, 'released'); } catch (_) {} st114Toast(f + ' rubs her wrists, looks at the door, and goes. She does not look back.', 5200); return; }
    H.free = dayCount; H.stayed1187 = dayCount; H.held = true; H.where = 'house'; H.role = 'wife'; FAM.partner = e.v.name; FAM.court = ''; e.v.spouse = true; e.v.forced116 = false;
    try { remember68(e, 'b1187-stayed', 'He cut the rope and asked. I stayed. That was mine to decide.', playerDNA().uid); addFriend(e, 10); } catch (_) {}
    try { marriageSync112(); } catch (_) {}
    try { npcSay(e, pick(['I am staying because I choose it. Remember that.', 'Do not make me sorry for this.', 'My people will call me a traitor. Let them.']), 5200); } catch (_) {}
    try { addStandings({ originals: -2 }, f + ' chose to stay with the man who took the vale', { public: true }); } catch (_) {}
    st114Toast(f + ' stays, by her own choice. She is your partner now, and a family is hers to agree to.', 6500);
    moment1187('She stayed');
  }

  /* ---------- 26. a baby born in the Dark Path house is born on the floor, not on the roof ----------
     The birth hook placed the child at groundY() + 1, and inside a thatched house groundY() is the roof (the same trap v118.6
     fixed for setting people down). The newborn now lands on the house floor. */
  HH.on('birth:after', function () {
    try { const h = st115MyHouse(); if (!h || !dark1187()) return; const nm = FAM.kids[FAM.kids.length - 1], k = villagers().find(o => o.v.name === nm && o.v.kin === 'child'); if (!k) return;
      if (k.y > h.y + 1.6) { k.y = h.y + 1.02; k.vy = 0; } speakCrew1187('child'); moment1187('Your child'); } catch (_) {}
  }, { id: 'lead1187/birth-floor', owner: 'lead', stage: 'birth#118', order: 1187 });

  /* ---------- 27. "Start a family" can be found ----------
     With Dara free and trusting (bond 72), the wheel on her had 26 entries and no "Start a family": it lives inside the Romance
     mood, and that mood is withheld while a person's fear is high, which a forced wife's always is. The partner now gets the
     family choice directly (her own answer still decides: st116FamilyGate), the household actions come first, and a few
     entries that make no sense on your own partner (Hogtie, the Dark Path "Speak to" lines for strangers) go to the end or away. */
  HH.on('actionsFor:filter', function (a) {
    try { if (!Array.isArray(a)) return a; const e = tgtEnt; if (!e || !e.v || e.dead || FAM.partner !== e.v.name || Math.hypot(e.x - P.x, e.z - P.z) > 3.2) return a; const name = a.name;
      if (!a.some(x => /^(Start a family|Expecting a baby)/.test(x.n || ''))) a.unshift({ n: FAM.expect ? 'Expecting a baby' : 'Start a family', ic: '', fn: () => startFamily(e) });
      const firstRe = /^(Start a family|Expecting a baby|Sit with|Share a meal|Feed |Family guide|How is )/, lastRe = /^(Hogtie|Bind hands|Beat |Consider feeding|Stage hanging)/;
      let out = a.filter(x => !/^Speak to /.test(x.n || '') || !dark1187());
      const top = out.filter(x => firstRe.test(x.n || '')), end = out.filter(x => lastRe.test(x.n || ''));
      out = [...top, ...out.filter(x => !top.includes(x) && !end.includes(x)), ...end]; a.length = 0; a.push(...out); if (name) a.name = name;
    } catch (err) { err1187(err, 'partner wheel'); }
    return a;
  }, { id: 'lead1187/partner-wheel', owner: 'lead', order: 29996 });

  /* ---------- 28. on the Dark Path, death with a child goes to the heir (canon: "it ends with your death, then you play as
     your child, skipping ahead to when they are 18; with none, go back to your last save") ----------
     With Sable alive, the founder's death opened only "Return to checkpoint", which threw away the marriage, the birth and the
     days in between. The succession pipeline already existed ([CITY-LAW v112] canonicalDeath112 → the ending → openSuccession112
     → completeHandover112, including "A new person" via Create a Sim), but an ordinary death never reached it, and a child under
     16 could not be chosen. Now:
       - the founder's death on the Dark Path with a living child runs the story death (the ending reel, then "After <name>");
       - every living child is a choice, labelled with the jump: "Sable · 18 years later";
       - choosing a young child runs the time skip: everyone ages, the elders who would be past 90 are buried, unfinished buildings
         stand finished, the day count moves on (32 days a year), and an "Eighteen years later" card plays;
       - "A new person" still opens Create a Sim, and with no child the checkpoint screen is unchanged. */
  function heirs1187() { try { return myKids().filter(k => k && !k.dead); } catch (_) { return []; } }
  death63 = (old => function (turned) {
    try { if (!SURV63.pending && !SURV63.restoring && dark1187() && heirs1187().length) {
        const C = city112(), sick = !!(turned || SURV63.infection || (ST114.sick?.stage || 0) > 0);
        /* the story's own ending, once the vale is a city of 500: unchanged except that young children can be chosen */
        if (C && C.census && (() => { try { return C.population().reached; } catch (_) { return false; } })()) {
          SURV63.pending = true; P.dead = true; P.hp = 0; releaseHeldInput();
          const r = canonicalDeath112({ cause: turned ? 'sickness' : 'killed', eventId: 'ending:death:' + dayCount, returnsAsPale: sick });
          if (r && r.ok) return; SURV63.pending = false; }
        /* before that: the early death the Dark Path design describes */
        return heirDeath1187(old, turned, sick);
      } } catch (err) { err1187(err, 'heir death'); SURV63.pending = false; }
    return old.apply(this, arguments);
  })(death63);
  function heirDeath1187(old, turned, sick) {
    SURV63.pending = true; P.dead = true; P.hp = 0; releaseHeldInput(); if (document.pointerLockElement) document.exitPointerLock();
    const me = FAM.me, K = heirs1187(), house = (() => { try { return CAMP70.dark.list.house.name; } catch (_) { return 'the house you took'; } })();
    const rows = K.map(k => { const yrs = Math.max(0, Math.ceil(18 - (k.v.age || 0))); return ['heir1187-' + uid68(k), 'Play as ' + k.v.name + (yrs ? ' · ' + yrs + ' years later, at 18' : ''), () => earlyHeir1187(k, me, sick)]; });
    rows.push(['heir1187-new', 'A new person takes up the story', () => earlyNew1187(me, sick)]);
    rows.push(['heir1187-cp', 'Go back to your last save', () => { SURV63.pending = false; closePanel(); old.call(this, turned); }]);
    panel70(turned ? 'The sickness took ' + me : 'After ' + me,
      '<p>' + H1187(me + ' is dead. ' + house.replace(/^the /, 'The ') + ', the people held in it and what was done in this vale pass to whoever comes next.') + '</p>' +
      '<p class="small">' + H1187('A child takes up the story when they are grown. The vale goes on in the years between, and you will see what it became.' + (sick ? ' Some will say ' + me.split(' ')[0] + ' still walks at the treeline.' : '')) + '</p>', rows);
    return true;
  }
  function founderGone1187(me, sick, fid, pe) {
    try { if (pe) pe.v.spouse = false; if (fid) city112().widow(fid, 'widow1187:' + dayCount, dayCount, true); } catch (_) {}
    try { (town.graves ||= []).push({ n: me, age: Math.floor(FAM.age || 23), job: 'Steward', d: dayCount, taken: 1, founder112: true }); town.deadNames = (town.deadNames || []).concat([me]).slice(-200); } catch (_) {}
    try { const C = city112(), sn = C.snapshot(); sn.succession = Object.assign({}, sn.succession, { generation: (sn.succession?.generation || 1) + 1, stage: 'none' }); C.load(sn); } catch (err) { err1187(err, 'generation'); }
    if (sick) try { crier('They say ' + me.split(' ')[0] + ' still walks at the treeline. Nobody goes to look.'); } catch (_) {}
  }
  function earlyHeir1187(k, me, sick) {
    try { SURV63.pending = false; P.dead = false; P.hp = 100; SURV63.infection = 0; closePanel(); const fid = pid112(P), pe = partnerEnt(); skip1187(k);
      const n0 = villagers().length; switchTo(k);
      const ghost = villagers().slice(n0 - 1).concat(villagers()).find(o => o.v && o.v.name === me && o.v.wasLord); if (ghost) { ghost.dead = true; ghost.hidden = true; const i = ents.indexOf(ghost); if (i >= 0) ents.splice(i, 1); }
      founderGone1187(me, sick, fid, pe); P.hunger = Math.max(P.hunger || 0, 80); P.thirst = Math.max(P.thirst || 0, 80); P.energy = 100;
      try { ST114.sick = { stage: 0, n: 0, since: null }; } catch (_) {}
      if (document.querySelector('#screen [id^="heir1187-"]')) hideScreen(); inMenu = false; paused = false; setHud(true); try { assignHomes(); assignJobs(); census112(true); } catch (_) {}
      try { HH.run('darkPath:heir', { heir: k.v.name, founder: me, years: (CAMP70.dark.skips1187 || []).slice(-1)[0]?.years || 0 }); } catch (_) {}
      setTimeout(() => { try { const g = P.onGround; P.onGround = true; checkpoint63('A new steward'); P.onGround = g; saveGame(false); } catch (_) {} }, 1500);
    } catch (err) { err1187(err, 'early heir'); }
  }
  function earlyNew1187(me, sick) {
    try { SURV63.pending = false; P.dead = false; P.hp = 100; SURV63.infection = 0; closePanel(); founderGone1187(me, sick, pid112(P), partnerEnt());
      FAM.dna = randomDNA(Math.random() < .5 ? 'f' : 'm'); Object.assign(FAM, { me: pick(NAMES), age: 24, gen: (FAM.gen || 1) + 1, partner: '', court: '', rom: {}, kids: [], expect: 0, trueName112: null, castId112: null });
      try { ST114.sick = { stage: 0, n: 0, since: null }; } catch (_) {}
      inMenu = false; paused = false; setHud(true); setTimeout(() => { if (running) openCAS(holderPlayer(), { intro: true }); }, 400);
    } catch (err) { err1187(err, 'new person'); }
  }
  kin112 = (old => function () { const r = old.apply(this, arguments); try { if (dark1187()) for (const k of heirs1187()) if (!r.includes(k)) r.unshift(k); } catch (_) {} return r; })(kin112);
  openSuccession112 = (old => function () {
    const r = old.apply(this, arguments);
    try { if (!dark1187()) return r; for (const k of heirs1187()) { const b = document.getElementById('succ112-' + uid68(k)); if (!b) continue; const yrs = Math.max(0, Math.ceil(18 - (k.v.age || 0)));
        if (yrs > 0) { const lab = b.querySelector('b,span') || b; lab.textContent = k.v.name + ' · ' + yrs + ' years later, at 18'; } }
      const p = document.querySelector('#screen .panel p'); if (p && heirs1187().length) p.insertAdjacentHTML('afterend', '<p class="small">' + H1187('A child takes up the story when they are grown. The vale goes on without you in the years between, and you will see what it became.') + '</p>');
      SURV63.pending = false; } catch (err) { err1187(err, 'succession labels'); }
    return r;
  })(openSuccession112);
  chooseSuccessor112 = (old => function (kind, e) { try { if (kind === 'kin' && e && dark1187() && (e.v.age || 0) < 18) skip1187(e); } catch (err) { err1187(err, 'time skip'); } return old.apply(this, arguments); })(chooseSuccessor112);
  function skip1187(heir) {
    const years = Math.max(0, Math.round(18 - (heir.v.age || 0))), days = Math.ceil(years * YEAR), was = dayCount, buried = [];
    for (const e of villagers()) { if (!e.v || e.dead) continue; e.v.age = (e.v.age || 0) + years;
      if (e !== heir && e.v.age > 90 && !st115Held(e)) { buried.push(e.v.name); try { e.v.deathCause69 = 'old age'; } catch (_) {} e.dead = true; e.hidden = true; try { (town.graves ||= []).push({ n: e.v.name, age: Math.floor(e.v.age), job: '', d: was + Math.floor(days * .6) }); } catch (_) {} } }
    heir.v.age = 18; if (heir.v.kin === 'child') heir.v.kin = 'sibling';
    /* eighteen years do not pass with the same people tied in the same corners. The forced wife is the heir's mother now:
       she is untied and stays as the widow of the house. Each other captive's years resolve by how they were treated:
       trust of 40 or more keeps them on as household, cruelty or little trust means they slipped away in some winter. */
    const fates = [];
    try { for (const [k, H] of Object.entries(ST114.host || {})) { const e = st116Ent(k); if (!e || e.dead || !H.held) continue; const f = String(H.name || e.v.name).split(' ')[0];
        if (H.role === 'wife') { if (H.stayed1187) { fates.push(f + ' raised ' + heir.v.name + ' in the house she chose to stay in.'); continue; } H.free = was; H.widow1187 = true; e.hold63 = null; H.where = 'house'; fates.push(f + ' raised ' + heir.v.name + ' in the house she was carried into.'); continue; }
        if (H.free) continue;
        if ((H.bond || 0) >= 40 && !H.lock && (H.cruelty || 0) < 2) { H.free = was; H.role = 'household'; e.hold63 = null; fates.push(f + ' stayed on, untied, and runs the hearth.'); }
        else { H.held = false; H.fled = was + Math.floor(days * .3); e.hold63 = null; try { const L = landing72(); e.x = L.x + 20; e.z = L.z + 20; } catch (_) {} e.hidden = true; e.dead = false; e.v.away1187 = true; fates.push(f + ' slipped the rope one winter and was not found.'); } } } catch (err) { err1187(err, 'skip captives'); }
    P1187.fates = fates;
    try { for (const bp of bps.slice()) { if (!bp.list) continue; for (let i = 0; i < bp.list.length; i++) if (!bp.done[i]) { if (placeOne(bp, i) === null) bp.done[i] = 1; } bpFinish(bp); } } catch (_) {}
    /* the years between are not empty: the ships that would have come, come (at most four, so a phone is not flooded) */
    let landed = 0; try { const T = window.HollowCity112.TUNING.arrival, step = Math.max(8, T.everyDays || 16), end = was + days; let n = 0;
      while (dayCount + step < end && n < 4) { dayCount += step; arrivalTick112(); const sh = city112().ships().find(x => x.status === 'expected'); if (sh && sh.day < end) { dayCount = Math.max(dayCount, sh.day); if (landShip112(sh) !== false) landed++; } n++; } } catch (err) { err1187(err, 'skip ships'); }
    dayCount = was + days; P1187.landed = landed; try { DARK1187_SKIP.push({ from: was, to: dayCount, years, heir: heir.v.name, buried }); } catch (_) {}
    try { const d = CAMP70.dark; (d.skips1187 ||= []).push({ from: was, years, heir: heir.v.name, buried }); } catch (_) {}
    try { HH.darkPath107?.completeSuccession?.({ ok: true, heir: String(uid68(heir)), years, days }); } catch (_) {}
    yearsCard1187(heir, years, buried);
  }
  const DARK1187_SKIP = [], NUM1187 = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen'];
  function yearsCard1187(heir, years, buried) {
    try { let el = document.getElementById('years1187'); if (!el) { el = document.createElement('div'); el.id = 'years1187'; document.body.appendChild(el); }
      const n = (() => { try { return city112().population().count; } catch (_) { return villagers().filter(e => !e.dead).length; } })();
      el.innerHTML = '<div><small>The Dark Path · Valle de la Ceniza</small><h2>' + H1187(years ? (NUM1187[years] || String(years)) + (years === 1 ? ' year later' : ' years later') : 'After') + '</h2><p>' + H1187(heir.v.name + ' is grown. ' + n + ' people live in the vale now' + (P1187.landed ? ', ' + P1187.landed + (P1187.landed === 1 ? ' ship' : ' ships') + ' came in the years between' : '') + '.' + (buried.length ? ' ' + buried.join(', ') + ' lie in the ground by the dragon tree.' : '') + ((P1187.fates || []).length ? ' ' + P1187.fates.join(' ') : '')) + '</p></div>';
      el.className = 'on'; clearTimeout(P1187.yearsT); P1187.yearsT = setTimeout(() => { el.className = ''; }, 9000);
    } catch (_) {}
  }
  (function () { const st = document.createElement('style'); st.textContent = '#years1187{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,#120a06ee,#000f);opacity:0;pointer-events:none;transition:opacity 1.6s}#years1187.on{opacity:1}#years1187 div{max-width:min(640px,86vw);text-align:center;color:#efe3cc;font-family:var(--serif831,Georgia,serif)}#years1187 small{letter-spacing:.3em;text-transform:uppercase;color:#c4553a;font:600 11px/1 system-ui}#years1187 h2{font-size:clamp(28px,6vw,54px);margin:.4em 0;font-weight:400}#years1187 p{font-size:clamp(14px,2.2vw,19px);line-height:1.5;opacity:.85}'; document.head.appendChild(st); })();

  /* ---------- 29. the heir has their own goals ----------
     As Sable, eighteen years on, the objective card still read "Kill or take the Originals · 9 still free · 4 dead" (the four
     elders who died of age counted as killings). After a succession the card follows the inheritance instead. */
  darkNext108 = (old => function () {
    try { const d = CAMP70.dark; if (d && (d.skips1187 || []).length && FAM.gen >= 2) { const L = d.list || {}, built = castState1187().built.length;
        if (built < 3) return { title: 'Make it Castilian', step: 'The house came to you; the vale did not. Raise three settler buildings from the Build Book: ' + built + ' of 3 so far.' };
        if (!myKids().some(k => !k.dead)) return { title: 'Have an heir', step: 'Someone has to come after you. ' + (FAM.partner ? 'You have ' + FAM.partner.split(' ')[0] + '.' : 'Court someone, or take what your father took.') };
        return { title: 'Hold the vale', step: 'Keep the Reed House and the town through the nights until the ships make it a city.' }; } } catch (_) {}
    return old.apply(this, arguments);
  })(darkNext108);
  try { if (typeof st115DarkGoal === 'function') st115DarkGoal = (old => function () { try { if ((CAMP70.dark?.skips1187 || []).length && FAM.gen >= 2) return null; } catch (_) {} return old.apply(this, arguments); })(st115DarkGoal); } catch (_) {}

  /* ---------- 30. spoken captions do not sit under the quest guide ----------
     Story lines go to both the toast and the bottom caption; the caption sat behind the Quest Guide card and was unreadable. */
  HH.on('render:before', function () {
    try { const c = document.getElementById('caption'), q = document.getElementById('qg837'); if (!c || c.classList.contains('hidden')) return;
      if (!q || !q.offsetHeight) { if (c.style.bottom) c.style.removeProperty('bottom'); return; }
      const b = Math.round(innerHeight - q.getBoundingClientRect().top + 8) + 'px'; if (c.style.bottom !== b) c.style.setProperty('bottom', b, 'important'); } catch (_) {}
  }, { id: 'lead1187/caption-above-guide', owner: 'lead', order: 30013 });

  /* ---------- 31. the blueprint can be placed with a controller ----------
     Esmaru: Those Who Come Home is controller-only, but the placement bar said "R Rotate · ▶ Place · Esc Cancel · N Open Build Book" and none
     of those had a pad button: pressing Y while aiming a Log Cabin opened the churchyard's wheel instead, so "Make it Castilian"
     could not be done on a controller. While a blueprint or prop is being placed: Y places, RB rotates, B cancels, X opens
     the Build Book. The bar shows those buttons (Xbox or PlayStation names, from bn()). */
  let gpPad1187 = false;
  padTick = HH.host('padTick', padTick, 'padTick#lead1187');
  HH.on('padTick:gate', function () {
    try { if (!gp.on || inMenu || !running) { if (gpPad1187) { gpPad1187 = false; const g = document.getElementById('gbar'); if (g) delete g.dataset.pad1187; } return true; }
      const g = padGet(); if (!g) return true; const B = g.buttons.map(x => !!(x.pressed || x.value > .5)), prev = PAD.prev || [], hit = i => B[i] && !prev[i];
      bar1187(); let used = false;
      if (hit(3)) { gpPlace(); used = true; } else if (hit(5)) { if(HH.front1207)HH.front1207.rotate();else gp.rot = (gp.rot + 1) & 3; used = true; } else if (hit(1)) { gpEnd(); used = true; } else if (hit(2)) { gpEnd(); try { bbOpen113(); } catch (_) {} used = true; }
      if (used) { PAD.prev = B; return false; }
    } catch (err) { err1187(err, 'pad place'); }
    return true;
  }, { id: 'lead1187/pad-place', owner: 'lead', stage: 'padTick#lead1187' });
  function bar1187() {
    const g = document.getElementById('gbar'); if (!g || g.dataset.pad1187) return; g.dataset.pad1187 = '1'; gpPad1187 = true;
    const set = (id, i, t) => { const b = document.getElementById(id); if (b) b.innerHTML = '<span class="bbK">' + bn(i) + '</span>' + t; };
    set('gOk', 3, 'Place'); set('gRot', 5, 'Rotate'); set('gNo', 1, 'Cancel'); set('gBook113', 2, 'Build Book');
  }

  /* ---------- 32. the pause menu (Jessie: "would you sell this? I would say no") ----------
     The pause menu was one scrolling column of about 50 buttons on a 390 px tall phone screen, four visible at a time:
     "Bag and crafting" twice, "Cheats", a ship-intro replay and 21 "Ending storyboard" entries, all in front of the player,
     with a green "Paused" title in a different typeface from the rest of the game and the mode shown as "Survival" on the
     Dark Path. It is now a two-column book page: the left page has where you are and the things you do every time
     (Resume, Save, Settings, Controller, Title); the right page groups everything else by what it is for. Nothing is removed:
     every button keeps its own handler and moves into a group, and anything new another module adds later lands in "More".
     Development tools (Cheats, storyboards, Cinema mode) are folded into a closed "Development" section, shown only with
     ?dev or ?qa in the address or localStorage hh_dev = 1. */
  const PG1187 = [
    ['people', 'Your people', b => /^(fam118Btn)$/.test(b.id) || /^(Family book|Valle de la Ceniza · people and laws|Drum speech)/.test(t1187(b))],
    ['things', 'Your house and things', b => /^(hhstatus|hhbag|hhtown)$/.test(b.dataset.a || '')],
    ['island', 'The island', b => /^(hhguide)$/.test(b.dataset.a || '') || /^(chapterOpen70|medicalOpen71|watch84|act110notes|lorejournal63)$/.test(b.id) || /^(Cleanliness|Your island notebook|Watch the island|Activity notes|Cinema mode)/.test(t1187(b))], /* lead 119.2: Cinema mode is the player's director mode; it was folded into the dev-only section, so players could not find it */
    ['comfort', 'Comfort and safety', b => /^(quiet)$/.test(b.dataset.a || '') || /^(disp118Pause|cbdiff104|findWay63|afair62)$/.test(b.id) || /^(Adjust screen|Calm break|Fighting ·|Find a way out)/.test(t1187(b))],
    ['dev', 'Development', b => /^(hhcheats)$/.test(b.dataset.a || '') || !!b.closest('#end111prev') || /^(Ending storyboard|Succession storyboard|Dark Path ship intro)/.test(t1187(b))]
  ];
  const PRIMARY1187 = b => /^(resume|save|title|settings)$/.test(b.dataset.a || '') || b.id === 'controllerSetup71';
  function t1187(b) { return (b.childNodes[0] && b.childNodes[0].textContent || b.textContent || '').trim(); }
  const devOn1187 = () => { try { return /[?&](dev|qa)\b/.test(location.search) || localStorage.getItem('hh_dev') === '1'; } catch (_) { return false; } };
  function modeLine1187() {
    try { if (dark1187()) { const g = FAM.gen >= 2 ? ' · ' + FAM.me + ', gen ' + FAM.gen : ''; return 'The Dark Path · Day ' + dayCount + g; }
      if (campaignOn70()) return 'First Light · Valle de la Ceniza · Day ' + dayCount; } catch (_) {}
    return ({ creative: 'Creative', calm: 'Calm survival', survival: 'Survival' }[mode] || 'Esmaru: Those Who Come Home') + ' · Day ' + dayCount;
  }
  function pauseLayout1187() {
    try { const panel = scr && scr.querySelector('.panel'); if (!panel || !running || !panel.querySelector('[data-a="resume"]')) return;
      let L = panel.querySelector('.p1187L'), R = panel.querySelector('.p1187R');
      if (!L) { panel.classList.add('pause1187'); L = document.createElement('div'); L.className = 'p1187L'; R = document.createElement('div'); R.className = 'p1187R';
        let obj = ''; try { const n = dark1187() ? darkNext108() : null; if (n) obj = n.title; } catch (_) {}
        L.innerHTML = '<small class="p1187eye">' + H1187(modeLine1187()) + '</small><h2>Paused</h2>' + (obj ? '<p class="p1187obj"><b>Now</b> ' + H1187(obj) + '</p>' : '') + '<div class="p1187prim"></div><div class="p1187foot"></div>';
        for (const [k, title] of PG1187.concat([['more', 'More']])) { const sec = document.createElement(k === 'dev' ? 'details' : 'section'); sec.className = 'p1187g p1187g-' + k; sec.innerHTML = k === 'dev' ? '<summary>' + title + '</summary><div class="p1187b"></div>' : '<h3>' + title + '</h3><div class="p1187b"></div>'; if (k === 'dev' && !devOn1187()) sec.hidden = true; R.appendChild(sec); }
        const h2 = panel.querySelector(':scope > h2'), sub = panel.querySelector(':scope > p.sub'); if (h2) h2.remove(); if (sub) sub.remove();
        panel.prepend(L); panel.appendChild(R); }
      const prim = L.querySelector('.p1187prim'), foot = L.querySelector('.p1187foot');
      for (const b of [...panel.querySelectorAll('button')]) { if (b.closest('.p1187L,.p1187R') && b.dataset.p1187) continue; if (b.closest('summary')) continue;
        b.dataset.p1187 = '1';
        if (b.dataset.a === 'bag') { b.hidden = true; b.style.display = 'none'; continue; } /* "Bag and crafting" was listed twice; the hub's own entry stays */
        if (PRIMARY1187(b)) { prim.appendChild(b); continue; }
        const g = PG1187.find(([, , f]) => { try { return f(b); } catch (_) { return false; } }); R.querySelector('.p1187g-' + (g ? g[0] : 'more') + ' .p1187b').appendChild(b); }
      const order = ['resume', 'save', 'cm117b' /* Photo mode */, 'studio16', 'settings', 'controllerSetup71', 'title']; [...prim.children].sort((a, b) => order.indexOf(a.dataset.a || a.id) - order.indexOf(b.dataset.a || b.id)).forEach(b => prim.appendChild(b));
      for (const p of [...panel.querySelectorAll(':scope > p.small, :scope > p, :scope > div:not(.p1187L):not(.p1187R)')]) { if (p.querySelector && p.querySelector('button')) { p.style.display = 'none'; continue; } foot.appendChild(p); }
      for (const sec of R.querySelectorAll('.p1187g')) if (!sec.hidden) sec.style.display = sec.querySelector('.p1187b').children.length ? '' : 'none';
    } catch (err) { err1187(err, 'pause layout'); }
  }
  openPause = (old => function () { const r = old.apply(this, arguments); pauseLayout1187(); setTimeout(pauseLayout1187, 0); setTimeout(pauseLayout1187, 160); return r; })(openPause);
  (function () { const st = document.createElement('style'); st.textContent =
    '#screen .panel.pause1187{width:min(1000px,96vw);max-width:none;max-height:calc(100dvh - 16px);display:grid;grid-template-columns:minmax(200px,30%) 1fr;gap:0 18px;padding:14px 16px;overflow:hidden;background:linear-gradient(180deg,#1b120c,#0f0a07);border:1px solid #5a3a26;box-shadow:0 18px 60px #000c}' +
    '.pause1187 .p1187L{display:flex;flex-direction:column;gap:6px;min-height:0;overflow:auto;padding-right:14px;border-right:1px solid #3a281c}' +
    '.pause1187 .p1187eye{font:600 10px/1.3 system-ui;letter-spacing:.16em;text-transform:uppercase;color:#c4553a}' +
    '.pause1187 h2{font:400 clamp(26px,4.4vw,38px)/1 var(--serif831,Georgia,serif);color:#efe3cc;margin:2px 0 2px}' +
    '.pause1187 .p1187obj{font:14px/1.35 var(--serif831,Georgia,serif);color:#d9c8ad;margin:0 0 4px}.pause1187 .p1187obj b{font:600 10px system-ui;letter-spacing:.14em;text-transform:uppercase;color:#a88f6e;margin-right:6px}' +
    '.pause1187 .p1187prim{display:flex;flex-direction:column;gap:6px}.pause1187 .p1187prim .btn{min-height:40px;margin:0;font:500 16px/1.1 var(--serif831,Georgia,serif);text-align:left;background:#21170f;border:1px solid #4a3324;color:#efe3cc}' +
    '.pause1187 .p1187prim .btn.pri{background:linear-gradient(180deg,#7a2c1c,#56200f);border-color:#c4553a;color:#fff3e2}' +
    '.pause1187 .p1187foot{margin-top:auto;font:11px/1.4 system-ui;color:#8f7a62}.pause1187 .p1187foot p{margin:4px 0 0;font:inherit;color:inherit}' +
    '.pause1187 .p1187R{min-height:0;overflow:auto;padding-right:4px}.pause1187 .p1187g{margin:0 0 10px}.pause1187 .p1187g h3,.pause1187 .p1187g summary{font:600 10px/1 system-ui;letter-spacing:.16em;text-transform:uppercase;color:#a88f6e;margin:6px 0 6px;cursor:pointer}' +
    '.pause1187 .p1187b{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}.pause1187 .p1187b .btn{margin:0;min-height:44px;text-align:left;font:500 15px/1.15 var(--serif831,Georgia,serif);background:#1d140d;border:1px solid #3d2a1d;color:#efe3cc;padding:8px 10px}' +
    '.pause1187 .p1187b .btn small{display:block;font:12px/1.3 system-ui;color:#a8957b;margin-top:2px}.pause1187 .btn.padfocus,.pause1187 .btn:focus-visible{outline:2px solid #e2b866;outline-offset:1px;background:#2c1d12}' +
    '@media (max-height:430px){.pause1187 .p1187b .btn small{display:none}.pause1187 h2{font-size:28px}}';
    document.head.appendChild(st); })();

  /* ---------- 33. the title menu ----------
     Review notes: the two stories both read "Valle de la Ceniza" in large type, so the choice that matters (which story) was the small line;
     the sandbox modes had the same weight as the stories; the descriptions used spaced dashes and in landscape on a phone the
     description ran into the "How to play" link; "Update to the latest files" is a developer tool; and the menu filmed the vale
     at noon, bright and cheerful, the opposite of the game. Now: the story names lead ("First Light", "The Dark Path"), the
     sandbox modes sit under their own heading at a smaller size, the copy is rewritten, the update link only shows with ?dev,
     and the menu world is filmed at dusk. */
  const DESC1187 = {
    newCampaign70: 'Castile, 1495. You come ashore as a steward with a stolen charter. Fourteen people already live in Valle de la Ceniza, and seven shipmates came with you.',
    newDarkPath112: 'The same island and the same fourteen people. From the ship it looked like easy land, and you mean to take it.'
  };
  function title1187() {
    try { const m = document.getElementById('m94'); if (!m || m.dataset.t1187) return; m.dataset.t1187 = '1'; const col = m.querySelector('.col'); if (!col) return;
      /* with the living menu on (the default), the sandbox it films takes over the current slot, so the title lost its Continue
         button even with a saved world: players had to dig through "Your Worlds". Continue comes back, for the last slot played. */
      if (!col.querySelector('[data-a=continue],.cont1187')) { let n = 0; try { n = +localStorage.getItem('hh_last') || DEMO94.slot || 1; } catch (_) {}
        if (n && slotUsed(n)) { const i = slotInfo(n) || {}, b = document.createElement('button'); b.className = 'btn pri cont1187';
          b.innerHTML = (ICON94.cont || '') + '<span>Continue<small>' + H1187((i.name || 'World ' + n) + ' · day ' + (i.day || 1)) + '</small></span>'; b.dataset.desc94 = 'Pick up ' + (i.name || 'your world') + ' where you left it.';
          b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); try { audioInit && audioInit(); } catch (_) {} curSlot = n; try { localStorage.setItem('hh_last', n); } catch (_) {} startGame(null, true); });
          col.prepend(b); for (const o of col.querySelectorAll('.btn.pri')) if (o !== b) o.classList.remove('pri'); } }
      const fl = document.getElementById('newCampaign70'), dp = document.getElementById('newDarkPath112');
      if (fl) { const sp = fl.querySelector('span'); if (sp) sp.innerHTML = 'First Light<small>Valle de la Ceniza · a guest on the island</small>'; fl.dataset.desc94 = DESC1187.newCampaign70; }
      if (dp) { const sp = dp.querySelector('span'); if (sp) sp.innerHTML = 'The Dark Path<small>Valle de la Ceniza · you came to take it</small>'; dp.dataset.desc94 = DESC1187.newDarkPath112; dp.classList.add('dark1187');
        const ic = dp.querySelector('svg'); if (ic) ic.outerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.6 1.2 2.5 2 2.5-.5-2.5 0-5 1-7z"/><path d="M12 21v-3"/></svg>'; }
      const sand = ['[data-a=new-creative]'].map(q => col.querySelector(q)).filter(Boolean);
      if (sand.length) { const h = document.createElement('div'); h.className = 'sand1187'; h.innerHTML = '<small>Sandbox</small><div></div>'; sand[0].before(h); const box = h.querySelector('div'); for (const b of sand) { b.classList.add('sm1187'); box.appendChild(b); } }
      for (const b of col.querySelectorAll('.btn')) if (b.dataset.desc94) b.dataset.desc94 = P1187.dash(b.dataset.desc94);
      const fr = document.getElementById('fresh836'); if (fr && !devOn1187()) fr.style.display = 'none';
      const desc = col.querySelector('.desc'), f = col.querySelector('.btn.pri') || fl; if (desc && f) desc.textContent = f.dataset.desc94 || '';
    } catch (err) { err1187(err, 'title'); }
  }
  titleScreen = (old => function () { const r = old.apply(this, arguments); title1187(); setTimeout(title1187, 0); return r; })(titleScreen);
  if (document.getElementById('m94')) title1187();
  HH.on('finishStart:after', function () {
    try { if (!DEMO94.live || DEMO94.realStart) return; let n = 0; while (Math.abs(gameHour() - 18.6) > .2 && n++ < 600) tod = (tod + .002) % 1; } catch (_) {}
  }, { id: 'lead1187/menu-dusk', owner: 'lead', stage: 'finishStart#menu94', order: 1187 });
  (function () { const st = document.createElement('style'); st.textContent =
    '#m94 .col .sand1187{display:flex;flex-direction:column;gap:4px;margin-top:2px}#m94 .col .sand1187>small{font:600 10px/1 system-ui;letter-spacing:.18em;text-transform:uppercase;color:#a88f6e;padding:0 .2em}' +
    '#m94 .col .sand1187>div{display:grid;grid-template-columns:1fr;gap:6px}#m94 .col .btn.sm1187{padding:.42em .6em;font-size:clamp(12px,1.35vw,16px);gap:.5em}#m94 .col .btn.sm1187 small{display:none}#m94 .col .btn.sm1187 svg{width:1.05em;height:1.05em}' +
    '#m94 .col .btn.dark1187{border-color:#7a2c1c;background:linear-gradient(180deg,rgba(66,26,16,.94),rgba(34,14,9,.96))}#m94 .col .btn.dark1187 svg{color:#e0603f}' +
    '#m94 .desc{min-height:0}@media (max-height:430px),(max-width:900px){#m94 .desc{font-size:12.5px;padding:.4em .6em;margin-top:.2em}#m94 .links{padding-top:.3em}}';
    document.head.appendChild(st); })();

  /* ---------- 34. iPhone 13: steadier frames (Jessie: "ensure it actually runs good") ----------
     Measured on the heir's vale (75 villagers), CPU profile of 240 game ticks:
       - updateEnts was 58% of a tick; villagerAI 34%, of which civicWant (a chain of 12 wrappers, run for every villager every
         frame) was 15%.
       - every 3 seconds the town batch ran computeLandValue (7 ms) and moodOf for everyone (12 ms) in the same frame: a hitch.
       - the quest compass rebuilt its HTML and restyled the ground chevrons on every tick, also while standing still.
     Changes, all behaviour-preserving:
       a) villagers more than 48 m away who are just living their day (not held, carried, fighting, fleeing, in a scene or
          knocked out) think and move every third frame with the time added up, so they end up in the same place;
       b) civicWant reuses its answer for 0.4 s per villager while the hour and the wish are the same;
       c) computeLandValue skips a repeat within 10 s when nothing in the world changed (worldVer, props, day);
          moodOf refreshes each villager at most every 6 s, so the 3 s batch spreads out instead of spiking;
       d) the compass and chevrons update at most 30 times a second, and 4 times a second while you stand still. */
  const LOD1187 = { far: 48 * 48, n: 0, skipped: 0 };
  updateEnt = (old => function (e, dt) {
    try { if (e && e.type === 'villager' && e.v && !e.hold63 && !e.carried63 && !e.brawl && !e.cop && !e.flee && !e.ko72 && !e.surr && !(CINE69.scene && CINE69.scene.actor === e) && !CINE84.on) {
        const dx = e.x - P.x, dz = e.z - P.z;
        if (dx * dx + dz * dz > LOD1187.far) { e._lod1187 = (e._lod1187 || 0) + dt; e._lodN1187 = ((e._lodN1187 || 0) + 1) % 3; if (e._lodN1187 !== (e._lodPh1187 ??= (Math.random() * 3) | 0)) { LOD1187.skipped++; return; } const d = Math.min(.12, e._lod1187); e._lod1187 = 0; return old.call(this, e, d); }
        if (e._lod1187) { const d = Math.min(.12, e._lod1187 + dt); e._lod1187 = 0; return old.call(this, e, d); } } } catch (_) {}
    return old.apply(this, arguments);
  })(updateEnt);
  civicWant = (old => function (e, want, hr) { try { const c = e && e._cw1187, now = Date.now(); if (c && c.w === want && now - c.t < 400 && Math.abs(c.h - hr) < .05) return c.r; const r = old.apply(this, arguments); if (e) e._cw1187 = { w: want, h: hr, t: now, r }; return r; } catch (_) { return old.apply(this, arguments); } })(civicWant);
  computeLandValue = (old => function () { try { const k = worldVer + ':' + props.length + ':' + dayCount + ':' + lots.length, now = Date.now(); if (k === P1187.lvK && now - P1187.lvT < 10000) return; P1187.lvK = k; P1187.lvT = now; } catch (_) {} return old.apply(this, arguments); })(computeLandValue);
  moodOf = (old => function (e) { try { const now = Date.now(); if (e && e.v && e._md1187 && now - e._md1187 < 6000 && e.v.mood != null) return e.v.mood; const r = old.apply(this, arguments); if (e) e._md1187 = now; return r; } catch (_) { return old.apply(this, arguments); } })(moodOf);
  guideTick837 = (old => function () { try { const now = Date.now(), k = (P.x * 8 | 0) + ',' + (P.z * 8 | 0) + ',' + (P.y * 8 | 0) + ',' + (P.yaw * 120 | 0) + ',' + ((P.pitch || 0) * 120 | 0);
      if (now - (P1187.gT || 0) < 33 || (k === P1187.gK && now - (P1187.gT || 0) < 250)) return; P1187.gK = k; P1187.gT = now; } catch (_) {} return old.apply(this, arguments); })(guideTick837);
  P1187.lod = LOD1187;

  HH.play1187 = { state: P1187, hearth: hearthState1187, cast: castState1187, crew: speakCrew1187, island: ISL1187 };
})();
/* ===================== [PLAYTHROUGH v118.7] END ===================== */

/* ===================== [FLORA v119] BEGIN · claudeA · THE ISLAND'S PLANTS, DRAWN FROM LIFE =====================
   Visuals agent claudeA, 26 November 2026. Additive: hooks around [v82] island trees, [v90] flora, [v89] pushers,
   [v83.1] shadows and the IB82 instanced pass. Built from botanical descriptions of the real plants (not the old
   brief screenshots): Pinus canariensis, Phoenix canariensis, Juniperus canariensis, Laurus novocanariensis,
   Erica arborea, Dracaena draco (and El Drago of Icod), Euphorbia canariensis, E. balsamifera, Juncus acutus,
   Roccella canariensis, Pteridium aquilinum. Colony crops (vine, olive, onion, cabbage, new wheat, sugar cane)
   only grow in the heir's time.
   1. Inked meshes: every leaf has an ink rim and a vein, bark carries hand-drawn fissure, scar and ring strokes.
   2. One wind field moves trunk, branch, leaf and ink together (nothing detaches); green leaves add a small flutter.
      Walkers push through rush, bracken, tabaiba and heath; storms (windNow) bend everything harder.
   3. Light: leaves glow when the sun is behind them, laurel and palm leaves catch a soft gloss, crowns carry baked
      shade inside, and every plant casts a shaped shadow (palm stars, dappled crowns, clumps).
   4. The whole island grows island trees. European trees come back around the colony's buildings as the settlers
      move in, and spread wider in the heir's time.
   5. Gathering: dates, pine nuts, bracken root (cook it into fern bread), orchil, dragon's blood, rush, tabaiba gum,
      and in the heir's time grapes, olives, onions, cabbage, wheat and cane. Plants regrow. The cardón scratches.
   Debug: window.FLORA119 (state), FLORA119.stats(), FLORA119.show(kind) puts one in front of you. */
const F119 = { v: 1, plan: null, planKey: '', crops: null, cropKey: '', gath: {}, shake: new Map(), scratchT: -99, near: null, btn: null, pu: new Float32Array(8), puT: 0, st: {} };
const INK119 = [.07, .055, .045], INKG119 = [.03, .075, .045];
const cl119 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const add119 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub119 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul119 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const jit119 = (c, k, a, b, d) => { const n = vn82(a, b, d) - .5; return [cl119(c[0] * (1 + n * k)), cl119(c[1] * (1 + n * k * .8)), cl119(c[2] * (1 + n * k * .6))]; };
/* a sink wrapper that bakes shade into every vertex colour: ao(x,y,z) returns 0..1 */
/* v1.12.12: one scratch colour per shader, not a new array for every vertex of every plant (the sinks copy it at once): the
   plant meshes were the largest source of throwaway memory while the island streams in, which makes a phone's memory swing */
function shade119(s, ao) { const C = [0, 0, 0]; return { V: s.V, v(x, y, z, nx, ny, nz, c) { const k = ao(x, y, z); C[0] = c[0] * k; C[1] = c[1] * k; C[2] = c[2] * k; s.v(x, y, z, nx, ny, nz, C); } }; }
/* an ink stroke: a thin three-sided tube, dark, along a path of points */
function ink119(s, pts, r, col) {
  if (pts.length < 2) return; const c = col || INK119;
  tube82(s, pts.map((p, i) => ({ p, r: r * (i === 0 || i === pts.length - 1 ? .55 : 1) })), { seg: 3, col: () => c });
}
/* an inked leaf: ink rim on both edges, a pale or dark vein down the middle, a raised keel, sags under its weight */
function leaf119(s, o) {
  const n = o.seg || 2; let side = cross82(o.d, [0, 1, 0]); side = Math.hypot(side[0], side[1], side[2]) < .02 ? [1, 0, 0] : nrm82(side);
  if (o.roll) { const c = Math.cos(o.roll), sn = Math.sin(o.roll), up = cross82(side, o.d); side = nrm82([side[0] * c + up[0] * sn, side[1] * c + up[1] * sn, side[2] * c + up[2] * sn]); }
  const U = o.cols === 7 ? [-1, -.8, -.14, 0, .14, .8, 1] : [-1, -.72, 0, .72, 1];
  const up0 = cross82(side, o.d), keel = o.keel ?? .18, ink = o.ink || INKG119, vein = o.vein || null;
  const rows = [];
  for (let j = 0; j <= n; j++) {
    const t = j / n, sh = o.shape || 'lance';
    const w = o.w * (sh === 'sword' ? Math.sin(Math.PI * (.12 + .88 * t)) * (1 - t * .25) : sh === 'oval' ? Math.sin(Math.PI * (.04 + .92 * t)) : sh === 'needle' ? (1 - t) : Math.pow(Math.sin(Math.PI * t), .8) * (1 - t * .35));
    const c = [o.p[0] + o.d[0] * o.len * t, o.p[1] + o.d[1] * o.len * t - (o.droop || 0) * o.len * t * t, o.p[2] + o.d[2] * o.len * t];
    const base = o.cf ? o.cf(t) : mix82(o.c0, o.c1, t), row = [];
    for (let k = 0; k < U.length; k++) {
      const u = U[k], a = Math.abs(u), lift = keel * o.w * (1 - a) * (o.cup ? -1 : 1);
      const p = [c[0] - side[0] * u * w + up0[0] * lift, c[1] - side[1] * u * w + up0[1] * lift, c[2] - side[2] * u * w + up0[2] * lift];
      const col = a > .99 ? mix82(base, ink, o.inkK ?? .78) : (a < .01 && vein) ? mix82(base, vein, .7) : base;
      row.push([p, col]);
    }
    rows.push(row);
  }
  for (let j = 0; j < n; j++) {
    const A = rows[j], B = rows[j + 1], tg = nrm82(sub119(B[(U.length - 1) / 2][0], A[(U.length - 1) / 2][0]));
    let nn = nrm82(cross82(side, tg)); if (nn[1] < 0) nn = mul119(nn, -1); nn = nrm82([nn[0], nn[1] + (o.upN ?? .45), nn[2]]);
    for (let k = 0; k < U.length - 1; k++) {
      const q = [A[k], A[k + 1], B[k + 1], A[k], B[k + 1], B[k]];
      for (const v of q) s.v(v[0][0], v[0][1], v[0][2], nn[0], nn[1], nn[2], v[1]);
    }
  }
}
/* strokes laid on a near-vertical tube: fn(t) gives the angle at height fraction t */
function trunkStroke119(s, tp, rr, t0, t1, ang, n, r, col, out) {
  const pts = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, a = ang(t), c = tp(t), R = rr(t) * (out || 1.035); pts.push([c[0] + Math.cos(a) * R, c[1], c[2] + Math.sin(a) * R]); }
  ink119(s, pts, r, col);
}
/* a ring stroke around a branch at point p with direction d */
function ring119(s, p, d, R, r, col) {
  const ax = nrm82(Math.abs(d[1]) > .95 ? [1, 0, 0] : cross82(d, [0, 1, 0])), ay = nrm82(cross82(ax, d)), pts = [];
  for (let i = 0; i <= 7; i++) { const a = i / 7 * 6.2832; pts.push([p[0] + (ax[0] * Math.cos(a) + ay[0] * Math.sin(a)) * R, p[1] + (ax[1] * Math.cos(a) + ay[1] * Math.sin(a)) * R, p[2] + (ax[2] * Math.cos(a) + ay[2] * Math.sin(a)) * R]); }
  ink119(s, pts, r, col);
}
const bez119 = (a, b, c, t) => { const u = 1 - t; return [a[0] * u * u + b[0] * 2 * u * t + c[0] * t * t, a[1] * u * u + b[1] * 2 * u * t + c[1] * t * t, a[2] * u * u + b[2] * 2 * u * t + c[2] * t * t]; };
const path119 = (a, b, c, n, r0, r1) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push({ p: bez119(a, b, c, t), r: r0 + (r1 - r0) * t }); } return P; };

/* ---------- island pine: straight trunk, thick red-brown plates with ink fissures, fire scar, upswept candelabra
   branches, drooping pompoms of very long needles in threes, glaucous sprouts straight from the bark ---------- */
function pine119(s0, seed, lite, stage) {
  const rnd = k => hash81(Math.floor(seed * 1000) + 13, k, 119);
  if ((stage === 0 || stage === 1) && typeof pineYoung119 === 'function') { pineYoung119(s0, seed, lite, stage); return; }
  const H = 10, age = stage == null ? (seed < .4 ? 0 : seed < .7 ? 1 : 2) : (stage <= 2 ? 0 : stage >= 4 ? 2 : 1);
  const s = shade119(s0, (x, y, z) => { const r = Math.hypot(x, z); return y > 4 ? cl119(.62 + r * .16 + (y - 4) * .03) : 1; });
  const gnarl = stage >= 4 ? 2.4 : 1, lean = [(rnd(1) - .5) * .35 * gnarl, (rnd(2) - .5) * .35 * gnarl], tp = t => [lean[0] * t * t + Math.sin(t * 4 + seed * 9) * .05, t * H, lean[1] * t * t + Math.cos(t * 3 + seed * 7) * .05];
  const rr = t => (.36 * (1 - t * .8) + .04) * (1 + .5 * Math.pow(Math.max(0, 1 - t * 9), 2));
  const scarA = rnd(3) * 6.2832, scarH = age === 2 ? 2.8 : age === 1 ? 1.6 : 0;
  const bark = (p, n) => {
    const a = Math.atan2(n[2], n[0]), pl = vn82(a * 2.2 + seed * 5, p[1] * 1.6, 3.1), fi = Math.abs(vn82(a * 3.4 + seed, p[1] * 2.4, 7.7) - .5);
    let c = mix82([.62, .33, .17], [.78, .58, .4], pl * .8); c = jit119(c, .25, p[0] * 9, p[1] * 9, p[2] * 9);
    if (fi < .07) c = mix82(c, [.16, .1, .07], .85); else if (fi < .11) c = scl82(c, .78);
    if (p[1] > H * .55) c = mix82(c, [.72, .46, .28], (p[1] - H * .55) / (H * .45) * .6);
    if (scarH) { let da = Math.abs(((a - scarA + 9.42) % 6.2832) - 3.1416); if (da < .9 && p[1] < scarH * (1 - da / 1.1)) c = mix82([.05, .045, .04], [.2, .12, .08], vn82(p[0] * 20, p[1] * 20, 1) * .5); }
    if (p[1] < .6) c = mix82(c, [.25, .2, .16], (.6 - p[1]) / .6 * .5);
    return c;
  };
  const trunk = []; for (let i = 0; i <= (lite ? 4 : 16); i++) { const t = i / (lite ? 4 : 16); trunk.push({ p: tp(t), r: rr(t) }); }
  tube82(s, trunk, { seg: lite ? 5 : 14, col: bark, rf: lite ? null : (a, t) => 1 + .05 * Math.sin(a * 9 + seed * 4) * (1 - t) });
  if (!lite) {
    for (let i = 0; i < 14; i++) { const a0 = i / 14 * 6.2832 + rnd(10 + i) * .3; let t = .02 + rnd(15 + i) * .05; while (t < .72) { const L = .05 + rnd(17 + i * 9 + Math.floor(t * 50)) * .12; trunkStroke119(s, tp, rr, t, Math.min(.74, t + L), tt => a0 + Math.sin(tt * 14 + i) * .09, 4, .0075, null, 1.03); t += L + .015 + rnd(19 + i + Math.floor(t * 70)) * .03; } }
    for (let i = 0; i < 46; i++) { const t = .03 + rnd(40 + i) * .62, a0 = rnd(90 + i) * 6.2832, w = .25 + rnd(140 + i) * .2; trunkStroke119(s, tp, rr, t, t + .004, tt => a0 + (tt - t) / .004 * w, 3, .007, null, 1.03); }
    if (scarH) for (const sg of [-1, 1]) trunkStroke119(s, tp, rr, .005, scarH / H, t => scarA + sg * .9 * (1 - t * H / scarH * .85), 8, .016, [.03, .025, .02], 1.04);
  }
  const needles = (p, d, sz, k, glauc) => {
    const core = (q, nn) => mix82(glauc ? [.14, .22, .18] : [.08, .15, .07], glauc ? [.26, .38, .3] : [.22, .32, .13], Math.max(0, nn[1]) * .55 + vn82(q[0] * 5 + k, q[1] * 5, q[2] * 5) * .3);
    if (lite) { if (sz > 1.3) { const c3 = [p[0] - d[0] * .3, p[1] - .08 * sz, p[2] - d[2] * .3]; lump82(s, { x: c3[0], y: c3[1], z: c3[2], rx: .62 * sz, ry: .42 * sz, rz: .62 * sz, seg: 6, ring: 4, rough: .55, seed: k, col: core }); for (let b3 = 0; b3 < 11; b3++) { const a3 = b3 * 2.39996 + k, up3 = -.35 + (b3 % 3) * .22; blade82(s, { p: c3, d: nrm82([Math.cos(a3), up3, Math.sin(a3)]), len: .95 * sz, w: .2 * sz, seg: 1, droop: .35, c0: glauc ? [.14, .22, .18] : [.06, .13, .06], c1: glauc ? [.3, .42, .34] : [.2, .32, .12] }); } } return; } /* claudeA 119.3 */
    lump82(s, { x: p[0], y: p[1] - .04 * sz, z: p[2], rx: (glauc ? .07 : .24) * sz, ry: (glauc ? .06 : .2) * sz, rz: (glauc ? .07 : .24) * sz, seg: 7, ring: 4, rough: .35, seed: k, col: core });
    const N = glauc ? 26 : 40, hue = rnd(200 + k);
    for (let i = 0; i < N; i++) {
      const az = i * 2.39996 + k, el = -.95 + hash81(k * 13, i, 7) * 1.85, ce = Math.cos(el);
      const dir = nrm82([Math.cos(az) * ce + d[0] * .5, Math.sin(el) + .35, Math.sin(az) * ce + d[2] * .5]);
      const tipc = glauc ? [.55, .72, .72] : hue < .33 ? [.42, .56, .52] : hue < .66 ? [.5, .62, .28] : [.4, .54, .26];
      blade82(s, { p, d: dir, len: (glauc ? .22 : .78 + hash81(i, k, 3) * .38) * sz, w: .03 * sz, droop: glauc ? .15 : .72, seg: 2, c0: [.12, .2, .1], c1: tipc, upN: .35 });
    }
    if (!glauc && k % 5 === 0) lump82(s, { x: p[0] + .1, y: p[1] - .22 * sz, z: p[2], rx: .07, ry: .13, rz: .07, seg: 6, ring: 4, seed: k, col: (q, nn) => { const b = Math.sin(q[1] * 90) * Math.sin(Math.atan2(q[2] - p[2], q[0] - p[0] - .1) * 7) > .2; return b ? [.22, .13, .07] : mix82([.5, .32, .17], [.66, .45, .25], Math.max(0, nn[1])); } });
  };
  let k = 0;
  const whorls = age === 0 ? 6 : age === 1 ? 6 : 5, t0 = age === 0 ? .32 : age === 1 ? .44 : .52;
  for (let w = 0; w < whorls; w++) {
    const t = t0 + w / whorls * (1 - t0) * .9, nb = age === 2 ? 3 : 4, base = tp(t);
    for (let b = 0; b < nb; b++) {
      const az = b / nb * 6.2832 + w * 1.3 + rnd(300 + w * 7 + b) * .6, L = (age === 0 ? 2.4 - t * 1.8 : age === 1 ? 3.7 - t * 2.3 : 4.3 - t * 2.1) * (.85 + rnd(320 + w * 7 + b) * .3);
      const out = [base[0] + Math.cos(az) * L * .62, base[1] + L * (age === 2 ? .08 : .14), base[2] + Math.sin(az) * L * .62];
      const tip = [base[0] + Math.cos(az) * L, base[1] + L * (age === 0 ? .32 : .6), base[2] + Math.sin(az) * L];
      const br = path119(base, out, tip, lite ? 2 : 6, rr(t) * .42, .03);
      tube82(s, br, { seg: lite ? 3 : 6, col: (p, n) => mix82(bark(p, n), [.56, .34, .2], .4) });
      const d = nrm82([Math.cos(az), .4, Math.sin(az)]);
      needles(tip, d, 1.45, k++, false); needles(bez119(base, out, tip, .62), d, 1.2, k++, false); needles(bez119(base, out, tip, .38), [d[0], .2, d[2]], .95, k++, false);
      if (age && !lite) { needles(bez119(base, out, tip, .82), [d[0], 1, d[2]], 1, k++, false); const sp = bez119(base, out, tip, .5), sd = [-Math.sin(az) * .7, .7, Math.cos(az) * .7]; const tw = add119(sp, mul119(sd, .7)); tube82(s, [{ p: sp, r: .04 }, { p: tw, r: .022 }], { seg: 4, col: bark }); needles(tw, sd, .85, k++, false); }
    }
  }
  const top = tp(1); for (let i = 0; i < (age === 2 ? 5 : 3); i++) { const a = i * 2.1 + seed; needles([top[0] + Math.cos(a) * (age === 2 ? .7 : .25), top[1] - i * .12, top[2] + Math.sin(a) * (age === 2 ? .7 : .25)], [0, 1, 0], lite ? 1.35 : 1.1, k++, false); }
  if (age && !lite) for (let i = 0; i < 4; i++) { const t = .1 + rnd(400 + i) * .3, a = rnd(410 + i) * 6.2832, c = tp(t), R = rr(t); needles([c[0] + Math.cos(a) * R, c[1], c[2] + Math.sin(a) * R], [Math.cos(a), .3, Math.sin(a)], .8, k++, true); }
}

/* ---------- Canary palm: thick straight trunk ringed with diamond leaf-base scars, a pineapple knob of old bases,
   a dense round crown of arching feather fronds with leaflets in two planes, spines at the base, yellow-orange
   stalks, a skirt of dead fronds. The dates hang as their own mesh (pdate119) so they can be picked. ---------- */
const PALMH119 = 8.6;
function palm119(s0, seed, lite, stage) {
  if ((stage === 0 || stage === 1) && typeof palmYoung119 === 'function') { palmYoung119(s0, seed, lite, stage); return; }
  const H = stage >= 4 ? 12.2 : stage === 2 ? 7.2 : PALMH119, rnd = k => hash81(Math.floor(seed * 1000) + 17, k, 219), R0 = .44 * (H / PALMH119);
  const s = shade119(s0, (x, y, z) => y > H - .4 ? cl119(.55 + Math.hypot(x, z) * .12 + Math.max(0, y - H) * .06) : 1);
  const tp = t => [Math.sin(t * 2.2 + seed * 5) * .06, t * H, Math.cos(t * 1.7 + seed * 3) * .05], rr = t => R0 * (1 + .55 * Math.pow(Math.max(0, 1 - t * 8), 2)) * (1 - t * .06);
  const bark = (p, n) => {
    const a = Math.atan2(n[2], n[0]), u = a / 6.2832 * 11 + p[1] / .32, v = a / 6.2832 * 11 - p[1] / .32;
    const fu = Math.abs(((u % 1) + 1) % 1 - .5), fv = Math.abs(((v % 1) + 1) % 1 - .5), e = Math.min(fu, fv);
    let c = mix82([.42, .36, .29], [.66, .58, .46], cl119(e * 3.2)); c = jit119(c, .22, p[0] * 7, p[1] * 7, p[2] * 7);
    if (p[1] < .5) c = mix82(c, [.3, .25, .19], .5); if (p[1] > H - 1.1) c = mix82(c, [.62, .44, .22], (p[1] - H + 1.1) / 1.1 * .7);
    return c;
  };
  const tr = []; for (let i = 0; i <= (lite ? 5 : 14); i++) { const t = i / (lite ? 5 : 14); tr.push({ p: tp(t), r: rr(t) }); }
  tube82(s, tr, { seg: lite ? 7 : 16, col: bark });
  if (!lite) {
    for (let i = 0; i < 11; i++) for (const sg of [-1, 1]) { const a0 = i / 11 * 6.2832; trunkStroke119(s, tp, rr, .04, .88, t => a0 - sg * t * H / .32 / 11 * 6.2832, 34, .013, [.12, .09, .07], 1.025); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 + rnd(i), L = .35 + rnd(20 + i) * .3; tube82(s, [{ p: [Math.cos(a) * R0 * 1.2, .55, Math.sin(a) * R0 * 1.2], r: .05 }, { p: [Math.cos(a) * (R0 * 1.25 + L), .02, Math.sin(a) * (R0 * 1.25 + L)], r: .03 }], { seg: 4, col: () => [.36, .28, .2] }); }
  }
  const top = tp(1);
  lump82(s, { x: top[0], y: top[1] + .1, z: top[2], rx: R0 * 1.45, ry: .75, rz: R0 * 1.45, seg: lite ? 7 : 16, ring: lite ? 4 : 8, rough: .12, seed: seed * 9, col: (q, n) => { const a = Math.atan2(q[2] - top[2], q[0] - top[0]), b = Math.sin(a * 13 + q[1] * 22) > .35; return b ? [.3, .2, .1] : mix82([.6, .42, .2], [.8, .6, .3], Math.max(0, n[1]) * .5 + vn82(q[0] * 9, q[1] * 9, q[2] * 9) * .4); } });
  const NF = lite ? 22 : 58;
  for (let f = 0; f < NF; f++) {
    const az = f * 2.39996 + seed * 3, age = f / NF, dead = age > .9 && rnd(90 + f) < .7, yel = !dead && age > .78, el = dead ? -1.25 - rnd(31 + f) * .2 : .95 - age * 1.55 + (rnd(30 + f) - .5) * .2, L = (4.3 + rnd(60 + f) * 1.1) * (dead ? .5 : age > .85 ? .9 : 1);
    const d0 = [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)], base = [top[0] + Math.cos(az) * R0 * .9, top[1] + .25 + (1 - age) * .3, top[2] + Math.sin(az) * R0 * .9];
    const sag = dead ? .1 : .55 + age * .55, pt = t => [base[0] + d0[0] * L * t, base[1] + d0[1] * L * t - sag * L * t * t * .5, base[2] + d0[2] * L * t];
    const rach = []; for (let i = 0; i <= (lite ? 3 : 8); i++) { const t = i / (lite ? 3 : 8); rach.push({ p: pt(t), r: .06 * (1 - t * .78) }); }
    tube82(s, rach, { seg: 4, col: (p, n, t) => dead ? [.42, .3, .18] : mix82([.85, .66, .28], [.3, .42, .18], cl119(t * 2.2)) });
    const side = nrm82(cross82(d0, [0, 1, 0])), NL = lite ? 9 : 36;
    for (let i = 0; i < NL; i++) {
      const t = .1 + i / NL * .9, p = pt(t), p2 = pt(Math.min(1, t + .02)), tg = nrm82(sub119(p2, p)), spine = t < .2;
      const len = spine ? .22 : (.95 * Math.sin(Math.PI * Math.min(1, (t - .1) / .95 + .08)) + .12) * (lite ? 1.25 : 1);
      for (const sg of [-1, 1]) for (const pl of (lite ? [.3] : [.55, -.05])) {
        const dd = nrm82(add119(add119(mul119(side, sg), [0, pl + (dead ? -.6 : 0), 0]), mul119(tg, .55)));
        const cA = dead ? [.4, .29, .17] : yel ? [.5, .46, .2] : [.11, .26, .12], cB = dead ? [.58, .44, .27] : yel ? [.72, .64, .28] : [.3, .5, .22];
        if (spine) blade82(s, { p, d: dd, len, w: .012, seg: 1, c0: [.7, .58, .3], c1: [.9, .8, .5] });
        else blade82(s, { p, d: dd, len, w: lite ? .07 : .034, droop: dead ? .5 : .18, seg: 1, c0: cA, c1: cB, upN: .3 });
      }
    }
  }
}
function pdate119(s, seed) {
  const H = PALMH119, top = [0, H, 0];
  for (let c = 0; c < 4; c++) {
    const a = c / 4 * 6.2832 + seed * 2 + .4, base = [Math.cos(a) * .5, H - .1, Math.sin(a) * .5], out = [Math.cos(a) * 1.2, H - .2, Math.sin(a) * 1.2], end = [Math.cos(a) * 1.35, H - 1.25, Math.sin(a) * 1.35];
    tube82(s, path119(base, out, end, 5, .04, .02), { seg: 4, col: () => [.9, .58, .18] });
    for (let k = 0; k < 10; k++) {
      const t = .45 + k / 10 * .55, p = bez119(base, out, end, t), b = a + (k % 2 ? .5 : -.5) * (1 + k % 3 * .3), sp = [p[0] + Math.cos(b) * .14, p[1] - .28 - (k % 4) * .06, p[2] + Math.sin(b) * .14];
      tube82(s, [{ p, r: .008 }, { p: sp, r: .006 }], { seg: 3, col: () => [.82, .55, .2] });
      for (let j = 0; j < 6; j++) { const q = [p[0] + (sp[0] - p[0]) * (.3 + j * .13) + (j % 2 ? .03 : -.03), p[1] + (sp[1] - p[1]) * (.3 + j * .13), p[2] + (sp[2] - p[2]) * (.3 + j * .13) + (j % 2 ? -.025 : .025)];
        lump82(s, { x: q[0], y: q[1], z: q[2], rx: .026, ry: .036, rz: .026, seg: 4, ring: 2, seed: j + k, col: (qq, n) => mix82(j % 3 ? [.86, .42, .08] : [.94, .66, .14], [1, .82, .4], Math.max(0, n[1]) * .5) }); }
    }
  }
}

/* ---------- sabina juniper: trunk bent hard by the trade wind, twisted red-brown fibrous bark with silver dead wood
   on the windward side, flat dense pads of scale leaves all streaming downwind (+x), red-brown berries ---------- */
function sabina119(s0, seed, lite, stage) {
  if ((stage === 0 || stage === 1) && typeof sabYoung119 === 'function') { sabYoung119(s0, seed, lite, stage); return; }
  const rnd = k => hash81(Math.floor(seed * 1000) + 19, k, 319), bend = .9 + rnd(1) * .9;
  const s = shade119(s0, (x, y, z) => y > 1.2 ? cl119(.6 + Math.abs(z) * .12 + (x > 0 ? x * .06 : 0) + y * .04) : 1);
  const tp = t => [bend * 2.4 * t * t + Math.sin(t * 6 + seed) * .08, (1.2 + rnd(2) * .6) * Math.sin(t * 1.35) * 2.2, Math.sin(t * 4 + seed * 3) * .2];
  const rr = t => .28 * (1 - t * .7) * (1 + .4 * Math.pow(Math.max(0, 1 - t * 6), 2));
  const bark = (p, n, t, a) => { const tw = Math.sin((a || 0) * 5 + p[1] * 7 + p[0] * 3), dead = n[0] < -.35 && p[1] < 2.6;
    let c = dead ? mix82([.62, .58, .52], [.8, .76, .7], vn82(p[0] * 9, p[1] * 9, p[2] * 9)) : mix82([.42, .2, .12], [.62, .34, .2], tw * .5 + .5); if (tw > .82 && !dead) c = scl82(c, .55); return jit119(c, .2, p[0] * 11, p[1] * 11, p[2] * 11); };
  const tr = []; for (let i = 0; i <= (lite ? 5 : 12); i++) { const t = i / (lite ? 5 : 12); tr.push({ p: tp(t), r: rr(t) }); }
  tube82(s, tr, { seg: lite ? 6 : 11, col: bark, rf: (a, t) => 1 + .12 * Math.sin(a * 4 + t * 9) });
  if (!lite) for (let i = 0; i < 7; i++) { const a0 = i / 7 * 6.2832, pts = []; for (let j = 0; j <= 14; j++) { const t = j / 14 * .85, c = tp(t), a = a0 + t * 4.2, R = rr(t) * 1.08 * (1 + .12 * Math.sin(a * 4 + t * 9)); pts.push([c[0], c[1] + Math.sin(a) * R, c[2] + Math.cos(a) * R]); } ink119(s, pts, .012, [.14, .06, .04]); }
  const pad = (c, sz, k) => {
    const col = (q, n) => { const sp = vn82(q[0] * 26 + k, q[1] * 26, q[2] * 26); let cc = mix82([.09, .15, .11], [.3, .4, .3], Math.max(0, n[1]) * .55 + vn82(q[0] * 4, q[1] * 4 + k, q[2] * 4) * .35); if (sp > .72) cc = scl82(cc, .55); else if (sp < .2) cc = mix82(cc, [.5, .56, .42], .4); return cc; };
    if (lite) { lump82(s, { x: c[0], y: c[1], z: c[2], rx: .95 * sz, ry: .32 * sz, rz: .7 * sz, seg: 6, ring: 3, rough: .45, flat: .5, seed: k * 3.3, col }); return; }
    for (let j = 0; j < 6; j++) { const a = j * 2.39996 + k, rr2 = j ? .45 : 0; lump82(s, { x: c[0] + Math.cos(a) * rr2 * sz + (j ? .1 : 0), y: c[1] + (j % 2) * .06 * sz, z: c[2] + Math.sin(a) * rr2 * .75 * sz, rx: (.36 + hash81(k, j, 61) * .2) * sz, ry: .17 * sz, rz: .3 * sz, seg: 8, ring: 5, rough: .75, flat: .45, seed: k * 3.3 + j, col }); }
    for (let i = 0; i < 54; i++) { const a = i * 2.39996 + k, rad = .3 + hash81(k, i, 41) * .7, dd = nrm82([.9 + Math.cos(a) * .35, .05 + hash81(i, k, 43) * .25, Math.sin(a) * .55]);
      blade82(s, { p: [c[0] + Math.cos(a) * rad * .8 * sz, c[1] + (hash81(i, k, 47) * .25 - .02) * sz, c[2] + Math.sin(a) * rad * .6 * sz], d: dd, len: (.18 + hash81(i, k, 49) * .14) * sz, w: .05 * sz, droop: .2, seg: 2, shape: 'leaf', c0: [.08, .14, .1], c1: i % 3 ? [.3, .4, .3] : [.42, .5, .36], upN: .5 }); }
    for (let i = 0; i < 5; i++) { const a = i * 2.1 + k; lump82(s, { x: c[0] + Math.cos(a) * .6 * sz, y: c[1] - .12 * sz, z: c[2] + Math.sin(a) * .4 * sz, rx: .045, ry: .045, rz: .045, seg: 5, ring: 3, seed: i, col: (q, n) => mix82([.38, .14, .09], [.62, .3, .18], Math.max(0, n[1])) }); }
  };
  let k = 0; const NB = lite ? 5 : 9;
  for (let i = 0; i < NB; i++) {
    const t = .35 + i / NB * .6, b = tp(t), side = (i % 2 ? 1 : -1) * (.4 + rnd(10 + i) * .9), L = 1.2 + rnd(20 + i) * 1.3;
    const mid = [b[0] + L * .55, b[1] + .25 + rnd(30 + i) * .3, b[2] + side * .5], end = [b[0] + L, b[1] + .1 + rnd(40 + i) * .4, b[2] + side];
    tube82(s, path119(b, mid, end, lite ? 2 : 5, rr(t) * .5, .03), { seg: lite ? 4 : 6, col: bark });
    pad(end, .9 + rnd(50 + i) * .5, k++); pad(bez119(b, mid, end, .55), .6 + rnd(60 + i) * .3, k++);
  }
  const top = tp(1); pad([top[0] + .5, top[1] + .1, top[2]], 1.3, k++); pad([top[0] - .4, top[1] - .25, top[2] + .4], .9, k++);
  if (!lite) for (let i = 0; i < 3; i++) { const t = .3 + i * .18, b = tp(t), e = [b[0] - .5 - rnd(70 + i) * .5, b[1] + .4 + rnd(72 + i) * .5, b[2] + (i - 1) * .5]; tube82(s, [{ p: b, r: .05 }, { p: mix82(b, e, .5), r: .035 }, { p: e, r: .012 }], { seg: 5, col: (p) => mix82([.66, .62, .56], [.84, .8, .74], vn82(p[0] * 9, p[1] * 9, p[2] * 9)) }); }
}

/* ---------- laurel (laurisilva): several mossy green-grey stems from one stool with suckers, beard lichen hanging
   from the limbs, a dense dark crown of glossy lance leaves with pale midribs, black berries ---------- */
function laurel119(s0, seed, lite, stage) {
  const H = stage == null ? 7 : [1.5, 2.8, 5.2, 7, 9][stage] || 7, rnd = k => hash81(Math.floor(seed * 1000) + 23, k, 419);
  const s = shade119(s0, (x, y, z) => { const r = Math.hypot(x, z); return y > 2.6 ? cl119(.45 + r * .2 + (y - 2.6) * .07) : cl119(.7 + y * .1); });
  const bark = (p, n) => { const li = fbm82(p[0] * 3 + seed, p[1] * 3, p[2] * 3), moss = n[2] > .1 && p[1] < 3 ? cl119((vn82(p[0] * 5, p[1] * 5, p[2] * 5) - .35) * 3) : 0;
    let c = mix82([.3, .31, .26], [.44, .45, .38], vn82(p[0] * 8, p[1] * 2, p[2] * 8)); if (li > .58) c = mix82(c, [.66, .7, .58], cl119((li - .58) * 6)); if (moss) c = mix82(c, [.24, .4, .1], moss * .9); return c; };
  const stems = stage == null ? (lite ? 2 : 3 + Math.floor(rnd(1) * 2)) : (stage <= 0 ? 5 : stage === 1 ? 3 : stage >= 4 ? 6 : 4), tips = [];
  for (let i = 0; i < stems; i++) {
    const a = i / stems * 6.2832 + rnd(2) * 2, lean = .25 + rnd(3 + i) * .3, h = H * (.62 + rnd(5 + i) * .2);
    const b = [Math.cos(a) * .15, 0, Math.sin(a) * .15], m = [Math.cos(a) * lean * 1.6, h * .5, Math.sin(a) * lean * 1.6], e = [Math.cos(a) * lean * 2.4, h, Math.sin(a) * lean * 2.4];
    const P = path119(b, m, e, lite ? 3 : 8, .2 - i * .02, .05); tube82(s, P, { seg: lite ? 5 : 9, col: bark });
    if (!lite) for (let j = 0; j < 3; j++) { const pts = []; for (let q = 0; q <= 8; q++) { const t = q / 8 * .7, c = bez119(b, m, e, t), r = (.2 - i * .02) + ((.05) - (.2 - i * .02)) * t, aa = j * 2.1 + t * 1.5; pts.push([c[0] + Math.cos(aa) * r * 1.05, c[1], c[2] + Math.sin(aa) * r * 1.05]); } ink119(s, pts, .009, [.12, .12, .09]); }
    for (let j = 0; j < 3; j++) { const t = .45 + j * .2, c = bez119(b, m, e, t), ba = a + (j - 1) * 1.1 + rnd(20 + i * 3 + j) * .6, L = 1.1 + rnd(30 + i + j) * .8;
      const tip = [c[0] + Math.cos(ba) * L, c[1] + L * .55, c[2] + Math.sin(ba) * L]; tube82(s, [{ p: c, r: .06 }, { p: add119(mul119(add119(c, tip), .5), [0, .1, 0]), r: .045 }, { p: tip, r: .025 }], { seg: lite ? 4 : 6, col: bark }); tips.push(tip);
      if (!lite && j === 0) for (let u = 0; u < 5; u++) { const q = bez119(c, add119(mul119(add119(c, tip), .5), [0, .1, 0]), tip, .2 + u * .15); blade82(s, { p: q, d: [Math.sin(u) * .1, -1, Math.cos(u) * .1], len: .35 + rnd(60 + u + i) * .35, w: .022, droop: 0, seg: 3, c0: [.6, .64, .52], c1: [.78, .8, .68], upN: .1 }); } }
    tips.push(e);
  }
  if (!lite) for (let i = 0; i < 4; i++) { const a = rnd(70 + i) * 6.2832, b = [Math.cos(a) * .35, 0, Math.sin(a) * .35]; tube82(s, path119(b, [b[0] * 1.6, .5, b[2] * 1.6], [b[0] * 2, 1, b[2] * 2], 3, .03, .015), { seg: 4, col: bark }); for (let j = 0; j < 6; j++) leaf119(s, { p: [b[0] * 2, .9 + j * .02, b[2] * 2], d: nrm82([Math.cos(j * 1.1), .6, Math.sin(j * 1.1)]), len: .16, w: .035, seg: 2, c0: [.18, .36, .14], c1: [.3, .5, .2], vein: [.6, .7, .4] }); }
  let k = 0;
  for (const tp of tips) {
    const R = 1.05 + rnd(80 + k) * .35, c = [tp[0], tp[1] + .2, tp[2]];
    lump82(s, { x: c[0], y: c[1], z: c[2], rx: R * (lite ? .56 : .3), ry: R * (lite ? .44 : .24), rz: R * (lite ? .56 : .3), seg: lite ? 8 : 8, ring: lite ? 4 : 5, rough: .5, seed: k * 5 + seed, col: (q, n) => { const sp = vn82(q[0] * 9 + k, q[1] * 9, q[2] * 9); let cc = mix82([.05, .13, .05], lite ? [.18, .34, .14] : [.12, .24, .1], Math.max(0, n[1]) * .6 + sp * .3); if (lite && sp > .62) cc = mix82(cc, [.3, .48, .2], .55); if (lite && sp < .25) cc = scl82(cc, .6); return cc; } });
    for (let i = 0; i < (lite ? 40 : 165); i++) {
      const u = hash81(k * 31 + 1, i, 3), v = hash81(k * 17 + 2, i, 5), th = Math.acos(1 - 1.75 * u), ph = v * 6.2832, nn = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      const rr3 = .5 + hash81(i, k, 15) * .45, p = [c[0] + nn[0] * R * rr3, c[1] + nn[1] * R * rr3 * .78, c[2] + nn[2] * R * rr3], d = nrm82([nn[0] + (hash81(i, k, 9) - .5) * 1.1, nn[1] * .5 + .2, nn[2] + (hash81(i, k, 11) - .5) * 1.1]);
      const g = hash81(i, k, 13), sun = Math.max(0, nn[1] * .6 + nn[0] * .3) * rr3;
      const lc0 = mix82([.09, .21, .09], [.14, .32, .13], sun), lc1 = mix82([.14, .32, .12], [.34, .56, .22], sun * (.7 + g * .5));
      if (lite) { blade82(s, { p, d, len: .58, w: .17, droop: .12, seg: 1, c0: scl82(lc0, .8), c1: lc1, upN: .6 }); continue; } /* claudeA 119.3 */
      if (i % 3 === 0) leaf119(s, { p, d, len: .26 + g * .1, w: .06, seg: 2, cols: 5, droop: .06, roll: (g - .5) * 1.6, c0: lc0, c1: lc1, vein: [.62, .72, .42], ink: [.02, .05, .025], inkK: .8, upN: .6 });
      else blade82(s, { p, d, len: .25 + g * .1, w: .06, droop: .06, roll: (g - .5) * 1.6, seg: 2, shape: 'leaf', c0: scl82(lc0, .8), c1: lc1, upN: .6 });
    }
    if (!lite && k % 2 === 0) for (let i = 0; i < 4; i++) lump82(s, { x: c[0] + (hash81(k, i, 21) - .5) * R, y: c[1] - R * .45, z: c[2] + (hash81(k, i, 23) - .5) * R, rx: .03, ry: .04, rz: .03, seg: 5, ring: 3, seed: i, col: (q, n) => mix82([.04, .03, .05], [.22, .2, .3], Math.max(0, n[1]) * .6) });
    k++;
  }
}

/* ---------- tree heath (brezo): coppiced, many slender stems from a woody stool, pale bark peeling in long strips
   over red wood, feathery plumes of fine light-green needles, white bell flowers on the flowering form ---------- */
function heath119(s0, seed, lite, stage) {
  const H = stage == null ? 4.4 : [0.7, 1.6, 3.2, 4.4, 6.2][stage] || 4.4, rnd = k => hash81(Math.floor(seed * 1000) + 29, k, 519), flw = stage == null ? seed > .62 : stage === 2 || stage === 3;
  const s = shade119(s0, (x, y, z) => cl119(.62 + Math.hypot(x, z) * .22 + y * .05));
  const bark = (p, n, t, a) => { const st = Math.sin((a || 0) * 6 + vn82(p[0] * 3, p[1] * .6, p[2] * 3) * 5); return st > .55 ? mix82([.55, .24, .14], [.66, .32, .18], vn82(p[0] * 9, p[1] * 9, 1)) : mix82([.64, .58, .5], [.78, .72, .64], vn82(p[0] * 7, p[1] * 3, p[2] * 7)); };
  lump82(s, { x: 0, y: .12, z: 0, rx: .38, ry: .2, rz: .38, seg: 8, ring: 4, rough: .4, seed, col: (q, n) => mix82([.26, .18, .12], [.44, .34, .24], Math.max(0, n[1])) });
  const NS = stage == null ? (lite ? 4 : 7 + Math.floor(rnd(1) * 3)) : (stage <= 0 ? 8 : stage === 1 ? 5 : stage >= 4 ? 11 : 7);
  for (let i = 0; i < NS; i++) {
    const a = i / NS * 6.2832 + rnd(2 + i) * .5, sp = .35 + rnd(10 + i) * .4, h = H * (.55 + rnd(20 + i) * .25);
    const b = [Math.cos(a) * .2, .15, Math.sin(a) * .2], m = [Math.cos(a) * sp * 1.4, h * .5, Math.sin(a) * sp * 1.4], e = [Math.cos(a) * sp * 2.2, h, Math.sin(a) * sp * 2.2];
    tube82(s, path119(b, m, e, lite ? 3 : 7, .07, .02), { seg: lite ? 4 : 6, col: bark });
    if (!lite) for (let j = 0; j < 2; j++) { const pts = []; for (let q = 0; q <= 7; q++) { const t = q / 7 * .8, c = bez119(b, m, e, t), r = .07 - .05 * t, aa = a + j * 3.1 + Math.sin(t * 7) * .2; pts.push([c[0] + Math.cos(aa) * r * 1.12, c[1], c[2] + Math.sin(aa) * r * 1.12]); } ink119(s, pts, .006, [.3, .1, .06]); }
    for (let j = 0; j < (lite ? 1 : 3); j++) {
      const t = lite ? .9 : .55 + j * .2, c = bez119(b, m, e, t), d = nrm82([Math.cos(a + (j - 1) * .9) * .75, 1, Math.sin(a + (j - 1) * .9) * .75]), L = (lite ? 1.7 : 1.35) * (.8 + rnd(40 + i * 3 + j) * .4);
      const pc = add119(c, mul119(d, L * .5)), plumeCol = (q, n) => { const sp = vn82(q[0] * 16, q[1] * 16 + i, q[2] * 16); let cc = mix82([.24, .34, .14], [.58, .7, .34], Math.max(0, n[1]) * .4 + sp * .5); if (flw && sp > .72) cc = mix82(cc, [.96, .92, .92], .85); return cc; };
      tube82(s, [{ p: c, r: .02 }, { p: add119(c, mul119(d, L * .95)), r: .008 }], { seg: 4, col: bark });
      if (lite) { for (let u = 0; u < 2; u++) { const q = add119(c, mul119(d, L * (.35 + u * .35))), rr4 = L * .2; lump82(s, { x: q[0], y: q[1], z: q[2], rx: rr4, ry: rr4 * 1.25, rz: rr4, seg: 6, ring: 4, rough: .7, seed: i * 7 + j + u, col: plumeCol }); for (let b3 = 0; b3 < 9; b3++) { const a3 = b3 * 2.39996 + i + j; blade82(s, { p: q, d: nrm82([Math.cos(a3), .45 + (b3 % 3) * .25, Math.sin(a3)]), len: rr4 * 2.3, w: rr4 * .55, seg: 1, droop: .25, c0: [.14, .24, .1], c1: [.34, .46, .2] }); } } } /* claudeA 119.3 */
      else { for (let q2 = 0; q2 < 280; q2++) { const t2 = .05 + hash81(i * 9 + j, q2, 29) * .93, ax = add119(c, mul119(d, L * t2)), a2 = hash81(i * 5 + j, q2, 37) * 6.2832, rr4 = L * .06 * (1 - t2 * .4);
          const p = [ax[0] + Math.cos(a2) * rr4, ax[1], ax[2] + Math.sin(a2) * rr4], g2 = hash81(q2, i, 3);
          blade82(s, { p, d: nrm82([Math.cos(a2) * .9, .35 + g2 * .4, Math.sin(a2) * .9]), len: L * (.16 + g2 * .1) * (1.15 - t2 * .5), w: .013, droop: .3, seg: 1, c0: [.26, .38, .14], c1: g2 < .3 ? [.66, .74, .38] : g2 < .7 ? [.52, .64, .3] : [.42, .56, .24], upN: .5 });
          if (flw && q2 % 4 === 0) lump82(s, { x: p[0] + Math.cos(a2) * .05, y: p[1] + .02, z: p[2] + Math.sin(a2) * .05, rx: .017, ry: .016, rz: .017, seg: 4, ring: 2, seed: q2, col: () => [.97, .93, .93] }); } }
    }
  }
}

/* ---------- dragon tree: thick silver-grey trunk, forks after each flowering, leaf-scar rings on every limb,
   a dense umbrella of stiff blue-green swords with dead skirts below, red resin where the bark splits,
   strands of orange berries on the fruiting form. The old tree (El Drago) is a bundle of fused aerial roots
   with a hollow you could step into, clay offerings inside, and a cut that bleeds red. ---------- */
function dragon119(s0, seed, old, lite, stage) {
  if (!old && (stage === 0 || stage === 1) && typeof dragonYoung119 === 'function') { dragonYoung119(s0, seed, lite, stage); return; }
  const rnd = k => hash81(Math.floor(seed * 1000) + 7, k, old ? 905 : 903), fruit = !old && seed > .55;
  const s = shade119(s0, (x, y, z) => { const r = Math.hypot(x, z), top = old ? 10 : 3.6; return y > top ? cl119(.55 + r * (old ? .045 : .13) + (y - top) * .05) : 1; });
  const bark = (p, n) => { const st = vn82(p[0] * 2.6 + seed * 9, p[1] * .55, p[2] * 2.6); let c = scl82([.62, .61, .56], .76 + st * .3); c = jit119(c, .18, p[0] * 12, p[1] * 12, p[2] * 12); if (p[1] < .8) c = mix82(c, [.42, .38, .32], (.8 - p[1]) / .8 * .5); return c; };
  const H0 = old ? 3.4 : stage >= 4 ? 2.5 : stage === 2 ? 1.15 : 1.7, R0 = old ? 1.05 : stage >= 4 ? .42 : stage === 2 ? .16 : .26, seg = lite ? 6 : old ? 26 : 12;
  const tp = t => [Math.sin(seed * 3 + t * 2) * .05 * (old ? 2.5 : 1), t * H0, Math.cos(seed * 2 + t * 2) * .04 * (old ? 2.5 : 1)], rr = t => R0 * (1 + (old ? 1.1 : .5) * Math.pow(1 - t, 3)) * (1 - t * .16);
  const trunk = []; for (let i = 0; i <= (lite ? 4 : 10); i++) { const t = i / (lite ? 4 : 10); trunk.push({ p: tp(t), r: rr(t) }); }
  tube82(s, trunk, { seg, col: bark, rf: old ? (a, t) => 1 + .14 * Math.sin(a * 13 + seed) * (1 - t * .3) + .07 * Math.sin(a * 29 + 1) : (a, t) => 1 + .05 * Math.sin(a * 5 + seed) });
  if (!lite) for (let i = 0; i < (old ? 26 : 8); i++) { const a0 = i / (old ? 26 : 8) * 6.2832; let t = .02; while (t < .96) { const L = .12 + rnd(500 + i * 13 + Math.floor(t * 40)) * .25; trunkStroke119(s, tp, tt => rr(tt) * (old ? 1 + .14 * Math.sin(a0 * 13 + seed) : 1), t, Math.min(.98, t + L), tt => a0 + Math.sin(tt * 5 + i) * .04, 5, old ? .02 : .007, [.2, .19, .17], 1.02); t += L + .04; } }
  if (old) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + rnd(i) * .2, L = .4 + rnd(i + 20) * .7; tube82(s, [{ p: [Math.sin(a) * R0 * .9, 2.6, Math.cos(a) * R0 * .9], r: .2 }, { p: [Math.sin(a) * (R0 + .7), .8, Math.cos(a) * (R0 + .7)], r: .24 }, { p: [Math.sin(a) * (R0 + .8 + L), .02, Math.cos(a) * (R0 + .8 + L)], r: .14 }], { seg: lite ? 5 : 8, col: bark }); }
    if (!lite) {
      const ca = .4, door = (q, n) => mix82([.02, .015, .012], [.1, .07, .05], vn82(q[0] * 6, q[1] * 6, q[2] * 6) * .5);
      lump82(s, { x: Math.sin(ca) * R0 * 1.55, y: 1.2, z: Math.cos(ca) * R0 * 1.55, rx: .55, ry: 1.25, rz: .32, yaw: ca, seg: 12, ring: 8, seed: 3, col: door });
      for (let i = 0; i <= 12; i++) { const t = i / 12, ang = t * Math.PI, x = Math.cos(ang) * .58, y = Math.sin(ang) * 1.3 + (t < .5 ? 0 : 0); }
      const arch = []; for (let i = 0; i <= 14; i++) { const ang = i / 14 * Math.PI, lx = Math.cos(ang) * .6, ly = .02 + Math.sin(ang) * 2.45; arch.push([Math.sin(ca) * R0 * 1.82 + Math.cos(ca) * lx, ly, Math.cos(ca) * R0 * 1.82 - Math.sin(ca) * lx]); }
      ink119(s, arch, .035, [.05, .035, .03]);
      for (let i = 0; i < 5; i++) { const ox = (i - 2) * .17, p = [Math.sin(ca) * R0 * 1.75 + Math.cos(ca) * ox, .12 + (i % 2) * .02, Math.cos(ca) * R0 * 1.75 - Math.sin(ca) * ox];
        lump82(s, { x: p[0], y: p[1], z: p[2], rx: .07, ry: .1, rz: .07, seg: 7, ring: 4, seed: i, col: (q, n) => { const b = Math.abs(q[1] - p[1] - .02) < .012; return b ? [.2, .1, .06] : mix82([.52, .28, .15], [.74, .44, .24], Math.max(0, n[1]) * .6); } });
        if (i % 2 === 0) lump82(s, { x: p[0], y: p[1] + .12, z: p[2], rx: .03, ry: .03, rz: .03, seg: 5, ring: 3, col: () => i ? [.95, .7, .2] : [.86, .2, .12] }); }
      const ra = 2.6, rp = [Math.sin(ra) * R0 * 1.62, 2.1, Math.cos(ra) * R0 * 1.62];
      lump82(s, { x: rp[0], y: rp[1], z: rp[2], rx: .08, ry: .26, rz: .05, yaw: ra, seg: 7, ring: 4, col: () => [.62, .05, .04] });
      ink119(s, [[rp[0] - .2, rp[1] + .15, rp[2]], [rp[0], rp[1] + .3, rp[2] + .04], [rp[0] + .2, rp[1] + .15, rp[2]]], .02, [.1, .02, .02]);
      for (let i = 0; i < 6; i++) { const ox = (i - 2.5) * .05, L = .35 + (i % 3) * .3; tube82(s, [{ p: [rp[0] + ox, rp[1] - .1, rp[2] + .02], r: .022 }, { p: [rp[0] + ox * 1.3, rp[1] - .1 - L, rp[2] + .05], r: .014 }], { seg: 4, col: () => [.5, .03, .03] }); lump82(s, { x: rp[0] + ox * 1.3, y: rp[1] - .12 - L, z: rp[2] + .05, rx: .025, ry: .035, rz: .025, seg: 5, ring: 3, col: () => [.66, .06, .05] }); }
    }
  }
  let tipN = 0;
  const rosette = (p, d, n, len, sd) => {
    if (lite) { lump82(s, { x: p[0], y: p[1] + len * .2, z: p[2], rx: len * .85, ry: len * .45, rz: len * .85, seg: 6, ring: 3, rough: .25, seed: sd, col: (q, nn) => mix82([.18, .32, .28], [.4, .54, .46], Math.max(0, nn[1]) * .7 + vn82(q[0] * 3, q[1] * 3, q[2] * 3) * .25) }); return; }
    lump82(s, { x: p[0], y: p[1] + len * .08, z: p[2], rx: len * .2, ry: len * .2, rz: len * .2, seg: 6, ring: 3, seed: sd, col: () => [.2, .3, .24] });
    for (let i = 0; i < n; i++) {
      const az = (i * 2.39996 + sd) % 6.2832, el = -.2 + hash81(sd * 97, i, 5) * 1.3 + (i < 4 ? .55 : 0), ce = Math.cos(el);
      const dir = nrm82([Math.cos(az) * ce + d[0] * .3, Math.sin(el) + d[1] * .3, Math.sin(az) * ce + d[2] * .3]), g = hash81(i, sd * 13, 21);
      leaf119(s, { p, d: dir, len: len * (.8 + hash81(i, sd * 31, 9) * .35), w: len * (old ? .06 : .05), droop: el < .3 ? .3 : .08, seg: old ? 2 : 3, shape: 'sword', keel: .5,
        cf: t => { let c = mix82([.2, .33, .29], g < .5 ? [.42, .57, .5] : [.36, .52, .42], t); if (g > .78 && t > .82) c = mix82(c, [.62, .44, .26], (t - .82) * 5); return c; }, ink: [.05, .1, .09], inkK: .7, upN: .3 });
    }
    for (let i = 0; i < (old ? 4 : 7); i++) { const az = i * .9 + sd; leaf119(s, { p: [p[0], p[1] - .05, p[2]], d: nrm82([Math.cos(az) * .35, -1, Math.sin(az) * .35]), len: len * .7, w: len * .045, seg: 2, shape: 'sword', c0: [.42, .33, .22], c1: [.62, .52, .36], ink: [.16, .1, .06], keel: .2 }); }
    if (fruit && sd % 3 < 1) for (let j = 0; j < 9; j++) { const az = j * .7 + sd, a = [p[0] + Math.cos(az) * .12, p[1] + .1, p[2] + Math.sin(az) * .12], b = [a[0] + Math.cos(az) * .35, a[1] - .5 - (j % 3) * .12, a[2] + Math.sin(az) * .35]; tube82(s, [{ p: a, r: .01 }, { p: b, r: .007 }], { seg: 3, col: () => [.66, .55, .3] }); for (let q = 0; q < 5; q++) lump82(s, { x: a[0] + (b[0] - a[0]) * (.4 + q * .14), y: a[1] + (b[1] - a[1]) * (.4 + q * .14), z: a[2] + (b[2] - a[2]) * (.4 + q * .14), rx: .022, ry: .022, rz: .022, seg: 5, ring: 3, col: (qq, nn) => mix82([.8, .3, .08], [.98, .55, .2], Math.max(0, nn[1])) }); }
  };
  const grow = (p, d, r, len, depth) => {
    const end = add119(p, mul119(d, len)), mid = [(p[0] + end[0]) / 2, (p[1] + end[1]) / 2 + len * .05, (p[2] + end[2]) / 2];
    tube82(s, [{ p, r }, { p: mid, r: r * .9 }, { p: end, r: r * .78 }], { seg: lite ? 4 : old ? 10 : 8, col: bark });
    if (!lite) { const nr = old ? 3 : 5; for (let i = 1; i < nr; i++) { const t = i / nr, q = bez119(p, mid, end, t); ring119(s, q, d, r * (1 - t * .22) * 1.04, old ? .012 : .007, [.25, .24, .21]); }
      if (depth > 0 && rnd(depth * 13 + tipN) < .5) lump82(s, { x: end[0] + d[2] * r * .6, y: end[1] - r * .4, z: end[2] - d[0] * r * .6, rx: r * .22, ry: r * .45, rz: r * .18, seg: 5, ring: 3, seed: tipN, col: () => [.56, .05, .04] }); }
    if (depth === 0) { if (old && !lite && typeof LOOK831 !== 'undefined') (LOOK831.tips ||= []).push(end.slice()); rosette(end, d, old ? 22 : 30, old ? .95 : .7, seed * 10 + tipN++); return; }
    const top = depth === (old ? 4 : 3), k = top ? (old ? 5 : 3) : 2 + (rnd(depth * 31 + tipN * 7) < .4 ? 1 : 0);
    const ax = nrm82(Math.abs(d[1]) > .95 ? [1, 0, 0] : cross82(d, [0, 1, 0])), ay = nrm82(cross82(ax, d)), a0 = rnd(depth * 7 + tipN) * 6.28;
    for (let i = 0; i < k; i++) {
      const a = a0 + i / k * 6.2832, sp = (top ? .82 : .52) + rnd(i + depth * 9 + tipN) * .22, ca = Math.cos(a), sa = Math.sin(a), cs = Math.cos(sp), ss = Math.sin(sp);
      let nd = nrm82([d[0] * cs + (ax[0] * ca + ay[0] * sa) * ss, d[1] * cs + (ax[1] * ca + ay[1] * sa) * ss, d[2] * cs + (ax[2] * ca + ay[2] * sa) * ss]);
      nd = nrm82([nd[0], Math.max(.3, nd[1]), nd[2]]); grow(end, nd, r * .74, len * (.82 + rnd(i * 3 + depth) * .14), depth - 1);
    }
  };
  grow([0, H0, 0], [0, 1, 0], R0 * .8, old ? 1.5 : stage >= 4 ? 1.15 : stage === 2 ? .65 : .8, old ? 4 : stage >= 4 ? 4 : stage === 2 ? 1 : 3);
}

/* ---------- cardón: a candelabra clump of four-ribbed columns rising from one base, glaucous green going silver-grey
   with age, brown ridge edges with paired dark spines, dark red flowers and capsules at the tips ---------- */
function cardon119(s0, seed, lite, stage) {
  const rnd = k => hash81(Math.floor(seed * 1000) + 31, k, 619), N = stage == null ? (lite ? 14 : 32 + Math.floor(rnd(1) * 10)) : [5, 10, 18, 28, 40][stage] || 20;
  const s = shade119(s0, (x, y, z) => cl119(.55 + Math.hypot(x, z) * .45 + y * .08));
  lump82(s, { x: 0, y: .06, z: 0, rx: .55, ry: .2, rz: .55, seg: 10, ring: 4, rough: .3, seed, col: (q, n) => mix82([.34, .38, .3], [.5, .54, .42], Math.max(0, n[1])) });
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996 + rnd(2) * 3, f0 = Math.sqrt(i / N), hk = stage == null ? 1 : [0.16, 0.32, 0.55, 0.78, 1][stage] || 1, r0 = (.05 + f0 * .32) * (.55 + hk * .45), out = (.04 + f0 * f0 * .75 + rnd(10 + i) * .12) * (.4 + hk * .6), h = (3.1 - f0 * 1.7) * (.8 + rnd(20 + i) * .4) * hk, tw = (rnd(30 + i) - .5) * 1.2, R = (.07 + rnd(40 + i) * .022) * (.6 + hk * .4);
    const b = [Math.cos(a) * r0 * .5, .02, Math.sin(a) * r0 * .5], m = [Math.cos(a) * (r0 + out), .12 + f0 * .25, Math.sin(a) * (r0 + out)], e = [Math.cos(a) * (r0 + out * 1.1), h, Math.sin(a) * (r0 + out * 1.1)];
    const pts = []; for (let j = 0; j <= (lite ? 4 : 10); j++) { const t = j / (lite ? 4 : 10), q = t < .3 ? bez119(b, m, m, t / .3) : [m[0] + (e[0] - m[0]) * (t - .3) / .7, m[1] + (e[1] - m[1]) * (t - .3) / .7, m[2] + (e[2] - m[2]) * (t - .3) / .7]; pts.push({ p: q, r: R * (t > .94 ? .55 + (1 - t) * 7 : 1) }); }
    const rib = (aa, t) => 1 + .32 * Math.cos(4 * aa + tw * t * 3);
    const col = (p, n, t, aa) => { const ed = Math.cos(4 * aa + tw * t * 3); let c = mix82([.42, .54, .32], [.66, .74, .46], vn82(p[0] * 6 + i, p[1] * 3, p[2] * 6) * .75 + Math.max(0, n[1]) * .2); c = mix82(c, [.56, .62, .5], rnd(60 + i) * .3); if (p[1] < .6) c = mix82(c, [.54, .56, .5], (.6 - p[1]) / .6 * .7); if (ed > .86) c = mix82(c, [.5, .36, .22], .75); else if (ed < -.6) c = scl82(c, .82); return c; };
    tube82(s, pts, { seg: lite ? 8 : 12, col, rf: rib, cap: true });
    if (!lite) for (let rb = 0; rb < 4; rb++) {
      const line = []; for (let j = 2; j <= 10; j++) { const t = j / 10, q = pts[j].p, aa = (rb * 1.5708 - tw * t * 3) / 1; line.push([q[0] + Math.cos(aa) * R * 1.34, q[1], q[2] + Math.sin(aa) * R * 1.34]); } ink119(s, line, .006, [.16, .12, .08]);
      for (let j = 0; j < line.length - 1; j++) for (let u = 0; u < 1; u++) { const q = mix82(line[j], line[j + 1], u / 3), o = nrm82([q[0] - pts[2 + j].p[0], 0, q[2] - pts[2 + j].p[2]]);
        for (const sg of [-1, 1]) blade82(s, { p: q, d: nrm82([o[0] + sg * o[2] * .7, .25, o[2] - sg * o[0] * .7]), len: .028, w: .005, seg: 1, c0: [.1, .07, .05], c1: [.22, .16, .1] }); }
    }
    if (!lite && rnd(50 + i) < .45) for (let f = 0; f < 4; f++) { const aa = f * 1.5708 + tw * 3, q = pts[9].p; lump82(s, { x: q[0] + Math.cos(aa) * R * 1.2, y: q[1] + .02, z: q[2] + Math.sin(aa) * R * 1.2, rx: .022, ry: .02, rz: .022, seg: 5, ring: 3, seed: f, col: (qq, n) => mix82([.38, .05, .05], [.62, .12, .1], Math.max(0, n[1])) }); }
  }
}
/* ---------- tabaiba dulce: a low rounded dome of grey knotty stems forking two by two, leaf-scar rings, rosettes of
   narrow glaucous leaves at every tip, small yellow-green flowers; the summer form has dropped most leaves ---------- */
function tabaiba119(s0, seed, lite, stage) {
  const rnd = k => hash81(Math.floor(seed * 1000) + 37, k, 719), bare = seed > .7;
  const s = shade119(s0, (x, y, z) => cl119(.55 + Math.hypot(x, z) * .5 + y * .2));
  const bark = (p, n) => jit119(bare ? mix82([.56, .42, .34], [.66, .54, .46], vn82(p[0] * 8, p[1] * 8, p[2] * 8)) : mix82([.54, .54, .5], [.7, .7, .66], vn82(p[0] * 8, p[1] * 8, p[2] * 8)), .2, p[0] * 13, p[1] * 13, p[2] * 13);
  let tip = 0;
  const grow = (p, d, r, len, depth) => {
    const end = add119(p, mul119(d, len)), mid = add119(mul119(add119(p, end), .5), [0, len * .06, 0]);
    tube82(s, [{ p, r }, { p: mid, r: r * .85 }, { p: end, r: r * .72 }], { seg: lite ? 4 : 6, col: bark });
    if (!lite && len > .12) for (let i = 1; i < 3; i++) ring119(s, bez119(p, mid, end, i / 3), d, r * .9, .004, [.3, .3, .27]);
    if (depth >= 2 && !lite) lump82(s, { x: end[0], y: end[1], z: end[2], rx: r * .95, ry: r * .95, rz: r * .95, seg: 5, ring: 3, seed: depth, col: bark });
    if (depth === 0) {
      const nl = lite ? 0 : bare ? 4 : 14;
      if (lite) lump82(s, { x: end[0], y: end[1] + .05, z: end[2], rx: .2, ry: .12, rz: .2, seg: 6, ring: 3, seed: tip, col: (q, n) => mix82([.34, .46, .32], [.56, .66, .48], Math.max(0, n[1])) });
      for (let i = 0; i < nl; i++) { const az = i * 2.39996 + tip, el = .2 + hash81(tip, i, 3) * 1.1, ce = Math.cos(el); blade82(s, { p: end, d: nrm82([Math.cos(az) * ce, Math.sin(el), Math.sin(az) * ce]), len: .16 + hash81(i, tip, 5) * .1, w: .026, droop: .18, seg: 2, shape: 'leaf', c0: [.16, .28, .16], c1: bare ? [.56, .5, .32] : [.38, .54, .32], upN: .5 }); }
      if (!lite && !bare && tip % 2 === 0) lump82(s, { x: end[0], y: end[1] + .05, z: end[2], rx: .018, ry: .015, rz: .018, seg: 5, ring: 3, col: () => [.82, .82, .34] });
      tip++; return;
    }
    const ax = nrm82(Math.abs(d[1]) > .95 ? [1, 0, 0] : cross82(d, [0, 1, 0])), ay = nrm82(cross82(ax, d)), a0 = rnd(depth * 7 + tip) * 6.28;
    for (let i = 0; i < 2; i++) { const a = a0 + i * 3.1416, sp = .45 + rnd(i + depth * 9 + tip) * .2, ca = Math.cos(a), sa = Math.sin(a), cs = Math.cos(sp), ss = Math.sin(sp);
      let nd = nrm82([d[0] * cs + (ax[0] * ca + ay[0] * sa) * ss, d[1] * cs + (ax[1] * ca + ay[1] * sa) * ss, d[2] * cs + (ax[2] * ca + ay[2] * sa) * ss]); nd = nrm82([nd[0], Math.max(.15, nd[1]), nd[2]]);
      grow(end, nd, r * .78, len * .8, depth - 1); }
  };
  const D = stage == null ? (lite ? 3 : 4) : [1, 2, 3, 4, 4][stage] || 3, n0 = stage == null ? 4 + Math.floor(rnd(1) * 2) : [3, 4, 5, 6, 7][stage] || 4;
  for (let i = 0; i < n0; i++) { const a = i / n0 * 6.2832 + rnd(3) * 2; grow([Math.cos(a) * .05, 0, Math.sin(a) * .05], nrm82([Math.cos(a) * .7, .8, Math.sin(a) * .7]), .055, .22, D); }
}
/* ---------- spiny rush: a stiff dome-shaped tussock of sharp green and brown stems, glossy red-brown capsules in
   dense heads just below the tips; the cut bundle is the same rush tied and left to dry ---------- */
function rush119(s0, seed, lite) {
  const rnd = k => hash81(Math.floor(seed * 1000) + 41, k, 819), N = lite ? 36 : 150;
  const s = shade119(s0, (x, y, z) => cl119(.5 + Math.hypot(x, z) * 1.4 + y * .3));
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996 + seed, r = Math.sqrt(i / N) * .22, out = .15 + Math.sqrt(i / N) * .55, dead = rnd(10 + i) < .18, len = (.95 + rnd(20 + i) * .55) * (1 - r * .9);
    const d = nrm82([Math.cos(a) * out, 1, Math.sin(a) * out]);
    blade82(s, { p: [Math.cos(a) * r, 0, Math.sin(a) * r], d, len, w: lite ? .028 : .011, droop: dead ? .5 : .06 + out * .1, seg: lite ? 2 : 3,
      cf: t => dead ? mix82([.56, .46, .3], [.76, .66, .44], t) : t < .12 ? mix82([.5, .44, .26], [.34, .5, .22], t / .12) : t > .9 ? mix82([.44, .58, .26], [.74, .68, .44], (t - .9) * 10) : mix82([.36, .54, .22], [.54, .7, .3], vn82(i, t * 3, 1)), upN: .7 });
    if (!lite && !dead && i % 7 === 0) { const t = .82, p = [Math.cos(a) * r + d[0] * len * t, d[1] * len * t - .06 * len * t * t, Math.sin(a) * r + d[2] * len * t];
      for (let c = 0; c < 5; c++) lump82(s, { x: p[0] + Math.cos(c * 1.25) * .016, y: p[1] + (c % 2) * .018, z: p[2] + Math.sin(c * 1.25) * .016, rx: .011, ry: .016, rz: .011, seg: 4, ring: 2, seed: c, col: (q, n) => mix82(c % 2 ? [.36, .24, .12] : [.48, .32, .16], [.66, .5, .3], Math.max(0, n[1]) * .6) }); }
  }
}
function rushb119(s) {
  for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = Math.sqrt(i / 70) * .1, top = [Math.cos(a) * r * 1.6 + .55, 1.35, Math.sin(a) * r * 1.6];
    blade82(s, { p: [Math.cos(a) * r * 1.4, 0, Math.sin(a) * r * 1.4], d: nrm82(sub119(top, [Math.cos(a) * r * 1.4, 0, Math.sin(a) * r * 1.4])), len: 1.45, w: .011, seg: 3, c0: [.56, .46, .26], c1: [.8, .7, .44], upN: .6 }); }
  for (const h of [.4, .95]) { const c = [.55 * h / 1.35, h, 0], pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.2832; pts.push([c[0] + Math.cos(a) * .135, c[1], c[2] + Math.sin(a) * .135]); } ink119(s, pts, .016, [.36, .22, .12]); }
  tube82(s, [{ p: [.8, 0, -.05], r: .03 }, { p: [.85, 1.5, -.05], r: .025 }], { seg: 5, col: () => [.36, .26, .16] });
}
/* ---------- bracken: fronds rise on bare stalks then bend flat, triangular blades cut three times over, an inked
   rachis down every pinna; russet in the dry season, a fiddlehead uncurling on the young form ---------- */
function brack119(s0, seed, rus, lite, mid, stage) {
  const rnd = k => hash81(Math.floor(seed * 1000) + 43, k, 919), NF = stage == null ? (lite ? 3 : mid ? 3 : 5) : [1, 2, 3, 5, 6][stage] || 3;
  const s = shade119(s0, (x, y, z) => cl119(.6 + y * .45));
  const G0 = rus ? [.5, .27, .11] : [.2, .4, .12], G1 = rus ? [.8, .52, .24] : [.5, .7, .26], ink = rus ? [.2, .09, .04] : [.05, .12, .04];
  for (let f = 0; f < NF; f++) {
    const a = f / NF * 6.2832 + rnd(1) * 2, st = .55 + rnd(10 + f) * .4, base = [Math.cos(a) * .12, 0, Math.sin(a) * .12], knee = [Math.cos(a) * .25, st, Math.sin(a) * .25];
    tube82(s, [{ p: base, r: .012 }, { p: knee, r: .009 }], { seg: 4, col: () => rus ? [.4, .22, .1] : [.36, .32, .14] });
    const dir = nrm82([Math.cos(a), .12, Math.sin(a)]), L = .75 + rnd(20 + f) * .3, side = nrm82(cross82(dir, [0, 1, 0]));
    const rp = t => [knee[0] + dir[0] * L * t, knee[1] + dir[1] * L * t - .22 * L * t * t, knee[2] + dir[2] * L * t];
    const rl = []; for (let i = 0; i <= 6; i++) rl.push(rp(i / 6)); if (!lite) ink119(s, rl, .007, ink); else tube82(s, rl.map(p => ({ p, r: .006 })), { seg: 3, col: () => mix82(G0, ink, .3) });
    const NP = lite ? 5 : mid ? 6 : 11;
    for (let p = 0; p < NP; p++) {
      const t = .06 + p / NP * .88, b = rp(t), pl = L * .42 * Math.pow(1 - t, .8) * (lite ? 1.2 : 1);
      for (const sg of [-1, 1]) {
        const pd = nrm82(add119(mul119(side, sg), add119(mul119(dir, .45), [0, -.12, 0])));
        if (lite) { blade82(s, { p: b, d: pd, len: pl, w: pl * .2, droop: .25, seg: 3, shape: 'leaf', c0: mix82(G0, G1, .3), c1: G1, upN: .7 }); continue; }
        const pe = []; for (let i = 0; i <= 3; i++) pe.push(add119(b, mul119(pd, pl * i / 3))); if (!mid) ink119(s, pe, .004, ink);
        const NQ = mid ? 5 : 12, sd2 = nrm82(cross82(pd, [0, 1, 0])), tint = mix82(G1, rus ? [.85, .6, .3] : [.62, .78, .32], rnd(40 + p) * .35);
        for (let q = 0; q < NQ; q++) { const u = .06 + q / NQ * .9, qb = add119(b, add119(mul119(pd, pl * u), [0, -.08 * pl * u * u, 0])), ql = pl * .34 * (1.05 - u * .75);
          for (const s2 of [-1, 1]) { const jr = hash81(p * 13 + q, s2 + 2, 71); blade82(s, { p: qb, d: nrm82(add119(add119(mul119(sd2, s2), mul119(pd, .45 + jr * .3)), [0, -.05 - jr * .25, 0])), len: ql * (.85 + jr * .3), w: ql * .5, droop: .15, roll: (jr - .5) * 1.4, seg: 2, shape: 'leaf', c0: mix82(G0, ink, .15), c1: mix82(tint, G1, jr), upN: .75 }); } }
      }
    }
  }
  if (!lite && !rus && seed < .4) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, ang = t * 5.5; pts.push({ p: t < .55 ? [.05, t / .55 * .45, 0] : [.05 + Math.sin(ang - 3) * .05 * (1.3 - t), .45 + Math.cos(ang - 3) * .05 * (1.3 - t), 0], r: .012 * (1.1 - t * .5) }); } tube82(s, pts, { seg: 5, col: (p, n, t) => mix82([.32, .4, .16], [.5, .6, .26], t) }); }
}
/* ---------- orchil: grey-green fruticose lichen tufts on a sea-cliff stone, thin forked strands with white fruiting
   dots; the dry kind is near black with white flecks. The dye it gives is purple. ---------- */
function orchil119(s, seed, lite) {
  const rnd = k => hash81(Math.floor(seed * 1000) + 47, k, 1019), dark = seed > .66;
  lump82(s, { x: 0, y: .22, z: 0, rx: .55, ry: .36, rz: .45, seg: lite ? 8 : 12, ring: lite ? 4 : 7, rough: .3, flat: .45, seed: seed * 7, col: stoneCol82(BASALT82[2], seed * 5, .3) });
  const NT = lite ? 10 : 44;
  for (let t = 0; t < NT; t++) {
    const u = rnd(10 + t), v = rnd(20 + t), th = Math.acos(1 - 1.3 * u), ph = v * 6.2832, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
    const p = [n[0] * .52, .22 + n[1] * .34, n[2] * .43], c0 = dark ? [.2, .2, .19] : [.3, .34, .29], c1 = dark ? [.38, .37, .34] : [.46, .5, .43];
    if (lite) { lump82(s, { x: p[0], y: p[1], z: p[2], rx: .07, ry: .05, rz: .07, seg: 5, ring: 3, seed: t, col: () => c1 }); continue; }
    for (let j = 0; j < 9; j++) { const a = j * 2.39996 + t, d = nrm82([n[0] + Math.cos(a) * .7, n[1] * .5 - .1, n[2] + Math.sin(a) * .7]), L = .1 + rnd(30 + t * 7 + j) * .1;
      blade82(s, { p, d, len: L * 1.3, w: .011, droop: .85, seg: 3, c0, c1, upN: .5 }); const q = [p[0] + d[0] * L, p[1] + d[1] * L - .4 * L, p[2] + d[2] * L];
      for (const sg of [-1, 1]) { const d2 = nrm82([d[0] + sg * d[2] * .8, d[1] - .2, d[2] - sg * d[0] * .8]); blade82(s, { p: q, d: d2, len: L * .7, w: .008, droop: .7, seg: 2, c0: c1, c1: dark ? [.46, .46, .44] : [.56, .6, .52] }); }
      if (j % 4 === 0) lump82(s, { x: q[0], y: q[1] - .02, z: q[2], rx: .009, ry: .009, rz: .009, seg: 4, ring: 2, col: () => [.82, .8, .74] }); }
  }
}

/* ---------- colony crops (heir's time): vine on its stake with grapes, olive tree, onion bed, cabbage bed,
   new (Castilian) wheat, sugar cane ---------- */
function vine119(s, seed, lite, stage) {
  const vs = stage == null ? 1 : [0.4, 0.6, 0.8, 1, 1.12][stage] || 1;
  tube82(s, [{ p: [0, 0, 0], r: .03 }, { p: [0, 1.5 * vs, 0], r: .025 }], { seg: 5, col: (p) => jit119([.5, .4, .28], .3, p[0] * 9, p[1] * 9, 1) });
  const tr = []; for (let i = 0; i <= 8; i++) { const t = i / 8; tr.push({ p: [Math.sin(t * 7) * .07, t * 1.3 * vs, Math.cos(t * 5) * .06], r: .04 * (1 - t * .5) }); } tube82(s, tr, { seg: 5, col: (p) => jit119([.36, .24, .16], .3, p[0] * 9, p[1] * 9, 2) });
  for (let i = 0; i < (lite ? 6 : 22); i++) { const a = i * 2.39996 + seed, h = .7 + (i % 6) * .14, p = [Math.cos(a) * .14, h, Math.sin(a) * .14], d = nrm82([Math.cos(a), .4, Math.sin(a)]);
    if (lite) { blade82(s, { p, d, len: .3, w: .14, seg: 1, shape: 'leaf', c0: [.24, .38, .14], c1: [.4, .52, .2] }); continue; }
    leaf119(s, { p, d, len: .22, w: .11, seg: 2, shape: 'oval', cols: 7, c0: [.2, .36, .12], c1: [.38, .54, .2], vein: [.6, .7, .36], ink: [.05, .1, .03], keel: .25, upN: .6 }); }
  for (let g = 0; g < ((stage != null && stage < 2) ? 0 : lite ? 2 : 5); g++) { const a = g * 1.3 + seed, c = [Math.cos(a) * .16, .82 - (g % 2) * .12, Math.sin(a) * .16];
    for (let b = 0; b < (lite ? 3 : 16); b++) { const y = -b * .012, r = .045 * (1 - b / 18); lump82(s, { x: c[0] + Math.cos(b * 2.4) * r, y: c[1] + y - (b % 3) * .015, z: c[2] + Math.sin(b * 2.4) * r, rx: .016, ry: .018, rz: .016, seg: 5, ring: 3, seed: b, col: (q, n) => mix82([.22, .08, .2], [.48, .26, .44], Math.max(0, n[1]) * .7) }); } }
}
function olive119(s0, seed, lite, stage) {
  const s = shade119(s0, (x, y, z) => y > 1.4 ? cl119(.6 + Math.hypot(x, z) * .2) : 1);
  const bark = (p, n, t, a) => { const tw = Math.sin((a || 0) * 3 + p[1] * 6); return mix82([.36, .34, .3], [.56, .54, .5], tw * .5 + .5); };
  const tr = []; for (let i = 0; i <= 6; i++) { const t = i / 6; tr.push({ p: [Math.sin(t * 4 + seed) * .12, t * 1.5, Math.cos(t * 3) * .1], r: .18 * (1 - t * .45) }); } tube82(s, tr, { seg: lite ? 6 : 10, col: bark, rf: (a, t) => 1 + .25 * Math.sin(a * 3 + t * 5) });
  const NB = stage == null ? (lite ? 4 : 7) : [2, 3, 5, 7, 8][stage] || 4;
  for (let i = 0; i < NB; i++) { const a = i * 2.39996 + seed, sc = stage == null ? 1 : [0.45, 0.65, 0.85, 1, 1.15][stage] || 1, b = [0, 1.4 * sc, 0], e = [Math.cos(a) * 1.1 * sc, (2.2 + (i % 3) * .3) * sc, Math.sin(a) * 1.1 * sc]; tube82(s, path119(b, [e[0] * .5, 2 * sc, e[2] * .5], e, 3, .07, .02), { seg: 5, col: bark });
    lump82(s, { x: e[0], y: e[1] + .15, z: e[2], rx: .55, ry: .52, rz: .55, seg: lite ? 6 : 9, ring: lite ? 4 : 6, rough: .55, seed: i, col: (q, n) => { const sp = vn82(q[0] * 12, q[1] * 12, q[2] * 12); return sp > .55 ? mix82([.6, .66, .56], [.76, .8, .7], sp) : mix82([.3, .36, .26], [.46, .52, .4], Math.max(0, n[1]) * .5 + sp * .3); } });
    if (!lite) for (let l = 0; l < 26; l++) { const u = hash81(i, l, 3), v = hash81(i, l, 5), th = Math.acos(1 - 1.5 * u), ph = v * 6.2832, nn = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      leaf119(s, { p: [e[0] + nn[0] * .58, e[1] + .1 + nn[1] * .36, e[2] + nn[2] * .58], d: nrm82([nn[0], nn[1] + .2, nn[2]]), len: .14, w: .022, seg: 2, c0: l % 2 ? [.26, .32, .22] : [.56, .62, .54], c1: l % 2 ? [.4, .46, .32] : [.72, .76, .68], ink: [.08, .1, .07] });
      if (l % 4 === 0) lump82(s, { x: e[0] + nn[0] * .5, y: e[1] + nn[1] * .3, z: e[2] + nn[2] * .5, rx: .02, ry: .026, rz: .02, seg: 5, ring: 3, col: (q, n) => mix82([.12, .1, .1], [.3, .34, .14], Math.max(0, n[1])) }); } }
}
function onion119(s, seed, lite) {
  for (let i = 0; i < (lite ? 6 : 14); i++) { const x = (i % 7 - 3) * .16 + (hash81(i, 1, 3) - .5) * .04, z = (Math.floor(i / 7) - .5) * .28;
    lump82(s, { x, y: .05, z, rx: .055, ry: .05, rz: .055, seg: 6, ring: 4, seed: i, col: (q, n) => mix82([.6, .42, .22], [.86, .72, .48], Math.max(0, n[1]) * .6) });
    for (let l = 0; l < (lite ? 2 : 5); l++) { const a = l * 2.4 + i; blade82(s, { p: [x, .08, z], d: nrm82([Math.cos(a) * .2, 1, Math.sin(a) * .2]), len: .38 + hash81(i, l, 5) * .12, w: .012, droop: .25, seg: 2, c0: [.24, .38, .2], c1: [.46, .58, .4], upN: .6 }); } }
}
function cabbage119(s, seed, lite) {
  for (let i = 0; i < (lite ? 2 : 4); i++) { const x = (i % 2 - .5) * .5, z = (Math.floor(i / 2) - .5) * .5;
    lump82(s, { x, y: .14, z, rx: .14, ry: .13, rz: .14, seg: 8, ring: 5, seed: i, col: (q, n) => mix82([.32, .5, .3], [.52, .68, .42], Math.max(0, n[1]) * .5 + vn82(q[0] * 20, q[1] * 20, q[2] * 20) * .3) });
    for (let l = 0; l < (lite ? 4 : 9); l++) { const a = l * 2.39996 + i; leaf119(s, { p: [x, .06, z], d: nrm82([Math.cos(a), .35 + (l % 3) * .2, Math.sin(a)]), len: .26, w: .13, seg: 2, shape: 'oval', cols: lite ? 5 : 7, c0: [.22, .38, .24], c1: [.36, .52, .32], vein: [.7, .8, .6], ink: [.12, .2, .12], cup: 1, keel: .4, upN: .4 }); } }
}
function wheatc119(s, seed, lite) {
  for (let i = 0; i < (lite ? 14 : 44); i++) { const a = i * 2.39996 + seed, r = Math.sqrt(i / 44) * .4, d = nrm82([Math.cos(a) * .12, 1, Math.sin(a) * .12]), h = 1.0 + hash81(i, 3, 7) * .25, p = [Math.cos(a) * r, 0, Math.sin(a) * r];
    blade82(s, { p, d, len: h, w: .008, seg: 2, droop: .1, c0: [.62, .52, .26], c1: [.84, .72, .38] });
    const tip = [p[0] + d[0] * h, h - .1 * h, p[2] + d[2] * h]; lump82(s, { x: tip[0] + .02, y: tip[1] - .02, z: tip[2], rx: .018, ry: .07, rz: .014, yaw: a, seg: 5, ring: 4, seed: i, col: (q, n) => { const g = Math.sin(q[1] * 160) > 0; return g ? [.78, .62, .3] : [.94, .82, .48]; } });
    if (!lite) for (let w = 0; w < 4; w++) blade82(s, { p: [tip[0], tip[1] + .05 + w * .01, tip[2]], d: nrm82([Math.cos(a + w) * .3, 1, Math.sin(a + w) * .3]), len: .08, w: .002, seg: 1, c0: [.86, .76, .46], c1: [.95, .88, .6] }); }
}
function cane119(s, seed, lite) {
  for (let i = 0; i < (lite ? 5 : 12); i++) { const a = i * 2.39996 + seed, r = Math.sqrt(i / 12) * .25, h = 2.4 + hash81(i, 2, 9) * .8, b = [Math.cos(a) * r, 0, Math.sin(a) * r], tp = [b[0] + Math.cos(a) * .2, h, b[2] + Math.sin(a) * .2];
    const P = []; for (let k = 0; k <= 8; k++) { const t = k / 8; P.push({ p: mix82(b, tp, t), r: .025 }); } tube82(s, P, { seg: 6, col: (p) => { const nd = Math.abs(((p[1] / .28) % 1) - .5) < .04; return nd ? [.36, .3, .16] : mix82([.62, .58, .3], [.48, .58, .3], p[1] / h); } });
    if (!lite) for (let k = 1; k < 8; k++) { const q = mix82(b, tp, k / 8); ring119(s, q, nrm82(sub119(tp, b)), .027, .004, [.3, .24, .12]); }
    for (let l = 0; l < (lite ? 3 : 8); l++) { const az = l * 2.39996 + i, t = .55 + l / 8 * .45, q = mix82(b, tp, t); leaf119(s, { p: q, d: nrm82([Math.cos(az), .7, Math.sin(az)]), len: .9, w: .035, seg: 3, droop: .7, cols: 5, c0: [.24, .4, .18], c1: [.5, .64, .32], vein: [.82, .86, .66], ink: [.06, .12, .05] }); } }
}

/* turn a mesh as it is built: the junipers all lean south-west, away from the north-east trade wind */
function rot119(s, A) { const c = Math.cos(A), n = Math.sin(A); return { V: s.V, v(x, y, z, nx, ny, nz, col) { s.v(c * x + n * z, y, -n * x + c * z, c * nx + n * nz, ny, -n * nx + c * nz, col); } }; }
/* ---------- 2. meshes, their wind, push, flutter and gloss ---------- */
/* push: [metres a walker shoves the top, reach radius, height that bends fully, leaf flutter]; gloss 0..1 */
/* three levels: the full mesh close by, a thinned copy at middle range (small parts dropped in whole runs, the rest
   grown a little so the crown keeps its body), the light mesh far away */
function thin119(V, keep, grow) {
  const out = [], T = V.length / 27, run = 10;
  for (let t0 = 0; t0 < T; t0 += run) {
    let gr = 0, lu = 0, n = 0; for (let t = t0; t < Math.min(T, t0 + run); t++) { const o = t * 27 + 6; gr += V[o + 1] - Math.max(V[o], V[o + 2]); lu += V[o] + V[o + 1] + V[o + 2]; n++; }
    gr /= n; lu /= n * 3; const leaf = gr > .025, ink = lu < .1, small = leaf; if ((leaf && hash81(t0, 7, 119) > keep) || (ink && hash81(t0, 9, 119) > .3)) continue;
    for (let t = t0; t < Math.min(T, t0 + run); t++) { const o = t * 27; if (small) { const cx = (V[o] + V[o + 9] + V[o + 18]) / 3, cy = (V[o + 1] + V[o + 10] + V[o + 19]) / 3, cz = (V[o + 2] + V[o + 11] + V[o + 20]) / 3;
      for (let k = 0; k < 3; k++) { const q = o + k * 9; out.push(cx + (V[q] - cx) * grow, cy + (V[q + 1] - cy) * grow, cz + (V[q + 2] - cz) * grow, V[q + 3], V[q + 4], V[q + 5], V[q + 6], V[q + 7], V[q + 8]); } }
      else for (let k = 0; k < 27; k++) out.push(V[o + k]); }
  }
  return out;
}
function def119(name, build, o, liteBuild) {
  const base = Object.assign({ yaw: true }, o); if (liteBuild === false) delete base.near;
  ib82Def(name, s => build(s, false), Object.assign({}, base, liteBuild === false ? {} : { near: o.near || 30, mid: (o.near || 30) * 1.75 }));
  if (liteBuild !== false) { ib82Def(name + 'L', s => build(s, true), Object.assign({}, base, { near: 0 }));
    ib82Def(name + 'M', s => { const t = sink82('ib'); build(t, false); const V = thin119(t.V, o.keep ?? .32, 1.32); for (let i = 0; i < V.length; i += 9) s.v(V[i], V[i + 1], V[i + 2], V[i + 3], V[i + 4], V[i + 5], [V[i + 6], V[i + 7], V[i + 8]]); }, Object.assign({}, base, { near: 0 })); }
}
for (let v = 0; v < 3; v++) {
  const sd = [.23, .52, .81][v];
  def119('pine82' + v, (s, l) => pine119(s, sd, l), { sway: .3, H: 10, push: [0, 0, 1, .35], gloss: .12, near: 16 });
  def119('drag82' + v, (s, l) => dragon119(s, [.17, .48, .79][v], false, l), { sway: .1, H: 5.5, push: [0, 0, 1, .12], gloss: .3, near: 20 });
  def119('drag82palm' + v, (s, l) => palm119(s, [.2, .5, .8][v], l), { sway: .55, H: 10, push: [0, 0, 1, .7], gloss: .4, near: 22 });
  def119('drag82sab' + v, (s, l) => sabina119(rot119(s, -2.356), [.15, .45, .75][v], l), { sway: .05, H: 4, push: [0, 0, 1, .15], gloss: 0, near: 16, yaw: false });
  def119('drag82laur' + v, (s, l) => laurel119(s, [.18, .5, .82][v], l), { sway: .14, H: 7, push: [0, 0, 1, .45], gloss: .6, near: 16 });
  def119('drag82heath' + v, (s, l) => heath119(s, [.2, .45, .8][v], l), { sway: .2, H: 4.4, push: [.16, 1.5, 3, .55], gloss: 0, near: 14 });
  def119('card119' + v, (s, l) => cardon119(s, [.2, .5, .8][v], l), { sway: .015, H: 2, push: [.03, .9, 2, 0], gloss: .35, near: 13 });
  def119('tab119' + v, (s, l) => tabaiba119(s, [.2, .5, .85][v], l), { sway: .05, H: .9, push: [.22, 1.1, .9, .4], gloss: 0, near: 12 });
  def119('rush119' + v, (s, l) => rush119(s, [.2, .5, .8][v], l), { sway: .12, H: 1.3, push: [.45, .95, 1.3, .3], gloss: .1, near: 12 });
  def119('brack119' + v, (s, l) => brack119(s, [.2, .5, .8][v], false, l), { sway: .1, H: 1.1, push: [.5, 1.05, 1, .5], gloss: 0, near: 10 });
  def119('brackr119' + v, (s, l) => brack119(s, [.25, .55, .85][v], true, l), { sway: .1, H: 1.1, push: [.5, 1.05, 1, .5], gloss: 0, near: 10 });
  def119('orch119' + v, (s, l) => orchil119(s, [.2, .5, .8][v], l), { sway: 0, H: 1, push: [0, 0, 1, .35], gloss: 0, near: 10 });
  def119('olive119' + v, (s, l) => olive119(s, [.2, .5, .8][v], l), { sway: .12, H: 3, push: [0, 0, 1, .4], gloss: .25, near: 14 });
}
ib82Def('dragold82', s => dragon119(s, .62, true, false), { sway: .05, H: 13, yaw: false, push: [0, 0, 1, .1], gloss: .3, near: 75 });
ib82Def('dragold82L', s => dragon119(s, .62, true, true), { sway: .05, H: 13, yaw: false, push: [0, 0, 1, 0], gloss: .3 });
ib82Def('drag82pdate', s => pdate119(s, .4), { sway: .55, H: 10, yaw: true, push: [0, 0, 1, 0], gloss: .5 });
def119('rushb119', (s, l) => rushb119(s), { sway: .02, H: 1.4, push: [.05, .7, 1.4, 0], near: 20 }, false);
def119('vine119', (s, l) => vine119(s, .3, l), { sway: .06, H: 1.5, push: [.08, .7, 1.5, .5], gloss: .2, near: 22 });
def119('onion119', (s, l) => onion119(s, .3, l), { sway: .06, H: .5, push: [.25, .8, .5, .3], near: 20 });
def119('cabb119', (s, l) => cabbage119(s, .3, l), { sway: .02, H: .4, push: [.08, .7, .4, .2], gloss: .35, near: 20 });
def119('wheatc119', (s, l) => wheatc119(s, .3, l), { sway: .2, H: 1.2, push: [.45, .9, 1.2, .3], near: 20 });
def119('cane119', (s, l) => cane119(s, .3, l), { sway: .25, H: 3, push: [.3, 1.1, 3, .5], gloss: .2, near: 24 });
F119.lod = () => { const q = S.quality ?? 1, k = q >= 2 ? 1 : q === 1 ? .75 : .45; for (const n in IB82.M) { const M = IB82.M[n]; if (!M.near || !IB82.M[n + 'L'] || !/119|^pine82|^drag82|^dragold/.test(n)) continue; if (M.near0 === undefined) { M.near0 = M.near; M.mid0 = M.mid || M.near * 1.75; } M.near = Math.max(6, M.near0 * k); M.mid = Math.max(12, M.mid0 * k); } };
/* pick the level by distance (the IB82 wrapper below only knows near and light) */
{ const old = ibAdd; ibAdd = function (mesh, x, y, z) { const M = IB82.M[mesh]; if (M && M.mid && IB82.M[mesh + 'M']) { const d2 = (x - camEx) ** 2 + (z - camEz) ** 2; if (d2 > M.near * M.near) { const a = Array.from(arguments); a[0] = mesh + (d2 > M.mid * M.mid ? 'L' : 'M'); return old.apply(this, a); } } return old.apply(this, arguments); }; }
F119.lod();
/* the old ground fern becomes a small bracken; grass, flowers and shrubs part under your feet too */
ib82Def('fern820', s => brack119(s, .35, false, false, true), { sway: .1, H: .9, push: [.45, .9, .9, .45], gloss: 0 });
for (const k in IB82.M) { const M = IB82.M[k]; if (M.push) continue;
  if (/^tuft82|^flw82/.test(k)) M.push = [.3, .7, .45, .35]; else if (/^shrub82|^broom820/.test(k)) M.push = [.14, 1, .8, .3]; else if (/^edge[gf]116/.test(k)) M.push = [.3, .7, .5, .35]; }
/* shader: one wind field, then leaf flutter on green only, then walkers push, then a soft gloss on the sun side.
   Applied before v116 lights the shader; v116's own strings are left exactly as they were. */
{ const old = mkProg; mkProg = function (vs, fs) {
  if (typeof vs === 'string' && vs.indexOf('varying vec2 vShU;') >= 0 && vs.indexOf('uniform vec4 uSun,uHt;') >= 0 && vs.indexOf('if(uHt.x>0.){vec2 to=') >= 0 && vs.indexOf('uPk9') < 0) {
    vs = vs.replace('uniform vec4 uSun,uHt;', 'uniform vec4 uSun,uHt,uPk9;uniform vec2 uPu9[4];uniform float uGl9;');
    vs = vs.replace('if(uHt.x>0.){vec2 to=', 'float fw9=smoothstep(.01,.06,aCol.g-max(aCol.r*.95,aCol.b*1.02));'
      + 'if(uPk9.w>0.){float ph9=dot(aPos,vec3(3.1,2.3,2.7))+iA.x*.71+iA.z*.37;float am9=uPk9.w*fw9*clamp(h*.6,0.,1.)*.035;wp+=vec3(sin(uTime*5.3+ph9),.45*sin(uTime*7.7+ph9*1.3),cos(uTime*4.6+ph9*.9))*am9;}'
      + 'if(uPk9.x>0.){for(int k9=0;k9<4;k9++){vec2 dp9=wp.xz-uPu9[k9];float dd9=length(dp9);float r9=uPk9.y*max(iB.x,.7);if(dd9<r9){float f9=(r9-dd9)/r9;f9=f9*f9*(3.-2.*f9);float hh9=clamp(q.y/uPk9.z,0.,1.);wp.xz+=dp9/(dd9+.05)*f9*uPk9.x*hh9;wp.y-=f9*uPk9.x*.3*hh9*hh9;}}}'
      + 'if(uHt.x>0.){vec2 to=');
    vs = vs.replace('gl_Position=uVP*vec4(wp,1.);', 'if(uGl9>0.){vec3 sd9=length(uSun.xyz)>.1?normalize(uSun.xyz):normalize(vec3(.5,.7,.35));vec3 hv9=normalize(sd9+normalize(uCam-wp));float sp9=uGl9*fw9*pow(max(dot(n,hv9),0.),18.)*max(dot(n,sd9),0.)*clamp(uSun.w+.3,0.,1.);vC+=vec3(.95,.92,.78)*sp9*.55;}gl_Position=uVP*vec4(wp,1.);');
    F119.patched = true;
  }
  return old.call(this, vs, fs); }; }
F119.loc = null;
{ const old = ib82Mesh; ib82Mesh = function (name) {
  const m = old.apply(this, arguments);
  if (F119.inFlush && IB82.prog && IB82.prog.p) { const p = IB82.prog.p;
    if (!F119.loc || F119.loc.p !== p) F119.loc = { p, pk: gl.getUniformLocation(p, 'uPk9'), pu: gl.getUniformLocation(p, 'uPu9[0]') || gl.getUniformLocation(p, 'uPu9'), gl: gl.getUniformLocation(p, 'uGl9') };
    const L = F119.loc; if (L.pk) { if (!F119.puSet) { F119.puSet = true; if (L.pu) gl.uniform2fv(L.pu, F119.pu); }
      const P = m.push || null, w = F119.wind; gl.uniform4f(L.pk, P ? P[0] : 0, P ? P[1] : 0, P ? P[2] : 1, P && S.motion84 !== false ? P[3] * (.35 + w * .9) : 0); if (L.gl) gl.uniform1f(L.gl, m.gloss || 0); } }
  return m; }; }
{ const old = ib82Flush; ib82Flush = function () {
  F119.inFlush = true; F119.puSet = false; F119.wind = typeof windNow === 'function' ? windNow() : .4;
  try { const a = typeof pushers89 === 'function' ? pushers89() : null; if (a) F119.pu.set(a); else F119.pu.fill(1e5); } catch (_) { F119.pu.fill(1e5); }
  try { return old.apply(this, arguments); } finally { F119.inFlush = false; } }; }

/* ---------- 3. species: two new trees, the whole island planted with island trees ---------- */
Object.assign(TSP, {
  palm119: { n: 'Island Palm', cost: 4, h: [8, 12], bark: [.5, .44, .36], tw: 1.1, sap: .3, ev: 1, pal: [[.18, .36, .16], [.18, .36, .16], [.2, .36, .16], [.2, .34, .17]] },
  sabina119: { n: 'Sabina Juniper', cost: 3, h: [3.5, 6], bark: [.52, .28, .18], tw: .9, sap: .3, ev: 1, pal: [[.22, .3, .2], [.22, .3, .2], [.22, .3, .2], [.22, .3, .2]] }
});
const ISL119 = new Set(['islpine', 'laurel', 'heath', 'dragon', 'dragonold', 'palm119', 'sabina119']);
const EU119 = new Set(['oak', 'birch', 'beech', 'poplar', 'apple', 'willow', 'pine', 'spruce']);
F119.island = () => !!((typeof VALE63 !== 'undefined' && VALE63.made) || (typeof isCreative === 'function' && isCreative())); /* v1.3: Creative is Esmaru too; its wild land grows island plants, not European ones (Jessie) */
F119.hmax = 0;
function relH119(x, z) {
  if (!F119.hmax) { let m = 0; for (let i = 0; i < terrainHeights.length; i += 7) if (terrainHeights[i] > m && terrainHeights[i] < SY) m = terrainHeights[i]; F119.hmax = Math.max(8, m - SEA); }
  const g = groundY(Math.floor(x), Math.floor(z)); return (g - SEA) / F119.hmax;
}
function slope119(x, z) { const ix = Math.floor(x), iz = Math.floor(z), g = groundY(ix, iz); let m = 0; for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) m = Math.max(m, Math.abs(groundY(ix + dx, iz + dz) - g)); return m; }
/* the island's vegetation belts (compass: north is -z, east +x; the trade wind comes from the north-east):
   alt maps the island's height to 0..2000 m; wet is how much the north-east trade wind reaches a spot (the island side
   and the way the slope faces); ravine and ridge from the shape of the ground; coast and cliff from the sea */
function isl119() {
  if (F119.ic) return F119.ic; let sx = 0, sz = 0, n = 0;
  for (let z = 0; z < SZ; z += 4) for (let x = 0; x < SX; x += 4) { const h = terrainHeights[x + z * SX]; if (h > SEA && h < SY) { sx += x; sz += z; n++; } }
  let r = 0; const cx = n ? sx / n : SX / 2, cz = n ? sz / n : SZ / 2; for (let z = 0; z < SZ; z += 8) for (let x = 0; x < SX; x += 8) { const h = terrainHeights[x + z * SX]; if (h > SEA && h < SY) r = Math.max(r, Math.hypot(x - cx, z - cz)); }
  return F119.ic = { cx, cz, r: Math.max(20, r) };
}
function zone119(x, z) {
  const I = isl119(), ix = Math.floor(x), iz = Math.floor(z), g = groundY(ix, iz), h = relH119(x, z);
  const NE = [.7071, -.7071], ox = (x - I.cx) / I.r, oz = (z - I.cz) / I.r, side = ox * NE[0] + oz * NE[1];
  const gx = groundY(ix + 3, iz) - groundY(ix - 3, iz), gz = groundY(ix, iz + 3) - groundY(ix, iz - 3), gl = Math.hypot(gx, gz) || 1;
  const face = gl > .5 ? (-gx / gl) * NE[0] + (-gz / gl) * NE[1] : 0;
  let avg = 0; for (const [dx, dz] of [[5, 0], [-5, 0], [0, 5], [0, -5], [4, 4], [-4, -4], [4, -4], [-4, 4]]) avg += groundY(ix + dx, iz + dz); avg /= 8;
  const wet = cl119(.5 + side * .42 + face * .25 + (vn82(x * .03, 7.7, z * .03) - .5) * .25);
  let sea = 99; for (const [dx, dz] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) { const hh = terrainHeights[clamp(ix + dx, 0, SX - 1) + clamp(iz + dz, 0, SZ - 1) * SX]; if (!(hh > SEA)) sea = 6; }
  return { alt: h * 2000, h, wet, ravine: avg - g > 1.2, ridge: g - avg > 1.1, coast: sea < 99 || h < .04, cliff: (sea < 99 || h < .1) && slope119(x, z) >= 2, g };
}
function islandSp119(tr) {
  const r = hash81(Math.floor(tr.x * 3), Math.floor(tr.z * 3), 1190), Z = zone119(tr.x, tr.z), a = Z.alt, wet = Z.wet > .55, dry = Z.wet < .42;
  if (a > 1950) return r < .5 ? 'islpine' : 'heath';
  if (wet) {
    if (a < 380) return Z.ravine && r < .55 ? 'palm119' : r < .3 ? 'dragon' : r < .62 ? 'sabina119' : r < .8 ? 'palm119' : 'heath';
    if (a < 1250) return Z.ridge ? (r < .75 ? 'heath' : 'laurel') : (r < .66 ? 'laurel' : r < .92 ? 'heath' : 'islpine');
    if (a < 1500) return r < .55 ? 'islpine' : 'heath';
    return 'islpine';
  }
  if (dry) {
    if (a < 500) return Z.ravine && r < .5 ? 'palm119' : r < .35 ? 'sabina119' : r < .55 ? 'dragon' : 'islpine';
    if (a < 850) return r < .3 ? 'sabina119' : r < .45 ? 'dragon' : 'islpine';
    return 'islpine';
  }
  if (a < 450) return Z.ravine && r < .5 ? 'palm119' : r < .35 ? 'dragon' : r < .7 ? 'sabina119' : 'heath';
  if (a < 1100) return r < .4 ? 'heath' : r < .7 ? 'laurel' : 'islpine';
  return r < .85 ? 'islpine' : 'heath';
}
/* where the colony has built, the settlers' trees come back: a ring around their buildings, wider in the heir's time */
F119.anchT = -9; F119.anch = [];
function colonyAnchors119() {
  const now = performance.now() / 1000; if (now - F119.anchT < 2) return F119.anch; F119.anchT = now; const A = [];
  try { for (const l of lots) if (l && (l.state === 'done' || l.state === 'site')) { const W = l.rot & 1 ? l.D : l.W, D = l.rot & 1 ? l.W : l.D; A.push([l.x + W / 2, l.z + D / 2]); } } catch (_) {}
  try { if (town.hall) A.push([town.hall.x + 1, town.hall.z + 1]); } catch (_) {}
  const W = F119.anch; if (W.length === A.length && A.every((a, i) => a[0] === W[i][0] && a[1] === W[i][1])) return W; F119.anch = A; return A;   /* the same list as long as nothing was built: what is worked out from it can be kept */
}
function heir119() { try { return typeof mix118On === 'function' ? mix118On() : idn118Gen() >= 2; } catch (_) { return false; } }
function colonyEU119(tr) {
  const A = colonyAnchors119(); if (!A.length) return false; const heir = heir119(); if (tr.euA === A && tr.euH === heir) return tr.euR; tr.euA = A; tr.euH = heir; return tr.euR = euNear119(tr, A, heir);
}
function euNear119(tr, A, heir) {
  const R = heir ? 46 : 22, R2 = R * R;
  if (hash81(Math.floor(tr.x * 5), Math.floor(tr.z * 5), 1191) > (heir ? .82 : .62)) return false;
  for (const a of A) if ((a[0] - tr.x) ** 2 + (a[1] - tr.z) ** 2 < R2) return true; return false;
}
{ const old = spOf; spOf = function (tr) {
  if (!tr || tr.planted || !F119.island()) return old.apply(this, arguments);
  if (tr.isl119 === undefined) { const sp0 = old.apply(this, arguments);
    tr.eu119 = EU119.has(sp0) ? sp0 : tr.pine ? 'pine' : ['oak', 'beech', 'birch'][Math.floor(((tr.seed || 0) * 3.7 % 1) * 3)];
    tr.isl119 = (sp0 === 'dragonold' || tr.sacred81) && ISL119.has(sp0) ? sp0 : islandSp119(tr); }
  const sp = tr.isl119 !== 'dragonold' && colonyEU119(tr) ? tr.eu119 : tr.isl119; tr.sp = sp; return sp;
}; }
{ const old = treeModel; treeModel = function (sp, h, seed, season) {
  if ((typeof FALL82 !== 'undefined' && FALL82.on) || !IB.ext) return old.apply(this, arguments);
  const v = Math.floor((seed || 0) * 2.999), tint = .94 + ((seed * 7.13) % 1) * .12, one = (n, k) => [[n, 0, 0, 0, k, k, k, tint, tint, tint, 1]];
  if (sp === 'islpine') return one('pine82' + v, h / 10);
  if (sp === 'dragon') return one('drag82' + v, h / 5.2);
  if (sp === 'dragonold') return [['dragold82', 0, 0, 0, 1.45, 1.45, 1.45, 1, 1, 1, 1]];
  if (sp === 'palm119') return one('drag82palm' + v, h / 10.5);
  if (sp === 'sabina119') return one('drag82sab' + v, h / 3.6);
  if (sp === 'laurel') return one('drag82laur' + v, h / 7);
  if (sp === 'heath') return one('drag82heath' + v, h / 4.4);
  return old.apply(this, arguments);
}; }
/* heavy meshes cast with their light versions beyond the near ring */
{ const old = l116Add; l116Add = function (mesh, x, y, z) { const M = typeof IB82 !== 'undefined' && IB82.M[mesh]; if (M && M.near && IB82.M[mesh + 'L']) { const d2 = (x - camEx) ** 2 + (z - camEz) ** 2; if (d2 > 9 * 9) { const a = Array.from(arguments); a[0] = mesh + (d2 < 22 * 22 && IB82.M[mesh + 'M'] ? 'M' : 'L'); return old.apply(this, a); } } return old.apply(this, arguments); }; }

/* ---------- 4. where the small plants grow (the whole island, chosen by height, slope, wet and the sea) ---------- */
const FK119 = { cardon: 'card119', tabaiba: 'tab119', rush: 'rush119', bracken: 'brack119', orchil: 'orch119', palm: 'drag82palm', sabina: 'drag82sab', rushb: 'rushb119',
  vine: 'vine119', olive: 'olive119', onion: 'onion119', cabbage: 'cabb119', wheat: 'wheatc119', cane: 'cane119', pine: 'pine82', laurel: 'drag82laur', heath: 'drag82heath', dragon: 'drag82', old: 'dragold82' };
const VAR119 = { cardon: 3, tabaiba: 3, rush: 3, bracken: 3, orchil: 3, palm: 3, sabina: 3, olive: 3, pine: 3, laurel: 3, heath: 3, dragon: 3 };
function floraPlan119() {
  if (typeof treeCanopies === 'undefined' || !SX) return [];
  const c = typeof valeCentre82 === 'function' ? valeCentre82() : null, key = (typeof SEED !== 'undefined' ? SEED : 0) + ':' + SX + ':' + (c ? Math.round(c.x) + ':' + Math.round(c.z) : 'x') + ':' + treeCanopies.length;
  if (F119.planKey === key && F119.plan) return F119.plan; F119.planKey = key; F119.hmax = 0;
  const r = rng90(Number(String(key).replace(/\D/g, '').slice(0, 9)) || 7), out = [], CELL = 4.5;
  const grid = new Map(), gk = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4);
  for (const t of treeCanopies) { const k = gk(t.x, t.z); (grid.get(k) || grid.set(k, []).get(k)).push(t); }
  const nearTree = (x, z, d) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = grid.get((Math.floor(x / 4) + i) + ',' + (Math.floor(z / 4) + j)); if (L) for (const t of L) if ((t.x - x) ** 2 + (t.z - z) ** 2 < d * d) return true; } return false; };
  const H = (VALE63.structures || []).filter(h => h && !h.removed).map(h => [h.x + (h.style81 ? MID81 + .5 : (h.W || 9) / 2), h.z + (h.style81 ? MID81 + .5 : (h.D || 9) / 2)]);
  const nearHouse = (x, z, d) => { for (const h of H) if ((h[0] - x) ** 2 + (h[1] - z) ** 2 < d * d) return true; try { for (const l of lots) { const W = l.rot & 1 ? l.D : l.W, D = l.rot & 1 ? l.W : l.D; if (x > l.x - 2 && x < l.x + W + 2 && z > l.z - 2 && z < l.z + D + 2) return true; } } catch (_) {} return false; };
  const add = (kind, x, z, s) => { const y = surfY(x, z); if (y === null) return; out.push({ kind, x, y, z, s, rot: kind === 'sabina' ? (r(), 0) : r() * 6.2832, seed: r() * 100, v: Math.floor(r() * (VAR119[kind] || 1)), id: kind + ':' + Math.round(x * 2) + ':' + Math.round(z * 2) }); };
  for (let z0 = 4; z0 < SZ - 4; z0 += CELL) for (let x0 = 4; x0 < SX - 4; x0 += CELL) {
    if (r() > .5) continue;
    const x = x0 + r() * CELL, z = z0 + r() * CELL, ix = Math.floor(x), iz = Math.floor(z);
    if (!natCol(ix, iz) || !(terrainHeights[ix + iz * SX] >= SEA) || nearTree(x, z, 1.8) || nearHouse(x, z, 7)) continue;
    const Z = zone119(x, z), A = Z.alt, roll = r(); let kind = null, n = 1;
    /* sea cliffs: orchil on the rock, cardón where it holds on */
    if (Z.cliff) kind = roll < .6 ? 'orchil' : roll < .85 ? 'cardon' : null;
    /* wet ground: ravine bottoms and the shore */
    else if (Z.ravine && A < 900) { kind = roll < .5 ? 'rush' : roll < .7 ? 'palm' : roll < .85 && Z.wet > .45 ? 'bracken' : 'tabaiba'; if (kind === 'rush') n = 1 + Math.floor(r() * 3); }
    else if (Z.coast) { if (r() < .4) continue; kind = Z.wet > .55 ? (roll < .45 ? 'tabaiba' : roll < .7 ? 'rush' : roll < .85 ? 'cardon' : 'palm') : (roll < .45 ? 'cardon' : roll < .9 ? 'tabaiba' : 'rush'); }
    /* cardonal-tabaibal: up to about 250 m on the windward side, 700 m on the lee */
    else if (A < (Z.wet > .55 ? 250 : Z.wet < .42 ? 700 : 450)) kind = roll < (Z.wet < .42 ? .4 : .22) ? 'cardon' : roll < .8 ? 'tabaiba' : roll < .86 ? 'sabina' : roll < .9 ? 'palm' : null;
    /* thermophilous belt: junipers, dragons, palms in the gullies */
    else if (A < (Z.wet < .42 ? 900 : 500)) kind = roll < .3 ? 'sabina' : roll < .55 ? 'tabaiba' : roll < .62 ? 'palm' : roll < .7 ? 'cardon' : null;
    /* monteverde (wet side): bracken in the clearings */
    else if (Z.wet > .45 && A < 1300) { kind = roll < .6 ? 'bracken' : null; if (kind) n = 2 + Math.floor(r() * 4); }
    /* the pine belt: needle carpet, almost no undergrowth */
    else kind = roll < .08 ? 'bracken' : null;
    if (!kind) continue;
    for (let i = 0; i < n; i++) { const xx = i ? x + (r() - .5) * 3.2 : x, zz = i ? z + (r() - .5) * 3.2 : z; if (i && (!natCol(Math.floor(xx), Math.floor(zz)) || !(terrainHeights[Math.floor(xx) + Math.floor(zz) * SX] >= SEA) || nearTree(xx, zz, 1.4))) continue;
      add(kind, xx, zz, kind === 'palm' ? .85 + r() * .3 : kind === 'sabina' ? .8 + r() * .4 : .75 + r() * .5); }
  }
  /* rush cut and left to dry against a stake by the Originals' houses */
  for (const h of H.slice(0, 8)) { if (r() < .35) continue; const a = r() * 6.2832, d = 5.2 + r() * 1.2, x = h[0] + Math.cos(a) * d, z = h[1] + Math.sin(a) * d; if (natCol(Math.floor(x), Math.floor(z))) add('rushb', x, z, .9 + r() * .2); }
  F119.plan = out; return out;
}
/* colony fields, only in the heir's time: vines, olives, onion and cabbage beds, new wheat, cane on low ground */
function cropPlan119() {
  if (!heir119()) return null; const A = colonyAnchors119(); if (!A.length) return null;
  const key = A.map(a => Math.round(a[0]) + ',' + Math.round(a[1])).join(';'); if (F119.cropKey === key && F119.crops) return F119.crops; F119.cropKey = key;
  const r = rng90(7711 + A.length * 13), out = [], used = [], cx = A.reduce((s, a) => s + a[0], 0) / A.length, cz = A.reduce((s, a) => s + a[1], 0) / A.length;
  const kinds = ['vine', 'wheat', 'olive', 'onion', 'cabbage', 'cane', 'vine', 'wheat'];
  let ki = 0;
  for (const a of A.slice(0, 10)) {
    const kind = kinds[ki % kinds.length]; let placed = false;
    for (let tries = 0; tries < 10 && !placed; tries++) {
      const ang = Math.atan2(a[1] - cz, a[0] - cx) + (r() - .5) * 2, d = 11 + r() * 8, fx = a[0] + Math.cos(ang) * d, fz = a[1] + Math.sin(ang) * d;
      const sp = kind === 'olive' ? 4.5 : kind === 'vine' ? 1.7 : kind === 'cane' ? 1.1 : kind === 'wheat' ? .95 : 1.25, nx = kind === 'olive' ? 3 : 5, nz = kind === 'olive' ? 2 : 4;
      if (used.some(u => Math.hypot(u[0] - fx, u[1] - fz) < 12)) continue;
      const y0 = surfY(fx, fz); if (y0 === null) continue; if (kind === 'cane' && relH119(fx, fz) > .1) continue;
      const cells = []; let ok = true;
      for (let i = 0; i < nx && ok; i++) for (let j = 0; j < nz && ok; j++) { const x = fx + (i - (nx - 1) / 2) * sp, z = fz + (j - (nz - 1) / 2) * sp, y = surfY(x, z);
        if (y === null || Math.abs(y - y0) > 1.3 || !natCol(Math.floor(x), Math.floor(z))) ok = false; else cells.push([x, z, y]); }
      if (!ok) continue; placed = true; used.push([fx, fz]); ki++;
      for (const [x, z, y] of cells) out.push({ kind, x, y, z, s: .9 + r() * .2, rot: kind === 'olive' ? r() * 6.28 : 0, seed: r() * 100, v: Math.floor(r() * 3), id: kind + ':' + Math.round(x * 2) + ':' + Math.round(z * 2), crop: 1 });
    }
  }
  F119.crops = out; return out;
}
/* ---------- 5. drawing ---------- */
const TALL119 = { palm: 12, sabina: 4.5, pine: 11, laurel: 8, heath: 5, dragon: 6, old: 18, olive: 3.5, cane: 3.4, cardon: 3.2, vine: 1.6, wheat: 1.3, rushb: 1.5 };
const SMALL119 = new Set(['bracken', 'orchil', 'rush', 'tabaiba', 'rushb', 'onion', 'cabbage']);
function plantMesh119(f) { const b = FK119[f.kind]; return VAR119[f.kind] ? b + (f.v || 0) : b; }
function bracken119(f) { const season = typeof treeSeason === 'function' ? treeSeason() : 0; return season === 2 || (season === 3 && hash81(Math.floor(f.x), Math.floor(f.z), 3) < .6) || (season === 1 && hash81(Math.floor(f.x), Math.floor(f.z), 5) < .15); }
function gone119(f) { const g = F119.gath[f.id]; return g !== undefined && g > dayCount; }
function drawFlora119() {
  if (IN.on || CAS.on || typeof treeCanopies === 'undefined' || !IB.ext) return;
  const eyes = ownEyes82(), F = floraPlan119(), C = cropPlan119(), now = performance.now() / 1000, R = bmOn ? 100 : (S.dist === 0 ? 50 : S.dist === 1 ? 62 : 76) * (typeof FOG119 !== 'undefined' ? FOG119.k : 1), R2 = R * R, RS = Math.min(R, (S.quality ?? 1) >= 2 ? 44 : 34), RS2 = RS * RS;
  F119.st.drawn = 0;
  const one = f => {
    const dx = f.x - camEx, dz = f.z - camEz, d2 = dx * dx + dz * dz; if (d2 > R2 || (d2 > RS2 && SMALL119.has(f.kind))) return;
    /* codex 120.5: full plant radius clears streets and door approaches. 28 Dec 2026: asked about once a second and only for plants in reach; it was asked for every plant of the island in every picture (docs/PERFORMANCE.md) */
    if (!(f.askAt > now) || f.askV !== worldVer) { f.clear = !!cityPlant1205(f); f.askV = worldVer; f.askAt = now + .9 + Math.abs(f.x * 7.919) % 1 * .6; } if (!f.clear) return;
    if (f.crop && (f.kind === 'onion' || f.kind === 'cabbage' || f.kind === 'wheat') && gone119(f)) return;
    let dress = null; try { if (typeof plFloraDress === 'function') dress = plFloraDress(f); } catch (_) {}
    if (dress && dress.hide) return;
    const scx = dress ? dress.sx : f.s, scy = dress ? dress.sy : f.s, scz = dress ? dress.sz : f.s;
    const Hc = Math.max((TALL119[f.kind] || 1.2) * f.s, scy * ((TALL119[f.kind] || 1.2))); if (!frusSphere(f.x, f.y + Hc * .5, f.z, Hc * .62 + 1)) return; if (!eyes && !bmOn && d2 < (Math.min(Hc, 6) * .32 + (CINE84.on ? 1.7 : .55)) ** 2 && camEy < f.y + Hc + .3 && Hc < 4) return; /* claudeA 119.3: a low plant the follow camera is inside is not drawn. Tall crowns stay, or the camera would erase the tree you are standing under. */
    let mesh = (dress && dress.mesh) || plantMesh119(f); if (!dress && f.kind === 'bracken' && bracken119(f)) mesh = 'brackr119' + (f.v || 0);
    let ox = 0, oz = 0; const sh = F119.shake.get(f.id); if (sh) { const k = (now - sh) / .7; if (k > 1) F119.shake.delete(f.id); else { ox = Math.sin(now * 38) * .06 * (1 - k); oz = Math.cos(now * 31) * .05 * (1 - k); } }
    ibAdd(mesh, f.x + ox, f.y - .03, f.z + oz, f.rot, scx, scy, scz, 1, 1, 1, 1, 0, 1, 0); F119.st.drawn++;
    if (f.kind === 'palm' && !gone119(f) && dx * dx + dz * dz < 40 * 40 && (!dress || dress.mesh === 'palmS3' || dress.mesh === 'palmS4')) ibAdd('drag82pdate', f.x + ox, f.y - .03, f.z + oz, f.rot, scx, scy, scz, 1, 1, 1, 1, 0, 1, 0);
  };
  const safe = f => { try { one(f); } catch (e) { if (!F119.err) { F119.err = String(e && e.message); logErr?.(F119.err, 'flora119 draw'); } } };
  for (const f of F) safe(f); if (C) for (const f of C) safe(f); for (const f of F119.extra || []) safe(f);
  /* dates on the palms that are real trees (same base, scale and turn as the tree itself) */
  for (const t of treeCanopies) { if (t.sp !== 'palm119' || t._fell) continue; const dx = t.x - camEx, dz = t.z - camEz; if (dx * dx + dz * dz > 50 * 50) continue; const tall = treeTall(t); if (!tall || tall < t.h) continue;
    const id = 'tpalm:' + Math.round(t.x * 2) + ':' + Math.round(t.z * 2); if (gone119({ id }) || t._phase !== 'live' || dx * dx + dz * dz > 40 * 40) continue; const k = t._sy || t.h / 10.5; ibAdd('drag82pdate', t.x, t.y, t.z, 0, k, k, k, 1, 1, 1, 1, 0, 1, 0); }
}
/* the island mesh pass flushes inside the tree pass, which runs for the reflection and the main view alike:
   queue the plants there so every view gets them (queued later in the frame, the reflection would take them) */
{ const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); try { drawFlora119(); } catch (e) { logErr?.(e && e.message, 'flora119'); } return r; }; }
/* ---------- 6. shadows: every plant is a caster in the v116 sun map, and the ground map gets shaped stamps ---------- */
{ const old = l116Casters; l116Casters = function (cx, cz) {
  const n0 = old.apply(this, arguments) || 0; let n = 0; if (IN.on || !F119.plan) return n0;
  const R = Math.min(L116.R + 6, 34), R2 = R * R, list = F119.plan.concat(F119.crops || [], F119.extra || []);
  for (const f of list) { const dx = f.x - cx, dz = f.z - cz, d2 = dx * dx + dz * dz; if (d2 > R2 || (SMALL119.has(f.kind) && d2 > 14 * 14)) continue; if (f.crop && gone119(f) && (f.kind === 'onion' || f.kind === 'cabbage' || f.kind === 'wheat')) continue;
    let m = plantMesh119(f); if (f.kind === 'bracken' && bracken119(f)) m = 'brackr119' + (f.v || 0);
    const M = IB82.M[m]; const yaw = M && M.yaw ? hash81(Math.floor(f.x * 4), Math.floor(f.z * 4), 77) * 6.2832 : f.rot;
    l116Add(IB82.M[m + 'L'] ? m + 'L' : m, f.x, f.y - .03, f.z, yaw, f.s, f.s, f.s); n++;
    if (f.kind === 'palm' && !gone119(f)) { l116Add('drag82pdate', f.x, f.y - .03, f.z, yaw, f.s, f.s, f.s); n++; } }
  return n0 + n; }; }
{ const old = shExtra831; shExtra831 = function (B, N, sd, near) {
  old.apply(this, arguments);
  const star = (x, z, h, R, arms, v) => { for (let i = 0; i < arms; i++) { const a = i / arms * 6.2832 + h; for (let t = .25; t <= 1; t += .25) shCast(B, N, x + Math.cos(a) * R * t, z + Math.sin(a) * R * t, .45, .45, h - .5 - t * 1.2, h - t * 1.2, sd, v); } };
  const dapple = (x, z, h, R, k, v, seed) => { for (let i = 0; i < k; i++) { const a = i * 2.39996 + seed, d = R * Math.sqrt((i + .5) / k); shCast(B, N, x + Math.cos(a) * d, z + Math.sin(a) * d, R * .3, R * .3, h * .55, h, sd, v * (.75 + hash81(i, Math.floor(seed * 9), 3) * .35)); } };
  for (const t of treeCanopies) { if (t._fell || !near(t.x, t.z)) continue; const h = treeTall(t); if (!h) continue;
    if (t.sp === 'palm119') { shCast(B, N, t.x, t.z, .4, .4, 0, h * .8, sd, 150); star(t.x, t.z, h * .85, h * .42, 9, 130); }
    else if (t.sp === 'laurel') dapple(t.x, t.z, h, h * .38, 7, 120, t.seed * 10);
    else if (t.sp === 'heath') dapple(t.x, t.z, h, h * .34, 5, 95, t.seed * 10);
    else if (t.sp === 'islpine') dapple(t.x, t.z, h, h * .3, 6, 100, t.seed * 10);
    else if (t.sp === 'sabina119') shCast(B, N, t.x + h * .3, t.z, h * .45, h * .3, h * .3, h, sd, 130);
    else if (t.sp === 'dragon') { const R = h * .45; dapple(t.x, t.z, h, R, 6, 125, t.seed * 10); }
    else if (t.sp === 'dragonold' && !ISL81.cut) { shCast(B, N, t.x, t.z, 1.2, 1.2, 0, 10, sd, 155); dapple(t.x, t.z, 16, 7, 10, 140, 3); } }
  for (const f of F119.plan || []) { if (!near(f.x, f.z)) continue; const s = f.s;
    if (f.kind === 'palm') { shCast(B, N, f.x, f.z, .4 * s, .4 * s, 0, 8 * s, sd, 145); star(f.x, f.z, 9 * s, 4.4 * s, 9, 125); }
    else if (f.kind === 'sabina') shCast(B, N, f.x + 1.2 * s, f.z, 1.7 * s, 1.1 * s, 1, 3.4 * s, sd, 125);
    else if (f.kind === 'cardon') shCast(B, N, f.x, f.z, .9 * s, .9 * s, 0, 2 * s, sd, 115);
    else if (f.kind === 'tabaiba') shCast(B, N, f.x, f.z, .7 * s, .7 * s, 0, .8 * s, sd, 90);
    else if (f.kind === 'rush') shCast(B, N, f.x, f.z, .45 * s, .45 * s, 0, 1.1 * s, sd, 70); }
  for (const f of F119.crops || []) { if (!near(f.x, f.z)) continue; if (f.kind === 'olive') shCast(B, N, f.x, f.z, 1.5, 1.5, 1.5, 2.8, sd, 115); else if (f.kind === 'cane') shCast(B, N, f.x, f.z, .4, .4, 0, 3, sd, 80); }
}; }

/* ---------- 7. gathering ---------- */
defI('dates119', 'Palm Dates', 'food', { food: { hunger: 12, thirst: 3, hp: 1 } });
defI('pinenut119', 'Pine Nuts', 'food', { food: { hunger: 8, thirst: 0, hp: 1 } });
defI('fernroot119', 'Bracken Root', 'food', { food: { hunger: 4, thirst: 0, hp: 0 }, cook: 'fernbread119' });
defI('fernbread119', 'Fern Bread', 'food', { food: { hunger: 20, thirst: 0, hp: 2 } });
defI('tabgum119', 'Tabaiba Gum', 'food', { food: { hunger: 1, thirst: 4, hp: 1 } });
defI('orchil119', 'Orchil Lichen', 'mat'); defI('dragonblood119', "Dragon's Blood", 'mat');
defI('grapes119', 'Grapes', 'food', { food: { hunger: 6, thirst: 8, hp: 0 } }); defI('olives119', 'Olives', 'food', { food: { hunger: 7, thirst: 0, hp: 1 } });
defI('onionc119', 'Onions', 'food', { food: { hunger: 6, thirst: 1, hp: 0 } }); defI('cabbagec119', 'Cabbage', 'food', { food: { hunger: 9, thirst: 3, hp: 0 } });
defI('cane119', 'Sugar Cane', 'food', { food: { hunger: 4, thirst: 6, hp: 0 } });
const GATHER119 = {
  palm: { verb: 'Pick dates', give: [['dates119', 3]], days: 4, msg: 'Orange dates, sticky and sweet. The fronds can be cut for baskets and roofs.', col: [.95, .55, .15] },
  tpalm: { verb: 'Pick dates', give: [['dates119', 3]], days: 4, msg: 'Orange dates, sticky and sweet. The fronds can be cut for baskets and roofs.', col: [.95, .55, .15] },
  tpine: { verb: 'Gather pine nuts', give: [['pinenut119', 2]], days: 3, msg: 'You crack the big cones for their nuts. The fallen needles make bedding and packing.', col: [.55, .36, .2] },
  tdragon: { verb: "Bleed dragon's blood", give: [['dragonblood119', 1]], days: 6, msg: 'A cut in the grey bark weeps red resin: dye, medicine and varnish. The sword leaves give rope fibre.', col: [.6, .05, .04] },
  bracken: { verb: 'Dig bracken root', give: [['fernroot119', 1]], days: 3, msg: 'Bitter black root. Cook it and pound it into fern bread for the lean months.', col: [.4, .3, .15] },
  orchil: { verb: 'Scrape orchil', give: [['orchil119', 1]], days: 5, msg: 'Grey-green lichen from the sea cliff. Steeped, it gives a purple dye worth more than the boat that carries it.', col: [.6, .4, .7] },
  rush: { verb: 'Cut rush', give: [['fiber', 2]], days: 2, msg: 'Sharp rush stems for baskets, mats and cord. Mind the points.', col: [.5, .6, .3] },
  tabaiba: { verb: 'Take tabaiba gum', give: [['tabgum119', 1]], days: 3, msg: 'Sweet tabaiba bleeds milk you can chew like gum. Its cousin the cardón is poison.', col: [.95, .95, .9] },
  vine: { verb: 'Pick grapes', give: [['grapes119', 2]], days: 4, msg: 'Castilian grapes for the colony’s wine.', col: [.4, .15, .35] },
  olive: { verb: 'Pick olives', give: [['olives119', 3]], days: 5, msg: 'Olives for oil and the table, planted by the settlers.', col: [.3, .35, .15] },
  onion: { verb: 'Pull onions', give: [['onionc119', 2]], days: 4, msg: 'The settlers’ onions.', col: [.85, .7, .45] },
  cabbage: { verb: 'Cut cabbage', give: [['cabbagec119', 1]], days: 4, msg: 'The settlers’ cabbages.', col: [.6, .75, .5] },
  wheat: { verb: 'Reap wheat', give: [['wheat', 2]], days: 5, msg: 'The new wheat from Castile, taller than the island barley.', col: [.9, .78, .4] },
  cane: { verb: 'Cut cane', give: [['cane119', 2]], days: 5, msg: 'Sugar cane, the crop that will change the island.', col: [.6, .6, .3] }
};
function findGather119() {
  if (!running || inMenu || paused || bmOn || IN.on || CAS.on || P.dead) return null;
  const fx = -Math.sin(P.yaw || 0), fz = -Math.cos(P.yaw || 0); let best = null, bd = 9;
  const test = (id, kind, x, z, reach, obj) => { const dx = x - P.x, dz = z - P.z, d2 = dx * dx + dz * dz; if (d2 > reach * reach) return; const d = Math.sqrt(d2) || .01; if (d > .8 && (dx * fx + dz * fz) / d < .2) return; if (d2 < bd) { bd = d2; best = { id, kind, x, z, obj }; } };
  for (const f of (F119.plan || []).concat(F119.crops || [], F119.extra || [])) { const G = GATHER119[f.kind]; if (!G || gone119(f)) continue; test(f.id, f.kind, f.x, f.z, (f.kind === 'palm' ? 1.6 : f.kind === 'olive' ? 2.2 : 1.3) * f.s + .9, f); }
  for (const t of treeCanopies) { if (t._fell) continue; const k = t.sp === 'palm119' ? 'tpalm' : t.sp === 'islpine' ? 'tpine' : t.sp === 'dragon' ? 'tdragon' : null; if (!k) continue; if ((t.x - P.x) ** 2 + (t.z - P.z) ** 2 > 9) continue;
    const id = k + ':' + Math.round(t.x * 2) + ':' + Math.round(t.z * 2); if (gone119({ id })) continue; test(id, k, t.x, t.z, 2.2, t); }
  return best;
}
function gather119(g) {
  g = g || F119.near; if (!g) return false; const G = GATHER119[g.kind]; if (!G) return false;
  for (const [id, n] of G.give) giveItem(id, n, true);
  F119.gath[g.id] = dayCount + G.days; F119.shake.set(g.id, performance.now() / 1000); if (g.obj && g.obj.h) g.obj.shake = .6;
  const lbl = G.give.map(([id, n]) => n + ' ' + (ITEMS[id] ? ITEMS[id].label : id)).join(', ');
  toast('flora119', '+' + lbl + '. ' + G.msg, 4200); try { sfx.place(); } catch (_) {}
  const y = surfY(g.x, g.z) ?? P.y; for (let i = 0; i < 10; i++) VX89 && VX89.dust && VX89.dust.push({ x: g.x + (Math.random() - .5) * .6, y: y + .4 + Math.random() * .8, z: g.z + (Math.random() - .5) * .6, a: 0, life: .7, s: .09, vx: (Math.random() - .5) * .8, vz: (Math.random() - .5) * .8 });
  F119.near = null; showBtn119(); return true;
}
function showBtn119() {
  let b = F119.btn; if (!b) { b = F119.btn = document.createElement('button'); b.id = 'gath119'; b.hidden = true; b.onclick = e => { e.preventDefault(); gather119(); }; document.body.appendChild(b);
    const st = document.createElement('style'); st.textContent = '#gath119{position:fixed;z-index:8;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 150px);min-height:44px;padding:8px 16px;border:1px solid #9fb07a;border-radius:12px;background:#1f261ccc;color:#eef0d6;font:700 14px system-ui}body.tv #gath119,body.inside #gath119,body.carrying63 #gath119,body.captive64 #gath119,body.cm117 #gath119{display:none!important}'; document.head.appendChild(st); }
  const g = F119.near; if (g) { const t = GATHER119[g.kind].verb; if (b.textContent !== t) b.textContent = t; b.hidden = false; } else b.hidden = true;
}
{ const old = doUse; doUse = function () { if (!bmOn && !IN.on && !tgtEnt && F119.near && gather119()) return; return old.apply(this, arguments); }; }
/* build the plant meshes a few at a time in the background so walking into a new grove never stalls */
function warm119() {
  if (!F119.warm) F119.warm = Object.keys(IB82.M).filter(n => /119|^pine82|^drag82|^dragold82/.test(n)).sort((a, b) => (/L$/.test(b) ? 2 : /M$/.test(b) ? 1 : 0) - (/L$/.test(a) ? 2 : /M$/.test(a) ? 1 : 0));
  const t0 = performance.now(); while (F119.warm.length && performance.now() - t0 < 12) { const n = F119.warm.shift(); try { if (IB82.M[n] && !IB82.M[n].buf) ib82Mesh(n); } catch (_) {} }
}
function tick119() {
  if (running && IB.ext) try { warm119(); } catch (_) {}
  const now = performance.now() / 1000; if (now - (F119.tickT || 0) < .2) return; F119.tickT = now;
  F119.near = findGather119(); showBtn119();
  /* the cardón: spines and burning milk */
  if (!running || bmOn || IN.on || P.dead || !F119.plan) return;
  for (const f of F119.plan) { if (f.kind !== 'cardon') continue; const d = Math.hypot(f.x - P.x, f.z - P.z); if (d > .62 * f.s + .3) continue;
    if (now - F119.scratchT > 30) { F119.scratchT = now; if ((P.hp || 0) > 3) { P.hp -= 1; PALE_VOICE.plantHit(1); } F119.shake.set(f.id, now); toast('flora119c', 'The cardón’s spines scratch you, and a drop of its milk burns. Keep clear of it.', 3200); } break; }
}
{ const old = iconURL; iconURL = function (id) {
  if (!/119$/.test(id) || !ITEMS[id] || iconCache[id]) return old.apply(this, arguments);
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), px = (a, b, col, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
  const dots = (cols, n) => { for (let i = 0; i < n; i++) px(3 + (i * 5) % 10, 4 + (i * 3) % 8, cols[i % cols.length], 3, 3); };
  if (id === 'dates119') { px(7, 2, '#c08a3a', 1, 5); dots(['#e08a20', '#f0b030', '#c86a18'], 7); }
  else if (id === 'pinenut119') dots(['#c9a46a', '#8a5e34', '#e2c48c'], 8);
  else if (id === 'fernroot119') { for (let i = 0; i < 5; i++) px(3 + i * 2, 4 + (i % 2) * 2, '#3a2a1a', 2, 9); }
  else if (id === 'fernbread119') { px(3, 6, '#8a6a3a', 10, 6); px(4, 5, '#a8844a', 8, 1); px(5, 8, '#5a4426', 6, 1); }
  else if (id === 'tabgum119') { px(5, 5, '#f2f0e4', 6, 6); px(6, 4, '#d8d6c4', 4, 1); }
  else if (id === 'orchil119') { for (let i = 0; i < 6; i++) px(3 + i * 2, 5 + (i % 3), i % 2 ? '#9aa88c' : '#7a3a8a', 1, 7); }
  else if (id === 'dragonblood119') { px(6, 3, '#8a0e0a', 4, 4); px(5, 7, '#a8140e', 6, 5); px(7, 12, '#5a0806', 2, 2); }
  else if (id === 'grapes119') dots(['#4a1a46', '#6a2a62', '#3a1236'], 9);
  else if (id === 'olives119') dots(['#2a2a1e', '#5a6a2a', '#3a3a24'], 7);
  else if (id === 'onionc119') { px(5, 6, '#c8a060', 6, 6); px(7, 2, '#5a8a3a', 2, 4); }
  else if (id === 'cabbagec119') { px(3, 4, '#7aa86a', 10, 9); px(5, 6, '#a8cc90', 6, 5); }
  else if (id === 'cane119') { for (let i = 0; i < 3; i++) px(4 + i * 3, 2, '#a8a050', 2, 12); px(3, 6, '#6a6030', 10, 1); px(3, 10, '#6a6030', 10, 1); }
  return iconCache[id] = c.toDataURL();
}; }
HH.on('extSave:filter', function (d) { d.flora119 = { g: F119.gath }; return d; }, { id: 'claudeA-flora119-save', owner: 'claudeA', order: 1190 });
HH.on('extLoad:filter', function (r, d) { const q = d && d.flora119; F119.gath = q && q.g && typeof q.g === 'object' ? Object.assign({}, q.g) : {}; return r; }, { id: 'claudeA-flora119-load', owner: 'claudeA', order: 1190 });
{ const reset = extReset; extReset = function () { reset.apply(this, arguments); F119.gath = {}; }; }
HH.on('startGame:before', function () { try { F119.lod(); } catch (_) {} F119.plan = null; F119.planKey = ''; F119.ic = null; F119.crops = null; F119.cropKey = ''; F119.hmax = 0; F119.extra = []; F119.shake.clear(); F119.anchT = -9; }, { id: 'claudeA-flora119-reset', owner: 'claudeA', order: 1190 });
HH.on('drawAmbient:before', function () { try { tick119(); } catch (e) { logErr?.(e && e.message, 'flora119 tick'); } }, { id: 'claudeA-flora119-tick', owner: 'claudeA', order: 1190 });
window.FLORA119 = {
  F: F119, plan: () => floraPlan119(), crops: () => cropPlan119(),
  stats() { const k = {}; for (const f of floraPlan119()) k[f.kind] = (k[f.kind] || 0) + 1; const t = {}; for (const tr of treeCanopies) { const s = spOf(tr); t[s] = (t[s] || 0) + 1; }
    const m = {}; for (const n in IB82.M) if (/119|82palm|82sab|82laur|82heath|^pine82|^drag82|dragold/.test(n) && IB82.M[n].buf) m[n] = IB82.M[n].n; return { plants: k, trees: t, crops: (F119.crops || []).length, drawn: F119.st.drawn, verts: m, patched: !!F119.patched }; },
  show(kind, d, v, s) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), x = P.x + fx * (d || 4), z = P.z + fz * (d || 4), y = surfY(x, z) ?? P.y; (F119.extra ||= []).push({ kind, x, y, z, s: s || 1, rot: 0, seed: 1, v: v || 0, id: 'show:' + kind + ':' + (F119.extra.length) }); return F119.extra.length; },
  clear() { F119.extra = []; },
  near: () => F119.near
};
