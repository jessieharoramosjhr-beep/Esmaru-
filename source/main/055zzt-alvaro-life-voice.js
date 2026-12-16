/* ALVARO_LIFE16: what Álvaro says while you play him, outside a fight's taunts (owner claude1).
   Jessie's recordings (Dec 16), from her table of "lines Álvaro would naturally say while you're controlling him":
     petting an animal       [unexpectedly gentle] «Ven aquí, pequeño.»
     waking up exhausted     [groggy, irritated]   «No he dormido una mierda.»
     entering a dark cave    [uneasy]              «No veo un carajo.»
     an enemy blocks         [aggressive]          «¡Quedaos quieto, cabrón!»
     falling from a height   [panicked]            «¡Ah, coño!»
     drinking water          [relieved]            «Ah… mucho mejor.»
     discovering a corpse    [disturbed]           «¿Pero qué mierda…?»
     an unexplained noise    [alert]               «¿Qué coño ha sido eso?»
     escaping combat         [breathless]          «Por poco…»
   Each comes from the real system, never a timer:
     - pet: the Pet choice of any animal (the action menu, 054d / 027);
     - woke: the end of a real sleep (finishSleep65, 011) that was short (under four hours) or broken off early;
     - dark: the first moments under natural rock with no light in hand and no light where he stands (the lava tubes,
       055zzr, and every other cave); once per going in;
     - blocked: his blow is blocked or parried by a person (the combat hit event, fireCombatHit102);
     - fall: in the air over a drop that will hurt him but not kill him (a drop that kills is the scared scream, 055zzo);
     - drink: drinking (drink, 001) when he was thirsty;
     - corpse: a body (ROT16's bodies, 055zzf) close and in front of him, the first time he sees it, not one he has just
       killed in a fight;
     - noise: a Pale One stalking or watching him from behind in the dark, unseen, now and then disturbs a stone or the
       gravel underfoot; the sound plays where it stands, and he hears it. Other systems call ALVARO_LIFE16.heard(x, y, z)
       for their own unexplained sounds (the caves' falling stones, step 2 of docs/CAVES-PLAN.md);
     - escape: he was in a fight, was hurt, and got away from a foe still alive and still after him.
   Thorns, plants and scratches (Jessie's six lines): the cardón's spines and milk (036) and every plant hurt of the
   coast-hazard rules (055zg: spiny rush, a young palm's spines, cutting a cardón, tajinaste, tabaiba sap) play one of the six
   in place of the plain hurt grunt, from all six, never the same twice running.
   One voice (PALE_VOICE, 055zjv): never two lines at once, the same volume, mute and subtitles. Only when the player is
   Álvaro (the founder); his heir or a Pale player has other voices. Rests per line keep them rare enough to mean something.
   Nothing is saved. */
const ALVARO_LIFE16 = (() => {
  const L = (file, es, en, rest) => ({ file, es, en, gain: .95, rest });
  const VO = {
    lifePet:     L('alvaro_pet_01',     'Ven aquí, pequeño.',          'Come here, little one.', 60),
    lifeWoke:    L('alvaro_woke_01',    'No he dormido una mierda.',   'I haven’t slept for shit.', 30),
    lifeDark:    L('alvaro_dark_01',    'No veo un carajo.',           'I can’t see a damned thing.', 45),
    lifeBlocked: L('alvaro_blocked_01', '¡Quedaos quieto, cabrón!',    'Hold still, you bastard!', 14),
    lifeFall:    L('alvaro_fall_01',    '¡Ah, coño!',                  'Ah, fuck!', 6),
    lifeDrink:   L('alvaro_drink_01',   'Ah… mucho mejor.',            'Ah… much better.', 90),
    lifeCorpse:  L('alvaro_corpse_01',  '¿Pero qué mierda…?',          'What the hell…?', 40),
    lifeNoise:   L('alvaro_noise_01',   '¿Qué coño ha sido eso?',      'What the fuck was that?', 60),
    lifeEscape:  L('alvaro_escape_01',  'Por poco…',                   'That was close…', 30),
    /* thorns, plants and scratches (Jessie, 16 Dec): every plant hurt draws from all six, never the same twice running */
    thornMadre:  L('alvaro_thorn_madre_01',  '¡La madre que lo parió!',                           'Damn the mother that bore it!', 6),
    thornIsland: L('alvaro_thorn_island_01', '¡Hasta las plantas de esta isla me quieren matar!', 'Even the plants on this island want me dead!', 6),
    thornPlant:  L('alvaro_thorn_plant_01',  'Maldita planta.',                                   'Damned plant.', 6),
    thornCry:    L('alvaro_thorn_cry_01',    '¡Ahhh! ¡Hijo de puta!',                             'Ahhh! Son of a bitch!', 6),
    thornSpines: L('alvaro_thorn_spines_01', 'Malditas espinas.',                                 'Damned thorns.', 6),
    thornHiss:   L('alvaro_thorn_hiss_01',   '¡Sss… ah!',                                         '(a sharp hiss through his teeth)', 6),
  };
  const THORN = ['thornMadre', 'thornIsland', 'thornPlant', 'thornCry', 'thornSpines', 'thornHiss'];
  const api = { on: true, VO, said: {}, last: '', seenBodies: new Set(), fight: null, dark: { in: false, t: 0, out: 0, armed: true }, noiseNext: 0, fallSaid: false, hits: {}, gt: 0 };
  const hit = k => { api.hits[k] = (api.hits[k] || 0) + 1; };
  const now = () => performance.now() / 1000;
  function register() { if (typeof PALE_VOICE === 'undefined' || !PALE_VOICE.LINES) return false; for (const k in VO) if (!PALE_VOICE.LINES[k]) PALE_VOICE.LINES[k] = VO[k]; return true; }
  register();
  const founder = () => { try { return !!(FAM.dna && (FAM.dna.castId === 'pc.founder' || FAM.castId112 === 'pc.founder')); } catch (_) { return false; } };
  const palePlayer = () => { try { return typeof isPalePlayer71 === 'function' && isPalePlayer71(); } catch (_) { return false; } };
  const ok = () => { try { return api.on && running && !P.dead && !inMenu && !paused && founder() && !palePlayer(); } catch (_) { return false; } };
  function say(key, why) { if (!ok()) return false; register(); let r = false; try { r = !!PALE_VOICE.say(key, why); } catch (_) {} if (r) { api.said[key] = (api.said[key] || 0) + 1; api.last = key; hit(key); } return r; }
  api.say = say;
  /* a line due a moment after its cause (a menu may be open): said in the watch once play resumes, dropped after 20 s of play */
  const Q = { key: '', why: '', at: 0 };
  function later(key, why, delay) { Q.key = key; Q.why = why; Q.at = api.gt + delay / 1000; }   /* game time: a pause holds it */
  function runQueue() { if (!Q.key || api.gt < Q.at) return; if (api.gt - Q.at > 20) { Q.key = ''; return; } if (ok() && say(Q.key, Q.why)) Q.key = ''; }

  /* ---------- thorns: the cardón's spines and burning milk (036's scratch), and the palm's frond spines when picking dates.
     The plant line takes the place of the plain hurt grunt (055zjv), which would otherwise answer the lost health.
     Weights by what happened; a line he has not said yet is four times as likely, so all six come up early in play;
     the angry «even the plants…» is the one for a second hurt from a plant within five minutes (not twice in two). ---------- */
  const thorn = { last: '', hist: [], heard: {} };
  api.thorn = thorn;
  const W = { scratch: { thornMadre: 3, thornPlant: 3, thornSpines: 3, thornHiss: 3, thornCry: 1, thornIsland: .6 },
              stab:    { thornCry: 4, thornHiss: 2, thornMadre: 2, thornPlant: 1, thornSpines: 1, thornIsland: .6 },
              again:   { thornIsland: 6, thornMadre: 1, thornPlant: 1, thornSpines: 1, thornCry: 1, thornHiss: 1 } };
  function plantHurt(kind, what) { const t = now(); while (thorn.hist.length && t - thorn.hist[0] > 300) thorn.hist.shift(); thorn.hist.push(t);
    const w = W[thorn.hist.length >= 2 && t - (thorn.islandT || -1e9) > 120 ? 'again' : kind] || W.scratch, un = k => thorn.heard[k] ? 1 : 4; let sum = 0;
    for (const k of THORN) if (k !== thorn.last) sum += w[k] * un(k);
    let r = Math.random() * sum, key = THORN[0]; for (const k of THORN) { if (k === thorn.last) continue; r -= w[k] * un(k); if (r <= 0) { key = k; break; } }
    try { PALE_VOICE.hurt.hp = +P.hp || 0; PALE_VOICE.hurt.open = false; } catch (_) {}   /* the plant's hurt is this line, not the plain grunt: taken out of the watcher's count */
    try { PALE_VOICE.hurt.quietUntil = Math.max(PALE_VOICE.hurt.quietUntil || 0, (typeof PALE_VOICE.now === 'function' ? PALE_VOICE.now() : t) + 3); } catch (_) {}
    thorn.t = t; if (say(key, 'plant ' + what)) { thorn.last = key; if (key === 'thornIsland') thorn.islandT = t; thorn.heard[key] = (thorn.heard[key] || 0) + 1; return key; } return ''; }
  api.plantHurt = plantHurt;
  /* the cardón's milk and a sting keep burning a little after the line (055zg's burn); that is the same hurt, not a new one */
  /* the cardón's milk keeps burning after the scratch (055zg: burnStep takes a whole point of health at a time for some 20 s),
     and a sting the same; each point was answered by the plain «¡Ah, mierda!». While a plant burn or sting is on him, a
     light hurt is the plant: no grunt, and now and then (not within 12 s of the last) one of the thorn lines */
  { const gr = PALE_VOICE.grade; if (typeof gr === 'function') PALE_VOICE.grade = function (took, left) {
      try { let plant = now() - (thorn.t || -1e9) < 8; try { if (typeof HZ !== 'undefined' && (HZ.burn > 0 || HZ.sting > 0)) plant = true; } catch (_) {}
        if (took < 3 && plant) { if (now() - (thorn.t || -1e9) > 12 && Math.random() < .5) Promise.resolve().then(() => plantHurt('scratch', 'milk burns')); return 'plantBurn'; } } catch (_) {}   /* no such line: the grunt stays quiet */
      return gr.apply(this, arguments); }; }
  if (typeof tick119 === 'function') { const old = tick119; tick119 = function () { const s0 = F119.scratchT; const r = old.apply(this, arguments); try { if (F119.scratchT !== s0) plantHurt('scratch', 'cardon'); } catch (_) {} return r; }; }
  /* every other plant that hurts him, by the coast-hazard rules (055zg, CoastHazards.plantHit): the spiny rush on wet
     ground, a young palm's spines (pushing through or picking), cutting a cardón (its milk), the tajinaste's itch, a
     tabaiba branch's sap. The rules return the hurt and 055zg applies it straight after, so the line follows in a
     microtask, once the health has gone. The cardón's bump is the scratch above (036), not counted twice. Darnel is
     poison, not a plant hurt. The small ones (rush, itch, sap) speak at most once in 20 s, and not every time. */
  if (typeof C113 !== 'undefined' && C113 && typeof C113.plantHit === 'function') { const old = C113.plantHit; C113.plantHit = function (kind, how) { const e = old.apply(this, arguments);
      try { if (e && how !== 'bump' && kind !== 'darnel' && (e.hp > 0 || e.prick || e.itch || e.sting || e.burn)) { const big = kind === 'cardon' || kind === 'palm';
          if (big || (now() - (thorn.minorT || -1e9) > 20 && Math.random() < .6)) { if (!big) thorn.minorT = now(); Promise.resolve().then(() => plantHurt(big ? 'stab' : 'scratch', kind + ' ' + how)); } } } catch (_) {}
      return e; }; }

  /* ---------- pet: wrap every Pet choice the action menu offers ---------- */
  /* wraps the finished list (actionsFor itself), so every Pet choice is caught whichever module added it and in what order */
  function wrapPets(o) { try { if (Array.isArray(o)) for (const it of o) { if (!it || it._life16 || typeof it.n !== 'string' || !/^(Pet|Stroke)\b/.test(it.n) || typeof it.fn !== 'function') continue; const f = it.fn; it.fn = function () { const r = f.apply(this, arguments); later('lifePet', 'pet', 500); return r; }; it._life16 = 1; } } catch (_) {} return o; }
  { const old = actionsFor; actionsFor = function () { return wrapPets(old.apply(this, arguments)); }; }

  /* ---------- woke: a short or broken sleep ---------- */
  { const old = finishSleep65; finishSleep65 = function (reason) { const was = SLEEP65.phase === 'running', kind = SLEEP65.kind; const r = old.apply(this, arguments);
      try { const s = SLEEP65.last; if (was && kind !== 'wait' && s && s.kind !== 'wait' && s.hours >= .25 && (s.hours < 4 || (reason && s.hours < 6))) later('lifeWoke', 'woke ' + s.hours.toFixed(1) + 'h', 1400); } catch (_) {}
      return r; }; }

  /* ---------- drink: when he was thirsty ---------- */
  { const old = drink; drink = function () { const t0 = +P.thirst; const r = old.apply(this, arguments); try { if (t0 < 55 && +P.thirst > t0) later('lifeDrink', 'drink ' + Math.round(t0), 700); } catch (_) {} return r; }; }

  /* ---------- blocked: his blow blocked or parried by a person ---------- */
  { const old = fireCombatHit102; fireCombatHit102 = function (a, v, x) {
      /* said before the hit is passed on, so the taunt the same hit may start (055zzo) does not take the voice first */
      try { let person = false; try { person = ALVARO_COMBAT_VOICE.isPerson(v) || ALVARO_COMBAT_VOICE.isPale(v); } catch (_) { person = v && v.type === 'villager'; }
        if (a === P && x && x.blocked && v && person && !v.dead && Math.random() < .65 && say('lifeBlocked', x.parried ? 'parried' : 'blocked')) api.blockedT = now(); } catch (_) {}
      return old.apply(this, arguments); }; }

  /* ---------- the watch, four times a second: dark, falls, bodies, a noise behind him, getting away ---------- */
  const isLight = () => { try { const h = typeof held === 'function' ? held() : null; return !!(h && /torch|lantern/.test(h.id || '')) && !(typeof TORCH16 !== 'undefined' && TORCH16.dark()); } catch (_) { return false; } };
  const isNat = b => b && typeof NATB !== 'undefined' && NATB.has(b);
  function underRock() { const x = Math.floor(P.x), y = Math.floor(P.y + 1.5), z = Math.floor(P.z); if (x < 0 || z < 0 || x >= SX || z >= SZ || y < 0 || y >= SY || IN.on) return false;
    const top = topOpq[x + z * SX]; if (!(top > y + 1)) return false;
    { const h = world[IDX(x, y, z)], f = world[IDX(x, Math.max(0, y - 1), z)]; if ((h !== AIR && h !== WATER) || (f !== AIR && f !== WATER)) return false; }   /* in open space, not caught in a wall */
    let rock = 0; for (let k = y + 1; k <= Math.min(SY - 1, y + 16); k++) if (isNat(world[IDX(x, k, z)]) && ++rock >= 2) return true; return false; }   /* a tall chamber's dome can be ten blocks up */
  function darkHere() { const x = Math.floor(P.x), y = Math.floor(P.y + 1.5), z = Math.floor(P.z); try { if (sunFrac(x, y, z) > .15) return false; } catch (_) {} try { if (typeof litAt === 'function' && litAt(x, y, z)) return false; } catch (_) {} return !isLight(); }
  function watchDark(dt) { const D = api.dark, inside = underRock() && darkHere();
    if (inside) { D.t += dt; D.out = 0; if (!D.in && D.t > 1.2) { if (!D.armed || D.t > 12) D.in = true; else if (say('lifeDark', 'dark')) { D.in = true; D.armed = false; } } }   /* another line speaking: tried again while he stays in the dark */
    else { D.t = 0; D.out += dt; if (D.out > 2) D.in = false; if (D.out > 25) D.armed = true; } }
  function watchFall() { if (P.onGround || P.inWater || P.flying) { api.fallSaid = false; return; } if (api.fallSaid || !(P.vy < -6.5) || mode !== 'survival') return;
    try { if (riding()) return; } catch (_) {}
    let g = null; try { g = surfaceY(P.x, P.z); } catch (_) {} if (!Number.isFinite(g) || P.y - g < 2.5) return; try { if (waterAt(P.x, g + .5, P.z)) return; } catch (_) {}
    let dmg = 0; try { dmg = landingDamage1145(P.vy, P.y - g); } catch (_) {} if (!(dmg > 0)) return; if (dmg >= P.hp - 6) return;   /* a fall that kills is 055zzo's scream */
    api.fallSaid = true; say('lifeFall', 'fall ' + Math.round(dmg)); }
  const front = (x, z) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); return (dx * fx + dz * fz) / d; };
  function watchBodies() { if (api.fight && api.gt - api.fight.t < 30) return;
    for (const p of props) { if (p.tid !== 'body' || p.living63 || api.seenBodies.has(p.id)) continue; const d = Math.hypot(p.cx - P.x, p.cz - P.z); if (d > 7 || d < .3) continue;
      if (Math.abs((p.cy ?? P.y) - P.y) > 3 || front(p.cx, p.cz) < .55) continue; api.seenBodies.add(p.id); say('lifeCorpse', 'body ' + (p.victim || p.id)); return; } }
  function heard(x, y, z, what) { if (!ok()) return false; const d = Math.hypot(x - P.x, z - P.z); if (d < 3 || d > 28) return false; if (front(x, z) > .3) return false;   /* he would see it */
    later('lifeNoise', 'heard ' + (what || '') + ' ' + d.toFixed(0), 700 + Math.random() * 500); return true; }
  api.heard = heard;
  function watchNoise() { const t = now(); if (t < api.noiseNext) return; let night = false; try { night = !!(L116.st && L116.st.s < .2); } catch (_) {}
    if (!night && !underRock()) return;
    for (const e of ents) { if (e.dead || e.hidden || !(e.watch || e.creep || e.sm === 'watch')) continue; let pale = false; try { pale = ALVARO_COMBAT_VOICE.isPale(e); } catch (_) { pale = e.type === 'husk'; } if (!pale) continue;
      const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < 6 || d > 18 || front(e.x, e.z) > -.15) continue;
      if (Math.random() > .25) { api.noiseNext = t + 20; return; }
      try { effect112(Math.random() < .5 ? 'hitStone' : 'stepGravel', { level: .55 }, e); } catch (_) {}
      api.noiseNext = t + 150 + Math.random() * 120; heard(e.x, e.y, e.z, 'pale'); return; }
    api.noiseNext = t + 6; }
  function watchFight() { const t = api.gt; let foe = null;   /* game seconds: a slow frame must not end a chase */
    try { const c = (CB.lock && !CB.lock.dead && CB.lock) || (CB.engaged && !CB.engaged.dead && CB.engaged) || null; if (c && Math.hypot(c.x - P.x, c.z - P.z) < 6) foe = c; } catch (_) {}
    if (!foe) for (const e of ents) { if (e.dead || e.hidden) continue; if (!(e.raid || e.hostile || e.sm === 'attack' || e.state === 'hunt')) continue; if (Math.hypot(e.x - P.x, e.z - P.z) < 5) { foe = e; break; } }
    const F = api.fight;
    if (foe) { if (!F || F.e !== foe) api.fight = { e: foe, t, hp: +P.hp, hurt: false, away: 0 }; else { F.t = t; if (+P.hp < F.hp - 4) F.hurt = true; F.away = 0; } return; }
    if (!F) return; if (F.e.dead || F.e._dyT !== undefined || t - F.t > 40) { api.fight = null; return; }
    if (+P.hp < F.hp - 4) F.hurt = true; const d = Math.hypot(F.e.x - P.x, F.e.z - P.z);
    if (d > 16) { F.away += .25; if (F.away >= 3) { const hurt = F.hurt; api.fight = null; if (hurt) say('lifeEscape', 'escaped ' + d.toFixed(0)); } } else F.away = 0; }
  let acc = 0;
  HH.on('tick:after', function (dt) { const d = Math.min(.25, +dt || .016); acc += d; api.gt += d; if (acc < .25) return; const step = acc; acc = 0;
    try { if (!running || P.dead || !founder()) return; runQueue();
      watchFall(); watchDark(step); watchFight(); watchBodies(); watchNoise(); } catch (e) { api.err = String(e && e.message || e); } }, { id: 'life16-watch', owner: 'claude1' });
  api.darkWhy = () => { const x = Math.floor(P.x), y = Math.floor(P.y + 1.5), z = Math.floor(P.z); let sun = -1, lit = null; try { sun = sunFrac(x, y, z); } catch (_) {} try { lit = litAt(x, y, z); } catch (_) {} return { under: underRock(), dark: darkHere(), light: isLight(), sun, lit, top: topOpq[x + z * SX], y }; };
  window.__life16 = () => ({ on: api.on, said: api.said, last: api.last, dark: api.dark, fight: api.fight ? { away: api.fight.away, hurt: api.fight.hurt } : null, seen: api.seenBodies.size, err: api.err || '', hits: api.hits, thorn: { last: thorn.last, heard: thorn.heard } });
  return api;
})();
