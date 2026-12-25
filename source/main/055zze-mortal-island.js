/* MORTAL16 — the mortal island: one body model for everyone, and know-how that decides who lives.
   Why: Esmaru is not light-hearted. People die of the weather and the land when they don't know how to read them, as in
   the conquest-era Canaries: Castilians who didn't know the ravines died in them (Acentejo, 1494), and newcomers died of
   cold, heat and thirst that islanders knew to avoid. This module gives every villager (crew, family, settlers, Keilan)
   the same body: core warmth, wetness and thirst, driven by the WEB16 weather at their own place.
   Research (docs/CANARY-YEAR.md, "Dying"):
   - hypothermia: shivering, then the "umbles" (stumbles, mumbles, fumbles, grumbles), the shivering stops, then
     paradoxical undressing and terminal burrowing; death below ~26-28 C core [S: NCBI NBK545239, NCOAE];
   - wet clothing and wind multiply heat loss (wind chill, conduction through wet wool) [S: NCBI];
   - heat exhaustion (weakness, sweat, cramps) turns into heat stroke, where confusion is the sign; organ failure past
     ~41-42 C [S: Cleveland Clinic];
   - the Keilan knew the land; the newcomer did not [G from S: Acentejo accounts];
   - the Guanche wore the tamarco, a goatskin garment [S: Guanche dress, see docs/CANARY-YEAR.md].
   Shown in play (stages slow and stop people, rescue at a fire or with a cloak or water), in animation (pose layers:
   shiver, arms wrapped, hunch, stumble, sit, curl; heat: slow, head down, sit in shade), in dialogue (lines per stage,
   Keilan warnings in their own language), and in the record (death cause, witnesses, the lesson learned).
   Cost: one pass over the villagers each real second, no allocations in the pass. */
const MORTAL16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ghs = () => (S.dayLen || 10) * 60 / 24; /* real seconds per game hour */
  /* ---------- know-how: per danger, 0..1 ---------- */
  const KH = ['cold', 'heat', 'flood', 'sea', 'cliff', 'fire', 'beasts', 'food'];
  const ROLE_KH = { pathfinder: { cold: .7, flood: .7, cliff: .75 }, healer: { heat: .6, cold: .5, food: .6 }, roadman: { cold: .55, flood: .55, cliff: .5 },
    'keeper of the hearth': { cold: .65, fire: .6 }, host: { food: .55 } };
  function kh(e) {
    const v = e.v; if (v.kh16) return v.kh16;
    const o = {}, native = !!v.native63, role = typeof FIFTEEN72 !== 'undefined' && FIFTEEN72[v.name] && FIFTEEN72[v.name].role;
    const age = v.age ?? 30, born = v.born16 || (age < 12 && !native);
    for (const k of KH) o[k] = native ? .85 : born ? .45 : .2;
    if (role && ROLE_KH[role]) Object.assign(o, ROLE_KH[role]);
    if (age < 9) for (const k of KH) o[k] = Math.min(o[k], .25); /* small children don't read danger */
    return (v.kh16 = o);
  }
  function learn(e, k, amt, why) {
    if (!e || !e.v) return; const o = kh(e), was = o[k]; o[k] = clamp(was + amt, 0, 1);
    if (o[k] - was > .05 && why && typeof remember68 === 'function') try { remember68(e, 'lesson16', why) } catch (_) {}
  }
  /* ---------- the body ---------- */
  const fresh = () => ({ core: 37, wet: 0, thirst: 0, stage: '', st: 0, down: 0, warmT: 0, said: '', saidT: -99, shelter: 0, sweat: 0 });
  function body(e) { const v = e.v; return v.m16 || (v.m16 = fresh()); }
  /* stages, in order of severity: the number is the drawn strength */
  const COLD = [[35, 'cold'], [32.5, 'umbles'], [29.5, 'severe']], HEAT = [[38.3, 'hot'], [39.6, 'heatstroke'], [41, 'collapse']];
  function stageOf(b) {
    if (b.core <= 29.5) return 'severe'; if (b.core <= 32.5) return 'umbles'; if (b.core <= 35) return 'cold';
    if (b.core >= 41) return 'collapse'; if (b.core >= 39.6) return 'heatstroke'; if (b.core >= 38.3 || b.thirst > .8) return 'hot';
    return '';
  }
  /* warm places, refreshed every few seconds (not per frame) */
  let warm = [], warmT = 0;
  function warmList() { const t = performance.now(); if (t - warmT < 4000) return warm; warmT = t; warm = props.filter(p => p.t && (p.t.warm || p.tid === 'hearth' || p.tid === 'campfire' || p.tid === 'hall')); return warm; }
  /* FIRE16 (055zzk) keeps the one list of lit fires: placed campfires, burning houses and field fires, lit or not */
  function fireHeat(x, z) { if (typeof window !== 'undefined' && window.FIRE16) return window.FIRE16.heatAt(x, z); let h = 0; const L = warmList(); for (let i = 0; i < L.length; i++) { const p = L[i], d = Math.hypot(p.cx - x, p.cz - z); if (d < 6) h = Math.max(h, 14 * (1 - d / 6)); } return h; }
  function sheltered(e) {
    const v = e.v; if (v.inside || v.sleeping || e.hidden) return 1;
    try { if (typeof sunFrac === 'function' && sunFrac(Math.floor(e.x), e.y + 1.2, Math.floor(e.z)) === 0) return .8; /* integer cells: a fractional index reads as "roofed" */ } catch (_) {}
    return 0;
  }
  /* the weather at a person: air temperature, rain, wind and sun, from WEB16 where it is built */
  const AT = { t: 18, rain: 0, wind: .4, sun: 0, alt: 0 };
  function weatherAt(x, z) {
    const W = typeof WEB16 !== 'undefined' && WEB16.F && WEB16.F.built ? WEB16 : null;
    const hr = typeof gameHour === 'function' ? gameHour() : 12, sun = clamp(Math.sin((hr - 6) / 12 * Math.PI), 0, 1);
    if (W) { const i = W.ci(x, z); AT.t = W.tempAt(i); AT.rain = W.rainAt(i); AT.wind = W.W.spd; AT.alt = W.F.alt[i]; AT.sun = sun * (W.W.reg === 'front' ? .15 : W.W.reg === 'calima' ? .7 : 1); }
    else { AT.t = 18 - (typeof WX !== 'undefined' ? WX.r * 5 + WX.s * 12 : 0); AT.rain = typeof WX !== 'undefined' ? WX.r : 0; AT.wind = .4; AT.sun = sun; AT.alt = 0; }
    return AT;
  }
  /* one step for one person: dh game hours */
  function step(e, dh, force) {
    const v = e.v, b = body(e), K = kh(e), a = weatherAt(e.x, e.z), sh = sheltered(e), fire = fireHeat(e.x, e.z);
    const age = v.age ?? 30, frail = age < 6 ? 1.6 : age > 64 ? 1.4 : 1, sick = v.sick > 0 ? 1.25 : 1;
    /* HUNGER16: a starved body has no fat to hold heat and no reserves to shiver with [S: NCBI NBK545239] */
    const starved = v.starve16 === 'dying' ? 1.8 : v.starve16 === 'starving' ? 1.5 : v.starve16 === 'wasting' ? 1.25 : 1;
    /* HUNGER16: fat under the skin holds heat (subcutaneous fat is over half the body's insulation [S: Hayward & Keatinge
       1981, PMC1244044]); the same layer makes heat harder to shed [G] */
    const fatk = clamp((((v.dna && v.dna.fat) ?? .35) - .35) / .65, 0, 1);
    /* someone who knows the cold gets out of the wind and keeps dry, even far from a roof (a lee rock, a cave, a fold of cloak) */
    const night = (typeof gameHour === 'function') ? (gameHour() >= 19 || gameHour() < 6.5) : false;
    const coldRisk = a.t - a.wind * 6 * (a.rain > .05 ? 1.6 : 1) < 8;
    b.shelter = !sh && coldRisk && (K.cold > .55 || b.core < 35.5 && K.cold > .35) ? 1 : 0;
    /* wetness: rain soaks the unsheltered; fire, sun, wind and warm air dry */
    if (!sh && a.rain > .02) b.wet = clamp(b.wet + a.rain * (b.shelter ? .15 : 1.2) * (v.native63 ? .6 : 1) * dh, 0, 1);
    else b.wet = clamp(b.wet - (.08 + fire * .05 + a.sun * .25 + Math.max(0, a.t - 12) * .015 + (sh ? .1 : 0)) * dh, 0, 1);
    /* the air the body feels: wind chill is worse wet; shelter and fire add warmth; wool and body heat are worth ~8 C */
    let eff = a.t + fire + (sh ? 9 : 0) + (b.shelter ? 5 : 0) - (sh ? 0 : a.wind * (3 + b.wet * 7) * (b.shelter ? .35 : 1) * clamp((34 - a.t) / 12, 0, 1)) - b.wet * 3 * clamp((32 - a.t) / 10, 0, 1); /* hot air near body heat does not cool */
    if (b.warmT > 0) { eff += 8; b.warmT -= dh; } /* a cloak or blanket given, shared warmth */
    /* dressed for it: the Keilan's goatskin tamarco sheds rain and wind; someone who knows the cold layers up [S: Guanche tamarco] */
    if (v.native63) eff += 4; else if (K.cold > .55) eff += 2;
    const work = e.working || v.cur === 'work' ? 1 : 0;
    /* clothes are worth ~8 C dry; soaked, most of it goes (water conducts heat ~30x faster than air [S: AAFP 2004]; wet
       clothing is the commonest road to accidental hypothermia [S: StatPearls]). Goatskin sheds water and keeps more [G]. */
    const ins = 8 * (1 - (v.native63 ? .3 : .65) * b.wet);
    const cold = Math.max(0, 14 - (eff + ins)), hot = Math.max(0, eff + a.sun * 6 * (sh ? 0 : 1) + work * 3 - 31);
    if (cold > 0) b.core -= cold * .065 * frail * sick * starved * (1 - .3 * fatk) * (b.core < 32 ? 1.6 : 1) * dh; /* below ~32 C shivering stops and the body's own heat goes with it [S: NCBI] */
    else if (hot > 0) b.core += hot * .05 * frail * (1 + .3 * fatk) * (b.thirst > .6 ? 1.6 : 1) * dh * (K.heat > .55 && !work ? .5 : 1);
    if (cold <= 0 && hot <= 0 || fire > 4 || sh) b.core += (37 - b.core) * Math.min(1, (fire > 4 || sh ? .9 : .4) * dh);
    /* thirst: heat and work drain water; meals at the hall and a river or spring refill it */
    b.thirst = clamp(b.thirst + (.02 + Math.max(0, eff - 24) * .007 + work * .012) * dh, 0, 1.4);
    if (v.ate && v.cur === 'eat' || v.sleeping && b.thirst < .5) b.thirst = Math.max(0, b.thirst - .5 * dh);
    try { if (typeof waterAt === 'function' && waterAt(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z))) b.thirst = 0; } catch (_) {}
    if (b.thirst > 1) b.core += (b.thirst - 1) * .4 * dh; /* no water to sweat: the body overheats */
    b.sweat = clamp((b.core - 37.2) * .8 + hot * .05, 0, 1);
    const st = stageOf(b);
    if (st !== b.stage) { const worse = rank(st) > rank(b.stage); b.stage = st; b.st = 0; if (worse) onWorse(e, b, st); else if (!st) onBetter(e, b); }
    b.st += dh; b.down = st === 'severe' || st === 'collapse' || st === 'umbles' && b.st > 2.5 && Math.random() < .2 * dh ? 1 : b.down && st ? b.down : 0;
    if (typeof WEB16 !== 'undefined' && WEB16.F && WEB16.F.built) { floodCheck(e, b, K, dh); if (b.climb) CLIMB.add(e); }
    /* the end */
    if (b.core <= 26 || b.core >= 42) die(e, b);
  }
  const rank = s => ({ '': 0, cold: 1, hot: 1, umbles: 2, heatstroke: 2, severe: 3, collapse: 3 })[s] || 0;
  /* ---------- what people say ---------- */
  const LINES = {
    cold: ['I can’t feel my hands.', 'This wind goes right through the wool.', 'If I stop moving I’ll freeze.', 'My cloak’s soaked through.'],
    umbles: ['Whhere… where’s the path…', 'Jusst… a little rest…', 'I’m fine. ’m fine.', 'Can’t… hold it…'],
    severe: ['So hot… take it off…', 'Let me sleep here.', '…', 'Under the rock… warm under the rock…'],
    hot: ['Water… is there water?', 'My head’s pounding.', 'The sun’s cooking us.', 'I have to sit down.'],
    heatstroke: ['Who are you? Where’s the boat?', 'Mother’s calling… I have to go…', 'The ground’s moving.'],
    collapse: ['…'],
    better: ['I can feel my fingers again.', 'Thank God for the fire.', 'I thought that was the end of me.'],
    warnCold: ['Get out of that wind. Now.', 'Don’t sleep up here wet. You won’t wake.', 'Down off the mountain before dark.'],
    warnHeat: ['Drink. Don’t wait till you’re thirsty.', 'Rest in the shade till the heat breaks.']
  };
  /* Keilan warnings, built from the island language's own grammar (KEILAN72): SOV, commands are the bare root */
  const KPH = [
    { id: 'm16notUp', k: 'Humeisa olvunki ma tole.', gloss: 'tonight uphill not go', en: 'Not up there tonight.', use: 'A warning against the cold heights', words: [{ f: 'Humeisa', lemma: 'humeisa', sfx: [] }, { f: 'olvunki', lemma: 'olvunki', sfx: [] }, { f: 'ma', lemma: 'ma', sfx: [] }, { f: 'tole', lemma: 'tole', sfx: [] }] },
    { id: 'm16toFire', k: 'Silvu aatha. Suunki aiko.', gloss: 'cold exist-witnessed. fire-toward come', en: 'It’s cold. Come to the fire.', use: 'Calling someone in from the cold', words: [{ f: 'Silvu', lemma: 'silvu', sfx: [] }, { f: 'aatha', lemma: 'aa', sfx: ['tha'] }, { f: 'Suunki', lemma: 'suun', sfx: ['ki'] }, { f: 'aiko', lemma: 'aiko', sfx: [] }] },
    { id: 'm16rain', k: 'Lisu aikonka.', gloss: 'rain come-future-traces', en: 'Rain is coming. I can read it.', use: 'Reading the sky before a front', words: [{ f: 'Lisu', lemma: 'lisu', sfx: [] }, { f: 'aikonka', lemma: 'aiko', sfx: ['on', 'ka'] }] },
    { id: 'm16drink', k: 'Ela ithe. Taaren keivu aatha.', gloss: 'water drink. sun warm exist-witnessed', en: 'Drink water. The sun is hot.', use: 'A warning in the heat', words: [{ f: 'Ela', lemma: 'ela', sfx: [] }, { f: 'ithe', lemma: 'ithe', sfx: [] }, { f: 'Taaren', lemma: 'taaren', sfx: [] }, { f: 'keivu', lemma: 'keivu', sfx: [] }, { f: 'aatha', lemma: 'aa', sfx: ['tha'] }] },
    { id: 'm16stay', k: 'Suunsa tavu.', gloss: 'fire-at wait', en: 'Stay by the fire.', use: 'Keeping people close at night', words: [{ f: 'Suunsa', lemma: 'suun', sfx: ['sa'] }, { f: 'tavu', lemma: 'tavu', sfx: [] }] }
  ];
  try { if (typeof KEILAN72 !== 'undefined') for (const p of KPH) if (!KEILAN72.phrases.some(q => q.id === p.id)) KEILAN72.phrases.push(p); } catch (_) {}
  const near = e => typeof P !== 'undefined' && Math.hypot(e.x - P.x, e.z - P.z) < 22;
  const slur = s => s.replace(/s/g, 'ss').replace(/([aeiou])/g, (m, c, i) => i % 5 === 2 ? c + c : c);
  function say(e, b, key, now) {
    const L = LINES[key]; if (!L || !near(e)) return false; const t = typeof now71 === 'function' ? now71() : performance.now() / 6e4;
    if (t - b.saidT < .4 && b.said === key) return false; b.said = key; b.saidT = t;
    let s = L[(Math.random() * L.length) | 0]; if (key === 'umbles') s = slur(s);
    try { npcSay(e, s, 3200) } catch (_) {} return true;
  }
  function onWorse(e, b, st) {
    say(e, b, st);
    if (st === 'umbles' || st === 'heatstroke') {
      /* someone who knows sees it and warns, in their own tongue if they are Keilan */
      for (const o of ents) {
        if (o === e || o.dead || o.type !== 'villager' || !o.v || Math.hypot(o.x - e.x, o.z - e.z) > 14) continue; const K = kh(o);
        if ((st === 'umbles' ? K.cold : K.heat) < .6) continue;
        if (o.v.native63 && typeof islanderSay72 === 'function') islanderSay72(o, st === 'umbles' ? 'm16toFire' : 'm16drink');
        else say(o, body(o), st === 'umbles' ? 'warnCold' : 'warnHeat');
        learn(e, st === 'umbles' ? 'cold' : 'heat', .06, 'warned by ' + o.v.name); break;
      }
    }
    STATS.stages[st] = (STATS.stages[st] || 0) + 1;
  }
  function onBetter(e, b) {
    say(e, b, 'better'); b.down = 0;
    learn(e, b.core < 37 ? 'cold' : 'heat', .15, 'came through the ' + (b.core < 37 ? 'cold' : 'heat') + ' alive');
    STATS.recovered++;
  }
  /* ---------- death: a cause, a body where they fell, witnesses who learn ---------- */
  function die(e, b) {
    if (e.dead || e._m16dying) return; e._m16dying = 1;
    const cold = b.core < 37, cause = cold ? 'cold' : b.thirst > 1 ? 'thirst and heat' : 'heat';
    e.v.deathCause69 = cause; STATS.deaths[cause] = (STATS.deaths[cause] || 0) + 1;
    const place = cold ? (AT.alt > .55 ? 'on the mountain' : 'out in the open') : 'in the heat';
    try { socLog72('exposure', e.v.name + ' died of the ' + cause + ' ' + place + '.') } catch (_) {}
    for (const o of ents) if (o !== e && !o.dead && o.type === 'villager' && o.v && Math.hypot(o.x - e.x, o.z - e.z) < 30) learn(o, cold ? 'cold' : 'heat', .25, 'saw ' + e.v.name + ' die of the ' + cause);
    STATS.last = { name: e.v.name, cause, day: typeof dayCount !== 'undefined' ? dayCount : 0 };
    try { villagerDies(e) } catch (err) { console.warn('mortal16', err) }
  }
  /* ---------- flash floods: rain upstream sends a bore down a dry barranco ----------
     Research: torrential rain floods the barrancos, even where it is not raining locally [S: CANARY-YEAR "Weather"];
     the Acentejo lesson: those who know the ravines get out of the bed at the first roar [G from S]. People in a running
     barranco bed either climb the side (know-how, a warning heard) or are swept down it, tumbling, and may drown; a few drag
     themselves out hurt (the wound can fester: SICK16). The player can pull them out. */
  const SWEPT = []; /* the few being carried right now */
  function floodHere(e) { try { if (typeof WEB16 === 'undefined' || !WEB16.F.built) return 0; const i = WEB16.ci(e.x, e.z); return WEB16.F.ravine[i] > .35 ? WEB16.floodAt(e.x, e.z) : 0; } catch (_) { return 0; } }
  const FLOOD_LINES = { warn: ['Listen. LISTEN. Up — get up the side!', 'The water’s coming! Out of the bed!'], swept: ['—!', 'Help — !'], out: ['I thought… I thought that was it.', 'Lost my footing… my leg…'] };
  function floodCheck(e, b, K, dh) {
    if (b.swept || b.climb) return; const f = floodHere(e); if (f < .45) return;
    /* someone who knows hears it coming and climbs; others may be warned in time */
    let warned = false;
    for (const o of ents) { if (o === e || o.dead || o.type !== 'villager' || !o.v || Math.hypot(o.x - e.x, o.z - e.z) > 25) continue; if (kh(o).flood > .6) { warned = true; if (near(o)) try { o.v.native63 && typeof islanderSay72 === 'function' ? npcSay(o, FLOOD_LINES.warn[0], 2600) : npcSay(o, FLOOD_LINES.warn[(Math.random() * 2) | 0], 2600) } catch (_) {} break; } }
    const pClimb = clamp(K.flood + (warned ? .35 : 0), 0, .95);
    if (Math.random() < pClimb) { b.climb = 1; startClimb(e); learn(e, 'flood', .1, 'got out of the barranco before the water came'); STATS.climbed = (STATS.climbed || 0) + 1; }
    else { b.swept = 1; b.sweptN = 0; b.sweptT = 0; SWEPT.push(e); STATS.swept = (STATS.swept || 0) + 1; try { if (near(e)) npcSay(e, FLOOD_LINES.swept[(Math.random() * 2) | 0], 1400) } catch (_) {} }
  }
  function cellXZ(i) { return [(i % WEB16.GX) * WEB16.CELL + WEB16.CELL / 2, Math.floor(i / WEB16.GX) * WEB16.CELL + WEB16.CELL / 2]; }
  function startClimb(e) { /* the highest neighbouring cell is the bank */
    const F = WEB16.F, i = WEB16.ci(e.x, e.z), gx = i % WEB16.GX, gz = Math.floor(i / WEB16.GX); let best = i, bh = F.h[i];
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const x = gx + dx, z = gz + dz; if (x < 0 || z < 0 || x >= WEB16.GX || z >= WEB16.GZ) continue; const j = z * WEB16.GX + x; if (F.h[j] > bh && F.land[j]) { bh = F.h[j]; best = j; } }
    const [tx, tz] = cellXZ(best); e.v.m16.bank = [tx + (e.x - tx) * .4, tz + (e.z - tz) * .4]; e.v.m16.climbT = 0;
  }
  function sweptStep(e, dt) {
    const b = e.v && e.v.m16; if (!b || e.dead) return true;
    if (b.climb) { const [tx, tz] = b.bank || [e.x, e.z]; const d = Math.hypot(tx - e.x, tz - e.z); b.climbT += dt; if (d < .6 || b.climbT > 6) { b.climb = 0; b.bank = null; return true; } e.x += (tx - e.x) / d * Math.min(d, dt * 2.2); e.z += (tz - e.z) / d * Math.min(d, dt * 2.2); e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1; e.dirx = e.dirz = 0; return false; }
    if (!b.swept) return true;
    const F = WEB16.F, i = WEB16.ci(e.x, e.z), nx = F.down[i]; b.sweptT += dt;
    if (nx < 0 || !F.land[nx] || b.sweptN > 14) { drown(e, b); return true; }
    const [tx, tz] = cellXZ(nx), d = Math.hypot(tx - e.x, tz - e.z), sp = 3 + WEB16.floodAt(e.x, e.z) * 4;
    e.x += (tx - e.x) / (d || 1) * Math.min(d, dt * sp); e.z += (tz - e.z) / (d || 1) * Math.min(d, dt * sp); e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + .6; e.dirx = e.dirz = 0;
    if (d < .8) { b.sweptN++; b.wet = 1; b.core -= .15;
      /* a grab at the bank: luck and know-how; the flood weakens downstream as it spreads */
      if (Math.random() < .06 + kh(e).flood * .12 + (WEB16.floodAt(e.x, e.z) < .4 ? .25 : 0)) { b.swept = 0; e.v.hurt16 = 1; learn(e, 'flood', .3, 'was swept down the barranco and lived'); STATS.survivedFlood = (STATS.survivedFlood || 0) + 1; try { if (near(e)) npcSay(e, FLOOD_LINES.out[(Math.random() * 2) | 0], 2800) } catch (_) {} return true; } }
    return false;
  }
  function drown(e, b) {
    b.swept = 0; if (e.dead) return; e.v.deathCause69 = 'drowned in a flood'; STATS.deaths['drowned in a flood'] = (STATS.deaths['drowned in a flood'] || 0) + 1;
    try { socLog72('flood', e.v.name + ' was swept away when the barranco flooded.') } catch (_) {}
    for (const o of ents) if (o !== e && !o.dead && o.type === 'villager' && o.v && Math.hypot(o.x - e.x, o.z - e.z) < 40) learn(o, 'flood', .25, 'saw ' + e.v.name + ' taken by the flood');
    try { villagerDies(e) } catch (err) { console.warn('mortal16', err) }
  }
  function pullOut(e) { const b = body(e); b.swept = 0; e.v.hurt16 = Math.max(e.v.hurt16 || 0, .5); const s = SWEPT.indexOf(e); if (s >= 0) SWEPT.splice(s, 1); e.x = P.x + .6; e.z = P.z; e.y = P.y; STATS.helped = (STATS.helped || 0) + 1; learn(e, 'flood', .2, 'was pulled out of the flood by you');
    try { npcSay(e, '*coughing* …you… you came in after me…', 3000) } catch (_) {} try { if (typeof deed72 === 'function') deed72('rescue16', 10, 'You pulled ' + e.v.name + ' out of the flood.', e, [e]) } catch (_) {} }
  HH.on('tick:filter', function (r, dt) {
    if (!SWEPT.length && !CLIMB.size || !running) return r;
    for (let k = SWEPT.length - 1; k >= 0; k--) if (sweptStep(SWEPT[k], Math.min(dt, .1))) SWEPT.splice(k, 1);
    for (const e of CLIMB) if (sweptStep(e, Math.min(dt, .1))) CLIMB.delete(e);
    return r;
  }, { id: 'lead/mortal16:flood', owner: 'lead', order: 99423 });
  const CLIMB = new Set();
  /* the player: plain odds by a running barranco, and pull someone out */
  let oddsT = 0;
  HH.on('tick:filter', function (r, dt) {
    oddsT -= dt; if (oddsT > 0 || !running || typeof P === 'undefined') return r; oddsT = 3;
    try { const f = floodHere(P); if (f > .25) toast('flood16', f > .6 ? 'The barranco is running. Crossing here: deadly.' : 'Water is coming down the barranco. Crossing here: risky — it is rising.', 2600); } catch (_) {}
    return r;
  }, { id: 'lead/mortal16:odds', owner: 'lead', order: 99424 });
  /* ---------- the pass ---------- */
  const STATS = { deaths: {}, stages: {}, recovered: 0, ms: 0, last: null, n: 0 };
  let acc = 0;
  function pass(dtReal) {
    acc += dtReal; if (acc < 1) return; const dh = acc / ghs(); acc = 0; const t0 = performance.now(); let n = 0;
    for (let k = 0; k < ents.length; k++) { const e = ents[k]; if (e.dead || e.type !== 'villager' || !e.v || e.v.captiveOff16) continue; step(e, Math.min(dh, 1)); n++; }
    STATS.n = n; STATS.ms = STATS.ms * .9 + (performance.now() - t0) * .1;
  }
  HH.on('tick:filter', function (r, dt) { if (!running || typeof bmOn !== 'undefined' && bmOn || S.mortal16 === false) return r; try { pass(dt || 0) } catch (err) { if (!STATS.err) { STATS.err = String(err && err.stack || err); console.warn('mortal16', err) } } return r }, { id: 'lead/mortal16:tick', owner: 'lead', order: 99420 });
  /* ---------- the body shows: slower, then stopped ---------- */
  const steer0 = steer;
  steer = function (e, tx, tz, speed, dt) {
    const b = e && e.v && e.v.m16; if (b && (b.swept || b.climb)) { e.dirx = e.dirz = 0; return; }
    if (b && b.stage) {
      if (b.down) { e.dirx = e.dirz = 0; return }
      speed *= b.stage === 'cold' ? .85 : b.stage === 'hot' ? .75 : .5;
    }
    return steer0.apply(this, arguments.length > 3 ? [e, tx, tz, speed, dt] : arguments);
  };
  /* people who know go to shelter when the weather turns; people who don't keep working */
  const civic0 = civicWant;
  civicWant = function (e, want, hr) {
    want = civic0.apply(this, arguments); const v = e && e.v, b = v && v.m16; if (!b || want === 'sleep' || want === 'fight') return want;
    const K = kh(e), a = weatherAt(e.x, e.z), bad = a.rain > .25 && a.t < 14 || a.t - a.wind * 6 < 6;
    if (bad && K.cold > .5 && want === 'work') return 'home';
    if (b.stage === 'cold' || b.stage === 'heatstroke' || b.stage === 'hot' && K.heat > .4) return 'home';
    return want;
  };
  /* ---------- pose layers on the rig (additive; no allocations) ---------- */
  const byUid = new Map(); let byT = 0;
  function index() { const t = performance.now(); if (t - byT < 500) return; byT = t; byUid.clear(); for (const e of ents) if (e.v && e.v.m16 && (e.v.m16.stage || e.v.m16.shelter || e.v.m16.wet > .3 || e.v.m16.swept || e.v.m16.climb) && e.v.dna) byUid.set(e.v.dna.uid, e.v.m16); }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!dn || o && (o.fight || o.player63 || o.corpse63 || o.carry63 || o.service66)) return; index(); const b = byUid.get(dn.uid); if (!b) return;
    const t = A.t || performance.now() / 1000, u = (+dn.uid || 7) % 13, s = b.stage;
    const shiver = s === 'cold' ? 1 : s === 'umbles' ? .6 : b.wet > .5 && b.core < 36.5 ? .4 : 0;
    if (shiver || b.shelter) { /* arms wrapped tight, shoulders up, the whole trunk shivering */
      const w = Math.max(shiver, b.shelter * .8);
      if (!(HH.stand16 && HH.stand16.hold(A, D, dn, o, 'fold', w, .8))) { A.la += (.6 - A.la) * w; A.ra += (.55 - A.ra) * w; A.lf += (1.8 - A.lf) * w; A.rf += (1.9 - A.rf) * w; }   /* arms round the body: the standing layer (055zzzzzz3) knows where this body's arms meet */
      A.T1[0] -= .12 * w; A.H1[0] -= .1 * w;
      const q = Math.sin(t * 47 + u) * .012 * shiver + Math.sin(t * 31 + u * 2) * .008 * shiver; A.T1[2] += q; A.H1[2] -= q * .6; A.P0[3] += q * .4;
    }
    if (s === 'umbles') { /* the stumble: a sideways lurch every few steps, a head that won't stay up */
      const l = Math.max(0, Math.sin(t * 1.7 + u)) ** 6; A.P0[3] += l * .22 * (u & 1 ? 1 : -1); A.T1[2] -= l * .18 * (u & 1 ? 1 : -1); A.H1[0] -= .25 + Math.sin(t * .9) * .08;
      A.la -= l * .5; A.lz -= l * .4;
    }
    if (s === 'hot' || s === 'heatstroke') { /* heavy and slow, head down, a hand up against the glare */
      A.T1[0] -= .14; A.H1[0] -= .22; { const g = Math.sin(t * .42 + u) > .62, n = Math.sin(t * .13 + u * 3) > 0 ? 'brow' : 'shade'; if (g && !(HH.stand16 && HH.stand16.hold(A, D, dn, o, n, .9, .75))) { A.ra += (1.9 - A.ra) * .6; A.rf += (2.1 - A.rf) * .6; } }
      const br = Math.sin(t * 3.4 + u) * .03; A.T1[0] += br;
      if (s === 'heatstroke') { A.H1[1] += Math.sin(t * .7 + u) * .35; A.P0[3] += Math.sin(t * 1.1 + u) * .08; }
    }
    if (b.swept) { /* tumbling in brown water: limbs thrown about, the body rolling */
      A.P0[3] += Math.sin(t * 5.1 + u) * .6; A.T1[0] += Math.sin(t * 3.7 + u) * .5; A.la = 1.6 + Math.sin(t * 6.3) * 1.2; A.ra = 1.4 + Math.sin(t * 5.7 + 1) * 1.2; A.lz = -.8; A.rz = .8; A.H1[0] -= .4;
      return; }
    if (b.climb) { /* scrambling up the bank on hands and feet */
      const c = Math.sin(t * 7 + u); A.T1[0] -= .7; A.H1[0] += .3; A.la = 1.9 + c * .5; A.ra = 1.9 - c * .5; A.lf = A.rf = .6; A.P0[0] -= .15; return; }
    if (b.down) { /* down: curled on the ground (cold: knees up, arms in; heat: sprawled) */
      if (s === 'severe' || s === 'umbles') { A.P0[0] = .18; A.P0[1] = -1.52; A.legs = [1.2, -1.9, 1.15, -1.8]; A.la = A.ra = .9; A.lf = A.rf = 2.1; A.lz = -.5; A.rz = .5; A.H1[0] = -.4; }
      else { A.P0[0] = .18; A.P0[1] = -1.52; A.legs = [.15, -.2, .05, -.1]; A.la = .3; A.ra = 1.4; A.lf = .4; A.rf = .5; A.H1[0] = .1; }
    }
  }, { id: 'lead/mortal16:pose', owner: 'lead', order: 99421 });
  /* ---------- the player can save them: a cloak, water, the fire ---------- */
  function nearestNeedy() {
    if (typeof P === 'undefined') return null; let best = null, bd = 2.6;
    for (const e of ents) { const b = !e.dead && e.type === 'villager' && e.v && e.v.m16; if (!b || !b.stage && !b.swept) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } }
    return best;
  }
  function wrap(e) { const b = body(e); b.warmT = 3; b.wet = Math.min(b.wet, .2); b.core = Math.max(b.core, Math.min(37, b.core + .8)); STATS.helped = (STATS.helped || 0) + 1;
    try { npcSay(e, b.stage === 'umbles' || b.stage === 'severe' ? '…thank… you…' : 'Thank you. I was going.', 2600) } catch (_) {}
    try { if (typeof deed72 === 'function') deed72('rescue16', 6, 'You put your cloak round ' + e.v.name + ' in the cold.', e, [e]) } catch (_) {}
    learn(e, 'cold', .1, 'was saved from the cold by you'); }
  function water(e) { const b = body(e); b.thirst = 0; b.core = Math.min(b.core, 38.4); b.down = 0; STATS.helped = (STATS.helped || 0) + 1;
    try { npcSay(e, 'Water… God bless you.', 2600) } catch (_) {} learn(e, 'heat', .1, 'was given water in the heat'); }
  HH.on('actionsFor:filter', function (a) {
    try { if (typeof bmOn !== 'undefined' && bmOn || IN.on) return a; const e = nearestNeedy(); if (!e) return a; const b = e.v.m16, n = e.v.name;
      if (b.core < 36) a.unshift({ n: 'Wrap ' + n + ' in your cloak', ic: '', fn: () => wrap(e) });
      if (b.core > 37.8 || b.thirst > .7) a.unshift({ n: 'Give ' + n + ' water', ic: '', fn: () => water(e) });
      if (b.swept) a.unshift({ n: 'Pull ' + n + ' out of the water', ic: '', fn: () => pullOut(e) });
      if (b.down && typeof askCarry63 === 'function') a.push({ n: 'Carry ' + n + ' to the fire', ic: '', fn: () => askCarry63(e) });
    } catch (_) {} return a;
  }, { id: 'lead/mortal16:acts', owner: 'lead', order: 99422 });
  /* ---------- the notebook: how close each person is ---------- */
  function word(e) { const b = e.v && e.v.m16; if (!b) return ''; return { cold: 'cold', umbles: 'stumbling with cold', severe: 'dying of cold', hot: 'suffering in the heat', heatstroke: 'out of their mind with heat', collapse: 'collapsed in the heat' }[b.stage] || (b.wet > .6 ? 'soaked' : ''); }
  return { kh, learn, body, step, pass, floodHere, floodCheck, sweptStep, pullOut, SWEPT, CLIMB, stageOf, word, wrap, water, fireHeat, weatherAt, STATS, LINES, KPH, reset(e) { e.v.m16 = fresh(); } };
})();

window.MORTAL16 = MORTAL16; /* for the debug harness and tests */
