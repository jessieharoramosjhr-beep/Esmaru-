/* ===================== [STORY v85] END ===================== */

/* ===================== [LINKS v85] BEGIN ===================== */
/* Mechanic-to-mechanic bridges. Additive wraps only; visuals and soundtrack stay intact. */
const LINKS85 = {
  lastMs: 0,
  lastRation: -99,
  rationSaidDay: -1,
  crowdSaidDay: -1,
  cureSaidDay: -1,
  raidDay: -1,
  raidOk: false,
  lastNote: '',
  lastWxCrop: ''
};

function links85Clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

function links85Crowding() {
  try {
    const pop = (typeof villagers === 'function')
      ? villagers().filter(function (e) { return e && !e.dead; }).length
      : ((typeof town !== 'undefined' && town && town.pop) || 0);
    const beds = (typeof town !== 'undefined' && town)
      ? (town.beds || town.roomBeds || 0)
      : 0;
    const cap = Math.max(1, beds || 0);
    const ratio = pop > 0 ? pop / cap : 0;
    const crowded = beds > 0 ? ratio > 1.05 : pop > 10;
    return { pop: pop, beds: beds, ratio: ratio, crowded: crowded };
  } catch (e) {
    return { pop: 0, beds: 0, ratio: 0, crowded: false };
  }
}

function links85Walls() {
  let n = 0;
  try {
    if (typeof bps !== 'undefined' && bps && typeof bps.filter === 'function') {
      for (let i = 0; i < bps.length; i++) {
        const bp = bps[i];
        if (!bp || bp.gone) continue;
        const t = String(bp.type || '');
        if (t === 'palisade' || t === 'tower' || /palisade|wall|gate/i.test(t)) n++;
      }
    }
  } catch (e) {}
  return n;
}

function links85HasPolicy(key) {
  try { if (typeof polOn === 'function' && polOn(key)) return true; } catch (e) {}
  try {
    if (typeof town !== 'undefined' && town && town.edicts && town.edicts[key]) return true;
  } catch (e) {}
  try {
    if (typeof town !== 'undefined' && town && town.hall && typeof wardPolAt === 'function') {
      if (wardPolAt(key, town.hall.cx, town.hall.cz)) return true;
    }
  } catch (e) {}
  return false;
}

function links85SafetyFund() {
  try {
    if (typeof fundOf === 'function') return fundOf('safety') | 0;
  } catch (e) {}
  try {
    if (typeof town !== 'undefined' && town && town.fund) return (town.fund.safety | 0);
  } catch (e) {}
  return 1;
}

function links85SafetyPosts() {
  try {
    if (typeof services === 'function') return services('safety').length;
  } catch (e) {}
  return 0;
}

function links85Defense() {
  let score = 0;
  try {
    score += Math.min(0.36, links85Walls() * 0.08);
    score += Math.min(0.28, links85SafetyPosts() * 0.12);
    const fund = links85SafetyFund();
    score += [0, 0.07, 0.16][links85Clamp(fund, 0, 2)] || 0;
    if (links85HasPolicy('gated')) score += 0.22;
    if (links85HasPolicy('watch')) score += 0.12;
    const hall = (typeof town !== 'undefined' && town) ? town.hall : null;
    if (hall && typeof covered === 'function' && covered('safety', hall.cx, hall.cz)) score += 0.1;
  } catch (e) {}
  return links85Clamp(score, 0, 0.88);
}

function links85RaidBase() {
  try {
    if (typeof hasEnemies === 'function' && !hasEnemies()) return false;
    if (typeof town === 'undefined' || !town || (town.pop || 0) < 3) return false;
    if (typeof gentleNow === 'function' && gentleNow()) return false;
    const day = (typeof dayCount === 'number') ? dayCount : 0;
    if (day < 2) return false;
    const agg = (typeof tribe !== 'undefined' && tribe) ? tribe.agg : 0;
    return (day % 2 === 0) || agg > 0.45;
  } catch (e) {
    return false;
  }
}

function links85RaidTonight() {
  try {
    const day = (typeof dayCount === 'number') ? dayCount : 0;
    if (LINKS85.raidDay === day) return LINKS85.raidOk;
    LINKS85.raidDay = day;
    if (!links85RaidBase()) {
      LINKS85.raidOk = false;
      LINKS85.lastNote = 'raid-base-false';
      return false;
    }
    const def = links85Defense();
    const crowd = links85Crowding();
    const crowdBonus = crowd.crowded ? Math.min(0.3, (crowd.ratio - 1) * 0.24) : 0;
    let chance = links85Clamp(0.78 + crowdBonus - def * 0.85, 0.07, 0.96);
    try{if(typeof standing==='function'){const t=standingTier(standing('pale'));if(t==='enemy')chance=links85Clamp(chance+0.2,0.12,0.98);else if(t==='hostile')chance=links85Clamp(chance+0.08,0.09,0.97);else if(t==='friendly'||t==='trusted')chance=links85Clamp(chance-0.28,0.02,0.7)}}catch(_){}
    LINKS85.raidOk = Math.random() < chance;
    LINKS85.lastNote = 'raid chance=' + chance.toFixed(2) + ' def=' + def.toFixed(2) + ' crowd=' + crowd.ratio.toFixed(2) + ' -> ' + LINKS85.raidOk;
    return LINKS85.raidOk;
  } catch (e) {
    LINKS85.raidOk = true;
    return true;
  }
}

function links85WeatherCropMul(m) {
  try {
    const k = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear';
    const se = (typeof seasonNow === 'function') ? seasonNow() : 1;
    if (k === 'rain') m *= 1.28;
    else if (k === 'storm') m *= 1.08;
    else if (k === 'snow') m *= 0.35;
    else if (k === 'mist') m *= 1.08;
    else if (k === 'clear' && se === 1) m *= 0.82;
    LINKS85.lastWxCrop = k;
  } catch (e) {}
  return m;
}

function links85LivingCures() {
  const out = [];
  try {
    if (typeof med71 !== 'function') return out;
    const m = med71();
    if (!m || !m.cures) return out;
    const keys = Object.keys(m.cures);
    for (let i = 0; i < keys.length; i++) {
      const c = m.cures[keys[i]];
      if (!c || c.status !== 'living') continue;
      const q = m.people ? m.people[c.person] : null;
      out.push({ cure: c, person: q, name: q && (q.name || q.given) });
    }
  } catch (e) {}
  return out;
}

function links85FamilyName(name) {
  if (!name) return false;
  const n = String(name).toLowerCase();
  try {
    if (typeof FAM !== 'undefined' && FAM) {
      if (FAM.partner && String(FAM.partner).toLowerCase() === n) return true;
      if (FAM.me && String(FAM.me).toLowerCase() === n) return true;
      const kids = FAM.kids || [];
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i];
        const kn = (k && typeof k === 'object') ? (k.name || k.n) : k;
        if (kn && String(kn).toLowerCase() === n) return true;
      }
    }
  } catch (e) {}
  return false;
}

function links85PlayerPale() {
  try {
    if (typeof governance71 === 'function') {
      const g = governance71();
      if (g && g.form === 'pale') return true;
    }
  } catch (e) {}
  try {
    if (typeof med71 === 'function' && typeof id71 === 'function' && typeof P !== 'undefined' && P) {
      const q = med71().people[id71(P)];
      if (q && (q.role === 'pale' || (q.course && q.role !== 'immune'))) return true;
    }
  } catch (e) {}
  return false;
}

function links85Rations() {
  try {
    if (typeof P === 'undefined' || !P || typeof P.hunger !== 'number') return;
    if (P.hunger >= 50) return;
    if (typeof foodCount === 'function' && foodCount() <= 0) return;
    if (typeof eatFromStock !== 'function') return;
    const now = (typeof clock69 === 'function') ? clock69() : 0;
    if (now - LINKS85.lastRation < 3.6) return;
    if (!eatFromStock()) return;
    P.hunger = Math.min(100, P.hunger + 26);
    LINKS85.lastRation = now;
    LINKS85.lastNote = 'ration from town stock';
    const day = (typeof dayCount === 'number') ? dayCount : 0;
    if (LINKS85.rationSaidDay !== day) {
      LINKS85.rationSaidDay = day;
      if (typeof story85Say === 'function') {
        story85Say('A bowl from the common pot. The town stockpile is your larder too.', 5000);
      }
    }
  } catch (e) {}
}

function links85Vitals(dt, force) {
  try {
    if (typeof P === 'undefined' || !P) return;
    if (!force) {
      if (typeof paused !== 'undefined' && paused) return;
      if (typeof inMenu !== 'undefined' && inMenu) return;
    }
    const k = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear';
    const se = (typeof seasonNow === 'function') ? seasonNow() : 1;
    let dThirst = 0, dHunger = 0;
    if (k === 'rain' || k === 'storm') dThirst -= 0.055;
    if (k === 'mist') dThirst -= 0.02;
    if (k === 'snow') { dHunger += 0.045; dThirst -= 0.015; }
    if (k === 'clear' && se === 1) dThirst += 0.07;
    if (links85PlayerPale()) dHunger += 0.05;
    if (typeof P.thirst === 'number') P.thirst = links85Clamp(P.thirst - dThirst * dt, 0, 100);
    if (typeof P.hunger === 'number') P.hunger = links85Clamp(P.hunger - dHunger * dt, 0, 100);
  } catch (e) {}
}

function links85DirectorPressure(dt) {
  try {
    if (typeof DIRECTOR69 === 'undefined' || !DIRECTOR69) return;
    const crowd = links85Crowding();
    const def = links85Defense();
    let delta = -def * 1.6;
    if (crowd.crowded) delta += Math.min(2.2, (crowd.ratio - 1) * 1.4);
    const cures = links85LivingCures();
    const stock = (typeof foodCount === 'function') ? foodCount() : 99;
    if (cures.length && stock < 3) delta += 1.1;
    DIRECTOR69.pressure = links85Clamp((DIRECTOR69.pressure || 0) + delta * dt, 0, 100);
  } catch (e) {}
}

function links85CureFamily() {
  try {
    const day = (typeof dayCount === 'number') ? dayCount : 0;
    if (LINKS85.cureSaidDay === day) return;
    const cures = links85LivingCures();
    if (!cures.length) return;
    const stock = (typeof foodCount === 'function') ? foodCount() : 99;
    let familyBearer = false;
    for (let i = 0; i < cures.length; i++) {
      if (links85FamilyName(cures[i].name)) familyBearer = true;
    }
    if (stock < 4 && (familyBearer || (typeof story85Data === 'function' && story85Data().cureKnown))) {
      LINKS85.cureSaidDay = day;
      if (typeof story85Say === 'function') {
        story85Say(familyBearer
          ? 'Someone at your table still carries the gift. The pot is low. Do not let hunger decide.'
          : 'The gift is still living in this town, and the pot is nearly empty.', 6200);
      }
      if (typeof story85Cue === 'function') story85Cue('cure');
    }
  } catch (e) {}
}

function links85CrowdNote() {
  try {
    const crowd = links85Crowding();
    const day = (typeof dayCount === 'number') ? dayCount : 0;
    if (!crowd.crowded || LINKS85.crowdSaidDay === day) return;
    LINKS85.crowdSaidDay = day;
    if (typeof story85Say === 'function') {
      story85Say('Too many bodies for the beds. Tempers rise, and the trees notice the noise.', 5200);
    }
  } catch (e) {}
}

function links85Tick() {
  const now = (typeof performance !== 'undefined') ? performance.now() : Date.now();
  const dt = links85Clamp((now - (LINKS85.lastMs || now)) / 1000, 0, 0.1);
  LINKS85.lastMs = now;
  if (typeof running !== 'undefined' && !running) return;
  links85Vitals(dt);
  links85Rations();
  links85DirectorPressure(dt);
  links85CureFamily();
  links85CrowdNote();
}

function links85Report() {
  const crowd = links85Crowding();
  let wx = '';
  try { wx = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : ''; } catch (e) {}
  let gm = null, hm = null, stock = null;
  try { if (typeof growthMul === 'function') gm = growthMul(); } catch (e) {}
  try { if (typeof harvestMul === 'function') hm = harvestMul(); } catch (e) {}
  try { if (typeof foodCount === 'function') stock = foodCount(); } catch (e) {}
  return {
    defense: links85Defense(),
    walls: links85Walls(),
    safetyFund: links85SafetyFund(),
    safetyPosts: links85SafetyPosts(),
    gated: links85HasPolicy('gated'),
    nightWatch: links85HasPolicy('watch'),
    crowding: crowd,
    weather: wx,
    growthMul: gm,
    harvestMul: hm,
    stock: stock,
    hunger: (typeof P !== 'undefined' && P) ? P.hunger : null,
    thirst: (typeof P !== 'undefined' && P) ? P.thirst : null,
    raidTonight: LINKS85.raidOk,
    raidDay: LINKS85.raidDay,
    directorPhase: (typeof DIRECTOR69 !== 'undefined' && DIRECTOR69) ? DIRECTOR69.phase : null,
    directorPressure: (typeof DIRECTOR69 !== 'undefined' && DIRECTOR69) ? DIRECTOR69.pressure : null,
    paleRaidFn: (typeof paleRaidNight === 'function'),
    lastRation: LINKS85.lastRation,
    lastNote: LINKS85.lastNote,
    act: (typeof story85Data === 'function') ? story85Data().act : null,
    notoriety: (typeof story85Data === 'function') ? story85Data().notoriety : null
  };
}

{ try {
    if (typeof growthMul === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.growthMul) {
      growthMul = HH.host('growthMul', growthMul, 'growthMul#sol', true);
      HOOK102.hosted.growthMul = growthMul;
    }
    HH.on('growthMul:filter', function (m) { return links85WeatherCropMul(m); }, {id:'sol/links85-growthMul', owner:'sol', order:85});
  } catch (_) {} }

{ try {
    if (typeof harvestMul === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.harvestMul) {
      harvestMul = HH.host('harvestMul', harvestMul, 'harvestMul#sol', true);
      HOOK102.hosted.harvestMul = harvestMul;
    }
    HH.on('harvestMul:filter', function (m) { return links85WeatherCropMul(m); }, {id:'sol/links85-harvestMul', owner:'sol', order:85});
  } catch (_) {} }

{ try {
    if (typeof extraMood === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.extraMood) {
      extraMood = HH.host('extraMood', extraMood, 'extraMood#sol', true);
      HOOK102.hosted.extraMood = extraMood;
    }
    HH.on('extraMood:filter', function (r, e, bed, add) {
      try {
        const crowd = links85Crowding();
        if (crowd.crowded) {
          add(-Math.min(12, Math.round((crowd.ratio - 1) * 10) || 4), 'Crowded beds. People sleep in shifts.');
        } else if (crowd.beds === 0 && crowd.pop > 4) {
          add(-6, 'No proper beds for this many people');
        }
        if (hasEnemies && hasEnemies() && links85Defense() >= 0.35) {
          add(3, 'Walls and the watch keep the lanes quieter');
        }
      } catch (err) {}
      return r;
    }, {id:'sol/links85-extraMood', owner:'sol', order:85});
  } catch (_) {} }

{ try {
    if (typeof moodScore === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.moodScore) {
      moodScore = HH.host('moodScore', moodScore, 'moodScore#sol', true);
      HOOK102.hosted.moodScore = moodScore;
    }
    HH.on('moodScore:filter', function (m) {
      try {
        const crowd = links85Crowding();
        if (crowd.crowded) m -= Math.min(16, (crowd.ratio - 1) * 12);
      } catch (err) {}
      return m;
    }, {id:'sol/links85-moodScore', owner:'sol', order:85});
  } catch (_) {} }

{ try {
    if (typeof paleRaidNight === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.paleRaidNight) {
      paleRaidNight = HH.host('paleRaidNight', paleRaidNight, 'paleRaidNight#sol', true);
      HOOK102.hosted.paleRaidNight = paleRaidNight;
    }
    HH.on('paleRaidNight:filter', function (r) {
      const going = links85RaidTonight();
      if (going) { try { story85Data().flags.raidSeen = true; } catch (e) {} }
      return going;
    }, {id:'sol/links85-paleRaidNight', owner:'sol', order:85});
  } catch (_) {} }

{ /* [SOL v104] wrap -> HH.on */
  HH.on('beginWarning69:gate', function () {
    if (!links85RaidTonight()) {
      try { if (typeof threatPhase69 === 'function') threatPhase69('quiet', 2 + Math.random()); } catch (e) {}
      LINKS85.lastNote = 'warning-blocked-by-defense';
      return false;
    }
  }, { id: 'beginWarning69@v104:links85-gate', owner: 'sol', order: -10420, stage: null, direct: null });
  HH.on('beginWarning69:after', function (r) {
    if (r) {
      try { if (typeof story85Cue === 'function') story85Cue('raid'); } catch (e) {}
      try { story85Data().flags.raidSeen = true; } catch (e) {}
    }
  }, { id: 'beginWarning69@v104:links85-after', owner: 'sol', order: 10420, stage: null, direct: null });
}

{ /* [SOL v104] wrap -> HH.on */
  HH.on('beginIncursion69:gate', function () {
    if (!links85RaidTonight()) {
      try { if (typeof threatPhase69 === 'function') threatPhase69('recovery', 3); } catch (e) {}
      LINKS85.lastNote = 'incursion-blocked-by-defense';
      return false;
    }
  }, { id: 'beginIncursion69@v104:links85-gate', owner: 'sol', order: -10420, stage: null, direct: null });
  HH.on('beginIncursion69:after', function (r) {
    try {
      const def = links85Defense();
      if (def > 0.18 && typeof foes69 === 'function') {
        const F = foes69().filter(function (e) { return e && e.raid && !e.dead && !e.snatch; });
        const allow = Math.max(1, Math.round(Math.max(1, F.length) * (1 - def * 0.55)));
        let extra = F.length - allow;
        const hx = (typeof town !== 'undefined' && town && town.hall) ? town.hall.cx : 20;
        for (let i = 0; i < F.length && extra > 0; i++) {
          const e = F[i];
          e.retreat69 = e.retreat69 || { x: e.x < hx ? 4 : ((typeof SX === 'number') ? SX - 5 : 4), z: e.z };
          extra--;
        }
      }
    } catch (err) {}
    try { if (typeof story85Cue === 'function') story85Cue('raid'); } catch (e) {}
  }, { id: 'beginIncursion69@v104:links85-after', owner: 'sol', order: 10420, stage: null, direct: null });
}


function links85SelfTest() {
  const results = {};

  try {
    const orig = (typeof WX !== 'undefined' && WX) ? WX.kind : 'clear';
    WX.kind = 'rain';
    const rain = harvestMul();
    WX.kind = 'snow';
    const snow = harvestMul();
    WX.kind = orig;
    results.weatherCrops = { ok: rain > snow, rain: rain, snow: snow, note: 'rain harvestMul > snow harvestMul' };
  } catch (e) {
    results.weatherCrops = { ok: false, error: String(e) };
  }

  try {
    if (typeof P === 'undefined' || !P || typeof P.thirst !== 'number') {
      results.weatherThirst = { ok: false, note: 'player thirst not ready' };
    } else {
      const keepT = P.thirst, keepK = WX.kind;
      P.thirst = 50;
      WX.kind = 'rain';
      links85Vitals(10, true);
      const afterRain = P.thirst;
      P.thirst = keepT;
      WX.kind = keepK;
      results.weatherThirst = { ok: afterRain > 50, afterRain: afterRain, note: 'rain eases thirst over 10s of vitals' };
    }
  } catch (e) {
    results.weatherThirst = { ok: false, error: String(e) };
  }

  try {
    if (typeof P === 'undefined' || !P || typeof stockAdd !== 'function' || typeof FOODS === 'undefined') {
      results.rations = { ok: false, note: 'stock APIs not ready' };
    } else {
      const food = FOODS[0];
      const keepH = P.hunger;
      const keepStock = (town.stock && town.stock[food]) || 0;
      if (typeof stockAdd === 'function') stockAdd(food, 3);
      P.hunger = 20;
      LINKS85.lastRation = -99;
      const before = foodCount();
      links85Rations();
      results.rations = {
        ok: P.hunger > 20 && foodCount() < before,
        hunger: P.hunger,
        stockBefore: before,
        stockAfter: foodCount(),
        note: 'low hunger eats town stock'
      };
      P.hunger = keepH;
      if (town.stock) town.stock[food] = keepStock;
    }
  } catch (e) {
    results.rations = { ok: false, error: String(e) };
  }

  try {
    if (typeof town === 'undefined' || !town) throw new Error('no town');
    if (!town.fund) town.fund = { safety: 1, water: 1, health: 1, faith: 1 };
    if (!town.edicts) town.edicts = {};
    const keepFund = town.fund.safety;
    const keepG = !!town.edicts.gated;
    const keepW = !!town.edicts.watch;
    const base = links85Defense();
    town.fund.safety = 2;
    town.edicts.gated = true;
    town.edicts.watch = true;
    const boosted = links85Defense();
    town.fund.safety = keepFund;
    town.edicts.gated = keepG;
    town.edicts.watch = keepW;
    results.defense = { ok: boosted > base + 0.15, base: base, boosted: boosted, note: 'generous safety fund + gated + watch raise defense' };
  } catch (e) {
    results.defense = { ok: false, error: String(e) };
  }

  try {
    if (typeof town === 'undefined' || !town) throw new Error('no town');
    const keepBeds = town.beds;
    const keepRoom = town.roomBeds;
    town.beds = 1;
    town.roomBeds = 1;
    const c = links85Crowding();
    const low = moodScore();
    town.beds = Math.max(keepBeds || 0, (c.pop || 1) * 2);
    const high = moodScore();
    town.beds = keepBeds;
    town.roomBeds = keepRoom;
    results.crowding = { ok: c.beds === 1 && (c.pop <= 1 || c.crowded), crowding: c, note: 'beds=1 marks crowding when people outnumber beds' };
    results.crowdMood = { ok: c.pop <= 1 || low < high, lowBedsMood: low, roomyMood: high, pop: c.pop, note: 'crowding lowers moodScore' };
  } catch (e) {
    results.crowding = { ok: false, error: String(e) };
    results.crowdMood = { ok: false, error: String(e) };
  }

  try {
    LINKS85.raidDay = -1;
    const a = paleRaidNight();
    const cached = LINKS85.raidOk;
    const again = paleRaidNight();
    results.unify = {
      ok: a === cached && again === a && typeof beginWarning69 === 'function' && typeof beginIncursion69 === 'function' && typeof directorTick69 === 'function',
      paleRaidNight: a,
      cached: cached,
      stable: again === a,
      note: 'paleRaidNight and director warning/incursion share links85RaidTonight'
    };
  } catch (e) {
    results.unify = { ok: false, error: String(e) };
  }

  try {
    const d = (typeof story85Data === 'function') ? story85Data() : {};
    const buy = (typeof buyPerson72 === 'function') ? Function.prototype.toString.call(buyPerson72) : '';
    const spawn = (typeof spawnNewcomer === 'function') ? Function.prototype.toString.call(spawnNewcomer) : '';
    const ship = (typeof orderShipment67 === 'function') ? Function.prototype.toString.call(orderShipment67) : '';
    results.attention = {
      ok: typeof d.notoriety === 'number' && /story85Note/.test(buy) && /story85Note/.test(spawn) && /story85Note/.test(ship),
      notoriety: d.notoriety,
      slavery: d.slavery,
      note: 'buying slaves, settlers and trade raise notoriety'
    };
  } catch (e) {
    results.attention = { ok: false, error: String(e) };
  }

  try {
    const feed = (typeof feedLiving71 === 'function') ? Function.prototype.toString.call(feedLiving71) : '';
    results.cure = {
      ok: typeof links85LivingCures === 'function' && /story85Cue/.test(feed),
      livingCures: links85LivingCures().length,
      playerPale: links85PlayerPale(),
      note: 'finite eat-cure plus extra pale hunger and family/food captions'
    };
  } catch (e) {
    results.cure = { ok: false, error: String(e) };
  }

  results.allOk = Object.keys(results).every(function (k) { return results[k] && results[k].ok; });
  return results;
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.LINKS85 = LINKS85;
      window.HG.links85Defense = links85Defense;
      window.HG.links85Crowding = links85Crowding;
      window.HG.links85RaidTonight = links85RaidTonight;
      window.HG.links85Report = links85Report;
      window.HG.links85Tick = links85Tick;
      window.HG.links85SelfTest = links85SelfTest;
    }
  } catch (e) {}
}, 0);

/* ===================== [LINKS v85] END ===================== */

/* ===================== [PIECE 01] BEGIN ===================== */
/* Landfall through first night/supper. Additive. Do not touch visuals or score engines. */
const PIECE01 = { version: 1, ready: false, data: null };

function piece01Data() {
  if (!PIECE01.data) {
    PIECE01.data = {
      flags: {
        willaMet: false,
        willaChoice: '',
        charterStruck: false,
        vastareiLocked: false,
        satWithWilla: false,
        observedLatch: false,
        observedShutter: false,
        observedCharter: false,
        observedExtraBowl: false,
        observedCrowding: false,
        latchMended: false,
        willaLightChosen: false,
        willaLightRefused: false,
        sleptBeforeLatch: false,
        supperSeen: false,
        supperChoice: '',
        broughtFood: false,
        wetCoatSeen: false,
        spentMarkedGold: false,
        firstNightDone: false,
        journalOpened: false
      },
      journal: [],
      remembers: [],
      relations: { 'Willa Reed': 'stranger', 'Amara Vale': 'stranger' }
    };
  }
  return PIECE01.data;
}

function piece01Rel(name, state) {
  const d = piece01Data();
  if (name) d.relations[name] = state;
}

function piece01JournalAdd(id, title, body) {
  const d = piece01Data();
  if (d.journal.some(function (j) { return j.id === id; })) return;
  const day = (typeof dayCount === 'number') ? dayCount : 1;
  d.journal.push({ id: id, title: title, body: body, day: day });
}

function piece01Remember(id, text, silent) {
  const d = piece01Data();
  if (d.remembers.some(function (r) { return r.id === id; })) return;
  const day = (typeof dayCount === 'number') ? dayCount : 1;
  d.remembers.push({ id: id, text: text, day: day });
  if (silent) return;
  try {
    if (typeof toast === 'function') {
      toast('remember86', 'Valle de la Ceniza will remember that. ' + text, 6200);
    }
  } catch (e) {}
  try {
    if (typeof caption === 'function') caption('Valle de la Ceniza will remember that.');
  } catch (e) {}
  try { if (typeof story85Cue === 'function') story85Cue('tension', 6); } catch (e) {}
}

function piece01HideLeave() {
  try {
    const b = document.getElementById('sceneExit69');
    if (b) b.style.display = 'none';
    const hint = document.querySelector('#scene69 small');
    if (hint) hint.textContent = 'Choose your words. Leaving does not choose for you.';
  } catch (e) {}
}

function piece01InjectObserves(ids) {
  try {
    const scene = document.getElementById('scene69');
    if (!scene || scene.querySelector('[data-piece01-obs]')) return;
    const row = document.createElement('div');
    row.setAttribute('data-piece01-obs', '1');
    row.style.margin = '8px 0';
    const labels = {
      latch: 'Observe the latch',
      shutter: 'Observe the blue shutter',
      charter: 'Observe the word on the charter',
      bowl: 'Observe the extra bowl'
    };
    ids.forEach(function (id) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = labels[id] || ('Observe ' + id);
      b.onclick = function (ev) {
        if (ev) { ev.preventDefault(); ev.stopPropagation(); }
        piece01ApplyObserve(id, false);
      };
      row.appendChild(b);
    });
    const line = scene.querySelector('.sceneLine69');
    if (line && line.parentNode) line.parentNode.insertBefore(row, line.nextSibling);
    else scene.appendChild(row);
  } catch (e) {}
}

function piece01ApplyObserve(id, silent) {
  const d = piece01Data();
  const notes = {
    latch: {
      flag: 'observedLatch',
      say: 'It already knows the wind better than I do. Someone has used this catch from both sides.',
      title: 'The latch',
      body: 'The catch is worn from inside and out. Willa said her sister knows this floor.'
    },
    shutter: {
      flag: 'observedShutter',
      say: 'Someone chose this color on purpose. It is not here to please a charter.',
      title: 'The blue shutter',
      body: 'The blue is Willa’s. She will not thank me for painting over it.'
    },
    charter: {
      flag: 'observedCharter',
      say: 'Abandoned. A thumb can still hide the name I am wearing.',
      title: 'The stolen charter',
      body: 'I am still walking under a name I took off a dead man. The paper says no one lives here.'
    },
    bowl: {
      flag: 'observedExtraBowl',
      say: 'This place is not for me.',
      title: 'The extra bowl',
      body: 'Amara set a place I am not meant to fill. I do not have to like why.'
    }
  };
  const n = notes[id];
  if (!n) return false;
  d.flags[n.flag] = true;
  piece01JournalAdd('obs-' + id, n.title, n.body);
  if (!silent) {
    try { if (typeof story85Say === 'function') story85Say(n.say, 5000); } catch (e) {}
    try { if (typeof toast === 'function') toast('obs86', n.say, 4800); } catch (e) {}
  }
  return true;
}

function piece01MaybeCrowding() {
  try {
    const d = piece01Data();
    if (d.flags.observedCrowding) return;
    if (typeof links85Crowding !== 'function') return;
    const c = links85Crowding();
    if (!c || !(c.crowded || (c.pop > c.beds && c.beds > 0))) return;
    d.flags.observedCrowding = true;
    piece01JournalAdd('crowding', 'Beds and bodies',
      'More people than beds (' + c.pop + ' people, ' + c.beds + ' beds). Someone will sleep in shifts or not at all. The woods can hear that kind of noise.');
  } catch (e) {}
}

function piece01WillaLine() {
  let line = (typeof A70_TEXT !== 'undefined' && A70_TEXT.willa)
    ? A70_TEXT.willa
    : 'Read that word again. Abandoned. There are fifteen of us. Start by crossing it out. Then help me mend the door before my sister comes home.';
  try {
    const L = (typeof campaignOn70 === 'function' && campaignOn70() && typeof letters72 === 'function') ? letters72() : null;
    if (L && L.read && L.read.latin < 25) {
      line = 'You cannot read your own paper? Then hear it. Abandoned. There are fifteen of us. Start by crossing it out. Then help me mend the door before my sister comes home.';
      try {
        L.aloud = L.aloud || {};
        L.aloud.charter = L.aloud.charter || {
          by: 'Willa Reed',
          uid: (typeof CAMP70 !== 'undefined' ? CAMP70.cast['Willa Reed'] : 0),
          day: (typeof dayCount === 'number' ? dayCount : 1),
          at: (typeof now71 === 'function' ? now71() : 0)
        };
      } catch (e) {}
    }
  } catch (e) {}
  return '“' + line + '”';
}

function piece01ApplyWillaChoice(kind) {
  const d = piece01Data();
  d.flags.willaMet = true;
  d.flags.willaChoice = kind;
  try {
    if (typeof campaignEvent70 === 'function') {
      const ev = {
        listen: 'The word abandoned was crossed out in Willa’s presence.',
        disagree: 'The player would not strike the word abandoned, and still offered to mend the door.',
        cruel: 'The player called Willa’s home abandoned to her face.',
        work: 'The player put Willa’s latch ahead of the paper.'
      };
      campaignEvent70('charter', ev[kind] || ev.work);
    }
  } catch (e) {}
  if (kind === 'listen') {
    try { if (typeof CAMP70 !== 'undefined') CAMP70.charter = 'amended'; } catch (e) {}
    d.flags.charterStruck = true;
    piece01Rel('Willa Reed', 'useful-hands');
    piece01Remember('cross-out', 'you crossed out “abandoned” where Willa could see.');
    piece01JournalAdd('cross-out', 'The word', 'I crossed out abandoned where she could see. She started telling me who still lives here, by their doors, not as a list for anyone else.');
  } else if (kind === 'disagree') {
    try { if (typeof CAMP70 !== 'undefined') CAMP70.charter = 'claimed'; } catch (e) {}
    piece01Rel('Willa Reed', 'cold');
    piece01Remember('kept-word', 'you would not strike the word abandoned.');
    piece01JournalAdd('kept-word', 'The grant', 'I would not deface the paper. I said I would still mend the door. She took the charter back without warmth.');
  } else if (kind === 'cruel') {
    try { if (typeof CAMP70 !== 'undefined') CAMP70.charter = 'claimed'; } catch (e) {}
    d.flags.vastareiLocked = true;
    piece01Rel('Willa Reed', 'witnessed-cruelty');
    try {
      if (typeof addFriend === 'function' && typeof campaignPerson70 === 'function') {
        const w = campaignPerson70('Willa Reed');
        if (w) addFriend(w, -8);
      }
    } catch (e) {}
    try { if (typeof story85Note === 'function') story85Note(1.0, 'dead-name-spoken'); } catch (e) {}
    piece01Remember('called-empty', 'you called her home empty to her face.');
    piece01JournalAdd('called-empty', 'What I said at the door', 'I told her that if the crown called it abandoned, that is what it is. She heard me. So did the house.');
  } else if (kind === 'work') {
    piece01Rel('Willa Reed', 'useful-hands');
    piece01Remember('latch-first', 'you put the latch ahead of the paper.');
    piece01JournalAdd('latch-first', 'The latch first', 'I said we could argue about paper after her sister was kept out. The blue on the shutter is hers.');
  }
}

function piece01OfferSit(e) {
  const actor = e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Willa Reed') : null);
  try { if (typeof story85Cue === 'function') story85Cue('hearth', 12); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece01-sit',
    actor: actor || undefined,
    title: 'The threshold plank',
    gesture: 'listen',
    line: 'The plank is dry enough to sit. Willa does not invite you in. The pantry door stays shut.',
    choices: [
      { id: 'p01-sit', text: 'Sit with her a while.', run: function () { piece01ApplySit(); piece01AfterSit(actor, 'sat'); } },
      { id: 'p01-stand', text: 'I’ll stand and see to the doors.', run: function () { piece01AfterSit(actor, 'stand'); } },
      { id: 'p01-sister', text: 'Ask about her sister without sitting.', run: function () { piece01AfterSit(actor, 'ask'); } },
      { id: 'p01-to-lights', text: 'I need to see which houses can take a light tonight.', run: function () { piece01AfterSit(actor, 'lights'); } }
    ]
  });
  setTimeout(piece01HideLeave, 0);
  return r;
}

function piece01ApplySit() {
  const d = piece01Data();
  d.flags.satWithWilla = true;
  piece01Rel('Willa Reed', d.relations['Willa Reed'] === 'witnessed-cruelty' ? 'witnessed-cruelty' : 'keeper');
  piece01Remember('sat-willa', 'you sat with Willa before night.');
  let extra = 'Willa’s sister is sick in the way this island means sick: herself, and hungry, and coming home. The pantry is not a joke.';
  if (d.flags.observedLatch) extra += ' She saw that I had already looked at the catch.';
  if (d.flags.observedShutter) extra += ' She said the blue is hers.';
  piece01JournalAdd('sat-willa', 'On the threshold', extra);
}

function piece01AfterSit(actor, kind) {
  if (kind === 'sat' || kind === 'ask') {
    try {
      if (typeof story85Say === 'function') {
        story85Say('Willa: She knows this floor. She knows the catch. I am not asking you to open the pantry. I am asking you not to pretend she was never a person.', 7000);
      }
    } catch (e) {}
  }
  try { if (typeof openNight70 === 'function') openNight70(0); } catch (e) {}
}

function piece01WillaTalk(e) {
  const d = piece01Data();
  d.flags.willaMet = true;
  piece01JournalAdd('landed', 'The ship has gone',
    'I have royal gold, a dead man’s charter, and seven people who came with me. The paper says abandoned. The smoke from these houses says otherwise.');
  piece01MaybeCrowding();
  try { if (typeof story85Cue === 'function') story85Cue('tension', 8); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece01-willa',
    actor: e,
    title: 'Willa Reed · The door',
    gesture: 'resolve',
    line: piece01WillaLine(),
    choices: [
      { id: 'p01-listen', text: '“I’ll cross it out. Tell me who still lives here.”', run: function () { piece01ApplyWillaChoice('listen'); piece01OfferSit(e); } },
      { id: 'p01-disagree', text: '“The grant is lawful. I won’t deface it. I will mend the door.”', run: function () { piece01ApplyWillaChoice('disagree'); try { openNight70(0); } catch (err) {} } },
      { id: 'p01-cruel', text: '“If the crown called it abandoned, that is what it is. Move aside.”', run: function () { piece01ApplyWillaChoice('cruel'); try { openNight70(0); } catch (err) {} } },
      { id: 'p01-work', text: '“I’ll mend the latch first. We can argue about paper after your sister is kept out.”', run: function () { piece01ApplyWillaChoice('work'); piece01OfferSit(e); } }
    ]
  });
  setTimeout(function () {
    piece01HideLeave();
    piece01InjectObserves(['latch', 'shutter', 'charter']);
  }, 0);
  return r;
}

function piece01OnSupperOpen() {
  const d = piece01Data();
  if (!d.flags.wetCoatSeen) {
    d.flags.wetCoatSeen = true;
    piece01JournalAdd('wet-coat', 'A hand at the edge of the light',
      'A woman in a wet coat lifted her hand toward Willa’s door. Nobody waved back. I am not going to write a joke here.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 22); } catch (e) {}
    try {
      setTimeout(function () {
        try { if (typeof story85ClearCue === 'function') story85ClearCue(); } catch (e) {}
        try {
          if (typeof story85Say === 'function') {
            story85Say('At the edge of the light, a woman in a wet coat lifts her hand toward Willa’s door. Nobody waves back.', 6500);
          }
        } catch (e) {}
      }, 6000);
    } catch (e) {}
  }
  piece01JournalAdd('supper-laid', 'Supper is laid',
    'Amara will remember who comes. The common pot is the same pile we will miss in winter.');
}

function piece01ApplySupperChoice(kind) {
  const d = piece01Data();
  d.flags.supperSeen = true;
  d.flags.supperChoice = kind;
  if (kind === 'listen') {
    piece01Rel('Amara Vale', 'keeper');
    piece01JournalAdd('amara-mother', 'The extra place',
      'Amara said the place is for her mother. She is not asking me to love her. She is asking me not to make her disappear twice.');
    try { if (typeof story85Say === 'function') story85Say('Amara: My mother. I am not asking you to love her. I am asking you not to make her disappear twice.', 6500); } catch (e) {}
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 10); } catch (e) {}
  } else if (kind === 'work') {
    d.flags.broughtFood = true;
    piece01Rel('Amara Vale', 'useful-hands');
    piece01Remember('brought-food', 'you brought something useful, not only yourself.');
    piece01JournalAdd('brought-food', 'Something useful', 'I put food where it would be eaten. She told me to sit somewhere else — not in her mother’s place.');
    try {
      if (typeof foodInBag === 'function' && foodInBag()) {
        /* food already in bag; story only */
      } else if (typeof eatFromStock === 'function') {
        eatFromStock();
      }
    } catch (e) {}
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 10); } catch (e) {}
  } else if (kind === 'disagree') {
    piece01Rel('Amara Vale', 'cold');
    piece01JournalAdd('shut-door', 'Shut the door', 'I said if she comes to the light we shut the door. Amara said I cannot shut a memory that knows the latch.');
    try { if (typeof story85Say === 'function') story85Say('Amara: You can shut a door. You cannot shut a memory that knows the latch.', 6000); } catch (e) {}
  } else if (kind === 'cruel') {
    piece01Rel('Amara Vale', 'witnessed-cruelty');
    piece01Remember('table-cruel', 'you said that at her table.');
    piece01JournalAdd('table-cruel', 'At her table', 'I said she was setting a place for a thing that eats people. She said she has met hunger, and she has also met her mother.');
    try { if (typeof story85Say === 'function') story85Say('Amara: I have met hunger. I have also met my mother.', 6000); } catch (e) {}
  }
}

function piece01SupperTalk(e) {
  piece01OnSupperOpen();
  try { if (typeof story85Cue === 'function') story85Cue('supper'); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece01-supper',
    actor: e,
    title: 'Amara Vale · The first supper',
    gesture: 'listen',
    line: '“Bring something useful to the table. We will remember who actually came. Leave the extra place. You don’t have to like why.”',
    choices: [
      { id: 'p01-sup-listen', text: '“I’ll leave the place. Tell me who it is for.”', run: function () { piece01ApplySupperChoice('listen'); } },
      { id: 'p01-sup-work', text: '“I brought food. Put it where it will be eaten.”', run: function () { piece01ApplySupperChoice('work'); } },
      { id: 'p01-sup-no', text: '“If she comes to the light, we shut the door.”', run: function () { piece01ApplySupperChoice('disagree'); } },
      { id: 'p01-sup-cruel', text: '“You are setting a place for a thing that eats people.”', run: function () { piece01ApplySupperChoice('cruel'); } }
    ]
  });
  setTimeout(function () {
    piece01HideLeave();
    piece01InjectObserves(['bowl']);
  }, 0);
  return r;
}

function piece01OnLight(index, on) {
  try {
    const h = (typeof campaignHome70 === 'function') ? campaignHome70(index) : null;
    const d = piece01Data();
    if (index === 0 || (h && /willa/i.test(String(h.name || h.label || '')))) {
      if (on) {
        d.flags.willaLightChosen = true;
        piece01Remember('lit-willa', 'you spent fuel on her door.');
        piece01JournalAdd('lit-willa', 'Her door', 'I marked Willa’s house to keep a light. Her sister will still come. Light only changes how.');
      } else {
        d.flags.willaLightRefused = true;
        piece01Remember('dark-willa', 'her shutter stayed dark because you chose other houses.');
      }
    }
    piece01JournalAdd('stock-light', 'The common pile',
      'The shared logs are also the town’s night. Two logs a house, every dusk we choose to see.');
  } catch (e) {}
}

function piece01OnLatch() {
  const d = piece01Data();
  try {
    if (typeof CAMP70 !== 'undefined' && CAMP70.repair && (CAMP70.repair.done || CAMP70.repair.held)) {
      d.flags.latchMended = true;
      piece01Remember('latch-work', 'you put your hands to the catch before night.');
      piece01JournalAdd('latch-work', 'Three logs', 'A door that will not open from the habit she remembers. She will still come.');
      try { if (typeof story85Cue === 'function') story85Cue('repair', 10); } catch (e) {}
    }
  } catch (e) {}
}

function piece01OnSleepStart() {
  try {
    if (typeof campaignOn70 !== 'function' || !campaignOn70()) return;
    const undone = !(typeof CAMP70 !== 'undefined' && CAMP70.repair && (CAMP70.repair.done || CAMP70.repair.held));
    if (undone) {
      piece01Data().flags.sleptBeforeLatch = true;
      piece01Remember('slept-unmended', 'you slept before Willa’s latch was mended.');
      piece01JournalAdd('slept-unmended', 'I chose rest', 'The catch still knows her hand. The town kept living while I slept.');
      try { if (typeof story85Cue === 'function') story85Cue('night', 10); } catch (e) {}
    }
  } catch (e) {}
}

function piece01WarnSleepPanel() {
  try {
    if (typeof campaignOn70 !== 'function' || !campaignOn70()) return;
    const undone = !(typeof CAMP70 !== 'undefined' && CAMP70.repair && (CAMP70.repair.done || CAMP70.repair.held));
    if (!undone) return;
    toast('piece01', 'Willa: She knows this floor. If you sleep, sleep facing the door.', 5600);
    const panel = document.querySelector('#screen .panel, .panel');
    if (panel && !panel.querySelector('[data-piece01-sleep]')) {
      const n = document.createElement('p');
      n.setAttribute('data-piece01-sleep', '1');
      n.textContent = 'She knows this floor. If you sleep, sleep facing the door.';
      panel.insertBefore(n, panel.firstChild.nextSibling);
    }
  } catch (e) {}
}

function piece01OnMorning() {
  const d = piece01Data();
  if (d.flags.firstNightDone) return;
  d.flags.firstNightDone = true;
  const bits = [];
  if (d.flags.charterStruck) bits.push('I struck the word abandoned.');
  else if (d.flags.willaChoice) bits.push('I would not strike the word.');
  if (d.flags.satWithWilla) bits.push('I sat on her threshold.');
  if (d.flags.latchMended) bits.push('The latch was in work.');
  if (d.flags.sleptBeforeLatch) bits.push('I slept before it was mended.');
  if (d.flags.willaLightChosen) bits.push('I paid fuel for her door.');
  if (d.flags.supperSeen) bits.push('I came to the first supper.');
  if (d.flags.broughtFood) bits.push('I brought food.');
  if (d.flags.spentMarkedGold) bits.push('The king’s gold left my purse.');
  if (d.flags.wetCoatSeen) bits.push('A wet-coat hand waited at the edge of the light.');
  piece01JournalAdd('first-morning', 'What I have kept', bits.join(' ') || 'The first night ended.');
  try {
    if (typeof story85Cue === 'function') story85Cue(d.flags.latchMended && !d.flags.sleptBeforeLatch ? 'morning' : 'night', 12);
  } catch (e) {}
}

function piece01OpenJournal() {
  const d = piece01Data();
  d.flags.journalOpened = true;
  try {
    if (document.pointerLockElement) document.exitPointerLock();
    inMenu = true; paused = true;
    if (typeof setHud === 'function') setHud(false);
  } catch (e) {}
  const j = d.journal.map(function (e) {
    return '<h3>' + (typeof htmlText67 === 'function' ? htmlText67(e.title) : e.title) + '</h3><p>' +
      (typeof htmlText67 === 'function' ? htmlText67(e.body) : e.body) + '</p>';
  }).join('') || '<p>Walk the island. Look closely. Talk. What you keep will be written here.</p>';
  const rem = d.remembers.map(function (e) {
    return '<li>Valle de la Ceniza will remember that ' + (typeof htmlText67 === 'function' ? htmlText67(e.text) : e.text) + '</li>';
  }).join('');
  const rel = Object.keys(d.relations).map(function (name) {
    return '<li>' + name + ' · ' + d.relations[name] + '</li>';
  }).join('');
  const html = '<div class="panel wide" id="piece01journal"><h2>What I have kept</h2>' +
    '<p>Accounts of what I saw or was told. They may disagree. None of them invent a person I have not met.</p>' +
    j +
    (rem ? '<h3>Valle de la Ceniza will remember</h3><ul>' + rem + '</ul>' : '') +
    (rel ? '<h3>How we stand</h3><ul>' + rel + '</ul>' : '') +
    '<button class="btn pri" id="piece01journal-close">Close journal</button></div>';
  try { if (typeof showScreen === 'function') showScreen(html); } catch (e) {
    try { document.body.insertAdjacentHTML('beforeend', html); } catch (err) {}
  }
  setTimeout(function () {
    const b = document.getElementById('piece01journal-close');
    if (b) b.onclick = function () {
      try { if (typeof closePanel === 'function') closePanel(); } catch (e) {}
      try { if (typeof hideScreen === 'function') hideScreen(); } catch (e) {}
    };
  }, 0);
  return true;
}

function piece01SelfTest() {
  const results = {};
  try {
    const d = piece01Data();
    piece01Remember('test-rem', 'a test that will be removed.', true);
    results.remember = { ok: d.remembers.some(function (r) { return r.id === 'test-rem'; }) };
    piece01JournalAdd('test-j', 'Test', 'Body');
    results.journal = { ok: d.journal.some(function (j) { return j.id === 'test-j'; }) };
    piece01ApplyWillaChoice('listen');
    results.willa = { ok: d.flags.willaChoice === 'listen' && d.flags.charterStruck };
    piece01ApplyObserve('latch', true);
    results.observe = { ok: !!d.flags.observedLatch };
    piece01ApplySit();
    results.sit = { ok: !!d.flags.satWithWilla };
    piece01OnSupperOpen();
    piece01ApplySupperChoice('listen');
    results.supper = { ok: d.flags.supperSeen && d.flags.wetCoatSeen };
    d.flags.sleptBeforeLatch = false;
    piece01Data().flags.sleptBeforeLatch = false;
    try {
      if (typeof CAMP70 !== 'undefined') {
        CAMP70.repair = CAMP70.repair || { done: false, held: false };
        const keep = { done: CAMP70.repair.done, held: CAMP70.repair.held };
        CAMP70.repair.done = false; CAMP70.repair.held = false;
        piece01OnSleepStart();
        results.sleep = { ok: !!d.flags.sleptBeforeLatch };
        CAMP70.repair.done = keep.done; CAMP70.repair.held = keep.held;
      } else {
        piece01OnSleepStart();
        results.sleep = { ok: true, note: 'no CAMP70' };
      }
    } catch (e) { results.sleep = { ok: false, error: String(e) }; }
    const crowd = (typeof links85Crowding === 'function') ? links85Crowding() : null;
    results.crowdHook = { ok: !!crowd };
    results.stockHook = { ok: typeof eatFromStock === 'function' && typeof foodCount === 'function' };
    results.attention = { ok: typeof story85Note === 'function' };
    results.soundtrack = { ok: typeof story85Cue === 'function' };
    results.cinematicsIntact = { ok: typeof cine84Play === 'function' && typeof cine84Landfall === 'function' };
    results.openJournal = { ok: typeof piece01OpenJournal === 'function' };
    d.remembers = d.remembers.filter(function (r) { return r.id !== 'test-rem'; });
    d.journal = d.journal.filter(function (j) { return j.id !== 'test-j'; });
    results.allOk = Object.keys(results).every(function (k) { return results[k] && results[k].ok; });
  } catch (e) {
    return { allOk: false, error: String(e && e.stack || e) };
  }
  return results;
}

function piece01BootJournal() {
  piece01JournalAdd('landed', 'The ship has gone',
    'I have royal gold, a dead man’s charter, and seven people who came with me. The paper says abandoned. The smoke from these houses says otherwise.');
}

{ const old = talkCampaign70;
  talkCampaign70 = function (e) {
    try {
      if (e && e.v && e.v.name === 'Willa Reed' && typeof campaignOn70 === 'function' && campaignOn70()) {
        return piece01WillaTalk(e);
      }
      if (e && e.v && e.v.name === 'Amara Vale' && typeof CAMP70 !== 'undefined' && CAMP70.supper && CAMP70.supper.status === 'open' && !piece01Data().flags.supperSeen) {
        return piece01SupperTalk(e);
      }
    } catch (err) {}
    return old.apply(this, arguments);
  };
}

{ const old = campaignSupperTick70;
  campaignSupperTick70 = function (dt) {
    const before = (typeof CAMP70 !== 'undefined' && CAMP70.supper) ? CAMP70.supper.status : '';
    const r = old.apply(this, arguments);
    try {
      if (typeof CAMP70 !== 'undefined' && CAMP70.supper && CAMP70.supper.status === 'open' && before !== 'open') {
        piece01OnSupperOpen();
      }
    } catch (e) {}
    return r;
  };
}

{ const old = openNight70;
  openNight70 = function () {
    const r = old.apply(this, arguments);
    try {
      piece01MaybeCrowding();
      const box = document.querySelector('#screen .panel, .panel.chapter70, .panel');
      if (box && !box.querySelector('[data-piece01-night]')) {
        const n = document.createElement('p');
        n.setAttribute('data-piece01-night', '1');
        n.textContent = 'The common pile of logs is also the town’s night. Coin spent at Gil’s stack is the king’s gold — it keeps a stain in the seams.';
        const note = box.querySelector('.note');
        if (note) box.insertBefore(n, note);
        else box.appendChild(n);
      }
    } catch (e) {}
    return r;
  };
}

{ const old = setNightPriority70;
  setNightPriority70 = function (index, on) {
    const r = old.apply(this, arguments);
    try { piece01OnLight(index, on); } catch (e) {}
    return r;
  };
}

{ const old = repairFirstDoor70;
  repairFirstDoor70 = function () {
    const r = old.apply(this, arguments);
    try { piece01OnLatch(); } catch (e) {}
    return r;
  };
}

{ const old = openSleep65;
  openSleep65 = function () {
    const r = old.apply(this, arguments);
    try { piece01WarnSleepPanel(); } catch (e) {}
    return r;
  };
}

{ const old = startSleep65;
  startSleep65 = function () {
    try { piece01OnSleepStart(); } catch (e) {}
    return old.apply(this, arguments);
  };
}

{ const old = morningReport70;
  morningReport70 = function () {
    const r = old.apply(this, arguments);
    try { piece01OnMorning(); } catch (e) {}
    return r;
  };
}

{ const old = buyCrewWood70;
  buyCrewWood70 = function () {
    const r = old.apply(this, arguments);
    try {
      if (r !== false) {
        piece01Data().flags.spentMarkedGold = true;
        piece01Remember('marked-gold', 'you spent the king’s gold where the seams could be seen.');
        piece01JournalAdd('marked-gold', 'The seams', 'Coin with a king’s face spends. It also talks.');
        try { if (typeof story85Cue === 'function') story85Cue('gold', 8); } catch (e) {}
      }
    } catch (e) {}
    return r;
  };
}

{ const old = loreJournal63;
  loreJournal63 = function () {
    const r = old.apply(this, arguments);
    try {
      const box = document.getElementById('lorelist63') || document.querySelector('.panel');
      if (box && !document.getElementById('piece01-open-from-lore')) {
        const b = document.createElement('button');
        b.id = 'piece01-open-from-lore';
        b.className = 'btn pri';
        b.textContent = 'What I have kept · journal';
        b.onclick = function () { piece01OpenJournal(); };
        box.insertBefore(b, box.firstChild);
      }
    } catch (e) {}
    return r;
  };
}

{ const old = playStoryScene69;
  playStoryScene69 = function (q) {
    const r = old.apply(this, arguments);
    try {
      if (q && q.id && String(q.id).indexOf('piece01') === 0) setTimeout(piece01HideLeave, 0);
    } catch (e) {}
    return r;
  };
}

{ 
  HH.on("extSave:filter",function(data){
    try { data.piece01 = JSON.parse(JSON.stringify(piece01Data())); } catch (e) {}
    return data;
  },{id:"extSave@v101:22006",owner:"sol",order:22006,stage:"extSave#24",direct:null});
}
{ 
  HH.on("extLoad:filter",function(r,data){
    try {
      if (data && data.piece01) PIECE01.data = Object.assign(piece01Data(), data.piece01);
    } catch (e) {}
    return r;
  },{id:"extLoad@v101:22013",owner:"sol",order:22013,stage:"extLoad#51",direct:null});
}

{ /* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:22023). */ const old = startGame;
  startGame = function () {
    PIECE01.ready = true;
    PIECE01.data = null;
    piece01Data();
    const r = old.apply(this, arguments);
    try { piece01BootJournal(); } catch (e) {}
    return r;
  };
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.PIECE01 = PIECE01;
      window.HG.piece01Data = piece01Data;
      window.HG.piece01SelfTest = piece01SelfTest;
      window.HG.piece01OpenJournal = piece01OpenJournal;
      window.HG.piece01Remember = piece01Remember;
      window.HG.piece01WillaTalk = piece01WillaTalk;
      window.HG.piece01SupperTalk = piece01SupperTalk;
    }
  } catch (e) {}
}, 0);

