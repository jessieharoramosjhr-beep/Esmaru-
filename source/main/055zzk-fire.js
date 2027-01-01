/* ===================== [FIRE 16] BEGIN · lead · FIRE AS ONE LIVING SYSTEM =====================
   055zzk-fire.js, FIRE16 (window.FIRE16). Owner: lead.
   Why: Jessie: "Make sure fires actually help people survive in the game." "Allow for player and npcs to create fires for
   survival and also just fuck shit up and sabotage people's towns, burn trees, etc." "Research how easily fire spreads in
   the Canary Islands." Her choices: cold can kill the player; anything can burn.
   Research (docs/FIRE.md): almost every Canary fire is lit by people, lightning only ~0.4-0.5% [S: Molina-Terrén 2016];
   >90% of the area burned is on hot dry inversion days, calima makes fires hard to fight [S]; fire runs uphill and with
   the wind (slope and wind add as vectors, a first tripling of slope roughly doubles the spread rate) [S: NWCG]; most fires
   stay under 10 ha [S: PMC9110393]; Canary pines survive on thick bark and resprout [S: Climent 2004]; wet laurel forest
   rarely burns but burns hard when dry [S: Garajonay 2012]; the Guanches made fire with a two-stick drill and burned
   land for pasture [S]; settlers struck flint on steel into dry tinder and banked their fires [S]. People on fire: stop,
   drop and roll smothers the flames [S: NFPA/burn-care guidance]; a body killed by fire takes the pugilistic posture,
   flexed limbs drawn up as the heat shrinks the muscles [S: forensic pathology texts, e.g. DiMaio & DiMaio].
   What it does, through the systems already there (never a second fire system):
   1. One list of lit fires (props, campfire blocks, burning houses, burning field cells, burning people). The body model
      (MORTAL16.fireHeat) reads it, so a crafted campfire warms people and a dead fire warms no one.
   2. Fires burn down: campfires made in play carry fuel in hours, are fed with logs or sticks, and rain on an open fire
      drains it and puts it out (it steams).
   3. Lighting a fire: plain odds first (know-how, rain, wind, cover, wet tinder); flint and steel for settlers, the
      fire drill for the Keilan; a failure costs tinder and time, never a reload. A burning brand carries fire.
   4. Fire saves lives: cold people go to a lit fire they know of and warm themselves at it (a pose layer: crouched, palms
      to the flames, rubbing hands); those who know how light one where they are.
   5. The player has a body temperature now (the same rules as MORTAL16), a warmth bar, stage lines, and the cold can kill
      (black-out to camp, in survival). Calm and creative skip it.
   6. Wildfire on the WEB16 field: fuel from vegetation and dryness, spread with the wind and uphill, stopped by rain, bare
      rock and wet ground; leaves, brush, grass and crops burn off; a house in its way catches (the house fire takes over);
      afterwards the cell is burnt and ashen and greens again with the rains (WEB16). Lightning starts a fire very rarely.
   7. Arson, by the player (a brand: "Set fire to ...") and by people with a grudge or outlaws at night: the crime, the
      witnesses, the island's memory, the company's disapproval, the crier.
   8. People on fire: panic and run (which feeds it), or drop and roll; others smother the flames; burns kill (cause
      'burned'), the body stays, charred, in the pugilistic posture (ROT16).
   Save field: fire16 (optional; old saves load). Debug: window.FIRE16.state(). */
const FIRE16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, R = Math.random;
  const ghs = () => (S.dayLen || 10) * 60 / 24; /* real seconds per game hour */
  const ST = { lit: 0, failed: 0, fuelOut: 0, rainOut: 0, fed: 0, brands: 0, cells: 0, active: 0, arson: 0, npcArson: 0, burned: 0, onFire: 0, rolled: 0, smothered: 0, warming: 0, npcLit: 0, lightning: 0, err: null, ms: 0 };
  const FUEL = new Map();     /* campfire block index -> hours of fuel left (fires made in play) */
  const UNLIT = new Set();    /* campfire blocks that have gone out */
  const cf = () => BID.campfire;
  const cellXYZ = i => { const y = (i / (SX * SZ)) | 0, r = i - y * SX * SZ, z = (r / SX) | 0; return [r - z * SX, y, z]; };
  const exposed = (x, y, z) => { try { return sunFrac(x, y + 1, z) > 0; } catch (_) { return true; } };
  /* ---------- 1. the list of lit fires: pooled, refreshed once a real second ---------- */
  const HP = []; let hpN = 0, hpT = 0;
  function hp(i) { let o = HP[i]; if (!o) o = HP[i] = { x: 0, z: 0, h: 0, r: 6, d: 0, k: 0, y: 0 }; return o; }
  /* k: 1 hearth or fire prop, 2 campfire block, 3 burning house, 4 wildfire cell, 5 a burning person, 6 torch */
  function addHeat(x, z, h, r, d, k, y) { if (hpN >= 400) return; const o = hp(hpN++); o.x = x; o.z = z; o.h = h; o.r = r; o.d = d; o.k = k || 1; o.y = y || 0; }
  const WARM_IDS = new Set(['hearth', 'campfire', 'hall', 'bonfire', 'fire70', 'kitfire67', 'torch']);
  function refresh() {
    const t = performance.now(); if (t - hpT < 1000) return; hpT = t; hpN = 0;
    for (const p of props) { const tt = p.t; if (!tt || !(tt.emit > 0)) continue; if (!(tt.warm || WARM_IDS.has(p.tid))) continue; if (tt.warm === false) continue; addHeat(p.cx, p.cz, p.tid === 'torch' ? 4 : p.tid === 'bonfire' ? 17 : 14, p.tid === 'bonfire' ? 7.5 : 6, 0, p.tid === 'torch' ? 6 : 1, p.y); }
    const c = cf(); if (c) for (const [k, L] of lights) { if (typeof k !== 'number' || world[k] !== c) continue; addHeat(L.x + .5, L.z + .5, 13, 5.5, .6, 2, L.y); }
    for (const f of fires) { const l = lotOf(f.lot); const w = l ? Math.max(l.W, l.D) / 2 : 4; addHeat(f.x, f.z, 30, w + 7, 1, 3, 0); }
    for (let k = 0; k < WF.n; k++) { const i = WF.act[k], h = WF.heat[i]; if (h < .05) continue; const [cx, cz] = cellC(i); addHeat(cx, cz, 26 * h, 10, h, 4, 0); }
    for (const e of ents) if (e.burn16 > 0 && !e.dead) addHeat(e.x, e.z, 8, 2.2, .5, 5, e.y);
    /* the bodies of the burned: charred, in the pugilistic posture (the fall can come seconds after the death) */
    if (burnedNames.size) for (const p of props) if (p.tid === 'body' && !p.burned16 && burnedNames.has(p.victim)) p.burned16 = 1;
    BB.length = 0; if (bodyFire.size) for (const p of props) { if (p.tid !== 'body' || !bodyFire.has(p.victim)) continue; const f = p._fl16 || (p._fl16 = { x: 0, y: 0, z: 0, yaw: 0, flat16: 1 });
      f.x = p.rx116 ?? p.cx; f.z = p.rz116 ?? p.cz; f.y = p.y; f.yaw = p.ryaw116 ?? (p.rot || 0) * Math.PI / 2; p.pburn16 = bodyFire.get(p.victim); BB.push(p); addHeat(f.x, f.z, 7, 2, .4, 5, f.y); }
  }
  /* warmth in degrees C added to the air felt at x,z (0..~30) */
  function heatAt(x, z) { refresh(); let h = 0; for (let i = 0; i < hpN; i++) { const o = HP[i], dx = o.x - x, dz = o.z - z; if (Math.abs(dx) > o.r || Math.abs(dz) > o.r) continue; const d = Math.hypot(dx, dz); if (d < o.r) h = Math.max(h, o.h * (1 - d / o.r)); } return h; }
  /* how far into flames x,z is (0 none .. 1 inside a burning house or front) */
  function flamesAt(x, z) { refresh(); let f = 0; for (let i = 0; i < hpN; i++) { const o = HP[i]; if (!o.d) continue; const d = Math.hypot(o.x - x, o.z - z), core = o.d >= 1 ? o.r - 7 : o.r * .45; if (d < core) f = Math.max(f, o.d * (o.d >= 1 ? 1 : 1 - d / Math.max(.6, core))); } return f; }
  function nearestFire(x, z, r) { refresh(); let best = null, bd = r; for (let i = 0; i < hpN; i++) { const o = HP[i]; if (o.d >= .9 || o.h < 8) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } } return best; }

  /* ---------- 2. fuel: campfires made in play burn down; rain on an open fire puts it out ---------- */
  function lightOff(i) { const L = lights.get(i); if (!L) return; lights.delete(i); try { relight(L.x, L.y, L.z, L.r); } catch (_) {} UNLIT.add(i); worldVer++; }
  function lightOn(i) { const [x, y, z] = cellXYZ(i); const L = { x, y, z, r: B[cf()].emit || 8 }; lights.set(i, L); try { relight(x, y, z, L.r); } catch (_) {} UNLIT.delete(i); worldVer++; }
  { const old = setBlock; setBlock = function (x, y, z, b) { const i = inB(x, y, z) ? IDX(x, y, z) : -1, r = old.apply(this, arguments);
      if (r && i >= 0) { if (b === cf()) { if (running && !FUEL.has(i)) FUEL.set(i, 2.5); UNLIT.delete(i); } else { FUEL.delete(i); UNLIT.delete(i); } } return r; }; }
  function fuelPass(dh) {
    const c = cf(); if (!c) return; const rain = Math.min(1, WX.r || 0);
    for (const [i, f] of FUEL) { if (world[i] !== c) { FUEL.delete(i); continue; } if (!lights.has(i)) continue; const [x, y, z] = cellXYZ(i), open = exposed(x, y, z);
      const burn = dh * (1 + (open ? rain * 5 : 0)); const nf = f - burn; FUEL.set(i, Math.max(0, nf));
      if (nf <= 0) { lightOff(i); ST.fuelOut++; if (Math.hypot(x - P.x, z - P.z) < 20) try { toast('fire16', 'The fire has burned down to embers. Add wood and light it again.', 3200); } catch (_) {} }
      else if (open && rain > .65 && R() < rain * .25 * dh * 6) { lightOff(i); ST.rainOut++; if (Math.hypot(x - P.x, z - P.z) < 20) try { toast('fire16', 'The rain has put the fire out. It hisses and steams.', 3200); caption('[hiss] The fire goes out'); } catch (_) {} } }
  }
  function nearCampfire(r) { const c = cf(); if (!c) return -1; let best = -1, bd = r; const x0 = Math.floor(P.x), z0 = Math.floor(P.z), y0 = Math.floor(P.y);
    for (let dy = -1; dy <= 1; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const x = x0 + dx, y = y0 + dy, z = z0 + dz; if (!inB(x, y, z)) continue; const i = IDX(x, y, z); if (world[i] !== c) continue; const d = Math.hypot(x + .5 - P.x, z + .5 - P.z); if (d < bd) { bd = d; best = i; } }
    return best; }

  /* ---------- 3. lighting a fire: plain odds first ---------- */
  function playerSkill() { const R72 = typeof regard72 === 'function' ? regard72() : null; return clamp((P.fire16 ?? .4) + (R72 && R72.learned && (R72.learned.fire || R72.learned.hearth) ? .15 : 0), .1, .95); }
  function odds(skill, x, y, z, wet) {
    const rain = Math.min(1, WX.r || 0), open = exposed(Math.floor(x), Math.floor(y), Math.floor(z)), wind = Math.min(1.5, windNow());
    const p = .32 + .55 * skill - (open ? rain * .75 : rain * .1) - wind * .16 - (wet || 0) * .18 + /* a tinderbox is carried shut: wet clothes cost less than rain on the open fire site */ (open ? 0 : .08);
    return clamp(p, .03, .97);
  }
  function oddsWord(p) { return p > .8 ? 'easy' : p > .55 ? 'likely' : p > .3 ? 'chancy' : p > .12 ? 'poor' : 'hopeless'; }
  function oddsWhy() { const r = WX.r || 0, w = windNow(), wet = PB.wet; const why = []; if (r > .2) why.push('rain'); if (w > .9) why.push('wind'); if (wet > .5) why.push('wet tinder'); return why.length ? ' (' + why.join(', ') + ')' : ''; }
  function groundSpot() { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), x = Math.floor(P.x + fx * 1.6), z = Math.floor(P.z + fz * 1.6), y = groundY(x, z) + 1;
    if (!inB(x, y, z) || world[IDX(x, y, z)] !== 0 || y <= SEA + 1 || Math.abs(y - P.y) > 1.6) return null; try { if (waterAt(x, y, z)) return null; } catch (_) {} return { x, y, z }; }
  function lightHere() {
    const s = groundSpot(); if (!s) { toast('fire16', 'Clear, dry ground first — not on water or rock edges.', 2600); return; }
    const p = odds(playerSkill(), s.x, s.y, s.z, PB.wet), logs = (inv.log | 0) > 0;
    startAct({ name: 'Striking flint on steel into the tinder', dur: 4.5, tick() { if (R() < .08) try { burstCol(s.x + .5, s.y + .15, s.z + .5, [1, .7, .3], 1, 1.4); } catch (_) {} }, end() {
      takeItem('stick', 1); if (R() < p) { if (!inB(s.x, s.y, s.z) || world[IDX(s.x, s.y, s.z)] !== 0) return; takeItem('stick', 2); if (logs) takeItem('log', 1); setBlock(s.x, s.y, s.z, cf(), true); FUEL.set(IDX(s.x, s.y, s.z), logs ? 4.5 : 1.5);
        ST.lit++; P.fire16 = Math.min(.9, (P.fire16 ?? .4) + .03); try { sfx.place && sfx.place(); } catch (_) {} toast('fire16', logs ? 'It catches. A log on top: about four hours of fire.' : 'It catches — sticks only, it won’t last long. Add a log.', 3200); deedFire('lit'); }
      else { ST.failed++; P.fire16 = Math.min(.9, (P.fire16 ?? .4) + .01); toast('fire16', 'Sparks, smoke, nothing. The tinder is spent' + oddsWhy() + '.', 3200); } } });
  }
  function relightBlock(i) {
    const [x, y, z] = cellXYZ(i), p = odds(playerSkill(), x, y, z, PB.wet);
    startAct({ name: 'Striking flint on steel into the tinder', dur: 3.5, end() { takeItem('stick', 1); if (R() < p) { lightOn(i); if (!(FUEL.get(i) > .5)) FUEL.set(i, 1); ST.lit++; toast('fire16', 'The fire takes again.', 2400); } else { ST.failed++; toast('fire16', 'It won’t catch' + oddsWhy() + '.', 2600); } } });
  }
  function feed(i) { const log = (inv.log | 0) > 0 || (town.stock && (town.stock.log | 0) > 0); if (log) takeItem('log', 1); else if ((inv.stick | 0) >= 2) takeItem('stick', 2); else { toast('fire16', 'No wood. A log, or two sticks.', 2400); return; }
    FUEL.set(i, Math.min(12, (FUEL.get(i) || 0) + (log ? 3 : 1))); ST.fed++; try { sfx.place && sfx.place(); } catch (_) {} toast('fire16', 'About ' + Math.round(FUEL.get(i)) + ' hours of burning.', 2200); }
  function takeBrand() { takeItem('stick', 1); P.brand16 = 90; ST.brands++; toast('fire16', 'A burning brand. It won’t last long — and in the rain even less.', 3000); }

  /* ---------- 5. the player's body: the same rules as MORTAL16, a bar, lines, and death in survival ---------- */
  const PB = { core: 37, wet: 0, stage: '', st: 0, warmT: 0, said: '' };
  let pbAcc = 0, bar = null;
  const PLINES = { cold: 'Your hands have gone numb.', umbles: 'You can’t think straight. Your feet won’t go where you put them.', severe: 'So tired… you could lie down here…', hot: 'The heat is pressing on you. Find shade, drink.', heatstroke: 'Your head pounds and the world swims.', collapse: 'You are going down.' };
  function pStage(c) { return c <= 29.5 ? 'severe' : c <= 32.5 ? 'umbles' : c <= 35 ? 'cold' : c >= 41 ? 'collapse' : c >= 39.6 ? 'heatstroke' : c >= 38.3 ? 'hot' : ''; }
  function playerBody(dt) {
    if (!running || bmOn || IN.on || isCreative() || mode === 'calm' || S.fire16body === false) { PB.core += (37 - PB.core) * Math.min(1, dt * .2); PB.stage = ''; return; }
    pbAcc += dt; if (pbAcc < 1) return; const dh = pbAcc / ghs(); pbAcc = 0;
    const a = MORTAL16.weatherAt(P.x, P.z), fire = heatAt(P.x, P.z), sh = (() => { try { return sunFrac(Math.floor(P.x), Math.floor(P.y + 1.2), Math.floor(P.z)) === 0; } catch (_) { return false; } })();
    if (!sh && a.rain > .02) PB.wet = clamp(PB.wet + a.rain * 1.2 * dh, 0, 1); else PB.wet = clamp(PB.wet - (.08 + fire * .05 + a.sun * .25 + Math.max(0, a.t - 12) * .015 + (sh ? .1 : 0)) * dh, 0, 1);
    if (P.inWater) PB.wet = 1;
    const hers = typeof CLOSET16 !== 'undefined' ? CLOSET16.felt() : null;   /* Lisuna's own clothes, each with its own warmth (055zzzzzzf, g); null for anybody else */
    let eff = a.t + fire + (sh ? 9 : 0) - (sh ? 0 : a.wind * (hers ? hers.wind : 1) * (3 + PB.wet * 7) * clamp((34 - a.t) / 12, 0, 1)) - PB.wet * 3 * clamp((32 - a.t) / 10, 0, 1);
    if (PB.warmT > 0) { eff += 8; PB.warmT -= dh; }
    const ins = (hers ? hers.warm : 8) * (1 - (hers ? hers.soak : .65) * PB.wet), work = P.sprint ? 1 : 0, cold = Math.max(0, 14 - (eff + ins)), hot = Math.max(0, eff + a.sun * 6 * (sh ? 0 : 1) + work * 3 + (hers ? hers.hot * (1 - PB.wet) : 0) - 31);
    if (cold > 0) PB.core -= cold * .065 * (PB.core < 32 ? 1.6 : 1) * dh; else if (hot > 0) PB.core += hot * .05 * (P.thirst < 25 ? 1.6 : 1) * dh;
    if (cold <= 0 && hot <= 0 || fire > 4 || sh) PB.core += (37 - PB.core) * Math.min(1, (fire > 4 || sh ? .9 : .4) * dh);
    PB.core = clamp(PB.core, 24, 43); const st = pStage(PB.core); if (st !== PB.stage) { const worse = !PB.stage || (st && Math.abs(PB.core - 37) > 0); PB.stage = st; if (st && worse && PB.said !== st) { PB.said = st; try { toast('fire16b', PLINES[st], 4200); } catch (_) {} } if (!st) PB.said = ''; }
    /* the cost: health drains from the umbles on, and severe cold or collapse in the heat kills (black-out to camp) */
    const drain = PB.stage === 'severe' || PB.stage === 'collapse' ? 3.2 : PB.stage === 'umbles' || PB.stage === 'heatstroke' ? .9 : 0;
    if (drain && mode === 'survival') { P.hp = Math.max(0, P.hp - drain); if (P.hp <= 0) { PB.core = 35.5; PB.wet = Math.min(PB.wet, .3); try { blackOut(); } catch (_) {} } }
  }
  /* the body's warmth, as one of the hazard icons beside the rings (Jessie, Dec 15: the rings by the map are the only
     stats; the old top-left bars are retired). It shows only when the body is cold or overheating: a thermometer,
     blue for cold, red for heat, with the core temperature, and it pulses from the umbles on */
  function warmBar() {
    if (!bar || !bar.isConnected) { const row = document.getElementById('haz113'); if (!row) return; bar = document.getElementById('st-warm16') || document.createElement('div'); bar.className = 'hzi'; bar.id = 'st-warm16';
      bar.innerHTML = '<svg viewBox="0 0 16 16"><path d="M8 2.2a1.6 1.6 0 0 1 1.6 1.6v5.4a3 3 0 1 1-3.2 0V3.8A1.6 1.6 0 0 1 8 2.2z" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="8" cy="11.6" r="1.6" fill="currentColor"/></svg><b></b>'; row.appendChild(bar);
      if (!document.getElementById('warm16css')) { const css = document.createElement('style'); css.id = 'warm16css'; css.textContent = '#st-warm16.cold{color:#8fc3f0;border-color:#5b8fc7}#st-warm16.hot{color:#f29b7d;border-color:#e76f51}#st-warm16.grave{animation:warm16p 1.1s ease-in-out infinite}@keyframes warm16p{50%{opacity:.45}}@media (prefers-reduced-motion:reduce){#st-warm16.grave{animation:none}}'; document.head.appendChild(css); } }
    const show = !(isCreative() || mode === 'calm' || S.fire16body === false) && !!PB.stage; const d = show ? '' : 'none'; if (bar.style.display !== d) bar.style.display = d; if (!show) return;
    const t = String(Math.round(PB.core)), b = bar.lastChild; if (b && b.textContent !== t) b.textContent = t; bar.title = 'Body warmth: ' + PB.core.toFixed(1) + ' °C';
    bar.classList.toggle('cold', PB.core < 37); bar.classList.toggle('hot', PB.core >= 37); bar.classList.toggle('grave', PB.stage === 'umbles' || PB.stage === 'severe' || PB.stage === 'heatstroke' || PB.stage === 'collapse');
  }

  /* ---------- 6. wildfire on the WEB16 field ---------- */
  const WF = { heat: null, t: null, fu: null, done: null, act: new Int32Array(96), n: 0, acc: 0, edits: 0 };
  function wfInit() { if (WF.heat || !(typeof WEB16 !== 'undefined' && WEB16.F && WEB16.F.built)) return !!WF.heat; const N = WEB16.N; WF.heat = new Float32Array(N); WF.t = new Float32Array(N); WF.fu = new Float32Array(N).fill(-1); WF.done = new Float32Array(N); return true; }
  const CC = [0, 0]; /* reused: read it at once */
  function cellC(i) { CC[0] = (i % WEB16.GX) * WEB16.CELL + WEB16.CELL / 2; CC[1] = Math.floor(i / WEB16.GX) * WEB16.CELL + WEB16.CELL / 2; return CC; }
  const VEG = () => ({ [BID.leaves]: .9, [BID.bush]: .75, [BID.grass]: .45, [BID.farm1]: .4, [BID.farm2]: .55, [BID.farm3]: .7, [BID.thatch]: 1, [BID.planks]: .6, [BID.log]: .35 });
  let vegT = null;
  function topBlock(x, z) { const h = typeof topAny !== 'undefined' ? topAny[x + z * SX] : groundY(x, z); return h >= 0 && h < SY ? world[IDX(x, h, z)] : 0; }
  function fuelOf(i) {
    if (WF.fu[i] >= 0) return WF.fu[i]; if (!vegT) vegT = VEG(); const F = WEB16.F; if (!F.land[i]) return WF.fu[i] = 0;
    const [cx, cz] = cellC(i); let v = 0; for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0]]) { const x = Math.floor(cx + dx), z = Math.floor(cz + dz); if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; v += vegT[topBlock(x, z)] || 0; }
    v /= 5; const water = F.water[i], laurel = water > .55 ? Math.pow(1 - water, 1.5) * 2 : 1; /* wet laurel forest hardly burns */
    return WF.fu[i] = clamp(v * laurel * (.6 + .6 * F.green[i]) + F.litter[i] * .5, 0, 1.2);
  }
  function dryness(i) { const F = WEB16.F, se = WEB16.season ? WEB16.season() : 0, sm = [.8, 1.25, 1, .55][se] || 1, W = WEB16.W; return clamp((1 - F.water[i]) * sm * (1 + .6 * (W.calima || 0)) - Math.min(1, WX.r || 0) * 1.5, 0, 1.5); }
  function ignite(i, h) { if (!wfInit() || i < 0 || i >= WEB16.N || WF.heat[i] > 0 || WF.done[i] > 0 || WF.n >= WF.act.length) return false; if (fuelOf(i) < .05) return false; WF.heat[i] = h || .25; WF.t[i] = 0; WF.act[WF.n++] = i; ST.cells++; return true; }
  function wfStep(dt) {
    if (!WF.heat) return; WF.acc += dt; if (WF.acc < .5) return; const st = WF.acc; WF.acc = 0; WF.edits = 0;
    const W = WEB16.W, a = W.dirFrom, tx = -Math.sin(a), tz = Math.cos(a), spd = W.spd || .4, rain = Math.min(1, WX.r || 0), GX = WEB16.GX, N = WEB16.N, F = WEB16.F;
    for (let k = WF.n - 1; k >= 0; k--) { const i = WF.act[k]; const fu = fuelOf(i); WF.t[i] += st;
      const life = 25 + fu * 70; /* seconds a cell burns, by its fuel */
      if (WF.t[i] < life) WF.heat[i] = Math.min(1, WF.heat[i] + st * .12) ; else WF.heat[i] -= st * .05;
      WF.heat[i] -= rain * st * .25;
      if (WF.heat[i] <= 0) { WF.heat[i] = 0; WF.done[i] = dayCount + 1; WF.act[k] = WF.act[--WF.n];
        F.burn && (F.burn[i] = 1); F.ash && (F.ash[i] = Math.min(1, (F.ash[i] || 0) + .4 * fu + .1)); F.green[i] *= .2; F.litter[i] = 0; WF.fu[i] = 0; continue; }
      /* spread: fuel x dryness x wind x slope x heat */
      const x0 = i % GX, z0 = (i / GX) | 0, [cx, cz] = cellC(i), y0 = groundY(Math.floor(cx), Math.floor(cz));
      if (WF.heat[i] > .3) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const x = x0 + dx, z = z0 + dz; if (x < 0 || z < 0 || x >= GX || z * GX + x >= N) continue; const j = z * GX + x; if (WF.heat[j] > 0 || WF.done[j] > 0) continue;
        const fj = fuelOf(j); if (fj < .05) continue; const L = Math.hypot(dx, dz), wf = clamp(1 + (dx * tx + dz * tz) / L * spd * 3.2, .15, 4.5);
        const [jx, jz] = cellC(j), dy = groundY(Math.floor(jx), Math.floor(jz)) - y0, sl = dy / (WEB16.CELL * L), sf = clamp(sl > 0 ? 1 + sl * 5 : 1 + sl * 1.6, .35, 4); /* uphill runs, downhill creeps */
        const p = .09 * fj * dryness(j) * wf * sf * WF.heat[i] * st; if (R() < p) ignite(j, .2); }
      /* what burns in the cell: leaves, brush, grass tops, crops (a few blocks a step, island-wide) */
      if (WF.heat[i] > .4 && WF.edits < 6) for (let n = 0; n < 2 && WF.edits < 6; n++) { const x = Math.floor(cx - 4 + R() * 8), z = Math.floor(cz - 4 + R() * 8); if (x < 0 || z < 0 || x >= SX || z >= SZ) continue;
        const h = typeof topAny !== 'undefined' ? topAny[x + z * SX] : groundY(x, z), b = h >= 0 && h < SY ? world[IDX(x, h, z)] : 0;
        if (b === BID.leaves || b === BID.bush) { setBlock(x, h, z, 0, true); WF.edits++; } else if (b === BID.grass) { setBlock(x, h, z, BID.dirt, true); WF.edits++; } else if (b === BID.farm1 || b === BID.farm2 || b === BID.farm3) { setBlock(x, h, z, BID.dirt, true); WF.edits++; }
        else if (b === BID.thatch || b === BID.planks) { const l = lotAt[x + z * SX] && lotOf(lotAt[x + z * SX]); if (l && l.state === 'done') startFire(l); } }
      /* a house in the way catches */
      if (WF.heat[i] > .5 && R() < .2 * st) { const l = lotAt[Math.floor(cx) + Math.floor(cz) * SX]; const L = l && lotOf(l); if (L && L.state === 'done' && !fires.some(f => f.lot === L.id)) startFire(L); }
    }
    ST.active = WF.n;
  }
  /* the look: each burning cell is a crown sheet where the trees are and low patches on the ground */
  const WFID = new Map(); const wid = (i, k) => { const key = i * 4 + k; let s = WFID.get(key); if (!s) { s = 'wf' + i + ':' + k; WFID.set(key, s); } return s; };
  function lookProvider(add, cx0, cz0) {
    let shown = 0; if (WF.heat) for (let k = 0; k < WF.n && shown < 36; k++) { const i = WF.act[k], h = WF.heat[i]; if (h < .05) continue; const [cx, cz] = cellC(i); if ((cx - cx0) ** 2 + (cz - cz0) ** 2 > 170 * 170) continue; shown++;
      for (let j = 0; j < 3; j++) { const hx = hash3(i, j, 3, 17), hz = hash3(i, j, 5, 19), x = Math.floor(cx - 3 + hx * 6), z = Math.floor(cz - 3 + hz * 6); if (x < 0 || z < 0 || x >= SX || z >= SZ) continue;
        const top = typeof topAny !== 'undefined' ? topAny[x + z * SX] : groundY(x, z), gy = groundY(x, z), crown = top - gy > 2 && world[IDX(x, top, z)] === BID.leaves;
        if (crown) add(wid(i, j), x + .5, top - .5, z + .5, 1.6, 'sheet', 1500 * h, h); else add(wid(i, j), x + .5, gy + 1, z + .5, .8, 'sheet', 380 * h, h); } }
    for (const p of BB) { const f = p._fl16, dx = f.x - cx0, dz = f.z - cz0; if (dx * dx + dz * dz > 90 * 90) continue; add(p._fb16 || (p._fb16 = 'bburn' + p.victim), f.x, f.y, f.z, .45, 'body', 70, Math.min(1, (bodyFire.get(p.victim) || 0) / 8), 0, 0, f); }
    if (P.brand16 > 0 && !bmOn && !IN.on) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), T = typeof TORCH16 !== 'undefined' ? TORCH16.flame() : null, sd = T ? T.side * .22 : .22, fy = T ? T.y : 1.25; /* a torch (055zzz2) burns in the left hand, high when raised */ if (T && T.at) add('brand16', T.at[0], T.at[1], T.at[2], .2, 'torch'); else add('brand16', P.x + fx * .45 + Math.cos(P.yaw) * sd, P.y + fy, P.z + fz * .45 - Math.sin(P.yaw) * sd, .2, 'torch'); }
  }

  /* ---------- 7. arson ---------- */
  if (typeof CRIME !== 'undefined') CRIME.arson = { h: -14, b: 60, t: 'arson' };
  /* the company: most decent people hate a set fire; each temperament says why */
  try { if (typeof COMP16 !== 'undefined') { COMP16.BASE.arson = -8; for (const [k, v, line] of [['keeping', -2, 'Fire is the one thing a bar can’t keep out.'], ['paths', -2, 'In this wind it’ll run up the whole slope.'], ['herbs', -2, 'And who tends the burns, after?'], ['nameKeeping', -1, 'There will be names to write after this.'], ['counts', -3, 'Do you know what a roof costs? A whole year.'], ['songs', -2, 'People will sing about this. Not kindly.']]) { const T = COMP16.T[k]; if (!T) continue; T.k.arson = v; (T.say = T.say || {}).arson = line; } } } catch (_) {}
  function deedFire(kind) { try { if (kind === 'lit') { const cold = COMP16.members().filter(e => e.v.m16 && /cold|umbles/.test(e.v.m16.stage || '') && Math.hypot(e.x - P.x, e.z - P.z) < 18); if (cold.length) COMP16.deed('share', 'You made a fire for those who were cold.', { why: 'you made a fire for the cold' }); } } catch (_) {} }
  function arson(what, x, z, lot) {
    ST.arson++; const W = typeof witnessesAt === 'function' ? witnessesAt(x, z) : [];
    try { crime('arson', x, z, null); } catch (_) {}
    try { if (typeof COMP16 !== 'undefined') COMP16.deed('arson', 'You set fire to ' + what + '.', { where: { x, y: P.y, z }, why: 'you set fire to ' + what }); } catch (_) {}
    for (const e of W) { try { remember68(e, 'arson16', 'Saw the newcomer set fire to ' + what + '.', typeof playerDNA === 'function' ? playerDNA().uid : 0); } catch (_) {} try { bumpFeel(e, 'fear', 25, 'fire'); } catch (_) {} }
    if (W.length) { try { npcSay(W[0], ['Fire! FIRE! They set it alight!', 'Stop them! The fire!', 'Water — bring water!'][(R() * 3) | 0], 3200); } catch (_) {} try { crier('Someone set fire to ' + what + '. ' + (W.length > 1 ? W.length + ' saw it.' : 'One saw it.'), W[0].v.name); } catch (_) {} }
    try { if (lot && typeof deed72 === 'function') deed72('take80', -12, 'You set fire to ' + what + '.', { x, z }); } catch (_) {}
  }
  /* under the ground nothing that stands on it can be reached: in the hall by the river the button offered to set fire to the grass ten metres overhead (1 Jan 2027) */
  const below = () => P.y < (terrainHeights[Math.floor(P.x) + Math.floor(P.z) * SX] || 0) - 3;
  function targetInFront() { if (below()) return null;
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    for (const d of [1.5, 2.5, 3.5]) { const x = Math.floor(P.x + fx * d), z = Math.floor(P.z + fz * d); if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; const l = lotAt[x + z * SX] && lotOf(lotAt[x + z * SX]);
      if (l && l.state === 'done') return { kind: 'house', lot: l, name: l.name || 'the house', x, z }; }
    if (!wfInit()) return null; const x = P.x + fx * 2.5, z = P.z + fz * 2.5, i = WEB16.ci(x, z); if (WF.heat[i] > 0 || WF.done[i] > 0) return null; const fu = fuelOf(i); if (fu < .08) return null;
    const tb = topBlock(Math.floor(x), Math.floor(z)); const name = tb === BID.leaves ? 'the trees' : tb === BID.farm1 || tb === BID.farm2 || tb === BID.farm3 ? 'the crop' : tb === BID.bush ? 'the brush' : 'the dry grass';
    return { kind: 'cell', i, name, x, z };
  }
  /* the house you are at: the one whose prop or wall you face, or a door you stand by */
  function houseHere() {
    try { const p = typeof tgt !== 'undefined' && tgt && tgt.prop; if (p && p.lot) { const l = lotOf(p.lot); if (l && l.state === 'done') return l; } } catch (_) {}
    const t = targetInFront(); if (t && t.kind === 'house') return t.lot;
    try { const d = props.find(p => p.tid === 'housedoor' && p.lot && Math.abs(p.y - P.y) < 3 && Math.hypot(p.cx - P.x, p.cz - P.z) < 2.2); if (d) { const l = lotOf(d.lot); if (l && l.state === 'done') return l; } } catch (_) {}
    return null;
  }
  function thatchOdds(l) { const y = Math.floor(l.y || P.y); return clamp(odds(playerSkill(), Math.floor(P.x), y, Math.floor(P.z), PB.wet) + .25, .02, .97); }
  function lightHouse(T) {
    const p = thatchOdds(T.lot);
    startAct({ name: 'Striking a light into the thatch', dur: 3.5, tick() { if (R() < .1) try { burstCol(P.x - Math.sin(P.yaw) * .7, P.y + 1.3, P.z - Math.cos(P.yaw) * .7, [1, .7, .3], 1, 1.2); } catch (_) {} }, end() {
      takeItem('stick', 1); if (fires.some(f => f.lot === T.lot.id)) return;
      if (R() < p) { startFire(T.lot); arson(T.name, T.x, T.z, T.lot); toast('fire16', 'The thatch takes. It climbs the roof faster than you can step back.', 3200); }
      else { ST.failed++; toast('fire16', 'Sparks die in the straw' + oddsWhy() + '. You could try again.', 3000); } } });
  }
  function setAlight(t) { if (!t) return; P.brand16 = Math.max(0, (P.brand16 || 0) - 20);
    if (t.kind === 'house') { startFire(t.lot); arson(t.name, t.x, t.z, t.lot); } else { if (ignite(t.i, .45)) { arson(t.name, t.x, t.z, null); toast('fire16', 'It catches. ' + (dryness(t.i) > .8 ? 'In this dry air it will run.' : 'It may not go far.'), 3000); } } }
  /* people with a grudge, and outlaws, at night (rarely) */
  let nightArson = -1;
  function npcArsonDaily() {
    if (S.fire16arson === false || !lots.length) return; const cand = []; for (const e of villagers()) { if (e.dead || !e.v || e.v.captive) continue; const grudge = (law.rel[e.v.name] || 0) <= -40, outl = !!(e.outlaw || e.arson16); if (grudge || outl) cand.push(e); }
    if (!cand.length || R() > .12) return; const e = cand[(R() * cand.length) | 0]; const homes = lots.filter(l => l.state === 'done'); if (!homes.length) return;
    const l = homes[(R() * homes.length) | 0]; e.v.arson16 = { lot: l.id, hr: 22 + R() * 4, day: dayCount }; nightArson = dayCount;
  }
  function npcArsonStep(e) {
    const a = e.v.arson16; if (!a) return; const hr = (typeof gameHour === 'function' ? gameHour() : 12), h2 = hr < 6 ? hr + 24 : hr; if (a.day < dayCount - 1) { e.v.arson16 = null; return; } if (h2 < a.hr) return;
    const l = lotOf(a.lot); if (!l || l.state !== 'done') { e.v.arson16 = null; return; } const cx = l.x + l.W / 2, cz = l.z + l.D / 2, d = Math.hypot(e.x - cx, e.z - cz);
    if (d > 4.5) { e.v.fire16go = { x: cx, z: cz, why: 'arson' }; return; }
    e.v.fire16go = null; e.v.arson16 = null; startFire(l); ST.npcArson++; const W = witnessesAt(cx, cz).filter(o => o !== e);
    try { socLog72('arson16', e.v.name + ' set fire to ' + (l.name || 'a house') + ' in the night.'); } catch (_) {}
    if (W.length) { e.arson16 = true; /* not e.outlaw: that slot holds the bandit brain's state object (009 outlawAI) */ try { crier(e.v.name + ' was seen setting fire to ' + (l.name || 'a house') + ' in the night.', W[0].v.name); } catch (_) {} for (const o of W) try { remember68(o, 'arson16', 'Saw ' + e.v.name + ' set fire to ' + (l.name || 'a house') + '.'); } catch (_) {} try { npcSay(W[0], 'Fire! ' + e.v.name + ' — it was ' + e.v.name + '!', 3400); } catch (_) {} }
    else try { crier((l.name || 'A house') + ' burned in the night. Nobody saw who set it.'); } catch (_) {}
    const ax = e.x - cx, az = e.z - cz, al = Math.hypot(ax, az) || 1; e.v.fire16go = { x: e.x + ax / al * 40, z: e.z + az / al * 40, why: 'flee', until: performance.now() + 20000 };
  }

  /* ---------- 8. people on fire ---------- */
  /* the body is laid when the fall ends, after the kill hooks have re-rolled the direction from the last blow: the burned
     always lie face down (the crawl ends on the face) */
  if (typeof bodyFromEnt63 === 'function') { const old = bodyFromEnt63; bodyFromEnt63 = function (e) { const p = old.apply(this, arguments); try { if (p && e && e.v && e.v.deathCause69 === 'burned') p.fallFwd63 = true; } catch (_) {} return p; }; }
  function catchFire(e, s) { if (e === P) { if (!(P.burn16 > 0)) { P.burn16 = s; P.burnT16 = 0; try { toast('fire16b', 'You are on fire! Drop and roll, or get to water.', 3600); } catch (_) {} } return; } if (e.dead || e.burn16 > 0) return; e.burn16 = s; e.burnDose16 = e.burnDose16 || 0; ST.onFire++; e.burnT16 = 0; e.burnSide16 = R() < .5 ? -1 : 1; /* it takes at the hip or the back first */
    if (e.v) try { npcSay(e, ['AAH— it’s on me!', 'Help me! HELP!', '¡Fuego! ¡Me quemo!'][(R() * 3) | 0], 2600); } catch (_) {} else try { sfx.hurt && sfx.hurt(); } catch (_) {} }
  /* a Pale One or a beast on fire: no villager record. It shrieks, bolts, burns down; a beast dies as a carcass */
  function beastBurn(e, dt) {
    let wet = false; try { wet = !!waterAt(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z)); } catch (_) {}
    e.burn16 -= dt * (1 + Math.min(1, WX.r || 0) * 3 + (wet ? 40 : 0)); const pale = e.type === 'husk' || e.type === 'wanderer';
    e.hp -= dt * (pale ? 3.2 : 2.5); e.hurt = .1; if (pale) { e.prov = 0; e.stunT = Math.max(e.stunT || 0, .2); }
    if (e.onGround !== false && R() < dt * 1.5) { const a = R() * 6.283; e.vx = (e.vx || 0) + Math.sin(a) * 2.5; e.vz = (e.vz || 0) + Math.cos(a) * 2.5; }
    if (e.hp <= 0 && !e.dead) { e.burn16 = 0; ST.beasts = (ST.beasts || 0) + 1;
      if (typeof fauna72 === 'function' && (fauna72(e) || e.type === 'deer' || e.type === 'rabbit') && typeof makeCarcass72 === 'function' && !e.carcass72) { e.fire16kill = 1; e.hp = 1; try { makeCarcass72(e, null); } catch (_) { killEnt(e); } }
      else { e.fire16kill = 1; try { killEnt(e); } catch (_) {} } }
    if (e.burn16 < 0) e.burn16 = 0;
  }
  function burnStep(e, dt) {
    if (!(e.burn16 > 0)) { if (e.v && e.v.fire16go && (e.v.fire16go.why === 'panic' || e.v.fire16go.why === 'down')) outFire(e); return; } if (!e.v) { beastBurn(e, dt); return; } const K = MORTAL16.kh(e), rain = Math.min(1, WX.r || 0); let wet = false; try { wet = !!waterAt(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z)); } catch (_) {}
    if (e.roll16 == null) e.roll16 = R() < K.fire * .9 + .1 ? 1 : 0; /* who knows to drop and roll does; the rest run */
    const out = 1 + (e.roll16 ? 3 : 0) + rain * 3 + (wet ? 40 : 0) + (e.smother16 ? 5 : 0); e.burn16 -= dt * out; e.smother16 = 0;
    /* the course of it (Jessie's strips): a startle and a look at the flames, the panic run, the stumble, down on the hands
       and knees and crawling, then face down. The dose slows once they are down: there is less of them in the air */
    e.burnT16 = (e.burnT16 || 0) + dt; const d0 = e.burnDose16 || 0;
    e.burnDose16 = d0 + dt * (e.roll16 ? .5 : d0 < 7.2 ? 1.25 : d0 < 8.3 ? .8 : .5);
    const down = !e.roll16 && e.burnDose16 >= 7.2;
    if (e.burnT16 < .8 || down || e.roll16) { const g = e.v.fire16go && e.v.fire16go.why === 'down' ? e.v.fire16go : (e.v.fire16go = { x: 0, z: 0, why: 'down' }); g.x = e.x; g.z = e.z; e.dirx = e.dirz = 0;
      if (down && e.burnDose16 < 8.3) crawl(e, dt); }
    else { const g = e.v.fire16go && e.v.fire16go.why === 'panic' ? e.v.fire16go : (e.v.fire16go = { x: 0, z: 0, why: 'panic' }), k = (+e.id || 1) * 1.7, t = performance.now() / 1000, sl = e.burnDose16 > 6.2 ? 2.5 : 6;
      g.x = e.x + Math.sin(k + t * 1.1) * sl; g.z = e.z + Math.cos(k * .7 + t * 1.4) * sl; }
    if (e.burnDose16 > 9 && !e.dead) { e.burn16 = 0; e.v.deathCause69 = 'burned'; e.v.fire16go = null; e._dyFwd = true; ST.burned++; burnedNames.add(e.v.name); bodyFire.set(e.v.name, 22 + R() * 10); hpT = 0; try { socLog72('fire', e.v.name + ' burned to death.'); } catch (_) {} try { villagerDies(e); } catch (err) { console.warn('fire16', err); }
      /* the shared death rolls the fall again (008 murder, and the killEnt filter once the fall ends): the burned go down on their faces */
      e._dyFwd = true; for (const p of props) if (p.tid === 'body' && p.victim === e.v.name) p.fallFwd63 = true; return; }
    if (e.burn16 <= 0) outFire(e);
  }
  /* the flames are out (rolled, smothered, rain or water): back on their feet, hurt */
  function outFire(e) { ST.rolled += e.roll16 ? 1 : 0; e.burn16 = 0; if (e.v) e.v.thrown16 = 0; /* the throw's fire is out: a later burn death is not that murder */ e.roll16 = null; e.burnT16 = null; e.v.fire16go = null; e.v.m16 && (e.v.m16.injury = Math.max(e.v.m16.injury || 0, e.burnDose16 / 10)); try { npcSay(e, '…it’s out… it’s out…', 2400); } catch (_) {} }
  const burnedNames = new Set();
  /* a body that burned to death keeps burning where it fell for half a minute (bodyFire: name -> seconds left) */
  const bodyFire = new Map(), BB = [];
  function crawl(e, dt) { const yw = e.yaw || 0, nx = e.x - Math.sin(yw) * .22 * dt, nz = e.z - Math.cos(yw) * .22 * dt; if (!inB(Math.floor(nx), 1, Math.floor(nz))) return; /* the rendered ground is smooth (terrainSupport111): follow it, and like walking take a one-block step (the old .6 limit
       stopped a crawl on any slope) */
    let ny = null; try { if (typeof terrainSupport111 === 'function') ny = terrainSupport111(nx, nz, .3); } catch (_) {} if (ny == null || !isFinite(ny)) ny = groundY(Math.floor(nx), Math.floor(nz)) + 1; if (Math.abs(ny - e.y) > 1.05) return;
    { const b = inB(Math.floor(nx), Math.floor(ny + .3), Math.floor(nz)) ? world[IDX(Math.floor(nx), Math.floor(ny + .3), Math.floor(nz))] : 0; if (b && B[b] && B[b].solid) return; } e.x = nx; e.z = nz; e.y = ny; if (e.v.fire16go) { e.v.fire16go.x = nx; e.v.fire16go.z = nz; } }
  /* the body of someone killed by fire: charred, in the pugilistic posture */
  { const vd = villagerDies; villagerDies = function (e) { const burned = e && e.v && e.v.deathCause69 === 'burned', name = e && e.v && e.v.name; const r = vd.apply(this, arguments);
      if (burned) hpT = 0; return r; }; }
  function playerBurn(dt) {
    if (!(P.burn16 > 0)) return; let wet = false; try { wet = !!P.inWater; } catch (_) {} const out = 1 + (PB.rolling ? 4 : 0) + Math.min(1, WX.r || 0) * 3 + (wet ? 40 : 0); P.burn16 -= dt * out;
    if (!isCreative() && mode !== 'calm') { P.hp -= dt * (PB.rolling ? 2.5 : 7); P.hurtT = Math.max(P.hurtT || 0, .1); if (P.hp <= 0) { P.burn16 = 0; P.hp = 0; try { blackOut(); } catch (_) {} } }
    if (PB.rolling) { PB.rolling -= dt; if (PB.rolling <= 0) PB.rolling = 0; P.vx *= .5; P.vz *= .5; }
    if (P.burn16 <= 0) { P.burn16 = 0; /* the burns stay after the flames: the skin goes on cooking for a while [G: heat held in the skin goes on burning after the flames are out] */ if (!isCreative() && mode !== 'calm') { P.hp = Math.max(1, P.hp - Math.min(30, 4 + (P.burnT16 || 0) * 3)); P.hurtT = Math.max(P.hurtT || 0, .3); } P.burnT16 = 0; toast('fire16b', 'The flames are out. Your skin is burning.', 2600); }
  }

  /* ---------- 4. people and fire: warmth, lighting their own, fleeing a front ---------- */
  let npAcc = 0;
  function npcPass(dt) {
    npAcc += dt; if (npAcc < 1) return; const dh = npAcc / ghs(); npAcc = 0; const hr = (typeof gameHour === 'function' ? gameHour() : 12), night = hr >= 19 || hr < 6.5;
    let warming = 0;
    for (const e of ents) { if (e.dead || e.type !== 'villager' || !e.v || e.v.captive) continue; const v = e.v, b = v.m16;
      if (v.arson16) { npcArsonStep(e); continue; }
      if (v.fire16go && v.fire16go.why === 'flee' && performance.now() > (v.fire16go.until || 0)) v.fire16go = null;
      if (v.fire16go && v.fire16go.why !== 'warm') continue;
      /* fire in the field: those who know go downhill and upwind; the rest may run the wrong way */
      if (WF.n && wfInit()) { const i = WEB16.ci(e.x, e.z); let threat = WF.heat[i]; if (!threat) for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) threat = Math.max(threat, WF.heat[WEB16.ci(e.x + dx, e.z + dz)] * .6);
        if (threat > .1) { const K = MORTAL16.kh(e), a = WEB16.W.dirFrom, ux = Math.sin(a), uz = -Math.cos(a), know = R() < K.fire * .8 + .1; /* upwind = toward where it comes from */
          const gx = (groundY(Math.floor(e.x + 6), Math.floor(e.z)) - groundY(Math.floor(e.x - 6), Math.floor(e.z))), gz = (groundY(Math.floor(e.x), Math.floor(e.z + 6)) - groundY(Math.floor(e.x), Math.floor(e.z - 6)));
          const dx = know ? ux * 10 - gx * 2 : -ux * 10 + gx * 2, dz = know ? uz * 10 - gz * 2 : -uz * 10 + gz * 2; v.fire16go = { x: e.x + dx, z: e.z + dz, why: 'flee', until: performance.now() + 9000 };
          if (WF.heat[i] > .45 && R() < .25 * WF.heat[i]) catchFire(e, 5 + R() * 5); continue; } }
      /* a burning house: too close catches */
      for (const f of fires) { const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < 3.2 && (f.burn || 0) > 10 && R() < .08) catchFire(e, 4 + R() * 4); }
      /* the cold go to a fire they know of; those who know how light one */
      const cold = b && (b.stage === 'cold' || b.stage === 'umbles' || night && b.wet > .5 && b.core < 36.6);
      if (!cold || v.inside || v.sleeping || e.hidden) { if (v.fire16go && v.fire16go.why === 'warm') v.fire16go = null; continue; }
      const F = nearestFire(e.x, e.z, 60);
      if (F) { const d = Math.hypot(F.x - e.x, F.z - e.z); v.fire16go = { x: F.x + (e.x - F.x) / (d || 1) * 1.5, z: F.z + (e.z - F.z) / (d || 1) * 1.5, fx: F.x, fz: F.z, why: 'warm' }; if (d < 2.6) warming++; }
      else { const K = MORTAL16.kh(e); if (K.fire > .5 && (inB(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z))) && R() < .35 * dh * 4) npcLight(e, K); }
    }
    ST.warming = warming;
  }
  function npcLight(e, K) {
    const x = Math.floor(e.x + 1), z = Math.floor(e.z), y = groundY(x, z) + 1; if (!inB(x, y, z) || world[IDX(x, y, z)] !== 0 || y <= SEA + 1) return;
    const p = odds(K.fire, x, y, z, e.v.m16 ? e.v.m16.wet : 0); if (R() > p) return; setBlock(x, y, z, cf(), true); FUEL.set(IDX(x, y, z), 3.5); ST.npcLit++;
    try { if (Math.hypot(e.x - P.x, e.z - P.z) < 30) npcSay(e, e.v.native63 ? 'The drill and the dry goat dung. There — it breathes.' : 'Flint, steel… there. Come and get warm.', 3000); } catch (_) {}
  }
  /* steering: someone going to a fire, fleeing one, or running on fire goes there first */
  { const s0 = steer; steer = function (e, tx, tz, speed, dt) { const g = e && e.v && e.v.fire16go; if (g) { e._st16 = performance.now(); const d = Math.hypot(g.x - e.x, g.z - e.z); if (d < .9) { e.dirx = e.dirz = 0; return; } tx = g.x; tz = g.z; speed = g.why === 'flee' || g.why === 'panic' ? Math.max(speed || 1.4, 1.4) * 2.1 : Math.max(speed || 1.4, 1.3) * (e.v.m16 && e.v.m16.stage === 'umbles' ? .5 : 1); /* a cold person makes for the fire with purpose, not at their idle amble (unless the cold has them stumbling) */ return s0.call(this, e, tx, tz, speed, dt); } return s0.apply(this, arguments); }; }
  { const c0 = civicWant; civicWant = function (e, want) { want = c0.apply(this, arguments); const g = e && e.v && e.v.fire16go; if (g && want !== 'sleep') return g.why === 'warm' ? 'idle' : want; return want; }; }
  /* idle people are not steered by their routine: move them ourselves (near the player only, at the fixed step) */
  function drive(dt) { const now = performance.now(); for (const e of ents) { const g = e.v && e.v.fire16go; if (!g || e.dead || e.hidden || now - (e._st16 || 0) < 200) continue; if (Math.abs(e.x - P.x) > 90 || Math.abs(e.z - P.z) > 90) continue; const dx = g.x - e.x, dz = g.z - e.z, d = Math.hypot(dx, dz); if (d < .9) { e.dirx = e.dirz = 0; if (g.fx != null) e.yaw = Math.atan2(-(g.fx - e.x), -(g.fz - e.z)); continue; }
      const sp = (g.why === 'flee' || g.why === 'panic' ? 3.4 : 1.4) * (e.v.m16 && e.v.m16.stage === 'umbles' ? .5 : 1), nx = e.x + dx / d * sp * dt, nz = e.z + dz / d * sp * dt, ny = groundY(Math.floor(nx), Math.floor(nz)) + 1; if (Math.abs(ny - e.y) > 1.2) continue; { const b = inB(Math.floor(nx), Math.floor(ny + .5), Math.floor(nz)) ? world[IDX(Math.floor(nx), Math.floor(ny + .5), Math.floor(nz))] : 0; if (b && B[b] && B[b].solid) continue; } e.x = nx; e.z = nz; e.y = ny; e.dirx = dx / d; e.dirz = dz / d; e.yaw = Math.atan2(-dx, -dz); } }

  /* ---------- the pose layers: warming at the fire, on fire, rolling, the burned dead ---------- */
  const byUid = new Map(); let byT = 0;
  function index() { const t = performance.now(); if (t - byT < 300) return; byT = t; byUid.clear(); for (const e of ents) { if (!e.v || !e.v.dna) continue; if (e.burn16 > 0 || e.v.fire16go && e.v.fire16go.why === 'warm' && Math.hypot(e.x - e.v.fire16go.x, e.z - e.v.fire16go.z) < 1.2) byUid.set(e.v.dna.uid, e); }
    for (const p of props) if (p.tid === 'body' && p.burned16 && p.bodyDNA63) byUid.set(p.bodyDNA63.uid, p); }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!A || !A.legs || !A.P0 || !A.T1 || !A.H1) return;
    if (!dn || o && (o.fight || o.player63 || o.carry63)) return; index(); const e = byUid.get(dn.uid); if (!e) return; const t = A.t || performance.now() / 1000, u = (+dn.uid || 7) % 13;
    if (e.tid === 'body') { if (!(o && o.corpse63)) return; /* the pugilistic posture: elbows and knees flexed, fists drawn up */
      const ext = u % 4 === 1; /* not every body draws up: some keep the arms out [S: Harding 2024] */
      A.la = ext ? .25 : .95; A.ra = ext ? .3 : .9; A.lf = A.rf = ext ? .5 : 2.15; A.lz = -.35; A.rz = .35; A.legs[0] = .95; A.legs[1] = -1.5; A.legs[2] = .85; A.legs[3] = -1.35; A.H1[0] = -.25; return; }
    if (e.burn16 > 0) {
      if (e.roll16) { /* drop and roll: down, rolling side to side, arms over the face */ const r = Math.sin(t * 4.2 + u); A.P0[0] = .14; A.P0[1] = -1.5; A.P0[3] = r * 1.5; A.legs[0] = .3; A.legs[1] = -.4; A.legs[2] = .25; A.legs[3] = -.3; A.la = A.ra = 2.0; A.lf = A.rf = 2.2; A.lz = -.4; A.rz = .4; A.H1[0] = -.3; return; }
      const dose = e.burnDose16 || 0, bt = e.burnT16 ?? 9, sd = e.burnSide16 || 1;
      if (bt < .8) { /* the startle: a jolt, the body twists to look down at the hip where it caught, a hand swats at it */ const j = Math.min(1, bt / .25), sw = Math.sin(t * 16 + u);
        A.P0[2] += .55 * sd * j; A.T1[1] += .5 * sd * j; A.T1[0] -= .15 * j; A.H1[1] += .45 * sd * j; A.H1[0] -= .45 * j; A.legs[0] += .15 * j; A.legs[2] += .15 * j; A.legs[1] -= .3 * j; A.legs[3] -= .3 * j;
        if (sd > 0) { A.ra = .5 + .35 * sw; A.rf = 1.4; A.rz = .5; A.la = .9; A.lf = 1.2; A.lz = -.6; } else { A.la = .5 + .35 * sw; A.lf = 1.4; A.lz = -.5; A.ra = .9; A.rf = 1.2; A.rz = .6; } return; }
      if (dose >= 8.3) { /* face down; the arms reach out ahead, the fingers still move at first */ const k = Math.min(1, (dose - 8.3) / .35), tw = Math.max(0, 1 - (dose - 8.3) / .6) * Math.sin(t * 7 + u);
        A.P0[0] = .14 + .3 * (1 - k); A.P0[1] = -1.2 - .3 * k; A.legs[0] = .1; A.legs[1] = -.25 - .2 * (1 - k); A.legs[2] = .05; A.legs[3] = -.4; A.la = 2.4; A.ra = 2.3 + .15 * tw; A.lf = A.rf = .3; A.lz = -.3; A.rz = .3; A.H1[0] = -.35; A.H1[1] = .5 * sd; A.T1[0] = 0; return; }
      if (dose >= 7.2) { /* down on the hands and knees, crawling: the arms and legs pace in turn */ const c = Math.sin(t * 5 + u), k = Math.min(1, (dose - 7.2) / .3);
        A.P0[0] = D.legLen * (.95 - .5 * k); A.P0[1] = -1.2 * k; A.legs[0] = 1.2 * k + .25 * c; A.legs[1] = -1.5 * k; A.legs[2] = 1.2 * k - .25 * c; A.legs[3] = -1.5 * k; A.la = 1.2 * k + .35 * c; A.ra = 1.2 * k - .35 * c; A.lf = A.rf = .25; A.lz = -.15; A.rz = .15; A.H1[0] = .35 * k; A.T1[0] = 0; return; }
      /* running burning: bent forward, arms flailing up and out, beating at the body, head thrown back; past 6.2 the legs give */
      const f = Math.sin(t * 11 + u), g = Math.sin(t * 9.3 + u * 2), st = dose > 6.2 ? Math.min(1, (dose - 6.2) / .6) : 0;
      A.T1[0] += -.3 - .3 * st; A.la = 1.4 + f * 1.1 - .6 * st; A.ra = 1.3 - g * 1.1 - .6 * st; A.lf = .9 + g * .7; A.rf = .8 + f * .7; A.lz = -.7 - .3 * g; A.rz = .7 + .3 * f; A.H1[0] += .25 + .1 * f - .4 * st; A.T1[2] += .12 * g + .15 * st * Math.sin(t * 3.1 + u);
      if (st) { A.P0[0] -= .18 * st; A.legs[1] -= .5 * st; A.legs[3] -= .5 * st; } return; }
    /* warming at the fire: crouched, palms to the flames, rubbing the hands now and then */
    const rub = Math.max(0, Math.sin(t * .45 + u)) ** 4, s = Math.sin(t * 9 + u) * rub;
    A.P0[0] = D.legLen * .52; A.legs[0] = 1.55; A.legs[1] = -2.25; A.legs[2] = 1.5; A.legs[3] = -2.2; A.T1[0] = -.18; A.H1[0] = -.08;
    A.la = 1.2 - .5 * rub; A.ra = 1.15 - .5 * rub; A.lf = .55 + 1.1 * rub + s * .15; A.rf = .5 + 1.1 * rub - s * .15; A.lz = -.12 + .3 * rub; A.rz = .12 - .3 * rub;
  }, { id: 'lead/fire16:pose', owner: 'lead', order: 99470 });

  /* ---------- the player's actions ---------- */
  HH.on('actionsFor:filter', function (a) {
    try {
      if (typeof bmOn !== 'undefined' && bmOn || IN.on || S.fire16 === false) return a;
      if (P.burn16 > 0) { a.unshift({ n: 'Drop and roll!', ic: '', fn: () => { PB.rolling = 2.5; ST.rolled++; } }); return a; }
      for (const e of ents) if (e.burn16 > 0 && !e.dead && e.v && Math.hypot(e.x - P.x, e.z - P.z) < 2.6) { a.unshift({ n: 'Smother the flames on ' + e.v.name, ic: '', fn: () => { /* a cloak thrown over them and the flames beaten out: it is over in a breath or two */ e.burn16 = Math.max(0, Math.min(e.burn16 - 4, 1.5)); e.smother16 = 1; ST.smothered++; try { COMP16.deed('rescue', 'You put out the flames on ' + e.v.name + '.', { why: 'you saved a life' }); } catch (_) {} } }); break; }
      const ci = nearCampfire(2.4); const sticks = inv.stick | 0;
      if (ci >= 0) { if (lights.has(ci)) { a.push({ n: 'Add wood to the fire', ic: '', fn: () => feed(ci) }); if (sticks >= 1 && !(P.brand16 > 0)) a.push({ n: 'Take a burning brand', ic: '', fn: takeBrand }); }
        else if (sticks >= 1) { const [x, y, z] = cellXYZ(ci), p = odds(playerSkill(), x, y, z, PB.wet); a.unshift({ n: 'Light the fire — ' + oddsWord(p) + ' (' + Math.round(p * 100) + '%)' + oddsWhy(), ic: '', fn: () => relightBlock(ci) }); } }
      else if (sticks >= 3 && !(P.brand16 > 0)) { const s = groundSpot(); if (s) { const p = odds(playerSkill(), s.x, s.y, s.z, PB.wet), cold = PB.stage === 'cold' || PB.stage === 'umbles' || PB.stage === 'severe';
          const act = { n: 'Light a fire here — ' + oddsWord(p) + ' (' + Math.round(p * 100) + '%)' + oddsWhy(), ic: '', fn: lightHere }; if (cold) a.unshift(act); else a.push(act); } }
      if (ci < 0) { const near = props.find(p => p.t && p.t.emit > 0 && WARM_IDS.has(p.tid) && Math.abs(p.y - P.y) < 4 && Math.hypot(p.cx - P.x, p.cz - P.z) - Math.max(p.W || 1, p.D || 1) / 2 < 2.2); /* from the edge of the fire, so a big bonfire counts from its rim */ if (near && sticks >= 1 && !(P.brand16 > 0)) a.push({ n: 'Take a burning brand', ic: '', fn: takeBrand }); }
      if (P.brand16 > 0) { const t = targetInFront(); if (t) a.push({ n: 'Set fire to ' + t.name, ic: '', fn: () => setAlight(t) }); }
      /* a house: setting it alight is always one of its options (Jessie). A brand does it at once; sticks for tinder
         mean striking a light into the thatch, with the odds shown first [G: dry thatch catches readily, rain and damp
         tinder still stop it]; with neither, the option says what is needed */
      { const l = houseHere(); if (l && !fires.some(f => f.lot === l.id) && !a.some(x => /^Set fire to/.test(x.n || ''))) {
          const name = l.name || 'the house', hx = l.x + l.W / 2, hz = l.z + l.D / 2, T = { kind: 'house', lot: l, name, x: hx, z: hz };
          if (P.brand16 > 0) a.push({ n: 'Set fire to ' + name, ic: '', fn: () => setAlight(T) });
          else if (sticks >= 1) { const p = thatchOdds(l); a.push({ n: 'Set fire to ' + name + ' — strike a light into the thatch · ' + oddsWord(p) + ' (' + Math.round(p * 100) + '%)' + oddsWhy(), ic: '', fn: () => lightHouse(T) }); }
          else a.push({ n: 'Set fire to ' + name + ' (you need fire: a brand or sticks)', ic: '', fn: () => toast('fire16', 'You need fire for that: take a burning brand from a fire, or carry sticks to strike a light into the thatch.', 3600) }); } }
      if (WF.n && wfInit()) { const i = WEB16.ci(P.x - Math.sin(P.yaw) * 4, P.z - Math.cos(P.yaw) * 4); if (WF.heat[i] > 0) a.push({ n: 'Beat out the flames', ic: '', fn: () => { if ((P.stam || 0) < 15) { toast('fire16', 'You’re spent. Breathe.', 2000); return; } P.stam -= 15; WF.heat[i] = Math.max(0, WF.heat[i] - .22); toast('fire16', WF.heat[i] > .2 ? 'You beat at it. It keeps coming.' : 'It’s dying down here.', 1800); } }); }
    } catch (err) { if (!ST.err) ST.err = String(err && err.message); }
    return a;
  }, { id: 'lead/fire16:actions', owner: 'lead', order: 99471 });

  /* ---------- the tick ---------- */
  let lastFlash = 0, dayT = -1;
  HH.on('tick:filter', function (r, dt) {
    if (!running || S.fire16 === false) return r; const t0 = performance.now();
    try {
      dt = dt || 0; ST.calls = (ST.calls || 0) + 1; ST.dt = dt; playerBody(dt); warmBar(); playerBurn(dt);
      if (P.burn16 > 0) P.burnT16 = (P.burnT16 || 0) + dt;
      if (bodyFire.size) for (const [n, t] of bodyFire) { const r = t - dt * (1 + Math.min(1, WX.r || 0) * 3); if (r <= 0) { bodyFire.delete(n); hpT = 0; } else bodyFire.set(n, r); }
      if (P.brand16 > 0) { P.brand16 -= dt * (1 + Math.min(1, WX.r || 0) * 3); if (P.brand16 <= 0) { P.brand16 = 0; toast('fire16', 'The brand has burned out.', 1800); } }
      if (!bmOn) { if (wfInit()) wfStep(dt); npcPass(dt); drive(dt); for (const e of ents) if (!e.dead && (e.burn16 > 0 || e.v && e.v.fire16go && (e.v.fire16go.why === 'panic' || e.v.fire16go.why === 'down'))) burnStep(e, dt);
        /* beasts and the Pale caught in a fire front or thrown in a fire catch too (1 Hz, only where fire burns) */ beastT += dt; if (beastT >= 1) { beastT = 0; if (hpN) for (const e of ents) { if (e.v || e.dead || e.burn16 > 0 || e.carcass72 || !e.def) continue; if (Math.abs(e.x - P.x) > 120 || Math.abs(e.z - P.z) > 120) continue; const f = flamesAt(e.x, e.z); if (f > .55 && R() < f * .6) catchFire(e, 6 + R() * 4); } }
        /* the player in the flames catches */ if (!IN.on && !isCreative()) { const f = flamesAt(P.x, P.z); if (f > .5 && R() < f * dt * .8) catchFire(P, 4 + R() * 3); const c = cf(); if (c && world[IDX(clamp(Math.floor(P.x), 0, SX - 1), clamp(Math.floor(P.y), 0, SY - 1), clamp(Math.floor(P.z), 0, SZ - 1))] === c && lights.has(IDX(Math.floor(P.x), Math.floor(P.y), Math.floor(P.z))) && R() < dt * .5) catchFire(P, 3); } }
      fpAcc += dt; if (fpAcc >= 1) { fuelPass(fpAcc / ghs()); fpAcc = 0; }
      if (dayCount !== dayT) { dayT = dayCount; npcArsonDaily(); }
      /* lightning: a strike on a dry summer or calima day can start a fire, very rarely [S: 0.4-0.5% of fires] */
      if (WX.flash > lastFlash + .25 && wfInit()) { const W = WEB16.W, se = WEB16.season ? WEB16.season() : 0; if ((se === 1 || W.calima > .3) && R() < .05) { const i = (R() * WEB16.N) | 0; if (WEB16.F.alt[i] > .3 && dryness(i) > .9 && ignite(i, .3)) ST.lightning++; } }
      lastFlash = WX.flash || 0;
    } catch (err) { if (!ST.err) { ST.err = String(err && err.stack || err); console.warn('fire16', err); } }
    ST.ms = ST.ms * .95 + (performance.now() - t0) * .05; return r;
  }, { id: 'lead/fire16:tick', owner: 'lead', order: 99472 });
  let fpAcc = 0;
  /* the look follows: burning cells and the brand */
  try { FIRELOOK16.provider(lookProvider); } catch (_) {}

  /* ---------- save ---------- */
  HH.on('extSave:filter', function (d) { try { const c = cf(), unlit = []; for (const i of UNLIT) if (world[i] === c) unlit.push(i);
      d.fire16 = { fuel: [...FUEL].slice(0, 400), unlit: unlit.slice(0, 400), skill: P.fire16 ?? null, core: +PB.core.toFixed(2), wet: +PB.wet.toFixed(2), cells: WF.heat ? Array.from(WF.act.subarray(0, WF.n)).map(i => [i, +WF.heat[i].toFixed(2), +WF.t[i].toFixed(1)]) : [], burned: [...burnedNames].slice(-40) }; } catch (_) {} return d; }, { id: 'lead/fire16:save', owner: 'lead', order: 99473 });
  HH.on('extLoad:after', function (d) { try { const q = d && d.fire16; FUEL.clear(); UNLIT.clear(); if (WF.heat) { WF.heat.fill(0); WF.n = 0; } PB.core = 37; PB.wet = 0; if (!q) return;
      for (const [i, f] of q.fuel || []) FUEL.set(i, f); if (q.skill != null) P.fire16 = q.skill; PB.core = q.core || 37; PB.wet = q.wet || 0; for (const n of q.burned || []) burnedNames.add(n);
      setTimeout(() => { for (const i of q.unlit || []) if (world[i] === cf()) lightOff(i); if (wfInit()) for (const [i, h, t] of q.cells || []) { if (ignite(i, h)) WF.t[i] = t; } }, 500); } catch (_) {} }, { id: 'lead/fire16:load', owner: 'lead', order: 99474 });
  HH.on('startGame:before', function () { FUEL.clear(); UNLIT.clear(); WF.heat = null; WF.n = 0; PB.core = 37; PB.wet = 0; PB.stage = ''; P.burn16 = 0; P.brand16 = 0; }, { id: 'lead/fire16:reset', owner: 'lead', order: 99475 });

  let beastT = 0;
  const LS = { HP, n: 0 }; /* the fire list for other modules (cooking): refreshed at 1 Hz, read-only */
  return { list: () => { refresh(); LS.n = hpN; return LS; }, fuelPass, playerBody, npcPass, burnStep, bodyFire, BB, crawl, refresh: () => { hpT = 0; refresh(); }, heatAt, flamesAt, nearestFire, odds, ignite, wfStep, fuelOf, dryness, catchFire, arson, setAlight, targetInFront, lightHere, feed, takeBrand, lightOff, lightOn, FUEL, UNLIT, WF, PB, ST, burnedNames,
    state: () => Object.assign({}, ST, { pcore: +PB.core.toFixed(2), pstage: PB.stage, pwet: +PB.wet.toFixed(2), fuel: FUEL.size, unlit: UNLIT.size, active: WF.n, brand: +(P.brand16 || 0).toFixed(1), pburn: +(P.burn16 || 0).toFixed(1) }) };
})();
window.FIRE16 = FIRE16;
/* ===================== [FIRE 16] END ===================== */
