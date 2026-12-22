/* Tied up, then eaten alive (EAT16, 22 Dec).
   What: the Pale cure is a bearer, eaten whole and alive (med71 feedLiving71; PALEBITE16 closes the bite's course). The
   player can now only do it to someone who is tied up: bound with rope (hold63: med71's "Bind hands · 1 rope", which
   033 makes a hogtie on the ground, or 030's captive ties). Grabbed, carried or held captive without rope is not enough. With them tied, "Consider feeding on X"
   comes into the Y list; med71's warning panel follows, and "Go through with it" plays the act instead of a black screen:
   - you close in and crouch to them; they see it and plead (Castilian, or Keilan: mana "no", "ne ma molo" "don't eat me", nunuli "grandparents", the dead);
   - the bite: a jolt on the pad, a grunt, a little dark spray, and they scream. Anyone in earshot hears it (crime);
   - they thrash against the ropes, weaker and weaker, the pad pulsing like a heart that slows; the view shakes;
   - they go still, the screen goes black, and they are gone: med71 records them consumed alive, and the body is not left.
   The look follows Jessie's reference (six frames, 22 Dec): first person, the hands reaching onto them; "THE CURE" bar
   at the bottom filling with "Feeding…" under it; a Fever bar at the bottom left; "B Stop" at the bottom right; a red
   vignette that creeps in and blurs until the screen is red; then it clears on the empty ground: "Cure complete".
   The Fever bar only drains if they really carry the cure, so the player can see it is not working and stop [G].
   B on the pad stops it at any point before they go still: they live, bitten and tied, and remember it. Witnesses remember what
   they saw, are afraid, and the companions judge it (COMP16). The cure itself, and its toast, stay with PALEBITE16.
   Why: Jessie, 22 Dec: "you have to kill them to eat them. You can't just like interact and eat them", then "you have to
   eat them alive", then "Make it so that you have to tie them up and then you could eat them."
   Research: [S] Jessie (above); [S] canon: med71 ("The only cure is a person, eaten alive, before you turn", the act
   kept out of sight), KEILAN72 (mana, nunuli, nuvetan) and the Language Brief v1.1 (pp. 11-13). [G] the beats, the timings, the lines and the poses. There is no
   real-world source for this; it is written with care and kept short, and the black screen hides the rest.
   Cost: nothing unless the act runs; then one state object, scalars, no allocation per frame. Owner claudeA. */
const EAT16 = (() => {
  const ST = { screams: 0, src: null, sg: null, cues: null, ci: 0, ts: 0, x: 0, lastScream: '', audioErr: null, on: false, e: null, uid: -1, t: 0, ph: '', yaw0: 0, px: 0, pz: 0, hp0: 0, keilan: false, said: 0, bit: false, amp: 0, done: 0, stopped: 0, eaten: 0, hintTie: false, hintStop: false, err: null, last: null };
  const CLOSE = .8, BITE = 1.3, THRASH = 5, STILL = 6.2, DARK = 8.6, CLEAR = 1.2, END = DARK + 3; /* the red clears in CLEAR s, then the last line holds */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const err = (x, w) => { if (!ST.err) ST.err = w + ': ' + String(x && x.stack || x); };
  // The HUD (Jessie's reference): built once, reused; only style values change while it runs.
  const H = { el: null, wash: null, vig: null, bar: null, sub: null, fev: null, fevWrap: null, key: null, blur: 0 };
  function hud() {
    if (H.el) return H.el;
    const d = document.createElement('div'); d.id = 'eat16';
    d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;display:none;font-family:inherit;touch-action:none;user-select:none';
    d.innerHTML = '<div data-k="vig" style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 30%,rgba(110,8,8,.95) 100%);opacity:0"></div>'
      + '<div data-k="wash" style="position:absolute;inset:0;background:#4a0707;opacity:0"></div>'
      + '<div style="position:absolute;left:50%;bottom:6%;transform:translateX(-50%);width:min(36vw,340px);text-align:center;color:#eadfcb;text-shadow:0 1px 3px #000">'
      + '<div style="letter-spacing:.22em;font-size:13px;margin-bottom:6px">THE CURE</div>'
      + '<div style="height:9px;border:1px solid rgba(234,223,203,.75);border-radius:2px;padding:1px;background:rgba(0,0,0,.45)"><div data-k="bar" style="height:100%;width:0;background:linear-gradient(90deg,#7a0f0f,#c3271f)"></div></div>'
      + '<div data-k="sub" style="font-style:italic;font-size:13px;margin-top:6px;min-height:16px"></div></div>'
      + '<div data-k="fevWrap" style="position:absolute;left:2.2%;bottom:6%;width:min(12vw,110px);color:#eadfcb;font-size:12px;text-shadow:0 1px 3px #000">Fever'
      + '<div style="height:5px;margin-top:3px;border:1px solid rgba(234,223,203,.6);background:rgba(0,0,0,.45)"><div data-k="fev" style="height:100%;width:100%;background:#b3261e"></div></div></div>'
      + '<div style="position:absolute;right:2.4%;bottom:6%;color:#eadfcb;font-size:13px;text-shadow:0 1px 3px #000;display:flex;align-items:center;gap:7px">'
      + '<span data-k="key" style="display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;border:1.5px solid #d9443a;color:#d9443a;font-size:11px;font-weight:700">B</span>Stop</div>';
    (document.body || document.documentElement).appendChild(d);
    // While it plays, the screen holds only what the reference shows: the compass, the Fever bar, THE CURE and B Stop.
    // The core rings (#hud119), the Bloodied notice (#hyg108) and the gather and plant prompts come back when it ends
    // (QA runs 13 and 14, 22 Dec).
    // The button hints, the quest card, the minimap and the hotbar step aside (played 22 Dec: "Interact Y / Focus LT"
    // ran into "B Stop" and the Fever bar sat on the minimap).
    const st = document.createElement('style');
    st.textContent = 'body.eat16on #padHints,body.eat16on #pr70,body.eat16on #hud119,body.eat16on #hyg108,body.eat16on #gath119,body.eat16on #plantTip,body.eat16on #cbPrompt,body.eat16on #obj837,body.eat16on #qg837,body.eat16on #mm111,body.eat16on [id*=minimap],'
      + 'body.eat16on [class*=minimap],body.eat16on #hotbar,body.eat16on #goals,body.eat16on #stats,body.eat16on #topbtns{visibility:hidden!important}';
    (document.head || document.documentElement).appendChild(st);
    const q = k => d.querySelector('[data-k="' + k + '"]');
    H.el = d; H.wash = q('wash'); H.vig = q('vig'); H.bar = q('bar'); H.sub = q('sub'); H.fev = q('fev'); H.fevWrap = q('fevWrap'); H.key = q('key');
    return d;
  }
  // A blur on the game canvas near the end, never on phones (CLAUDE.md: no expensive post-processing there).
  const phone = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (_) { return false; } })();
  function blur(px) { if (phone) return; px = Math.round(px * 2) / 2; if (px === H.blur) return; H.blur = px; try { const c = document.querySelector('canvas'); if (c) c.style.filter = px > 0 ? 'blur(' + px + 'px)' : ''; } catch (_) {} }
  function show(p, red, wash, text, fever) {
    try {
      hud(); if (!H.on) { H.on = 1; document.body.classList.add('eat16on'); } H.el.style.display = 'block'; H.bar.style.width = (p * 100).toFixed(1) + '%'; H.vig.style.opacity = red.toFixed(3); H.wash.style.opacity = wash.toFixed(3);
      if (H.sub.textContent !== text) H.sub.textContent = text;
      if (fever == null) H.fevWrap.style.display = 'none'; else { H.fevWrap.style.display = 'block'; H.fev.style.width = (fever * 100).toFixed(1) + '%'; }
    } catch (_) {}
  }
  function hide() { blur(0); try { if (H.el) H.el.style.display = 'none'; if (H.on) { H.on = 0; document.body.classList.remove('eat16on'); } } catch (_) {} }
  const fade = o => { if (!o) hide(); };
  const tied = e => !!(e && e.hold63 && !e.dead && !e.carried63 && e.v && e.type === 'villager' && (e.v.age ?? 30) >= 18);
  const infected = () => { try { const q = med71().people[id71(P)]; return !!(q && q.alive && q.course && (q.course.stage === 'incubating' || q.course.stage === 'symptoms')); } catch (_) { return false; } };
  const say = (e, t, ms) => { ST.own = 1; try { npcSay(e, t, ms || 2200); } catch (_) {} ST.own = 0; };
  const LINES = {
    // No family the victim may not have (Jessie, 22 Dec: most have no children; calling for a mother was odd). The Keilan
    // call the dead home through the nunuli, the grandparents (the hearth prayer, Language Brief p. 12); "Ne ma molo"
    // follows "Nen esen ma hula" (p. 11); "Si tamoki ma nuveon" is their worst curse (p. 13). docs/EAT16-VOICE-LINES.md.
    plead: [['What are you doing? Why are you looking at me like that?', 'No. No, no, no—'], ['Veste… ne ma molo.', 'Mana. Mana. Mana—']],
    scream: [['¡Socorro! ¡Que alguien me ayude!', 'NO— GOD, NO—'], ['NUVETAN! NUVETAN!', 'NUNULI! NUNULI!']],
    fade: [['please…', '…'], ['…nunuli… keilasa aiko…', '…']],
    seen: [['God in heaven— they’re EATING them!', 'Run— RUN! Get the watch!'], ['Nuvetan! NUVETAN!', 'Nuvetan—']]
  };
  const pick = (k, i) => LINES[k][ST.keilan ? 1 : 0][i | 0];
  // Jessie's recorded screams (audio/voice/eat16/, made in ElevenLabs; 22 Dec: "Here's a male scream for getting eaten
  // alive"; later "Here's the woman scream"). One plays at the bite, from the one being eaten; B cuts it off. Loaded when
  // an act starts, played through the game's own mix (master), so the volume setting and mute apply.
  // - Man 01 (2 s) has no words, so it serves any man. Man 02 (15.2 s; Jessie's prompt: screaming, distressed, then
  //   sobbing "Remus! Temes talo, remus!", an exhale, crying screams) and the woman's (7.6 s; screaming in agony, gasping
  //   "Ne remus", shrieking, high-pitched) are in Keilan, so only a Keilan man or woman gets them; "Remus! Temes talo,
  //   remus!" (help! someone, help!) and "Ne remus!" (help me!) are the game's own cries (050 PLEAS). Anyone else has the
  //   captions only. Takes in one pool take turns.
  // - g: the clip's level, so all peak alike (01 peaks at -5.7 dB, the other two near 0). cues: captions on the clip's own
  //   clock, matching what is said in it (timed from the waveform against Jessie's prompts), in place of the written lines.
  // - The struggle lasts as long as the take (up to 12 s more): Jessie's takes show how long the agony runs, and a
  //   shorter act cut the words off. The voice weakens a little with the body and is gone once they go still [G].
  const SCREAMS = { m: ['eat_m_scream_01', 'eat_m_scream_02'], f: ['eat_f_scream_01'] }, sbuf = {};
  const CLIP = { eat_m_scream_01: { g: .85 },
    eat_m_scream_02: { g: .47, keilan: 1, cues: [[0, 'AAAAAH!'], [4.9, 'REMUS!'], [6.9, 'TEMES TALO, REMUS!'], [11.2, 'AAAHHH!']] },
    eat_f_scream_01: { g: .5, keilan: 1, cues: [[0, 'AAAAAH!'], [2.85, 'NE REMUS!'], [4.85, 'AAAHHH!']] } };
  const sexOfE = e => { try { return sexOf(e); } catch (_) { return e && e.v && e.v.sex === 'f' ? 'f' : 'm'; } };
  function loadScreams(sex) {
    try { if (typeof audioInit === 'function') audioInit(); } catch (_) {}
    if (typeof AC === 'undefined' || !AC) return;
    for (const k of SCREAMS[sex] || []) if (sbuf[k] === undefined && (!CLIP[k].keilan || ST.keilan)) {
      sbuf[k] = null;
      fetch('audio/voice/eat16/' + k + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
        .then(b => AC.decodeAudioData(b)).then(x => { sbuf[k] = x; }).catch(x => { sbuf[k] = false; ST.audioErr = k + ' ' + x.message; });
    }
  }
  function scream(e) {
    try {
      const pool = (SCREAMS[sexOfE(e)] || []).filter(k => !CLIP[k].keilan || ST.keilan), k = pool[(ST.screams++) % (pool.length || 1)], b = k && sbuf[k];
      if (!b || typeof AC === 'undefined' || !AC || typeof master === 'undefined' || !master) return false;
      const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = b; g.gain.value = CLIP[k].g;
      src.connect(g); g.connect(master); src.onended = () => { try { src.disconnect(); g.disconnect(); } catch (_) {} if (ST.src === src) { ST.src = null; ST.sg = null; } };
      src.start(); ST.src = src; ST.sg = g; ST.lastScream = k; ST.cues = CLIP[k].cues || null; ST.ci = 0; ST.ts = ST.t;
      ST.x = clamp(ST.t + (b.duration || 0) - THRASH, 0, 12); return true;
    } catch (_) { return false; }
  }
  function hush() { const s = ST.src; ST.src = null; ST.sg = null; ST.cues = null; if (s) try { s.stop(); } catch (_) {} }
  // The voice follows the body: full at the bite, weaker as the struggle weakens, gone as they go still (one AudioParam
  // write a frame while a clip plays; nothing allocated).
  function voice(e, vol) {
    if (ST.sg) { const v = CLIP[ST.lastScream].g * vol; ST.sg.gain.value = v; if (v <= .001) hush(); }
    const c = ST.cues; if (!c) return;
    while (ST.ci < c.length && ST.t - ST.ts >= c[ST.ci][0]) { say(e, c[ST.ci][1], 2400); ST.ci++; }
  }
  // Only someone tied up can be eaten. med71's own offer (held, captive or grappled) is replaced by this one.
  function victimNear() {
    const t = typeof tgtEnt !== 'undefined' ? tgtEnt : null;
    if (tied(t) && t !== P && Math.hypot(t.x - P.x, t.z - P.z) < 2.6) return t;
    let best = null, bd = 2.6;
    for (const e of ents) { if (e === P || !tied(e)) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } }
    return best;
  }
  HH.on('actionsFor:filter', function (a) {
    try {
      for (let i = a.length - 1; i >= 0; i--) if (a[i] && typeof a[i].n === 'string' && a[i].n.startsWith('Consider feeding on ')) a.splice(i, 1);
      if (ST.on || (typeof bmOn !== 'undefined' && bmOn) || (typeof IN !== 'undefined' && IN.on) || (typeof FAM !== 'undefined' && FAM.age < 18)) return a;
      const e = victimNear(); if (e) a.push({ n: 'Consider feeding on ' + e.v.name, ic: '', fn: () => feedingChoice71(e) });
    } catch (x) { err(x, 'acts'); }
    return a;
  }, { id: 'eat16/acts', owner: 'claudeA', order: 99440 });
  // The choice itself: med71's warning, then the act. Untied, there is no choice to make.
  const choice0 = typeof feedingChoice71 === 'function' ? feedingChoice71 : null;
  if (choice0) feedingChoice71 = function (victim, corpse) {
    if (corpse) return choice0.apply(this, arguments);
    try {
      if (!tied(victim)) { toast('feeding71', 'They would have to be tied up first.', 3200); return false; }
      const name = identity71(victim).name;
      return panel70('A terrible choice', '<p>' + htmlText67(name + ' is tied and cannot get away. Taking them alive will kill them, and it will not be quick. No one here can promise that it will cure you.') + '</p><p>Leaving makes no choice.</p>',
        [['feedConfirm71', 'Go through with it', () => { closePanel(); start(victim); }], ['feedLeave71', 'Leave them', closePanel]]);
    } catch (x) { err(x, 'choice'); return false; }
  };
  function start(e) { ST.ties = null;
    if (ST.on || !tied(e) || P.dead) return false;
    let carries = false; try { carries = bearers71(id71(e)).length > 0; } catch (_) {}
    Object.assign(ST, { on: true, e, uid: (e.v.dna && e.v.dna.uid) ?? -1, t: 0, ph: 'close', yaw0: P.yaw, px: P.x, pz: P.z, hp0: P.hp, keilan: !!e.v.native63, said: 0, bit: false,
      sick: infected(), carries, end: '', cues: null, ci: 0, ts: 0, x: 0 });
    try { hud(); H.key.textContent = typeof PAD !== 'undefined' && PAD.on ? bn(1) : 'B'; } catch (_) {}
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1; ST.px = e.x + dx / d * .55; ST.pz = e.z + dz / d * .55;
    say(e, pick('plead', 0), 2600); loadScreams(sexOfE(e));
    try { if (!ST.hintStop) { ST.hintStop = true; toast('eat16', (typeof PAD !== 'undefined' && PAD.on ? bn(1) : 'Back') + ' stops it, until they go still.', 4000); } } catch (_) {}
    return true;
  }
  function stop(why) {
    const e = ST.e; ST.on = false; ST.ph = ''; ST.e = null; fade(0); hush();
    if (!e || e.dead) return;
    if (ST.bit) {
      ST.stopped++; e.hp = Math.max(1, e.hp - 6);
      try { remember68(e, 'eat16-bitten', 'Tied up, and the newcomer bit into me. They meant to eat me. They stopped.', playerDNA().uid); bumpFeel(e, 'fear', 80, 'eaten'); } catch (_) {}
      try { toast('eat16', 'You stop. ' + e.v.name + ' is still alive.', 3200); } catch (_) {}
    }
    ST.last = why;
  }
  function eaten() {
    const e = ST.e, name = e.v.name, x = e.x, z = e.z, W = (typeof witnessesAt === 'function' ? witnessesAt(x, z) : []) || [];
    // med71 needs them held: they are tied (hold63). It records the death as "consumed alive", and the cure if they carried it.
    const ev = feedLiving71(P, e);
    if (!ev) { stop('refused'); return; }
    ST.eaten++; ST.done = performance.now(); ST.end = ST.sick && ST.carries && !infected() ? 'Cure complete' : ST.sick ? 'They carried nothing' : '';
    // Eaten whole: no body is left to find or bury.
    try { for (let i = props.length - 1; i >= 0; i--) { const p = props[i]; if (p && p.tid === 'body' && p.victim === name && Math.hypot(p.cx - x, p.cz - z) < 4) removeProp(p, false); } } catch (x2) { err(x2, 'body'); }
    try { if (W.length) crime('murder', x, z, null); } catch (_) {}
    for (const w of W) { if (w === e || !w.v) continue; try { remember68(w, 'eat16', 'Saw the newcomer eat ' + name + ' alive.', playerDNA().uid); bumpFeel(w, 'fear', 60, 'eaten'); } catch (_) {} }
    try { if (typeof COMP16 !== 'undefined') COMP16.deed('eatalive', 'You ate ' + name + ' alive.', { where: { x: P.x, y: P.y, z: P.z }, why: 'you ate a person alive' }); } catch (_) {}
    // The cure's own words come from PALEBITE16. Without it:
    setTimeout(() => { try { if (ST.sick && infected()) toast('eat16', 'Morning comes, and the fever is still in you. Whatever ' + name + ' was, they carried nothing.', 6500); } catch (_) {} }, 1800);
  }
  function step(dt) {
    const e = ST.e;
    if (!e || e.dead && ST.t < STILL + ST.x || !e.hold63 && ST.t < STILL + ST.x || P.dead) { stop('lost'); return; }
    if (P.hp < ST.hp0 - 5) { stop('hurt'); return; }
    ST.t += dt; const t = ST.t;
    // B stops it, until they go still.
    try { if (t < STILL + ST.x && BODYPAD16.raw[1]) { stop('B'); return; } } catch (_) {}
    P.vx = P.vz = 0;
    const u = clamp(t / CLOSE, 0, 1); P.x += (ST.px - P.x) * Math.min(1, dt * 6); P.z += (ST.pz - P.z) * Math.min(1, dt * 6);
    // the throat: a hogtied person (033) lies on their side on the ground
    // Once they are eaten the ropes are gone with them (played 22 Dec: e.hold63 is null in the dark phase), so the
    // last known ties are kept for the end of the act.
    const hh = e.hold63 || ST.ties || (ST.ties = {}); if (e.hold63) ST.ties = e.hold63;
    const low = !!hh.hog118, dx = e.x - P.x, dz = e.z - P.z, ny = (e.y || P.y) + (low ? .3 : e.v.sitting || hh.feet ? .75 : 1.3);
    let amp = 0;
    if (t < CLOSE) ST.ph = 'close';
    else if (t < BITE) { if (ST.ph !== 'bite') { ST.ph = 'bite'; ST.bit = true;
        try { CBS.grunt(); } catch (_) {} try { if (typeof PAD !== 'undefined' && PAD.on) rumble(1, .9, 380); } catch (_) {}
        try { burstCol(e.x, ny + .05, e.z, [.32, .03, .03], 7, 1.2); } catch (_) {}
        if (!scream(e) || !ST.cues) say(e, pick('scream', 0), 2400); else voice(e, 1);
        try { crime('assault', e.x, e.z, e); } catch (_) {}
        try { const W = witnessesAt(e.x, e.z) || []; const w = W.find(o => o !== e && o.v); if (w) setTimeout(() => say(w, LINES.seen[w.v.native63 ? 1 : 0][0], 3000), 700); } catch (_) {} }
      amp = 1; }
    else if (t < THRASH + ST.x) { ST.ph = 'thrash'; const k = (t - BITE) / (THRASH + ST.x - BITE); amp = 1 - .85 * k;
      if (ST.cues || ST.ci) voice(e, .55 + .45 * amp);   // a recording with its own words: its captions, not the written ones
      else { if (ST.sg) voice(e, .55 + .45 * amp);
        if (ST.said < 1 && k > .25) { ST.said = 1; say(e, pick('scream', 1), 2200); }
        if (ST.said < 2 && k > .75) { ST.said = 2; say(e, pick('fade', 0), 2000); } }
      // a heartbeat on the pad that slows and weakens
      try { const beat = .55 + 1.1 * k, ph = (t - BITE) % beat; if (ph < dt && typeof PAD !== 'undefined' && PAD.on) rumble(.6 * amp, .4 * amp, 120); } catch (_) {} }
    else if (t < STILL + ST.x) { ST.ph = 'still'; if (ST.sg) voice(e, .55 * clamp(1 - (t - THRASH - ST.x) / .9, 0, 1)); }
    else if (t < DARK + ST.x) { if (ST.ph !== 'dark') { ST.ph = 'dark'; eaten(); if (!ST.on) return; } }
    else if (t < END + ST.x) ST.ph = 'after';
    else { ST.on = false; ST.ph = ''; ST.e = null; hide(); return; }
    // the view: toward their throat, shaking with them
    if (ST.ph !== 'dark' && ST.ph !== 'after') {
      const sh = amp * (Math.sin(t * 31) * .02 + Math.sin(t * 17.3) * .015);
      P.yaw = Math.atan2(-dx, -dz) + sh; P.pitch = Math.atan2(ny - (P.y + P.eye), Math.hypot(dx, dz) || .3) * (.4 + .6 * u) + sh * .7;
    }
    ST.amp = amp;
    // The HUD and the red: the bar fills from the bite to the stillness; the red creeps in, blurs, then takes the screen.
    const p = clamp((t - CLOSE) / (STILL + ST.x - CLOSE), 0, 1), fever = ST.sick ? (ST.carries ? 1 - p : 1) : null;
    if (ST.ph === 'dark' || ST.ph === 'after') {
      const k = ST.ph === 'dark' ? 1 : clamp(1 - (t - DARK - ST.x) / CLEAR, 0, 1);
      show(1, k, .92 * k, ST.end || ' ', ST.sick ? (ST.end === 'Cure complete' ? 0 : 1) : null); blur(5 * k);
    } else {
      show(p, clamp(p * 1.15, 0, 1) * .9, ST.ph === 'still' ? .9 * clamp((t - THRASH - ST.x) / (STILL - THRASH), 0, 1) : .12 * p, t < CLOSE ? ' ' : 'Feeding…', fever);
      blur(p > .55 ? 6 * (p - .55) / .45 : 0);
    }
  }
  /* the bodies: the eater crouched in close; the tied one thrashing, then slack. Added on top of their own poses. */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!ST.on || !dn || !A || !A.legs || !A.T1 || !A.H1 || ST.ph === 'dark' || ST.ph === 'after') return;
    const t = ST.t, s = Math.sin(t * 13), c = Math.cos(t * 9.7), amp = ST.amp || 0;
    if (o && o.player63 && (o.armsOnly63 || o.viewmodel63)) { /* first person: both hands reach down and press on them */
      if (o.carry63) return; const u = clamp(t / CLOSE, 0, 1), press = ST.ph === 'thrash' ? .06 * amp * s : 0;
      A.la = 1.05 * u + (A.la || 0) * (1 - u); A.ra = 1.1 * u + (A.ra || 0) * (1 - u); A.lf = .35 * u + (A.lf || 0) * (1 - u) + press; A.rf = .3 * u + (A.rf || 0) * (1 - u) - press;
      A.lz = .22 * u + (A.lz || 0) * (1 - u); A.rz = -.22 * u + (A.rz || 0) * (1 - u); return; }
    if (o && o.player63) { const u = clamp(t / CLOSE, 0, 1);
      const low = !!(ST.e && ST.e.hold63 && ST.e.hold63.hog118), dip = low ? .38 : .15; /* down on one knee to someone on the ground */
      if (A.P0 && D && D.legLen) A.P0[0] = D.legLen * (1 - dip * u); A.T1[0] = (low ? -.8 : -.55) * u; A.H1[0] = -.25 * u; A.la = 1.2; A.ra = 1.25; A.lf = 1.1; A.rf = 1; A.lz = .15; A.rz = -.15;
      A.legs[0] = (low ? 1.1 : .6) * u; A.legs[1] = (low ? -1.7 : -1) * u; A.legs[2] = (low ? .7 : .5) * u; A.legs[3] = (low ? -1.4 : -.9) * u; return; }
    if (dn.uid !== ST.uid || (o && o.corpse63)) return;
    if (ST.ph === 'close') { A.T1[0] += .2 * clamp(t / CLOSE, 0, 1); A.H1[0] += .15; return; } /* leaning away */
    if (ST.ph === 'still') { const k = clamp((t - THRASH - ST.x) / (STILL - THRASH), 0, 1); A.T1[0] -= .35 * k; A.H1[0] -= .7 * k; return; } /* slack, the head down */
    A.T1[0] += .28 * amp * s; A.T1[1] = (A.T1[1] || 0) + .22 * amp * c; A.H1[0] += .4 * amp * Math.sin(t * 11); if (A.H1.length > 1) A.H1[1] = (A.H1[1] || 0) + .3 * amp * c;
    A.legs[0] += .35 * amp * s; A.legs[2] -= .35 * amp * s; A.legs[1] -= .3 * amp * Math.abs(c); A.legs[3] -= .3 * amp * Math.abs(s);
  }, { id: 'eat16/pose', owner: 'claudeA', order: 99441 });
  HH.on('tick:filter', function (r, dt) {
    try {
      if (!ST.on) {
        // once: an infected player who grabs someone learns what it takes
        if (!ST.hintTie && CB.grap && CB.grap.type === 'hold' && CB.grap.e && CB.grap.e.v && infected()) { ST.hintTie = true; toast('eat16', 'To eat them alive, they must be tied up first.', 4500); }
        return r;
      }
      if (!running || paused || inMenu) return r;
      step(Math.min(dt || 0, .05));
    } catch (x) { err(x, 'tick'); ST.on = false; hide(); }
    return r;
  }, { id: 'eat16/tick', owner: 'claudeA', order: 99442 });
  // Both hands are on them in the reference, so whatever was in hand is not drawn or swung while it plays. held() is
  // the one place the viewmodel and the fight ask what is in hand (000); wrapped, not edited.
  if (typeof held === 'function') { const oldHeld = held; held = function () { return ST.on ? null : oldHeld.apply(this, arguments); }; }
  // Only the act's own lines while it plays (pad run, 22 Dec: a passer-by's "Your goat was in my cabbages!" captioned
  // over the bite). Everyone else's chatter waits; the victim's cries and the witness's shout come from here.
  if (typeof npcSay === 'function') { const oldSay = npcSay; npcSay = function () { if (ST.on && !ST.own) return; return oldSay.apply(this, arguments); }; }
  HH.on('startGame:before', function () { ST.on = false; ST.e = null; hide(); }, { id: 'eat16/reset', owner: 'claudeA', order: 99443 });
  try { if (typeof COMP16 !== 'undefined' && COMP16.BASE) COMP16.BASE.eatalive = -30; } catch (_) {}
  return { ST, start, stop, tied, victimNear, state: () => ({ on: ST.on, ph: ST.ph, t: +ST.t.toFixed(2), eaten: ST.eaten, stopped: ST.stopped, last: ST.last, end: ST.end, carries: ST.carries, err: ST.err, scream: ST.lastScream, screams: ST.screams, cue: ST.ci, x: +ST.x.toFixed(2), vol: ST.sg ? +ST.sg.gain.value.toFixed(3) : 0, audioErr: ST.audioErr }) };
})();
window.EAT16 = EAT16;
