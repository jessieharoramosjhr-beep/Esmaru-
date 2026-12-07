/* Esmaru plant life. Pure rules for wind, habitat, dispersal and growth.
   The game (source/main/054) applies them to the island. No rendering, no I/O.
   A year is 32 game days, the same calendar the trees already use. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PlantLifeRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const YEAR = 32;
  /* One shared gust. Per species: freq, gust grab, leaf flutter (metres), trunk stiffness exp
     (higher = only the tips bend), branch amp (metres at wind 1), recoil (springy return),
     phase (seconds of lag in the same gust), leaf (how much of the flutter is foliage),
     trans (backlit leaf), sheen (waxy rim). Targets from the field atlas, not measurements.
     pal is the atlas foliage hue, used as a light tint, not a repaint. */
  const WIND = {
    dragon:    { freq: .36, gust: .32, flutter: .026, exp: 3.75, amp: .05, recoil: .08, phase: 1.1, leaf: .85, trans: .35, sheen: .15, pal: '#425C52' },
    dragonold: { freq: .24, gust: .18, flutter: .012, exp: 4.05, amp: .028, recoil: .04, phase: 1.8, leaf: .6, trans: .2, sheen: .1, pal: '#425C52' },
    islpine:   { freq: .52, gust: 1.45, flutter: .12, exp: 3.4, amp: .1, recoil: .12, phase: .4, leaf: 1.15, trans: .25, sheen: .08, pal: '#344B37' },
    palm:      { freq: .46, gust: 1.4, flutter: .16, exp: 1.65, amp: .64, recoil: .92, phase: .15, leaf: 1.2, trans: .55, sheen: .2, pal: '#345B36' },
    sabina:    { freq: .3, gust: .38, flutter: .02, exp: 3.2, amp: .04, recoil: .1, phase: 2.1, leaf: .7, trans: .12, sheen: .05, pal: '#354A37' },
    laurel:    { freq: .82, gust: .95, flutter: .085, exp: 2.45, amp: .09, recoil: .22, phase: .75, leaf: 1, trans: .7, sheen: .85, pal: '#2F513B' },
    heath:     { freq: 1.4, gust: 1.25, flutter: .1, exp: 2.05, amp: .12, recoil: .28, phase: 1.65, leaf: 1.25, trans: .2, sheen: .05, pal: '#3D5237' },
    cardon:    { freq: .18, gust: .1, flutter: .004, exp: 4.3, amp: .007, recoil: 0, phase: 0, leaf: .15, trans: .08, sheen: .25, pal: '#365A45' },
    tabaiba:   { freq: .68, gust: .42, flutter: .028, exp: 2.7, amp: .032, recoil: .12, phase: .55, leaf: .65, trans: .15, sheen: .1, pal: '#47603D', dry: 1 },
    rush:      { freq: 1.35, gust: 1.1, flutter: .01, exp: 1.7, amp: .1, recoil: .32, phase: 2.4, leaf: .35, trans: .1, sheen: .05, pal: '#3F5840' },
    bracken:   { freq: 1.02, gust: 1.6, flutter: .075, exp: 1.1, amp: .28, recoil: .88, phase: .85, leaf: 1.05, trans: .6, sheen: .12, pal: '#3A5A35' },
    orchil:    { freq: .12, gust: .05, flutter: .002, exp: 4.2, amp: .002, recoil: 0, phase: 0, leaf: .1, trans: 0, sheen: 0, pal: '#4D5147' },
    tajinaste: { freq: .5, gust: .62, flutter: .014, exp: 2.4, amp: .08, recoil: .42, phase: 1.35, leaf: .25, trans: .12, sheen: .08, pal: '#526553' },
    fig:       { freq: .78, gust: 1.2, flutter: .13, exp: 1.75, amp: .15, recoil: .5, phase: .5, leaf: 1.2, trans: .65, sheen: .3, pal: '#3E6A32' },
    olive:     { freq: .64, gust: .5, flutter: .05, exp: 2.45, amp: .065, recoil: .16, phase: 1.9, leaf: .9, trans: .2, sheen: .45, pal: '#6A7356' },
    vine:      { freq: .9, gust: .55, flutter: .1, exp: 2.75, amp: .04, recoil: .25, phase: .3, leaf: 1.1, trans: .45, sheen: .25, pal: '#4C6B34' },
    cereal:    { freq: 1.75, gust: 1.85, flutter: .045, exp: 1.02, amp: .34, recoil: .82, phase: .2, leaf: .55, trans: .35, sheen: .1, pal: '#C4A15A' },
    cane:      { freq: .88, gust: 1.4, flutter: .11, exp: 1.4, amp: .24, recoil: .72, phase: .6, leaf: 1, trans: .4, sheen: .15, pal: '#6B8A3E' },
    cabbage:   { freq: .48, gust: .25, flutter: .008, exp: 2.5, amp: .018, recoil: .05, phase: 0, leaf: .3, trans: .2, sheen: .3, pal: '#5E8A48' },
    onion:     { freq: 1.0, gust: .7, flutter: .012, exp: 1.65, amp: .05, recoil: .2, phase: 1.2, leaf: .4, trans: .15, sheen: .05, pal: '#6A8A44' },
    shrub:     { freq: .85, gust: .65, flutter: .03, exp: 2.0, amp: .045, recoil: .15, phase: .4, leaf: .6, trans: .15, sheen: .05, pal: '#4A6840' },
    broom:     { freq: 1.1, gust: .85, flutter: .04, exp: 1.75, amp: .06, recoil: .2, phase: .9, leaf: .7, trans: .12, sheen: .05, pal: '#6A7040' },
    grass:     { freq: 1.65, gust: 1.45, flutter: .02, exp: 1.15, amp: .11, recoil: .55, phase: .25, leaf: .4, trans: .15, sheen: .04, pal: '#6E8A48' },
    broadleaf: { freq: .86, gust: .9, flutter: .05, exp: 1.9, amp: .12, recoil: .2, phase: .7, leaf: .8, trans: .3, sheen: .2, pal: '#4E6840' },
    almond:    { freq: .84, gust: .8, flutter: .06, exp: 1.85, amp: .1, recoil: .3, phase: 1.05, leaf: .85, trans: .35, sheen: .15, pal: '#5C7844' }
  };
  /* Bands are age in game days -> name and scale. Reproductive once `young` unless noted. */
  function bands(seedling, sapling, young, matureScale) {
    return [
      { d: 0, n: 'seedling', sc: .14 },
      { d: seedling, n: 'sapling', sc: .4 },
      { d: sapling, n: 'young', sc: .7 },
      { d: young, n: 'mature', sc: matureScale }
    ];
  }
  /* cast: min/max metres, pow>1 keeps most seeds nearer the parent. season is acceptance weight by spring,summer,autumn,winter.
     palate is how readily goats, rabbits and pigs stop a seedling (0 untouched, 1 eaten). */
  const SPECIES = {
    islpine: { name: 'Canary pine', native: true, mode: 'winged seed, wind', cast: { min: 6, max: 48, pow: 1.75 }, season: [.55, .4, .85, .3], palate: .72, bands: bands(56, 180, 360, 1), spacing: 7, slope: 8, alt: [850, 2100], altW: [1150, 2050], altL: [850, 2100], wetMax: .9, canopyMax: 1, cap: 28 },
    laurel: { name: 'Canary laurel', native: true, latin: 'Laurus novocanariensis', mode: 'black drupe, birds', cast: { min: 4, max: 20, pow: 1.5 }, season: [.7, .35, .8, .6], palate: .9, bands: bands(40, 110, 220, 1), spacing: 5.5, slope: 7, alt: [450, 1250], wetMin: .52, canopyMax: 2, cap: 22 },
    heath: { name: 'Tree heath', native: true, mode: 'dust seed, wind', cast: { min: 3, max: 28, pow: 1.4 }, season: [.95, .7, .45, .35], palate: .5, bands: bands(14, 42, 88, 1), spacing: 3.2, slope: 9, alt: [450, 1550], wetMin: .4, canopyMax: 1, cap: 22 },
    dragon: { name: 'Dragon tree', native: true, mode: 'orange berry, birds', cast: { min: 3, max: 16, pow: 1.55 }, season: [.25, .75, .9, .3], palate: .86, bands: bands(110, 260, 480, .8), spacing: 8, slope: 10, alt: [120, 800], altW: [160, 620], altL: [100, 780], wetMax: .72, canopyMax: 1, cap: 8 },
    palm: { name: 'Canary palm', native: true, mode: 'date, birds and gravity', cast: { min: 2, max: 14, pow: 1.85 }, season: [.45, .75, 1, .35], palate: .68, bands: bands(72, 220, 440, 1), spacing: 6, slope: 6, alt: [80, 750], altW: [120, 620], altL: [60, 720], canopyMax: 1, needsWetGround: true, cap: 10 },
    sabina: { name: 'Sabina juniper', native: true, latin: 'Juniperus turbinata', mode: 'fleshy cone, birds', cast: { min: 3, max: 18, pow: 1.55 }, season: [.4, .55, 1, .5], palate: .62, bands: bands(70, 200, 420, 1), spacing: 5, slope: 9, alt: [160, 950], altW: [160, 560], altL: [250, 950], wetMax: .68, canopyMax: 1, cap: 12 },
    cardon: { name: 'Cardón', native: true, mode: 'burst capsule', cast: { min: 1.2, max: 7, pow: 1.2 }, season: [.4, 1, .35, .06], palate: .05, bands: bands(90, 260, 540, 1), spacing: 3.4, slope: 11, alt: [0, 540], altW: [0, 320], altL: [0, 520], wetMax: .58, canopyMax: 0, cap: 16 },
    tabaiba: { name: 'Sweet tabaiba', native: true, latin: 'Euphorbia balsamifera', mode: 'burst capsule, sometimes pigeons', cast: { min: 1.4, max: 12, pow: 1.3 }, season: [.85, .25, .3, .7], palate: .16, bands: bands(36, 100, 220, 1), spacing: 2.6, slope: 10, alt: [0, 540], altW: [0, 320], altL: [0, 520], wetMax: .62, canopyMax: 1, cap: 20, summerDown: true },
    rush: { name: 'Spiny rush', native: true, mode: 'tiny seed, wind and water', cast: { min: 1, max: 10, pow: 1.35 }, season: [.85, .75, .55, .3], palate: .32, bands: bands(12, 28, 52, 1), spacing: 1.5, slope: 4, alt: [0, 380], needsWetGround: true, cap: 14 },
    bracken: { name: 'Bracken', native: true, mode: 'rhizome, short', cast: { min: 1.2, max: 5, pow: 1.1 }, season: [1, .7, .3, .12], palate: .18, bands: bands(8, 16, 32, 1), spacing: 1.6, slope: 8, alt: [400, 1700], wetMin: .42, canopyMax: 1, cap: 24, winterDown: true },
    tajinaste: { name: 'Red tajinaste', native: true, latin: 'Echium wildpretii', mode: 'dust seed, wind', cast: { min: 1.5, max: 12, pow: 1.45 }, season: [1, .55, .1, .05], palate: .6, bands: bands(20, 48, 96, 1), spacing: 2.4, slope: 12, alt: [1650, 2100], canopyMax: 0, cap: 10 },
    fig: { name: 'Fig', native: false, introduced: 'indigenous, centuries before 1440', mode: 'fig, birds', cast: { min: 4, max: 24, pow: 1.5 }, season: [.35, .9, 1, .2], palate: .58, bands: bands(40, 120, 240, 1), spacing: 5, slope: 8, alt: [0, 800], canopyMax: 1, noClosedLaurel: true, cap: 10 },
    olive: { name: 'Olive', native: false, introduced: 'Castilian grove', mode: 'drupe, birds', cast: { min: 3, max: 16, pow: 1.55 }, season: [.3, .5, 1, .6], palate: .4, bands: bands(48, 140, 280, 1), spacing: 5, slope: 7, alt: [40, 800], wetMax: .62, canopyMax: 1, cap: 8 },
    vine: { name: 'Vine', native: false, introduced: 'Castilian field', mode: 'grape, birds, rare', cast: { min: 1.5, max: 7, pow: 1.2 }, season: [.2, .85, 1, .1], palate: .5, bands: bands(20, 50, 100, .9), spacing: 2.2, slope: 6, alt: [0, 900], canopyMax: 0, needsDisturb: true, cap: 8 },
    darnel: { name: 'Darnel', native: false, introduced: 'weed in cereal seed', mode: 'seed in grain, then gravity', cast: { min: .6, max: 6, pow: 1.15 }, season: [1, .9, .2, 0], palate: .7, bands: bands(4, 10, 18, .75), spacing: .9, slope: 6, alt: [0, 1100], canopyMax: 1, needsDisturb: true, annual: 26, cap: 36 }
  };
  /* Present in the game as crops or timber, and deliberately not given a wild spread. */
  const HELD = {
    wheat: 'Castilian wheat stays in the plot. It is the parent of darnel, not a wild grass.',
    cane: 'Sugar cane barely sets seed here. It does not leave the field. The harm is the wood cut to boil it.',
    onion: 'A bed crop. It does not naturalise.',
    cabbage: 'A bed crop. It does not naturalise.',
    oak: 'A settler timber tree drawn near houses. It is not a Canarian forest tree and does not invade the laurel.',
    birch: 'Same as oak: colony ornament, no wild spread.',
    beech: 'Same as oak: colony ornament, no wild spread.',
    pine: 'Scots pine in the colony list. The wild pine is Pinus canariensis (islpine). Scots pine does not spread.',
    spruce: 'Not a Canarian tree. No wild spread.',
    willow: 'Drawn by water in the old tree list. Not released into the laurel.',
    apple: 'A settler fruit tree. No extra wild spread in this pass (the crown mesh is shared).',
    poplar: 'Colony tree. No wild spread.',
    dragonold: 'The ancient dragon is one tree. Its berries use the dragon-tree rule.',
    orchil: 'A cliff lichen. Too slow, and too bound to rock, to run as a spreading plant.'
  };
  /* American and modern introductions. They must not be spawned. */
  const EXCLUDED = [
    { id: 'opuntia', name: 'Prickly pear', arrived: '19th century, with cochineal', why: 'American. After 1492.' },
    { id: 'agave', name: 'Agave', arrived: 'after 1492', why: 'American. After 1492.' },
    { id: 'nicotiana', name: 'Tree tobacco', arrived: '19th century', why: 'American. After 1492.' },
    { id: 'pennisetum', name: 'Fountain grass', arrived: '20th century', why: 'A modern invader.' },
    { id: 'eucalyptus', name: 'Eucalyptus', arrived: '19th century', why: 'Australian. Not in this century.' }
  ];
  const MAX_TOTAL = 160;
  function stage(k, age, season) {
    const S = SPECIES[k];
    if (!S) return { name: 'gone', scale: 0, reproductive: false };
    const a = Math.max(0, age | 0);
    if (S.annual && a >= S.annual) return { name: 'gone', scale: 0, reproductive: false };
    let name = 'seedling', sc = S.bands[0].sc;
    for (let i = 0; i < S.bands.length; i++) {
      const b = S.bands[i], n = S.bands[i + 1];
      if (a < b.d) break;
      name = b.n;
      if (n && a < n.d) sc = b.sc + (n.sc - b.sc) * ((a - b.d) / (n.d - b.d));
      else sc = b.sc;
    }
    if (S.winterDown && season === 3) sc *= .32;
    if (S.summerDown && season === 1) sc *= .78;
    const reproductive = name === 'young' || name === 'mature' || (k === 'bracken' && a >= 8) || (k === 'rush' && a >= 14) || (k === 'darnel' && a >= 12 && a < S.annual);
    return { name, scale: sc, reproductive };
  }
  function seasonOk(k, season, rng) {
    const w = SPECIES[k] && SPECIES[k].season;
    if (!w) return false;
    return rng() < (w[season] == null ? 0 : w[season]);
  }
  function castDist(k, rng) {
    const c = SPECIES[k] && SPECIES[k].cast;
    if (!c) return 0;
    const u = Math.pow(Math.min(1, Math.max(0, rng())), c.pow || 1.5);
    return c.min + (c.max - c.min) * u;
  }
  function altRange(R, s) {
    if (s && s.wet > .55 && R.altW) return R.altW;
    if (s && s.wet <= .55 && R.altL) return R.altL;
    return R.alt;
  }
  function beltFit(k, s) {
    const R = SPECIES[k];
    if (!R || !s) return 0;
    const range = altRange(R, s), mid = (range[0] + range[1]) * .5, half = Math.max(1, (range[1] - range[0]) * .5);
    const t = 1 - Math.min(1, Math.abs((s.alt || 0) - mid) / half);
    return .42 + .58 * t;
  }
  function habitat(k, s) {
    const R = SPECIES[k];
    if (!R || !s || s.water || s.blocked) return false;
    if (s.slope > R.slope && !(k === 'rush' && s.ravine)) return false;
    const range = altRange(R, s);
    if (s.alt < range[0] || s.alt > range[1]) return false;
    if (R.wetMin != null && s.wet < R.wetMin) return false;
    if (R.wetMax != null && s.wet > R.wetMax) return false;
    if (R.canopyMax != null && s.canopy > R.canopyMax) return false;
    if (R.needsDisturb && !s.disturbed && !s.fieldEdge) return false;
    if (R.needsWetGround && !(s.ravine || s.coast || s.wet > .6)) return false;
    if (R.noClosedLaurel && s.canopy === 2 && s.wet > .55) return false;
    if (k === 'cardon' && s.wet > .62) return false;
    if (k === 'laurel' && s.canopy === 0 && s.wet < .55) return false;
    return true;
  }
  function establishP(k, pressure) {
    const p = SPECIES[k] ? SPECIES[k].palate : 1;
    const hit = 1 - Math.exp(-Math.max(0, pressure) * 1.15);
    return Math.max(0, Math.min(1, 1 - p * hit));
  }
  function browseP(k, stageName, closePressure) {
    const S = SPECIES[k];
    if (!S || closePressure <= .15) return 0;
    if (stageName !== 'seedling' && stageName !== 'sapling') return 0;
    const hit = 1 - Math.exp(-closePressure);
    const knd = stageName === 'seedling' ? .42 : .16;
    return Math.min(.5, S.palate * hit * knd);
  }
  function pack(state) {
    const rec = [];
    for (const r of state.rec || []) {
      if (!SPECIES[r.k] || rec.length >= MAX_TOTAL) continue;
      rec.push([String(r.id).slice(0, 24), r.k, Math.round(r.x * 100) / 100, Math.round(r.z * 100) / 100, r.day | 0, Math.round((r.seed || 0) * 10000) / 10000]);
    }
    const hold = (state.hold || []).slice(0, 400).map(h => [Math.round(h.x * 10) / 10, Math.round(h.z * 10) / 10, h.until | 0, Math.round(h.r * 10) / 10]);
    return { v: 1, eco: state.ecoDay | 0, seq: state.seq | 0, rec, hold };
  }
  function unpack(raw) {
    if (!raw || raw.v !== 1 || !Array.isArray(raw.rec)) return null;
    const rec = [];
    for (const row of raw.rec) {
      if (!Array.isArray(row) || row.length < 6) continue;
      const k = row[1];
      if (!SPECIES[k]) continue;
      const x = +row[2], z = +row[3], day = row[4] | 0, seed = +row[5];
      if (!isFinite(x) || !isFinite(z) || !isFinite(seed)) continue;
      rec.push({ id: String(row[0]).slice(0, 24), k, x, z, day, seed });
      if (rec.length >= MAX_TOTAL) break;
    }
    const hold = [];
    if (Array.isArray(raw.hold)) for (const row of raw.hold) {
      if (!Array.isArray(row) || row.length < 4) continue;
      const x = +row[0], z = +row[1], until = row[2] | 0, r = +row[3];
      if (!isFinite(x) || !isFinite(z) || !(r > 0)) continue;
      hold.push({ x, z, until, r: Math.min(12, r) });
      if (hold.length >= 400) break;
    }
    return { ecoDay: raw.eco | 0, seq: raw.seq | 0, rec, hold };
  }
  return { YEAR, MAX_TOTAL, WIND, SPECIES, HELD, EXCLUDED, stage, seasonOk, castDist, habitat, beltFit, establishP, browseP, pack, unpack };
});
