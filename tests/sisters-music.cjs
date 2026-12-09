/* Musical direction regression: a small Keilan childhood tune and an imposed Castilian layer. */
'use strict';
const assert=require('assert/strict');
for(const f of ['score','cultures','shared','production','instruments','clarity','soft-instruments','hand-drums','roots','ground','foundations','creator','raw-instruments','sisters-voices','sisters'])require('../game/soundtrack/hearth-'+f+'.js');
const M=HearthSistersMusic,H=HearthScore;
assert.equal(M.revision,'1.12.10');
const child=new Set([...M.call.flat(),...M.answer.flat()].map(n=>n[1]));
assert.equal(child.size,5);assert(Math.max(...child)-Math.min(...child)<=7);
assert.equal(HearthCultures.people.keilan.beats,3);
for(const id of Object.keys(M.titles)){
 assert.equal(H.scenes[id].beats,3);assert.equal(H.scenes[id].barSeconds,180/M.tempos[id]);
 for(let bar=0;bar<M.bars;bar++)for(const n of H.compose(id,bar)){
  assert(Number.isFinite(n.midi)&&Number.isFinite(n.volume)&&n.volume>0);assert(n.beat>=0&&n.beat<3&&n.length>0&&n.beat+n.length<=3);
  if(n.tradition==='keilan-child')assert(child.has(n.midi));
  if(n.tradition==='castilian-imposed')assert.equal(n.offset,0);
 }
}
const held=H.compose('sistersWithheld',0),imposed=held.filter(n=>n.tradition==='castilian-imposed');
assert(held.some(n=>n.tradition==='keilan-child'));assert.deepEqual(imposed.map(n=>n.beat),[0,.75,1.5,2.25]);
const ending=H.compose('sistersWithheld',3);assert(!ending.some(n=>n.tradition==='keilan-child'));assert(ending.some(n=>n.midi===61&&n.role==='castilian-cadence'));
assert(H.compose('sistersHome',47).some(n=>n.midi===62&&n.role==='home-note'));
assert(!H.compose('sistersHearth',0).some(n=>n.tradition==='castilian-imposed'));
assert(H.compose('sistersHearth',15).some(n=>n.tradition==='castilian-remembered'));
assert(H.compose('sistersRoad',24).some(n=>n.tradition==='castilian-reshaped'));
console.log('PASS five-note childhood range; Keilan 3/4 continuity; rigid four-against-three imposition; interrupted captive ending; remembered and chosen later variants; all seven 48-bar scores finite');
