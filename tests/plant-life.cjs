'use strict';
const assert = require('assert/strict');
const R = require('../source/plant-life.js');
const rngOf = seed => { let a = seed | 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };

const open = { water: false, blocked: false, alt: 1200, wet: .5, ravine: false, coast: false, cliff: false, slope: 1, canopy: 0, disturbed: false, fieldEdge: false };
assert(R.habitat('islpine', open));
assert(!R.habitat('islpine', { ...open, water: true }));
assert(!R.habitat('islpine', { ...open, alt: 80 }));
assert(!R.habitat('islpine', { ...open, blocked: true }));
assert(!R.habitat('islpine', { ...open, canopy: 2 }));
assert(R.habitat('laurel', { ...open, alt: 800, wet: .7, canopy: 2 }));
assert(!R.habitat('laurel', { ...open, alt: 800, wet: .3, canopy: 0 }));
assert(R.habitat('cardon', { ...open, alt: 200, wet: .3, canopy: 0 }));
assert(!R.habitat('cardon', { ...open, alt: 200, wet: .8, canopy: 0 }));
assert(!R.habitat('rush', { ...open, alt: 200, wet: .3 }));
assert(R.habitat('rush', { ...open, alt: 40, wet: .3, ravine: true }));
assert(!R.habitat('darnel', { ...open, alt: 200 }));
assert(R.habitat('darnel', { ...open, alt: 200, disturbed: true, fieldEdge: true }));
assert(!R.habitat('fig', { ...open, alt: 600, wet: .7, canopy: 2 }));
assert(R.habitat('fig', { ...open, alt: 300, wet: .4, canopy: 1 }));
assert(!R.habitat('islpine', { ...open, alt: 400, wet: .4, canopy: 0 }));
assert(!R.habitat('tajinaste', { ...open, alt: 900, wet: .4, canopy: 0 }));
assert(R.habitat('tajinaste', { ...open, alt: 1900, wet: .35, canopy: 0 }));
assert(R.beltFit('islpine', { ...open, alt: 1600, wet: .7 }) > R.beltFit('islpine', { ...open, alt: 1180, wet: .7 }));
assert(!R.habitat('cardon', { ...open, alt: 700, wet: .3, canopy: 0 }));
assert(!R.habitat('vine', { ...open, alt: 200, canopy: 0 }));
assert(R.habitat('vine', { ...open, alt: 200, disturbed: true, canopy: 0 }));

assert(R.establishP('cardon', 3) > .9);
assert(R.establishP('laurel', 3) < .15);
assert(R.establishP('dragon', 0) === 1);
assert(R.browseP('cardon', 'seedling', 1) < .05);
assert(R.browseP('laurel', 'seedling', 1) > .2);
assert(R.browseP('laurel', 'mature', 2) === 0);
assert(R.browseP('laurel', 'seedling', 0) === 0);

const pine = [], card = [];
const rng = rngOf(7);
for (let i = 0; i < 400; i++) { pine.push(R.castDist('islpine', rng)); card.push(R.castDist('cardon', rng)); }
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
assert(mean(pine) > mean(card) * 2, 'pine seeds travel further than cardón capsules');
assert(Math.max(...card) <= 8.01);
assert(Math.min(...pine) >= 6);

assert.equal(R.stage('dragon', 10, 1).name, 'seedling');
assert(R.stage('dragon', 10, 1).scale < .3);
assert.equal(R.stage('dragon', 500, 1).name, 'mature');
assert.equal(R.stage('heath', 100, 0).name, 'mature');
assert(R.stage('bracken', 40, 3).scale < R.stage('bracken', 40, 1).scale);
assert.equal(R.stage('darnel', 30, 1).name, 'gone');
assert(R.stage('darnel', 14, 0).reproductive);

let summer = 0, winter = 0;
for (let i = 0; i < 500; i++) { if (R.seasonOk('cardon', 1, rngOf(i + 3))) summer++; if (R.seasonOk('cardon', 3, rngOf(i + 9))) winter++; }
assert(summer > winter * 5, 'cardón capsules open in the heat');

assert(R.WIND.dragon.exp > R.WIND.islpine.exp);
assert(R.WIND.dragon.flutter < R.WIND.islpine.flutter);
assert(R.WIND.dragon.amp < R.WIND.palm.amp);
assert(R.WIND.cardon.flutter < .01);
assert(R.WIND.orchil.amp < .01);
assert(R.WIND.palm.recoil > R.WIND.dragon.recoil);
assert(R.WIND.bracken.amp > R.WIND.laurel.amp);
assert(R.WIND.cereal.recoil > .5);
assert(R.WIND.palm.flutter > R.WIND.sabina.flutter);
assert(R.WIND.cereal.freq > R.WIND.olive.freq);

for (const id of ['opuntia', 'agave', 'nicotiana', 'pennisetum', 'eucalyptus']) {
  assert(R.EXCLUDED.some(e => e.id === id));
  assert(!R.SPECIES[id]);
}
assert(R.HELD.cane);
assert(!R.SPECIES.oak);
assert(!R.SPECIES.cane);

const state = { ecoDay: 40, seq: 3, rec: [{ id: 'pl1', k: 'islpine', x: 10.2, z: 12.5, day: 4, seed: .25 }, { id: 'bad', k: 'opuntia', x: 1, z: 1, day: 1, seed: 0 }], hold: [{ x: 3, z: 4, until: 80, r: 3 }] };
const packed = R.pack(state);
assert.equal(packed.v, 1);
assert.equal(packed.rec.length, 1);
const back = R.unpack(packed);
assert.equal(back.rec[0].k, 'islpine');
assert.equal(back.hold[0].until, 80);
assert.equal(R.unpack(undefined), null);
assert.equal(R.unpack({}), null);
assert.equal(R.unpack({ v: 1, rec: [{ nope: true }] }).rec.length, 0);
const extra = R.unpack({ v: 1, eco: 2, seq: 1, rec: [['a', 'fig', 5, 6, 1, .5]], hold: [], future: { big: true } });
assert.equal(extra.rec[0].k, 'fig');
assert.equal(extra.future, undefined);

console.log('PASS plant life rules: habitat, grazing, dispersal distance, growth, season, wind, excluded species, old-save unpack');
