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
  /* Wind: freq scales the sway clock, gust scales the travelling gust, flutter is fast leaf motion in metres,
     exp is how much of the bend sits at the tip (higher = a stiffer trunk), amp is tip travel in metres at wind 1. */
  const WIND = {
    dragon:    { freq: .42, gust: .28, flutter: .012, exp: 3.3, amp: .09 },
    dragonold: { freq: .28, gust: .16, flutter: .006, exp: 3.7, amp: .045 },
    islpine:   { freq: .78, gust: 1.65, flutter: .085, exp: 1.65, amp: .32 },
    palm:      { freq: .58, gust: 1.4, flutter: .13, exp: 1.4, amp: .58 },
    sabina:    { freq: .38, gust: .32, flutter: .012, exp: 2.9, amp: .05 },
    laurel:    { freq: .95, gust: 1.05, flutter: .07, exp: 1.85, amp: .16 },
    heath:     { freq: 1.5, gust: 1.35, flutter: .075, exp: 1.4, amp: .22 },
    cardon:    { freq: .22, gust: .1, flutter: 0, exp: 3.9, amp: .012 },
    tabaiba:   { freq: .8, gust: .5, flutter: .018, exp: 2.35, amp: .05 },
    rush:      { freq: 1.75, gust: 1.7, flutter: .02, exp: 1.15, amp: .16 },
    bracken:   { freq: 1.2, gust: 1.45, flutter: .055, exp: 1.45, amp: .12 },
    orchil:    { freq: .2, gust: 0, flutter: 0, exp: 2, amp: 0 },
    tajinaste: { freq: .65, gust: .7, flutter: .02, exp: 2.05, amp: .07 },
    fig:       { freq: .82, gust: 1.15, flutter: .09, exp: 1.7, amp: .15 },
    olive:     { freq: .7, gust: .55, flutter: .04, exp: 2.25, amp: .1 },
    vine:      { freq: .85, gust: .4, flutter: .065, exp: 2.55, amp: .05 },
    cereal:    { freq: 1.85, gust: 1.75, flutter: .035, exp: 1.12, amp: .22 },
    cane:      { freq: 1.05, gust: 1.35, flutter: .07, exp: 1.55, amp: .26 },
    cabbage:   { freq: .5, gust: .28, flutter: .01, exp: 2.4, amp: .02 },
    onion:     { freq: 1.05, gust: .75, flutter: .015, exp: 1.6, amp: .06 },
    shrub:     { freq: .9, gust: .7, flutter: .03, exp: 1.9, amp: .05 },
    broom:     { freq: 1.15, gust: .9, flutter: .04, exp: 1.7, amp: .07 },
    grass:     { freq: 1.7, gust: 1.5, flutter: .025, exp: 1.2, amp: .1 },
    broadleaf: { freq: .9, gust: .95, flutter: .05, exp: 1.8, amp: .14 },
    almond:    { freq: .88, gust: .85, flutter: .055, exp: 1.75, amp: .13 }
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
    islpine: { name: 'Canary pine', native: true, mode: 'winged seed, wind', cast: { min: 6, max: 55, pow: 1.7 }, season: [.35, .55, 1, .3], palate: .72, bands: bands(48, 160, 320, 1), spacing: 6.5, slope: 8, alt: [650, 2050], wetMax: .85, canopyMax: 1, cap: 28 },
    laurel: { name: 'Canary laurel', native: true, mode: 'black drupe, birds', cast: { min: 4, max: 22, pow: 1.45 }, season: [.4, .45, 1, .85], palate: .9, bands: bands(32, 96, 200, 1), spacing: 5.5, slope: 7, alt: [350, 1350], wetMin: .48, canopyMax: 2, cap: 24 },
    heath: { name: 'Tree heath', native: true, mode: 'dust seed, wind', cast: { min: 4, max: 36, pow: 1.35 }, season: [.9, 1, .7, .25], palate: .5, bands: bands(12, 40, 80, 1), spacing: 3.2, slope: 9, alt: [400, 2100], canopyMax: 1, cap: 22 },
    dragon: { name: 'Dragon tree', native: true, mode: 'orange berry, birds', cast: { min: 4, max: 18, pow: 1.5 }, season: [.2, .7, 1, .35], palate: .86, bands: bands(96, 240, 480, .85), spacing: 8, slope: 10, alt: [80, 850], wetMax: .72, canopyMax: 1, cap: 8 },
    palm: { name: 'Canary palm', native: true, mode: 'date, birds and gravity', cast: { min: 2, max: 16, pow: 1.8 }, season: [.5, .8, 1, .4], palate: .68, bands: bands(64, 200, 400, 1), spacing: 6, slope: 6, alt: [0, 650], canopyMax: 1, needsWetGround: true, cap: 10 },
    sabina: { name: 'Sabina juniper', native: true, mode: 'fleshy cone, birds', cast: { min: 3, max: 20, pow: 1.5 }, season: [.45, .6, 1, .55], palate: .62, bands: bands(64, 192, 400, 1), spacing: 5, slope: 9, alt: [20, 950], wetMax: .7, canopyMax: 1, cap: 12 },
    cardon: { name: 'Cardón', native: true, mode: 'burst capsule', cast: { min: 1.2, max: 8, pow: 1.15 }, season: [.15, 1, .45, .05], palate: .05, bands: bands(80, 240, 520, 1), spacing: 3.4, slope: 11, alt: [0, 750], wetMax: .6, canopyMax: 0, cap: 16 },
    tabaiba: { name: 'Sweet tabaiba', native: true, mode: 'burst capsule, sometimes pigeons', cast: { min: 1.5, max: 14, pow: 1.25 }, season: [.2, 1, .5, .08], palate: .16, bands: bands(40, 120, 260, 1), spacing: 2.6, slope: 10, alt: [0, 800], wetMax: .68, canopyMax: 1, cap: 20 },
    rush: { name: 'Spiny rush', native: true, mode: 'tiny seed, wind and water', cast: { min: 1, max: 12, pow: 1.3 }, season: [.8, .7, .9, .4], palate: .32, bands: bands(10, 24, 48, 1), spacing: 1.4, slope: 5, alt: [0, 1000], needsWetGround: true, cap: 14 },
    bracken: { name: 'Bracken', native: true, mode: 'rhizome, short', cast: { min: 1.2, max: 5.5, pow: 1.1 }, season: [1, .85, .4, .1], palate: .18, bands: bands(6, 14, 28, 1), spacing: 1.6, slope: 8, alt: [250, 1500], wetMin: .4, canopyMax: 1, cap: 24, winterDown: true },
    tajinaste: { name: 'Tajinaste', native: true, mode: 'dust seed, wind', cast: { min: 2, max: 18, pow: 1.4 }, season: [1, .7, .25, .05], palate: .6, bands: bands(16, 40, 90, 1), spacing: 2.2, slope: 11, alt: [500, 2200], canopyMax: 0, cap: 12 },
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
  function habitat(k, s) {
    const R = SPECIES[k];
    if (!R || !s || s.water || s.blocked) return false;
    if (s.slope > R.slope) return false;
    if (s.alt < R.alt[0] || s.alt > R.alt[1]) return false;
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
  return { YEAR, MAX_TOTAL, WIND, SPECIES, HELD, EXCLUDED, stage, seasonOk, castDist, habitat, establishP, browseP, pack, unpack };
});
