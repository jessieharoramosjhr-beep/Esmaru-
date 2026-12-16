/* ===================== [COAST HAZARDS v1.13.4] =====================
   Seawater drinking, the hazardous plants already in Esmaru, and six Canary-coast hazards.
   Rules live in coast-hazards.js (CoastHazards) so they can be tested without WebGL.
   Saves: optional field coast113. Missing on an old save, which loads with no effects.
   Visuals: one reused buffer, drawn only near the sea, skipped entirely inland. Phone quality draws fewer quads, still one draw. */
const C113 = typeof CoastHazards !== 'undefined' ? CoastHazards : null;
const HZ = C113 ? C113.blank() : { salt: 0 };
HZ.cd = Object.create(null);
HZ.t = 0;
HZ.sawScratch = -99;
HZ.wasWet = false;
HZ.windHeld = 0;
HZ.blown = 0;
HZ.waveN = -1;
HZ.surgeN = -1;
HZ.nearSea = false;
HZ.hudKey = '';
HZ.slowAcc = 0;
HZ.scrapeClock = 0;
HZ.jy = [{ x: 0, z: 0, y: 0, life: 0 }, { x: 0, z: 0, y: 0, life: 0 }, { x: 0, z: 0, y: 0, life: 0 }, { x: 0, z: 0, y: 0, life: 0 }];
HZ.band = [{ x: 0, z: 0, on: 0 }, { x: 0, z: 0, on: 0 }, { x: 0, z: 0, on: 0 }];
HZ.vert = new Float32Array(7 * 6 * 16);
HZ.icon = Object.create(null);
HZ.exitWas = false;

(function () {
  if (!C113) return;
  const SVG = {
    salt: '<path d="M8 1.5 L12 7 L8 14.5 L4 7 Z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    scratch: '<path d="M3 12 L7 4 M7 12 L11 4 M11 12 L14 5" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    burn: '<path d="M8 2 C8 6 12 7 12 10 A4 4 0 1 1 4 10 C4 7 8 6 8 2Z" fill="#e07a3a"/>',
    prick: '<path d="M8 1.5 L9.2 8 L8 14.5 L6.8 8 Z" fill="currentColor"/>',
    itch: '<circle cx="5" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="5" r="1.2"/><circle cx="12" cy="8" r="1.2"/><circle cx="7" cy="11" r="1.2"/>',
    dizzy: '<path d="M8 3 a5 5 0 1 1 -1 1" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/>',
    sting: '<path d="M8 2 C11 6 11 9 8 14 C5 9 5 6 8 2Z" fill="#6a4ad4"/>',
    limp: '<path d="M3 12 H13 L12 8 H6 L5 6 H3Z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    wave: '<path d="M1 9 Q4 5 7 9 T13 9" fill="none" stroke="#9fd0e8" stroke-width="1.5"/>',
    rip: '<path d="M3 8 H12 M9 5 L13 8 L9 11" fill="none" stroke="#7ec8e8" stroke-width="1.5"/>',
    spine: '<circle cx="8" cy="8" r="2" fill="currentColor"/><path d="M8 2 V5 M8 11 V14 M2 8 H5 M11 8 H14 M4 4 L6 6 M12 4 L10 6 M4 12 L6 10 M12 12 L10 10" stroke="currentColor" stroke-width="1.1"/>',
    scrape: '<path d="M3 11 L11 3 M5 13 L13 5" stroke="#e07070" stroke-width="1.4"/>',
    tide: '<rect x="3" y="2" width="10" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    surge: '<path d="M2 11 L8 5 L14 11" fill="none" stroke="#d8e6ee" stroke-width="1.5"/>'
  };
  const st = document.createElement('style');
  st.textContent = '#haz113{position:absolute;z-index:3;left:calc(max(10px,env(safe-area-inset-left)) + min(11.5rem,38vw) + 6px);top:max(8px,env(safe-area-inset-top));display:flex;flex-flow:column wrap;align-content:flex-start;gap:3px;max-height:5.8rem;width:3.55rem;pointer-events:none}' +
    '#haz113 .hzi{width:1.7rem;height:1.45rem;border-radius:.35rem;background:rgba(16,26,22,.8);border:1px solid rgba(255,255,255,.2);display:grid;place-items:center;position:relative;color:#e7efe8}' +
    '#haz113 .hzi svg{width:15px;height:15px;display:block}' +
    '#haz113 .hzi b{position:absolute;right:1px;bottom:-1px;font:700 8px/1 system-ui,sans-serif;color:#fff;text-shadow:0 1px 1px #000}' +
    '#haz113 .hzi .lv{position:absolute;left:4px;right:4px;bottom:3px;background:#3d7ea6;border-radius:1px;pointer-events:none}' +
    '#haz113 .hzi.closed{border-color:#e07a3a}' +
    'body.hhclean:not(.tv) #stats.hzon{display:grid!important}body.hhclean:not(.tv) #stats.hzon>div,body.min72:not(.tv) #stats.hzon>div{visibility:visible!important}' +
    '@media (orientation:landscape){body.hhclean:not(.tv) #stats.hzon ~ #toast{top:calc(max(10px,env(safe-area-inset-top)) + 7.6rem)!important}}' +
    '#st-water.salty u{background:#8aa0ae!important}#st-water.salty{box-shadow:inset 0 0 0 1px rgba(170,196,208,.9)}' +
    '#st-hp.hzhit{box-shadow:inset 0 0 0 2px #e23b32}#st-hp.sore i{box-shadow:inset 0 -2px 0 rgba(180,48,40,.85)}' +
    'body.lefty #haz113{left:auto;right:calc(max(10px,env(safe-area-inset-right)) + min(11.5rem,38vw) + 6px)}' +
    '@media (orientation:portrait){#haz113{left:max(10px,env(safe-area-inset-left));top:calc(max(8px,env(safe-area-inset-top)) + 15.4rem);flex-flow:row wrap;width:min(11rem,46vw);max-height:none}body.lefty #haz113{right:auto;left:max(10px,env(safe-area-inset-left))}}' +
    '@media (max-height:420px){#haz113{left:max(10px,env(safe-area-inset-left));top:calc(max(8px,env(safe-area-inset-top)) + 7.4rem);flex-flow:row wrap;width:min(18rem,78vw);max-height:3.4rem}body.lefty #haz113{left:auto;right:max(10px,env(safe-area-inset-right))}}';
  document.head.appendChild(st);
  const row = document.createElement('div');
  row.id = 'haz113';
  row.setAttribute('aria-label', 'Condition');
  const hud = document.getElementById('hud');
  if (hud) hud.appendChild(row);

  function surv() { try { return !(typeof isCreative === 'function' && isCreative()); } catch (_) { return true; } }
  function say(key, text) { if (!text) return; try { toast(key, text, 4200); } catch (_) {} }
  function flash() {
    try {
      const el = typeof stEls !== 'undefined' && stEls.hp;
      if (!el) return;
      el.classList.add('hzhit');
      clearTimeout(HZ._fl);
      HZ._fl = setTimeout(function () { el.classList.remove('hzhit'); }, 180);
    } catch (_) {}
  }
  function hurt(n, quiet) {
    if (!(n > 0) || !surv()) return;
    try {
      P.hp = Math.max(0, (P.hp || 0) - n);
      if (!quiet) flash();
      if (P.hp <= 0 && mode === 'survival' && typeof blackOut === 'function') blackOut();
    } catch (_) {}
  }
  function tire(n) {
    if (!(n > 0) || !surv()) return;
    try { P.stam = Math.max(0, (P.stam || 0) - n); } catch (_) {}
  }
  function maxT(k, v) { if (v > (HZ[k] || 0)) HZ[k] = v; }

  function apply(e, opt) {
    if (!e) return;
    opt = opt || {};
    if (e.hp && !opt.noHp) {
      hurt(e.hp);
      if ((e.prick || e.scratch) && surv()) PALE_VOICE.plantHit(e.hp);
    }
    if (e.stam) tire(e.stam);
    if (e.salt != null && e.kind === 'sea') { HZ.salt = e.salt; HZ.gulps = e.gulps; HZ.hpRate = e.hpRate; HZ.dizzy = Math.max(HZ.dizzy || 0, e.dizzy || 0); }
    if (e.burn) HZ.burn = Math.max(HZ.burn || 0, e.burn);
    if (e.scratch) maxT('scratch', e.scratch);
    if (e.prick) maxT('prick', e.prick);
    if (e.slow) maxT('slow', e.slow);
    if (e.itch) maxT('itch', e.itch);
    if (e.dizzy && e.kind !== 'sea') maxT('dizzy', e.dizzy);
    if (e.spine) maxT('spine', e.spine);
    if (e.limp) maxT('limp', e.limp);
    if (e.scrape) maxT('scrape', e.scrape);
    if (e.sting) {
      maxT('sting', e.sting);
      if (e.stingKind === 'mow') HZ.stingKind = 'mow';
      else if (e.stingKind && HZ.stingKind !== 'mow') HZ.stingKind = e.stingKind;
    }
    if (e.sore) { maxT('sore', e.sore); HZ.soreRate = e.rate || HZ.soreRate; }
    if (e.toast && !opt.quiet) say(opt.key || 'hz113', e.toast);
    HZ.hudKey = '';
  }

  function once(key, sec, fn) {
    if ((HZ.cd[key] || 0) > HZ.t) return false;
    HZ.cd[key] = HZ.t + sec;
    fn();
    return true;
  }

  function groundAt(x, z) {
    const g = { rock: 0, sand: 0, black: 0, pebble: 0, wet: 0 };
    try {
      const a = typeof g119At === 'function' ? g119At(x, z) : null;
      if (a) { g.rock = a.rock || 0; g.sand = a.sand || 0; g.black = a.black || 0; g.pebble = a.pebble || 0; g.wet = a.wet || 0; }
    } catch (_) {}
    return g;
  }

  function seaDist(x, z) {
    try {
      const X = Math.floor(x), Z = Math.floor(z);
      const h = terrainHeights[X + Z * SX];
      if (h <= SEA) return 0;
      let best = 99;
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
        const xx = X + d[0], zz = Z + d[1];
        if (xx < 0 || zz < 0 || xx >= SX || zz >= SZ) { best = Math.min(best, Math.hypot(d[0], d[1])); continue; }
        if (terrainHeights[xx + zz * SX] <= SEA) best = Math.min(best, Math.hypot(d[0], d[1]));
      }
      return best > 40 ? 99 : best;
    } catch (_) { return 99; }
  }

  function pierEnd(x, z) {
    try {
      if (typeof campaignOn70 !== 'function' || !campaignOn70()) return false;
      const S = typeof society72 === 'function' ? society72() : null;
      const D = S && S.dock72;
      if (!D) return false;
      const dx = x - D.x, dz = z - D.z, k = dx * D.dx + dz * D.dz, sd = -dx * D.dz + dz * D.dx;
      return k >= D.len - 3 && k <= D.len + 1.2 && Math.abs(sd) <= 2.2;
    } catch (_) { return false; }
  }

  function seaward(x, z) {
    try {
      const I = typeof isl119 === 'function' ? isl119() : { cx: SX / 2, cz: SZ / 2 };
      const dx = x - I.cx, dz = z - I.cz, l = Math.hypot(dx, dz) || 1;
      return [dx / l, dz / l];
    } catch (_) { return [0, 1]; }
  }

  function paint(force) {
    const icons = C113.hudIcons(HZ);
    let key = '';
    for (let i = 0; i < icons.length; i++) key += icons[i].id + ':' + Math.ceil(icons[i].sec) + (icons[i].closed ? 'c' : '') + (icons[i].level != null ? Math.round(icons[i].level * 8) : '') + ';';
    const water = typeof stEls !== 'undefined' && stEls.water;
    const hp = typeof stEls !== 'undefined' && stEls.hp;
    const bars = document.getElementById('stats');
    if (water) water.classList.toggle('salty', HZ.salt > 0);
    if (hp) hp.classList.toggle('sore', HZ.sore > 0 || (HZ.scrapes || 0) >= 3);
    if (bars) bars.classList.toggle('hzon', HZ.salt > 0 || HZ.burn > 0 || HZ.sore > 0 || HZ.wave > 0 || HZ.rip > 0 || HZ.sting > 0 || HZ.dizzy > 0 || (HZ.tide >= 0 && HZ.tideClosed));
    if (!force && key === HZ.hudKey) return;
    HZ.hudKey = key;
    const seen = Object.create(null);
    for (let i = 0; i < icons.length; i++) {
      const ic = icons[i];
      seen[ic.id] = 1;
      let el = HZ.icon[ic.id];
      if (!el) {
        el = document.createElement('div');
        el.className = 'hzi';
        el.dataset.id = ic.id;
        el.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true">' + (SVG[ic.id] || '') + '</svg><b></b>';
        HZ.icon[ic.id] = el;
        row.appendChild(el);
      }
      const label = Math.ceil(ic.sec);
      const b = el.lastChild;
      if (b && ic.id !== 'tide' && b.textContent !== (label > 0 ? String(label) : '')) b.textContent = label > 0 ? String(label) : '';
      if (ic.id === 'rip') el.style.transform = 'rotate(' + (ic.ang || 0) + 'rad)';
      else if (el.style.transform) el.style.transform = '';
      if (ic.id === 'tide') {
        el.classList.toggle('closed', !!ic.closed);
        let lv = el.querySelector('.lv');
        if (!lv) { lv = document.createElement('i'); lv.className = 'lv'; el.appendChild(lv); }
        lv.style.height = Math.round(4 + (ic.level || 0) * 10) + 'px';
      }
    }
    for (const id in HZ.icon) if (!seen[id]) { HZ.icon[id].remove(); delete HZ.icon[id]; }
  }

  function vitals(dt, thirstBefore) {
    if (!(dt > 0)) return;
    if (dt > 0.25) dt = 0.25;
    const burn0 = HZ.burn, acc0 = HZ.burnAcc;
    const b = C113.burnStep(burn0, acc0, dt);
    HZ.burn = b.burn;
    HZ.burnAcc = b.acc;
    // The same cardón sap still burns every four seconds. Keep health loss and
    // the flash, but do not let the health watcher call it a fresh impact.
    if (b.hp && surv()) { hurt(b.hp); PALE_VOICE.plantHit(b.hp, false); }
    const keys = ['salt', 'dizzy', 'prick', 'itch', 'slow', 'limp', 'sting', 'scratch', 'sore', 'scrape', 'spine', 'wave', 'rip', 'surge'];
    for (let i = 0; i < keys.length; i++) if (HZ[keys[i]] > 0) HZ[keys[i]] = Math.max(0, HZ[keys[i]] - dt);
    if (HZ.salt <= 0) { HZ.gulps = 0; HZ.hpRate = 0; }
    if (HZ.sting <= 0) HZ.stingKind = '';
    if (HZ.blown > 0) HZ.blown = Math.max(0, HZ.blown - dt);
    if (HZ.scrapeClock > 0) { HZ.scrapeClock -= dt; if (HZ.scrapeClock <= 0) { HZ.scrapes = 0; } }
    if (!surv()) return;
    if (HZ.salt > 0) {
      const dropped = thirstBefore - P.thirst;
      const step = C113.saltStep({ salt: HZ.salt + dt, hpRate: HZ.hpRate }, dt, dropped > 0 ? dropped / dt : 0, false);
      if (step.extraThirst > 0) P.thirst = Math.max(0, P.thirst - step.extraThirst);
      if (step.hp > 0) P.hp = Math.max(0, P.hp - step.hp);
    }
    if (HZ.stingKind === 'mow' && HZ.sting > 0) { hurt(0.35 * dt, true); tire(1.2 * dt); }
    if (HZ.sore > 0) hurt((HZ.soreRate || 0.12) * dt, true);
  }

  function darnelAt(x, z, r) {
    const r2 = r * r;
    try {
      const rec = (typeof PL !== 'undefined' && PL.rec) || [];
      for (let i = 0; i < rec.length; i++) {
        const p = rec[i];
        if (!p || p.k !== 'darnel') continue;
        const dx = p.x - x, dz = p.z - z;
        if (dx * dx + dz * dz < r2) return true;
      }
    } catch (_) {}
    try {
      const plan = (typeof F119 !== 'undefined' && F119.plan) || [];
      for (let i = 0; i < plan.length; i++) {
        const f = plan[i];
        if (!f || f.kind !== 'darnel') continue;
        const dx = f.x - x, dz = f.z - z;
        if (dx * dx + dz * dz < r2) return true;
      }
    } catch (_) {}
    return false;
  }
  function darnelNear(r) { return darnelAt(P.x, P.z, r || 16); }
  function millHasDarnel() {
    try {
      if (typeof props === 'undefined') return false;
      for (let i = 0; i < props.length; i++) {
        const p = props[i];
        if (p && p.tid === 'mill' && darnelAt(p.cx || p.x || 0, p.cz || p.z || 0, 18)) return true;
      }
    } catch (_) {}
    return false;
  }
  function palmYoung(f) {
    if (C113.youngPalm(f)) return true;
    if ((f.k === 'palm' || f.kind === 'palm') && f.day != null && typeof PlantLifeRules !== 'undefined' && typeof PL !== 'undefined') {
      const age = Math.max(0, (PL.ecoDay || 0) - f.day);
      const sg = PlantLifeRules.stage('palm', age, 0);
      return sg.name === 'seedling' || sg.name === 'sapling' || sg.name === 'young';
    }
    return false;
  }

  function plants() {
    const px = P.x, pz = P.z, moving = Math.hypot(P.vx || 0, P.vz || 0) > 0.4;
    const g = groundAt(px, pz);
    const shore = seaDist(px, pz) < 4 || g.wet > 0.62;
    const wet = shore || g.wet > 0.55;
    const lists = [];
    try { if (typeof F119 !== 'undefined' && F119.plan) lists.push(F119.plan); } catch (_) {}
    try { if (typeof PL !== 'undefined' && PL.rec) lists.push(PL.rec); } catch (_) {}
    for (let L = 0; L < lists.length; L++) {
      const arr = lists[L];
      for (let i = 0; i < arr.length; i++) {
        const f = arr[i];
        if (!f) continue;
        const kind = f.kind || f.k;
        const dx = (f.x || 0) - px, dz = (f.z || 0) - pz, d2 = dx * dx + dz * dz;
        if (d2 > 16) continue;
        if (kind === 'rush' && moving && d2 < 1.1) once('rush', 2.6, function () { apply(C113.plantHit('rush', 'walk', { wet: wet, shore: shore }), { key: 'hzrush' }); });
        else if ((kind === 'tajinaste' || kind === 'taj') && moving && d2 < 0.8) once('taj', 5, function () { apply(C113.plantHit('tajinaste', 'brush', {}), { key: 'hztaj' }); });
        else if ((kind === 'palm' || f.sp === 'palm119') && moving && palmYoung(f) && d2 < 1.3) once('palm', 2.8, function () { apply(C113.plantHit('palm', 'push', { young: true }), { key: 'hzpalm' }); });
      }
    }
    try {
      if (typeof F119 !== 'undefined' && F119.scratchT !== HZ.sawScratch) {
        HZ.sawScratch = F119.scratchT;
        if (HZ.sawScratch > 0) apply(C113.plantHit('cardon', 'bump', { already: true, sinceScratch: 0 }), { quiet: true });
      }
    } catch (_) {}
  }

  function coastSlow() {
    const x = P.x, z = P.z;
    const dist = seaDist(x, z);
    const wet = !!(P.inWater || (typeof SW119 !== 'undefined' && (SW119.swim || SW119.wade)));
    HZ.nearSea = wet || dist < 8;
    const g = groundAt(x, z);
    let above = 9;
    try { above = terrainHeights[Math.floor(x) + Math.floor(z) * SX] - SEA; } catch (_) {}
    const on = C113.exposed({ inWater: wet, onGround: P.onGround !== false, rock: g.rock, pebble: g.pebble, sand: g.sand, black: g.black, seaDist: dist, pierEnd: pierEnd(x, z), heightAboveSea: above });
    const group = C113.swellGroup(typeof SEED !== 'undefined' ? SEED : 1);
    const sw = C113.swell(HZ.t, group, 8.2);
    if (sw.building && on) { HZ.wave = Math.max(HZ.wave, 2.2); once('wave', 7, function () { say('hzwave', 'A heavier set is building. Get off the ledge.'); }); }
    if (sw.hits && sw.n !== HZ.waveN && on) {
      HZ.waveN = sw.n;
      const hit = C113.ledgeHit(true, true);
      apply(hit, { key: 'hzwave' });
      try { P.vx *= 0.2; P.vz *= 0.2; P.vy = Math.max(P.vy || 0, 3.2); } catch (_) {}
    }
    /* rip bands off the beach, anchored once while you are on that shore */
    const beach = ((g.sand > 0.4 || g.black > 0.4 || g.pebble > 0.35) && g.rock < 0.45 && dist < 6);
    if (beach || (wet && dist < 5 && g.rock < 0.5)) {
      const dir = seaward(x, z);
      const side = [-dir[1], dir[0]];
      if (!HZ.band[0].on || Math.hypot(HZ.band[1].x - x, HZ.band[1].z - z) > 28) {
        for (let i = 0; i < 3; i++) {
          const o = (i - 1) * 7;
          HZ.band[i].x = x + side[0] * o + dir[0] * 2.2;
          HZ.band[i].z = z + side[1] * o + dir[1] * 2.2;
          HZ.band[i].on = 1;
          HZ.band[i].dx = dir[0];
          HZ.band[i].dz = dir[1];
        }
      }
    }
    let inRip = null;
    if (wet) {
      for (let i = 0; i < 3; i++) {
        const b = HZ.band[i];
        if (!b.on) continue;
        const dx = x - b.x, dz = z - b.z;
        const along = dx * -b.dz + dz * b.dx;
        const across = dx * b.dx + dz * b.dz;
        if (Math.abs(along) < 2.1 && across > -1 && across < 14) { inRip = b; break; }
      }
    }
    HZ.ripBand = inRip;
    if (inRip) { HZ.rip = 1.2; HZ.ripAng = Math.atan2(inRip.dx, inRip.dz); }
    /* urchin in rocky shallows, barefoot */
    const wading = !!(typeof SW119 !== 'undefined' && SW119.wade) || (wet && !(typeof SW119 !== 'undefined' && SW119.swim) && (P.inWater || dist < 1));
    let boots = false;
    try { const o = typeof law !== 'undefined' && law && OUTFITS && OUTFITS[law.outfit]; boots = !!(o && (o.boots || o.shoes || /boot|shoe/i.test(o.name || ''))); } catch (_) {}
    let depth = 0.4;
    try { if (typeof SW119 !== 'undefined' && SW119.surf != null) depth = Math.max(0, SW119.surf - (typeof sw119Bed === 'function' ? sw119Bed(x, z, SW119.surf) : SEA)); } catch (_) {}
    if (C113.urchinStep({ wading: wading, swim: typeof SW119 !== 'undefined' && SW119.swim, boots: boots, rock: g.rock, depth: depth })) {
      once('urchin', 8, function () { apply(C113.urchinStep({ wading: true, swim: false, boots: false, rock: 1, depth: 0.4 }), { key: 'hzurch' }); });
    }
    /* climb-out scrapes */
    const out = C113.climbedOut(HZ.wasWet, wet, P.onGround);
    if (out) {
      const sc = C113.scrapeStep({ climbedOut: true, rock: g.rock, pebble: g.pebble, seaDist: dist, heightAboveSea: above });
      if (sc) {
        apply(sc, { key: 'hzscrape' });
        HZ.scrapes = (HZ.scrapes || 0) + 1;
        HZ.scrapeClock = 40;
        const sore = C113.soreFrom(HZ.scrapes);
        if (sore) apply(sore, { quiet: true });
      }
    }
    HZ.wasWet = wet;
    /* man o' war after a windy spell, on the windward shore */
    let wind = 0.4;
    try { wind = typeof windNow === 'function' ? windNow() : 0.4; } catch (_) {}
    if (wind >= 0.85) HZ.windHeld += 0.2; else HZ.windHeld = Math.max(0, HZ.windHeld - 0.2);
    if (C113.windSpell(wind, HZ.windHeld)) HZ.blown = 80;
    if (HZ.blown > 0 && HZ.nearSea) {
      const dir = seaward(x, z);
      const windward = dir[0] * 0.7 + dir[1] * 0.7 > 0.15;
      if (windward) {
        for (let i = 0; i < HZ.jy.length; i++) if (HZ.jy[i].life <= 0) {
          HZ.jy[i].x = x + dir[0] * (3 + i * 2) + (i - 1.5) * 1.4;
          HZ.jy[i].z = z + dir[1] * (3 + i * 2) + (i - 1) * 1.2;
          HZ.jy[i].y = (typeof tideSurf1125 === 'function' ? tideSurf1125() : SEA + 0.9);
          HZ.jy[i].life = 70;
          break;
        }
      }
    }
    for (let i = 0; i < HZ.jy.length; i++) {
      const j = HZ.jy[i];
      if (j.life <= 0) continue;
      j.life -= 0.2;
      j.x += 0.08; j.z += 0.05;
      if (C113.jellyTouch(Math.hypot(j.x - x, j.z - z))) once('jelly', 6, function () { apply(C113.manOWarHit(), { key: 'hzmow' }); });
    }
    caves();
  }

  function caves() {
    let best = null, bd = 22;
    try {
      const caves = typeof TC112 !== 'undefined' && TC112.caves;
      if (!caves) { if (HZ.tide >= 0 && bd) { /* keep last */ } return; }
      for (let i = 0; i < caves.length; i++) {
        const c = caves[i];
        if (!c || !c.sea || c.river || c.closed || c.mx == null) continue;
        const d = Math.hypot(c.mx - P.x, c.mz - P.z);
        if (d < bd) { bd = d; best = c; }
      }
    } catch (_) { return; }
    if (!best) { HZ.tide = -1; HZ.tideClosed = false; return; }
    let surf = SEA + 0.8, low = SEA + 0.2, high = SEA + 1.3;
    try {
      surf = tideSurf1125();
      const amp = typeof tideAmp1125 === 'function' ? tideAmp1125() : 0.4;
      const mean = typeof TIDE1125 !== 'undefined' ? TIDE1125.mean : SEA + 0.74;
      low = mean - amp; high = mean + amp;
    } catch (_) {}
    const level = C113.tideLevel(surf, low, high);
    let lowExit = true;
    try {
      if (typeof scW112 === 'function' && best.gul) {
        const m = scW112(best, best.gul.k0, best.gul.s, 0);
        const gy = groundY(Math.floor(m[0]), Math.floor(m[2]));
        lowExit = gy <= SEA + 1.25;
        best._mouth = m;
      }
    } catch (_) {}
    const closed = C113.exitClosed(level, lowExit);
    HZ.tide = level;
    HZ.tideClosed = closed;
    if (closed && !HZ.exitWas) say('hztide', 'The tide has closed the low way out.');
    if (!closed && HZ.exitWas) say('hztide', 'The tide has dropped. The low way is open.');
    HZ.exitWas = closed;
    if (closed && best._mouth && Math.hypot(best._mouth[0] - P.x, best._mouth[2] - P.z) < 2.4) {
      try {
        const dx = P.x - best.mx, dz = P.z - best.mz, l = Math.hypot(dx, dz) || 1;
        P.vx -= dx / l * 1.4; P.vz -= dz / l * 1.4;
      } catch (_) {}
    }
    try {
      if (typeof scSurge112 === 'function' && best.gul) {
        const S2 = scSurge112(best, performance.now() / 1000);
        const big = S2.A >= 0.42;
        const toHit = S2.th < 0 ? -S2.th : 99;
        if (C113.surgeCue(toHit, big)) { HZ.surge = Math.max(HZ.surge, Math.min(2.4, toHit)); once('surge', 8, function () { say('hzsurge', 'A bore is running up the gully.'); }); }
        const inG = Math.hypot(best.mx - P.x, best.mz - P.z) < 9;
        if (big && S2.th >= 0 && S2.th < 0.4 && S2.n !== HZ.surgeN && inG) {
          HZ.surgeN = S2.n;
          const hit = C113.boreStrike(true, true);
          apply(hit, { key: 'hzsurge' });
          if (best.dx != null) { P.vx -= best.dx * hit.push; P.vz -= best.dz * hit.push; }
        }
      }
    } catch (_) {}
  }

  function ripPush(dt) {
    const b = HZ.ripBand;
    if (!b || !b.on || !(dt > 0)) return;
    const swim = typeof SW119 !== 'undefined' && SW119.swim;
    const wet = !!(P.inWater || swim || (typeof SW119 !== 'undefined' && SW119.wade));
    if (!wet) return;
    let mx = 0, mz = 0;
    try {
      const ix = (inp && inp.mx) || 0, iz = (inp && inp.mz) || 0;
      const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
      mx = -sy * iz + cy * ix; mz = -cy * iz - sy * ix;
    } catch (_) {}
    const mode = C113.ripFight(mx, mz, b.dx, b.dz);
    const load = C113.ripLoad(mode);
    try { P.vx += b.dx * load.pull * dt * 2.2; P.vz += b.dz * load.pull * dt * 2.2; } catch (_) {}
    if (load.stam && surv()) tire(load.stam * dt);
    if (mode === 'against') once('rip', 8, function () { say('hzrip', 'A rip is pulling you out. Swim across it, not against it.'); });
  }

  function put(o, x, y, z, r, g, b, a) {
    const v = HZ.vert;
    if (o + 7 > v.length) return o;
    v[o] = x; v[o + 1] = y; v[o + 2] = z; v[o + 3] = r; v[o + 4] = g; v[o + 5] = b; v[o + 6] = a;
    return o + 7;
  }
  function quad(o, x0, y, z0, x1, z1, x2, z2, x3, z3, r, g, b, a) {
    o = put(o, x0, y, z0, r, g, b, a); o = put(o, x1, y, z1, r, g, b, a); o = put(o, x2, y, z2, r, g, b, a);
    o = put(o, x0, y, z0, r, g, b, a); o = put(o, x2, y, z2, r, g, b, a); o = put(o, x3, y, z3, r, g, b, a);
    return o;
  }

  function drawWorld() {
    if (!HZ.nearSea || typeof progO === 'undefined' || !progO || typeof gl === 'undefined') return;
    if (typeof bmOn !== 'undefined' && bmOn) return;
    if (typeof IN !== 'undefined' && IN.on) return;
    const phone = typeof S !== 'undefined' && S.quality === 0;
    const ySea = (typeof tideSurf1125 === 'function' ? tideSurf1125() : SEA + 0.88) + 0.04;
    let o = 0;
    const nBand = phone ? 2 : 3;
    for (let i = 0; i < nBand; i++) {
      const b = HZ.band[i];
      if (!b.on) continue;
      const dx = b.dx || 0, dz = b.dz || 1, sx = -dz, sz = dx;
      const len = 12, w = 1.6;
      o = quad(o, b.x - sx * w, ySea, b.z - sz * w, b.x + sx * w, b.z + sz * w, b.x + sx * w + dx * len, b.z + sz * w + dz * len, b.x - sx * w + dx * len, b.z - sz * w + dz * len, 0.35, 0.75, 0.85, 0.28);
    }
    if (HZ.wave > 0) {
      const d = seaward(P.x, P.z);
      const y = (typeof groundY === 'function' ? groundY(Math.floor(P.x), Math.floor(P.z)) : SEA) + 0.2;
      const fx = P.x + d[0] * 1.4, fz = P.z + d[1] * 1.4, s = phone ? 0.8 : 1.3;
      o = quad(o, fx - s, y, fz - 0.3, fx + s, fz - 0.3, fx + s, fz + 0.45, fx - s, fz + 0.45, 0.92, 0.95, 0.96, phone ? 0.35 : 0.5);
    }
    const nJ = phone ? 2 : 4;
    for (let i = 0; i < nJ; i++) {
      const j = HZ.jy[i];
      if (j.life <= 0) continue;
      const s = 0.28;
      o = quad(o, j.x - s, j.y + 0.15, j.z - s * 0.4, j.x + s, j.z - s * 0.4, j.x + s * 0.3, j.z + s, j.x - s * 0.3, j.z + s, 0.25, 0.35, 0.85, 0.8);
    }
    if (o < 21) return;
    if (!HZ.buf) HZ.buf = gl.createBuffer();
    gl.useProgram(progO.p);
    enableAttrs(progO.a.aPos, progO.a.aCol);
    gl.uniformMatrix4fv(progO.u.uVP, false, mVP);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    gl.bindBuffer(gl.ARRAY_BUFFER, HZ.buf);
    gl.bufferData(gl.ARRAY_BUFFER, HZ.vert.subarray(0, o), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(progO.a.aPos, 3, gl.FLOAT, false, 28, 0);
    gl.vertexAttribPointer(progO.a.aCol, 4, gl.FLOAT, false, 28, 12);
    gl.drawArrays(gl.TRIANGLES, 0, o / 7);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
  }

  /* ---- hooks into the existing flow ---- */
  const _drink = drink;
  drink = function () {
    if (!tgt || !tgt.wc) return _drink.apply(this, arguments);
    let kind = 'fresh';
    try {
      const w = tgt.wc;
      const river = typeof st116RiverW === 'function' && st116RiverW(w.x + 0.5, w.z + 0.5);
      let tidal = false;
      try { tidal = typeof tideSurf1125 === 'function' && tideSurf1125() > SEA + 0.95; } catch (_) {}
      kind = C113.waterKind({ source: 'block', river: !!river, tidal: tidal, y: w.y + 0.88, sea: typeof SEA === 'number' ? SEA : 0 });
    } catch (_) { kind = 'fresh'; }
    if (kind !== 'sea') return _drink.apply(this, arguments);
    if (surv() && P.thirst >= 99.5) { say('d', 'You are not thirsty right now.'); return; }
    const sip = C113.drink('sea', HZ);
    apply(sip, { key: 'salt113' });
    if (surv()) P.thirst = Math.min(100, (P.thirst || 0) + sip.thirst);
    try { sfx.drink(); } catch (_) {}
    if (sip.hp) hurt(sip.hp);
  };

  if (typeof eat === 'function') {
    const _eat = eat;
    eat = function (h) {
      const id = h && h.id;
      const near = id === 'wheat' && darnelNear(1.8);
      const loaf = id === 'bread' && HZ.tainted > 0;
      const r = _eat.apply(this, arguments);
      try {
        if (loaf) HZ.tainted = Math.max(0, HZ.tainted - 1);
        if (near || loaf) apply(C113.plantHit('darnel', 'eat', {}), { key: 'hzdarn' });
      } catch (_) {}
      return r;
    };
  }

  if (typeof gather119 === 'function') {
    const _g = gather119;
    gather119 = function (g) {
      const cur = g || (typeof F119 !== 'undefined' && F119.near);
      const r = _g.apply(this, arguments);
      try {
        g = cur;
        if (!g) return r;
        if ((g.kind === 'palm' || g.kind === 'tpalm') && palmYoung(g.obj || g)) apply(C113.plantHit('palm', 'gather', { young: true }), { key: 'hzpalm' });
        if (g.kind === 'tabaiba' && C113.tabaibaSnaps(Math.random())) apply(C113.plantHit('tabaiba', 'snap', {}), { key: 'hztab' });
        if (g.kind === 'cardon') apply(C113.plantHit('cardon', 'harvest', { sinceScratch: 99 }), { key: 'hzcard' });
      } catch (_) {}
      return r;
    };
  }

  if (typeof foodBatch67 === 'function') {
    const _fb = foodBatch67;
    foodBatch67 = function (key, personal) {
      const ok = _fb.apply(this, arguments);
      try {
        const milling = key === 'milling' || (key === 'porridge' && personal);
        if (ok && milling && (darnelNear(18) || millHasDarnel())) {
          const n = (typeof RECIPES67 !== 'undefined' && RECIPES67[key] && RECIPES67[key].n) || 1;
          HZ.tainted += n;
          let here = !!personal;
          try {
            if (!here && typeof props !== 'undefined') for (let i = 0; i < props.length; i++) {
              const p = props[i];
              if (p && p.tid === 'mill' && Math.hypot((p.cx || 0) - P.x, (p.cz || 0) - P.z) < 10) here = true;
            }
          } catch (_) {}
          if (here) apply(C113.plantHit('darnel', 'mill', {}), { key: 'hzdarn' });
        }
      } catch (_) {}
      return ok;
    };
  }

  if (typeof sea119Hurt === 'function') {
    const _sh = sea119Hurt;
    sea119Hurt = function (n, msg) {
      const r = _sh.apply(this, arguments);
      try { if (msg && /Diadema|spine/i.test(msg)) apply({ spine: 16, limp: 16 }, { quiet: true }); } catch (_) {}
      return r;
    };
  }

  if (typeof g119Walk === 'function') {
    const _gw = g119Walk;
    g119Walk = function (x, z) {
      const f = _gw.apply(this, arguments);
      try { return f * C113.moveMul(HZ); } catch (_) { return f; }
    };
  }

  if (typeof sw119Update === 'function') {
    const _sw = sw119Update;
    sw119Update = function (dt) {
      const r = _sw.apply(this, arguments);
      try { ripPush(dt); } catch (_) {}
      return r;
    };
  } else if (typeof updatePlayer === 'function') {
    /* wading rips are applied from the player step below */
  }

  const _up = updatePlayer;
  updatePlayer = function (dt) {
    const before = P.stam;
    const r = _up.apply(this, arguments);
    try {
      if (surv() && HZ.dizzy > 0 && P.stam > before) P.stam = before + (P.stam - before) * C113.SALT_STAM;
      if (!(typeof SW119 !== 'undefined' && SW119.swim)) ripPush(dt);
    } catch (_) {}
    return r;
  };

  const _st = updateStats;
  updateStats = function (dt) {
    const t0 = P.thirst;
    const r = _st.apply(this, arguments);
    try { vitals(dt, t0); } catch (_) {}
    return r;
  };

  const _hud = updateHUD;
  updateHUD = function (dt) {
    const r = _hud.apply(this, arguments);
    try {
      HZ.t += dt > 0.25 ? 0.25 : (dt || 0);
      HZ.slowAcc += dt || 0;
      if (HZ.slowAcc >= 0.2) { const step = HZ.slowAcc; HZ.slowAcc = 0; plants(); coastSlow(); }
      paint(false);
    } catch (_) {}
    return r;
  };

  const _rd = render;
  render = function () {
    try {
      if (HZ.dizzy > 0 && !(typeof S !== 'undefined' && S.reduce) && typeof VB !== 'undefined') {
        const t = performance.now() * 0.001, a = C113.SALT_SWAY;
        VB.ky = (VB.ky || 0) + Math.sin(t * 1.6) * a;
        VB.kp = (VB.kp || 0) + Math.sin(t * 1.15 + 1.2) * a * 0.7;
      }
    } catch (_) {}
    const r = _rd.apply(this, arguments);
    try { drawWorld(); } catch (_) {}
    return r;
  };

  if (typeof HH !== 'undefined' && HH.on) {
    HH.on('extSave:filter', function (d) { try { d.coast113 = C113.pack(HZ); } catch (_) {} return d; }, { id: 'coast113-save', owner: 'claudeA', order: 1134 });
    HH.on('extLoad:filter', function (r, d) { try { const n = C113.unpack(d && d.coast113); const cd = HZ.cd, jy = HZ.jy, band = HZ.band, vert = HZ.vert, icon = HZ.icon; Object.assign(HZ, n); HZ.cd = cd; HZ.jy = jy; HZ.band = band; HZ.vert = vert; HZ.icon = icon; HZ.hudKey = ''; } catch (_) {} return r; }, { id: 'coast113-load', owner: 'claudeA', order: 1134 });
  }
  if (typeof extReset === 'function') {
    const _rs = extReset;
    extReset = function () { const r = _rs.apply(this, arguments); try { const keep = { cd: HZ.cd, jy: HZ.jy, band: HZ.band, vert: HZ.vert, icon: HZ.icon }; Object.assign(HZ, C113.blank(), keep); HZ.t = 0; HZ.wasWet = false; HZ.windHeld = 0; HZ.blown = 0; HZ.waveN = -1; HZ.surgeN = -1; HZ.hudKey = ''; HZ.scrapes = 0; } catch (_) {} return r; };
  }

  window.__coast113 = {
    state: function () { return { salt: HZ.salt, gulps: HZ.gulps, burn: HZ.burn, dizzy: HZ.dizzy, wave: HZ.wave, rip: HZ.rip, tide: HZ.tide, sore: HZ.sore, sting: HZ.sting, limp: HZ.limp, tainted: HZ.tainted }; },
    demo: function () {
      const sip = C113.drink('sea', C113.blank());
      HZ.salt = sip.salt; HZ.gulps = sip.gulps; HZ.hpRate = sip.hpRate; HZ.dizzy = sip.dizzy;
      const card = C113.plantHit('cardon', 'bump', { sinceScratch: 99 });
      HZ.burn = card.burn; HZ.scratch = 8; HZ.scrapes = 3; HZ.sore = 12; HZ.soreRate = 0.12;
      HZ.wave = 6; HZ.rip = 6; HZ.ripAng = 0.6; HZ.surge = 4; HZ.tide = 0.82; HZ.tideClosed = true;
      say('salt113', sip.toast);
      flash();
      paint(true);
      try { const h = document.getElementById('hud'); if (h) h.classList.remove('hidden'); } catch (_) {}
      const ids = [];
      row.querySelectorAll('.hzi').forEach(function (el) { ids.push(el.dataset.id); });
      const water = document.getElementById('st-water');
      return { icons: ids, salty: !!(water && water.classList.contains('salty')), toast: sip.toast };
    }
  };
})();
