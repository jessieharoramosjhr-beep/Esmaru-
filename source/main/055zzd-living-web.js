/* ===================== [LIVING WEB v1.16] BEGIN ===================== */
/* 15 Dec 2026 (owner claude). One Canary year drives the sky, the sea and the land. Sources: docs/CANARY-YEAR.md.
   Weather is no longer a dice roll per season. It is a set of weather regimes, as on the real islands:
   - trades: the north-east trade wind. It blows on over 90% of summer days and about half of winter days. It brings cloud and
     fog drip to the windward north-east slopes; the lee south-west stays dry and sunny.
   - front: an Atlantic storm front, from October to May, coming from the north-west and veering west and south-west as it
     passes. Rain falls on the slopes it hits and with height; the lee lies in rain shadow. Snow only where it is cold
     enough, which means high ground.
   - calima: hot, dusty easterly air from the Sahara. The haze lasts days; in spring it can bring locusts.
   - still: calm, with valley mist on cool mornings.
   Each year has a type (normal, wet, dry, calima), so years differ.
   The field: the island in 8 m cells (typed arrays). It holds soil water, puddles, runoff and flood flow down the ravines
   (rain upstream sends a bore down a dry barranco), snow, dust, the plants' season (green, bloom, fruit, leaf drop) and
   room for nutrients, carcasses, guano, ash and animal life, which the next waves fill.
   Sea state: a north-west swell (big in winter) and a smaller southern sea. swellAt(x,z) gives the surf on a stretch of coast.
   The old visuals (rain and snow particles, the grey sky, thunder, the sounds) follow the weather where you stand.
   WEB16.debug('water'|'flow'|'temp'|'snow'|'green'|'swell') shows a map of a layer in the corner. Save field web16. */
(function () {
  if (window.WEB16) return;
  const CELL = 8, GX = Math.ceil(SX / CELL), GZ = Math.ceil(SZ / CELL), N = GX * GZ;
  const NAMES = ['spring', 'summer', 'autumn', 'winter'];
  /* the almanac: chance of each regime, sea-level mean temperature (Santa Cruz-like), swell, cloud sea, the plants' season */
  const ALM = [
    { trades: .7, front: .16, calima: .1, still: .04, t0: 19, nw: .45, se: .22, fog: .5, green: .85, bloom: .9, fruit: .25, drop: 0 },
    { trades: .91, front: .0, calima: .06, still: .03, t0: 24, nw: .15, se: .15, fog: .9, green: .45, bloom: .15, fruit: .45, drop: .7 },
    { trades: .6, front: .24, calima: .07, still: .09, t0: 23, nw: .55, se: .25, fog: .45, green: .55, bloom: .15, fruit: .85, drop: .2 },
    { trades: .5, front: .32, calima: .11, still: .07, t0: 18, nw: .9, se: .35, fog: .3, green: .8, bloom: .3, fruit: .55, drop: 0 }
  ];
  const YEARS = { normal: { front: 1, calima: 1, t: 0 }, wet: { front: 1.5, calima: .7, t: -.5 }, dry: { front: .45, calima: 1.3, t: .8 }, calima: { front: .7, calima: 1.6, t: 1.2 } };
  const LINES = {
    trades: ['The trade wind sets in from the north-east. Cloud is building on the north slopes.', 'The north-easterly is back. Land behind the reef, where the wash is quiet. The open beaches will be taking the swell.'],
    front: ['An Atlantic front is coming in from the north-west. Rain on the high ground first.', 'The sky to the north-west has gone black. Rain is coming.'],
    storm: ['A storm front is on the island. Keep out of the ravines.'],
    calima: ['Calima. Hot, dusty air from Africa turns the sky yellow-grey.', 'The wind has gone round to the east. Dust and heat: calima.'],
    still: ['The wind has dropped. Mist is lying in the valleys.'],
    snow: ['Snow is falling up here.'],
    locust: ['Locusts on the calima wind. A brown cloud over the south fields.']
  };

  /* ---------- the field ---------- */
  const F = {
    h: new Float32Array(N), alt: new Float32Array(N), land: new Uint8Array(N), gx: new Float32Array(N), gz: new Float32Array(N), ravine: new Float32Array(N),
    cnx: new Float32Array(N), cnz: new Float32Array(N), coast: new Uint8Array(N), down: new Int32Array(N), order: new Int32Array(N),
    water: new Float32Array(N), puddle: new Float32Array(N), run: new Float32Array(N), flow: new Float32Array(N), rain: new Float32Array(N), rainDay: new Float32Array(N),
    snow: new Float32Array(N), dust: new Float32Array(N), green: new Float32Array(N), bloom: new Float32Array(N), fruit: new Float32Array(N), litter: new Float32Array(N),
    nut: new Float32Array(N), carcass: new Float32Array(N), guano: new Float32Array(N), ash: new Float32Array(N), burn: new Float32Array(N), erosion: new Float32Array(N), silt: new Float32Array(N),
    insect: new Float32Array(N), built: false, key: ''
  };
  const W = { reg: 'trades', regT: 10, regLen: 10, front: 0, frontPk: .7, frontAng: 0, dirFrom: Math.PI * .25, spd: .55, calima: 0, still: 0, temp: 20,
    year: 'normal', yearN: -1, swellNW: .4, swellSE: .2, locust: 0, hourAcc: 0, slice: 0, lastLine: '', lastLineT: -99, here: { rain: 0, snow: 0, fog: 0, t: 20 }, stats: { ticks: 0, slices: 0, ms: 0, regimes: 0 }, dbg: null };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ci = (x, z) => { const cx = clamp(Math.floor(x / CELL), 0, GX - 1), cz = clamp(Math.floor(z / CELL), 0, GZ - 1); return cx + cz * GX; };
  function buildField() {
    let hmax = 8; for (let i = 0; i < terrainHeights.length; i += 5) { const v = terrainHeights[i]; if (v < SY && v - SEA > hmax) hmax = v - SEA; }
    const I = typeof isl119 === 'function' ? isl119() : { cx: SX / 2, cz: SZ / 2, r: SX / 2 };
    for (let cz = 0; cz < GZ; cz++) for (let cx = 0; cx < GX; cx++) {
      const i = cx + cz * GX; let s = 0, n = 0, l = 0;
      for (let z = cz * CELL; z < Math.min(SZ, cz * CELL + CELL); z += 2) for (let x = cx * CELL; x < Math.min(SX, cx * CELL + CELL); x += 2) { const v = terrainHeights[x + z * SX]; const top = v < SY ? v : SEA; s += Math.max(SEA, top); n++; if (top > SEA) l++; }
      F.h[i] = n ? s / n : SEA; F.land[i] = l > n * .35 ? 1 : 0; F.alt[i] = clamp((F.h[i] - SEA) / hmax, 0, 1);
    }
    for (let cz = 0; cz < GZ; cz++) for (let cx = 0; cx < GX; cx++) {
      const i = cx + cz * GX, H = (x, z) => F.h[clamp(x, 0, GX - 1) + clamp(z, 0, GZ - 1) * GX];
      F.gx[i] = (H(cx + 1, cz) - H(cx - 1, cz)) / (2 * CELL); F.gz[i] = (H(cx, cz + 1) - H(cx, cz - 1)) / (2 * CELL);
      let m = 0; for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) m += H(cx + dx, cz + dz); F.ravine[i] = F.land[i] ? clamp((m / 25 - F.h[i]) / 2.5, 0, 1) : 0;
      /* coast: a land cell next to sea, with its outward normal */
      let sx = 0, sz = 0, sea = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const j = clamp(cx + dx, 0, GX - 1) + clamp(cz + dz, 0, GZ - 1) * GX; if (!F.land[j]) { sx += dx; sz += dz; sea++; } }
      if (!F.land[i]) { const ox = cx * CELL + 4 - I.cx, oz = cz * CELL + 4 - I.cz, ol = Math.hypot(ox, oz) || 1; sx = ox / ol; sz = oz / ol; }
      const sl = Math.hypot(sx, sz); F.coast[i] = F.land[i] && sea > 0 ? 1 : 0; F.cnx[i] = sl ? sx / sl : 0; F.cnz[i] = sl ? sz / sl : 0;
      /* down: the lowest neighbour (water runs there) */
      let best = -1, bh = F.h[i]; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= GX || z >= GZ) continue; const j = x + z * GX, hj = F.h[j] - (dx && dz ? .0 : .01); if (hj < bh) { bh = hj; best = j; } }
      F.down[i] = best;
    }
    const idx = Array.from({ length: N }, (_, i) => i).sort((a, b) => F.h[b] - F.h[a]); F.order.set(idx);
    for (let i = 0; i < N; i++) { if (!F.built) { F.water[i] = F.land[i] ? [.6, .3, .35, .75][season()] * (1 - F.alt[i] * .15) : 1; F.green[i] = .6; } }
    F.built = true; F.key = SEED + ':' + SX + ':' + (typeof worldVer !== 'undefined' ? worldVer : 0);
  }

  /* ---------- time and the almanac ---------- */
  const season = () => (typeof seasonNow === 'function' ? seasonNow() : 0) | 0;
  const doy = () => typeof dayOfYear === 'function' ? dayOfYear() : 0;
  const hour = () => typeof gameHour === 'function' ? gameHour() : 12;
  const gameHourSecs = () => (S.dayLen || 10) * 60 / 24;
  function yearRoll() {
    const n = Math.floor((Math.max(1, dayCount) - 1) / (typeof YEAR !== 'undefined' ? YEAR : 32)); if (n === W.yearN) return; W.yearN = n;
    const r = Math.random(); W.year = r < .55 ? 'normal' : r < .72 ? 'wet' : r < .9 ? 'dry' : 'calima';
  }
  function pickRegime() {
    const A = ALM[season()], Y = YEARS[W.year] || YEARS.normal; const w = { trades: A.trades, front: A.front * Y.front, calima: A.calima * Y.calima, still: A.still };
    if (W.reg !== 'trades') w[W.reg] *= .35; /* weather tends to change */
    let t = 0; for (const k in w) t += w[k]; let r = Math.random() * t; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return 'trades';
  }
  const LEN = { trades: [12, 40], front: [6, 14], calima: [8, 20], still: [4, 10] };
  function setRegime(k, force) {
    if (S.weather === false && !force) k = 'trades';
    const was = W.reg; W.reg = k; const L = LEN[k]; W.regLen = W.regT = L[0] + Math.random() * (L[1] - L[0]); W.stats.regimes++;
    if (k === 'front') { W.frontPk = clamp(.45 + Math.random() * .6 + (season() === 3 ? .15 : 0), .3, 1); W.frontAng = -Math.PI * .75; }
    if (k === 'calima') W.locust = season() <= 1 && Math.random() < (W.year === 'calima' ? .35 : .08) ? 1 : 0; else W.locust = 0;
    if (k !== was && running && !inMenu) { const key = k === 'front' && W.frontPk > .75 ? 'storm' : k; say(key); if (W.locust) setTimeout(() => say('locust'), 4000); }
  }
  function say(key) { const L = LINES[key]; if (!L) return; const t = L[(Math.random() * L.length) | 0]; W.lastLine = t; W.lastLineT = performance.now(); try { toast('wx', t, 3200); } catch (_) {} }

  /* ---------- the weather at a place ---------- */
  /* wind direction: where it blows FROM, in radians on the map (0 = from north (-z), PI/2 = from east (+x)) */
  const dirVec = a => [Math.sin(a), -Math.cos(a)]; /* unit vector pointing to where the wind comes from */
  function windFrom() { return dirVec(W.dirFrom); }
  function face(i) { const [fx, fz] = windFrom(), g = Math.hypot(F.gx[i], F.gz[i]); if (g < .02) return 0; return clamp((-F.gx[i] * fx - F.gz[i] * fz) / g * Math.min(1, g * 3), -1, 1); }
  function sideOf(i) { const I = typeof isl119 === 'function' ? isl119() : { cx: SX / 2, cz: SZ / 2, r: SX / 2 }, cx = (i % GX) * CELL + 4, cz = Math.floor(i / GX) * CELL + 4, [fx, fz] = windFrom(); return clamp(((cx - I.cx) * fx + (cz - I.cz) * fz) / I.r, -1, 1); }
  function rainAt(i) {
    if (!F.land[i] && W.reg !== 'front') return 0;
    const fr = W.front; if (fr < .02) return 0;
    const oro = clamp(.45 + face(i) * .35 + F.alt[i] * .55 + sideOf(i) * .25, .1, 1.4);
    return clamp(fr * oro, 0, 1.2);
  }
  function fogDripAt(i) {
    if (W.reg !== 'trades' || !F.land[i]) return 0; const A = ALM[season()], a = F.alt[i];
    const band = clamp(1 - Math.abs(a - .5) / .24, 0, 1); return band * clamp(.3 + sideOf(i) * .7 + face(i) * .3, 0, 1) * A.fog * W.spd;
  }
  function tempAt(i, hr) {
    const A = ALM[season()], Y = YEARS[W.year] || YEARS.normal; hr = hr ?? hour();
    const di = -Math.cos((hr - 3) / 24 * Math.PI * 2) * 3.2; /* coldest near dawn, warmest mid-afternoon */
    let t = A.t0 + Y.t + di - F.alt[i] * 13; /* the island's height maps to ~2000 m, 6.5 C per km */
    if (W.reg === 'front') t -= W.front * (season() === 3 ? 6 : 4);
    if (W.reg === 'calima') t += W.calima * (season() === 1 ? 9 : 5);
    if (W.reg === 'trades' && sideOf(i) < -.2) t += 1; /* lee: drier, sunnier */
    if (W.reg === 'trades' && fogDripAt(i) > .2) t -= 2;
    return t;
  }
  function snowLineOk(i, hr) { return tempAt(i, hr) < 1.5; }

  /* ---------- ticking: the regime, the front's passage, the sea, then the field in slices ---------- */
  function tick(dt) {
    if (!running || !F.built && !terrainHeights) return;
    if (!F.built) buildField();
    yearRoll();
    const gh = dt / gameHourSecs(); W.regT -= gh; if (W.regT <= 0) setRegime(pickRegime());
    const A = ALM[season()], p = 1 - clamp(W.regT / (W.regLen || 1), 0, 1);
    /* the front builds, peaks and moves off; the wind veers NW -> W -> SW as it passes */
    const tFront = W.reg === 'front' ? W.frontPk * Math.sin(Math.PI * clamp(p, 0, 1)) : 0;
    W.front += (tFront - W.front) * Math.min(1, gh * 1.5);
    const tCal = W.reg === 'calima' ? Math.min(1, p * 6, (1 - p) * 4) : 0; W.calima += (tCal - W.calima) * Math.min(1, gh);
    W.still += ((W.reg === 'still' ? 1 : 0) - W.still) * Math.min(1, gh);
    let wantDir, wantSpd;
    if (W.reg === 'front') { wantDir = -Math.PI * .25 - p * Math.PI * .5; wantSpd = .45 + W.front * .55; }
    else if (W.reg === 'calima') { wantDir = Math.PI * .6; wantSpd = .3 + W.calima * .3; }
    else if (W.reg === 'still') { wantDir = W.dirFrom; wantSpd = .08; }
    else { wantDir = Math.PI * .25; wantSpd = season() === 1 ? .62 : .5; }
    let dd = wantDir - W.dirFrom; dd -= Math.round(dd / (Math.PI * 2)) * Math.PI * 2; W.dirFrom += dd * Math.min(1, gh * .8); W.spd += (wantSpd - W.spd) * Math.min(1, gh);
    /* sea: winter north-west swell, storms on top */
    const nwT = A.nw * (1 + W.front * 1.2) * (W.reg === 'front' && p > .5 ? 1.15 : 1), seT = A.se * (1 + (W.reg === 'calima' ? .3 : 0) + W.front * .4);
    W.swellNW += (nwT - W.swellNW) * Math.min(1, gh * .3); W.swellSE += (seT - W.swellSE) * Math.min(1, gh * .3);
    /* the field: a slice of cells per frame, the whole island every game hour */
    W.hourAcc += gh; const t0 = performance.now();
    const per = Math.max(24, Math.ceil(N * Math.min(1, gh * 2.2)));
    for (let k = 0; k < per; k++) { cellStep(W.slice, gh * N / per > 2 ? 2 : gh * N / per); W.slice = (W.slice + 1) % N; if (W.slice === 0) flowPass(); }
    W.stats.ms = W.stats.ms * .95 + (performance.now() - t0) * .05; W.stats.ticks++;
    here(dt);
  }
  /* one cell, dh game hours */
  function cellStep(i, dh) {
    if (dh <= 0) return; const A = ALM[season()];
    if (!F.land[i]) { F.water[i] = 1; return; }
    const r = rainAt(i), fog = fogDripAt(i), t = tempAt(i), sn = t < 1.5;
    F.rain[i] = r;
    if (sn) F.snow[i] = Math.min(1, F.snow[i] + r * .12 * dh); else { F.water[i] += r * .09 * dh; }
    if (F.snow[i] > 0 && t > 2) { const m = Math.min(F.snow[i], (t - 2) * .015 * dh); F.snow[i] -= m; F.water[i] += m * .8; }
    F.water[i] += fog * .006 * dh;
    F.rainDay[i] = F.rainDay[i] * Math.pow(.96, dh) + r * dh;
    /* infiltration excess runs off; the soil drains and dries (heat, wind, sun) */
    const over = Math.max(0, F.water[i] - 1); F.water[i] -= over; F.run[i] += over + Math.max(0, r - .5) * .08 * dh;
    const sun = clamp(Math.sin((hour() - 6) / 12 * Math.PI), 0, 1) * (W.reg === 'front' ? .2 : 1);
    /* damp air (a front, still air, the cloud sea) hardly dries the ground; sun, heat, wind and calima do */
    const hum = W.reg === 'front' || W.reg === 'still' ? .3 : fog > .15 ? .4 : 1;
    const evap = (Math.max(0, t - 14) * .0005 + W.spd * .0012 + sun * .0035 + W.calima * .008) * hum * (1.1 - F.green[i] * .3) * dh;
    F.water[i] = clamp(F.water[i] - evap - F.water[i] * .0015 * dh * (1 + Math.hypot(F.gx[i], F.gz[i]) * 2), 0, 1);
    F.puddle[i] = clamp(F.puddle[i] + r * .06 * dh - (evap * 3 + .01 * dh), 0, 1);
    /* calima dust settles */
    if (W.calima > .1) F.dust[i] = Math.min(1, F.dust[i] + W.calima * .01 * dh); else F.dust[i] = Math.max(0, F.dust[i] - (r * .2 + .002) * dh);
    /* the plants' season, held back by drought and cold: green, bloom, fruit, leaf drop to litter */
    const dry = clamp(1 - F.water[i] * 1.8, 0, 1), cold = clamp((4 - t) / 8, 0, 1);
    const gT = clamp(A.green * (1 - dry * .7) * (1 - cold * .5) * (1 - F.burn[i]), .05, 1), k = Math.min(1, .02 * dh);
    if (gT < F.green[i]) F.litter[i] = Math.min(1, F.litter[i] + (F.green[i] - gT) * k * A.drop * 2);
    F.green[i] += (gT - F.green[i]) * k;
    F.bloom[i] += (A.bloom * F.green[i] * (1 - dry * .5) - F.bloom[i]) * k;
    F.fruit[i] += (A.fruit * (.4 + .6 * F.green[i]) - F.fruit[i]) * k * .7; /* fruit set from the earlier flowering ripens even as the leaves brown; the fog-fed laurel fruits into autumn and winter [S: almanac] */
    F.litter[i] = Math.max(0, F.litter[i] - (F.water[i] * .004 + .001) * dh);
    F.insect[i] += ((F.bloom[i] * .7 + F.green[i] * .3) * clamp((t - 8) / 14, 0, 1) * (W.reg === 'front' ? .3 : 1) - F.insect[i]) * k;
  }
  /* runoff gathers down the ravines; a bore travels down a dry barranco from rain upstream */
  /* how strongly a barranco is running at a place, 0..1 (a bore down a dry bed reads high) */
  function floodAt(x, z) { const i = ci(x, z); return 1 - Math.exp(-F.flow[i] / 3); }
  function flowPass() {
    const add = F.run; for (let n = 0; n < N; n++) { const i = F.order[n]; F.flow[i] = F.flow[i] * .55 + add[i]; const d = F.down[i]; if (d >= 0 && F.land[i]) add[d] += F.flow[i] * .82; add[i] = 0; }
    for (let i = 0; i < N; i++) F.run[i] = 0;
  }

  /* ---------- the old visuals and sounds follow the weather where you stand ---------- */
  function here(dt) {
    if (typeof P === 'undefined') return; const i = ci(P.x, P.z), hr = hour();
    let rain = F.land[i] ? Math.max(rainAt(i), W.front * .3) : W.front * .7, /* a big front still rains in the lee, less */ t = tempAt(i, hr), snow = 0;
    if (t < 1.5 && rain > .05) { snow = Math.min(1, rain * 1.1); rain = 0; }
    const morning = hr > 4 && hr < 10 ? 1 : 0, low = F.ravine[i] > .25 || F.alt[i] < .35 ? 1 : .5;
    let fog = Math.max(W.still * morning * low * .9, W.reg === 'front' ? .25 + W.front * .25 : 0, W.calima * .35, fogDripAt(i) > .25 ? .3 : 0);
    if (S.weather === false) { rain = snow = 0; fog = 0; }
    W.here.rain = rain; W.here.snow = snow; W.here.fog = fog; W.here.t = t;
    const wasSnow = WX.sT > .3;
    WX.rT = Math.min(1, rain); WX.sT = snow; WX.fogT = fog; WX.next = 1e9;
    WX.kind = snow > .05 ? 'snow' : rain > .05 ? (W.front > .72 ? 'storm' : 'rain') : fog > .45 ? 'mist' : 'clear';
    if (snow > .3 && !wasSnow && running && !inMenu) say('snow');
  }
  /* wind: the strength of the regime, with gusts */
  const windNow0 = windNow;
  windNow = function () { if (!F.built) return windNow0(); return .12 + W.spd * .62 + VB.gust * .3 * (.4 + W.spd) + WX.r * .25; };
  /* the old roll becomes a regime switch (debug harness, creative tools, the weather toggle) */
  const wxRoll0 = wxRoll;
  wxRoll = function (force) {
    if (!F.built) return wxRoll0.apply(this, arguments);
    if (force === 'clear') setRegime('trades', true); else if (force === 'mist') setRegime('still', true);
    else if (force === 'rain' || force === 'storm' || force === 'snow') { setRegime('front', true); W.frontPk = force === 'rain' ? .55 : .95; W.regT = W.regLen * .45; W.front = W.frontPk * .9; }
    else if (force) setRegime(force, true); else setRegime(pickRegime());
    here(0);
  };
  const wxTick0 = wxTick;
  wxTick = function (dt) { try { tick(dt); } catch (e) { if (!W.err) { W.err = String(e && e.stack || e); console.warn('web16', e); } } return wxTick0.apply(this, arguments); };

  /* ---------- the sea ---------- */
  function swellAt(x, z) {
    const i = ci(x, z); let nx = F.cnx[i], nz = F.cnz[i];
    if (!nx && !nz) { const I = typeof isl119 === 'function' ? isl119() : { cx: SX / 2, cz: SZ / 2 }; const ox = x - I.cx, oz = z - I.cz, l = Math.hypot(ox, oz) || 1; nx = ox / l; nz = oz / l; }
    const nw = Math.max(0, (nx * -.7071 + nz * -.7071)), se = Math.max(0, (nx * .7071 + nz * .7071) * .7 + (nx * .5 + nz * .866) * .3);
    const h = W.swellNW * (.25 + nw * .95) + W.swellSE * (.3 + se * .7);
    return clamp(h * (1 - .32 * (typeof lee119 === "function" ? lee119(x,z) : 0)), 0, 1.6);
  }
  function seaWord(h) { return h > 1 ? 'huge' : h > .7 ? 'heavy' : h > .45 ? 'rough' : h > .25 ? 'moderate' : 'calm'; }

  /* ---------- save ---------- */
  const pack = (A, s) => { let o = ''; for (let i = 0; i < A.length; i++) o += String.fromCharCode(48 + Math.round(clamp(A[i] * s, 0, 70))); return o; };
  const unpack = (str, A, s) => { if (typeof str !== 'string' || str.length !== A.length) return; for (let i = 0; i < A.length; i++) A[i] = (str.charCodeAt(i) - 48) / s; };
  const LAY = ['water', 'snow', 'dust', 'green', 'bloom', 'fruit', 'litter', 'nut', 'carcass', 'guano', 'ash', 'burn', 'erosion', 'silt'];
  HH.on('extSave:filter', d => { try {
    const o = { v: 1, n: N, reg: W.reg, regT: +W.regT.toFixed(2), regLen: +W.regLen.toFixed(2), front: +W.front.toFixed(3), frontPk: +W.frontPk.toFixed(3), dir: +W.dirFrom.toFixed(3), spd: +W.spd.toFixed(3),
      calima: +W.calima.toFixed(3), still: +W.still.toFixed(3), year: W.year, yearN: W.yearN, nw: +W.swellNW.toFixed(3), se: +W.swellSE.toFixed(3), locust: W.locust, L: {} };
    if (F.built) for (const k of LAY) o.L[k] = pack(F[k], 70);
    d.web16 = o; } catch (_) {} return d; }, { id: 'web16/save', owner: 'lead', order: 99410 });
  HH.on('extLoad:after', function (d) { try {
    const o = d && d.web16; F.built = false; buildField();
    if (!o) return; Object.assign(W, { reg: o.reg || 'trades', regT: o.regT || 5, regLen: o.regLen || 10, front: o.front || 0, frontPk: o.frontPk || .7, dirFrom: o.dir ?? W.dirFrom, spd: o.spd ?? .5,
      calima: o.calima || 0, still: o.still || 0, year: o.year || 'normal', yearN: o.yearN ?? -1, swellNW: o.nw ?? .4, swellSE: o.se ?? .2, locust: o.locust || 0 });
    if (o.n === N && o.L) for (const k of LAY) unpack(o.L[k], F[k], 70);
  } catch (e) { console.warn('web16 load', e); } }, { id: 'web16/load', owner: 'lead', order: 99410 });

  /* ---------- the debug map ---------- */
  function debug(layer) {
    if (!layer) { if (W.dbg) { W.dbg.remove(); W.dbg = null; } return; }
    if (!W.dbg) { const c = W.dbg = document.createElement('canvas'); c.width = GX; c.height = GZ; c.id = 'web16dbg'; c.style.cssText = 'position:fixed;right:8px;bottom:8px;width:200px;height:200px;image-rendering:pixelated;z-index:50;border:1px solid #fff8;background:#123'; document.body.appendChild(c); }
    W.dbg.layer = layer; drawDbg();
  }
  function drawDbg() {
    const c = W.dbg; if (!c) return; const g = c.getContext('2d'), im = g.createImageData(GX, GZ), L = c.layer;
    for (let i = 0; i < N; i++) { let r = 0, gg = 0, b = 0; const land = F.land[i];
      if (!land) { const s = L === 'swell' ? swellAt((i % GX) * CELL + 4, Math.floor(i / GX) * CELL + 4) : 0; r = s * 160; gg = 40 + s * 120; b = 90 + s * 120; }
      else if (L === 'water') { b = F.water[i] * 255; gg = F.water[i] * 120; r = (1 - F.water[i]) * 150; }
      else if (L === 'flow') { const f = Math.min(1, F.flow[i] * 3); r = 40 + f * 40; gg = 60 + f * 120; b = 40 + f * 215; }
      else if (L === 'temp') { const t = clamp((tempAt(i) + 5) / 40, 0, 1); r = t * 255; b = (1 - t) * 255; gg = 80; }
      else if (L === 'snow') { const s = F.snow[i]; r = gg = b = 60 + s * 195; }
      else if (L === 'green') { r = 120 * (1 - F.green[i]) + F.bloom[i] * 120; gg = 60 + F.green[i] * 170; b = 40; }
      else if (L === 'rain') { const v = Math.min(1, F.rain[i]); r = 40; gg = 60 + v * 100; b = 80 + v * 175; }
      else { r = gg = b = F.alt[i] * 255; }
      im.data.set([r, gg, b, 255], i * 4); }
    g.putImageData(im, 0, 0);
    if (typeof P !== 'undefined') { g.fillStyle = '#f33'; g.fillRect(Math.floor(P.x / CELL), Math.floor(P.z / CELL), 1, 1); }
  }
  setInterval(() => { if (W.dbg) drawDbg(); }, 1000);

  window.WEB16 = {
    F, W, ALM, CELL, GX, GZ, N, ci, build: buildField, tick, rainAt, fogDripAt, tempAt, swellAt, seaWord, face, sideOf, floodAt, setRegime, snowLineOk, debug, season, NAMES,
    at(x, z) { const i = ci(x, z); return { cell: i, land: !!F.land[i], alt: +F.alt[i].toFixed(2), t: +tempAt(i).toFixed(1), rain: +rainAt(i).toFixed(2), fog: +fogDripAt(i).toFixed(2), water: +F.water[i].toFixed(2),
      flow: +F.flow[i].toFixed(3), snow: +F.snow[i].toFixed(2), dust: +F.dust[i].toFixed(2), green: +F.green[i].toFixed(2), bloom: +F.bloom[i].toFixed(2), fruit: +F.fruit[i].toFixed(2), litter: +F.litter[i].toFixed(2),
      ravine: +F.ravine[i].toFixed(2), face: +face(i).toFixed(2), side: +sideOf(i).toFixed(2), swell: +swellAt(x, z).toFixed(2) }; },
    state() { return { season: NAMES[season()], reg: W.reg, regT: +W.regT.toFixed(1), year: W.year, front: +W.front.toFixed(2), calima: +W.calima.toFixed(2), windFromDeg: Math.round(((W.dirFrom * 180 / Math.PI) % 360 + 360) % 360),
      wind: +W.spd.toFixed(2), swellNW: +W.swellNW.toFixed(2), swellSE: +W.swellSE.toFixed(2), locust: W.locust, here: Object.assign({}, W.here, { t: +W.here.t.toFixed(1) }), kind: WX.kind, built: F.built, cells: N, msPerFrame: +W.stats.ms.toFixed(3), err: W.err || null }; }
  };
})();
/* ===================== [LIVING WEB v1.16] END ===================== */
