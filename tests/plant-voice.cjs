// Exercise the real voice tick across long patches without waiting minutes for each scratch.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
let time = 100, tick;
const P = {hp:100}, FAM = {castId112:'pc.founder', dna:{uid:1,castId:'pc.founder'}};
const env = { P, FAM, running:true, paused:false, inMenu:false, AC:null, audioInit(){},
  performance:{now:()=>time*1000}, setInterval(){}, PALE_ENCOUNTERS:{on(){}},
  HH:{on(event, fn){if(event==='tick:filter') tick=fn;}} };
const voice = vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../source/main/055zjv-pale-voice.js'),'utf8')+'\nPALE_VOICE',env);
const step = seconds => { time+=seconds; tick(null,.05); };
function brush(seconds,n=1,blow=0) {
  step(seconds); P.hp-=n+blow; voice.plantHit(n); step(.01); step(.4);
}
step(0);
voice.lightOdds=1;
brush(1);
const coast = require('../source/coast-hazards.js');
let sap=coast.plantHit('cardon','bump',{sinceScratch:40}).burn,acc=0;
for(let i=0;i<80;i++){
  const b=coast.burnStep(sap,acc,.25);
  sap=b.burn;acc=b.acc;
  if(b.hp){P.hp-=b.hp;voice.plantHit(b.hp,false);}
  step(.25);
}
assert.equal(P.hp,94,'the scratch and five burn ticks still hurt');
assert.equal(voice.history.length,1,'the sap does not retrigger a cry');
brush(10);
for(let i=0;i<5;i++) brush(30);
assert.equal(voice.history.length,1,'no repeated cry while standing in the same patch');
brush(36,.4); brush(2,.55); brush(36,.55); brush(36);
assert.deepEqual(Array.from(voice.history,h=>h.key),['hitAh','smile','hitCry','escape']);
brush(36,1,18);
assert.equal(voice.last.key,'hurtHard','the accompanying wound takes priority');
FAM.castId112='heir';
brush(50);
assert.equal(voice.history.length,5);
console.log('PASS sustained contact, mixed spines, four clips, simultaneous injury, heir');
// Load the merged everyday voice registration with the same health watcher.
const life=fs.readFileSync(path.join(__dirname,'../source/main/055zzt-alvaro-life-voice.js'),'utf8');
const thorn=vm.runInNewContext(life.slice(0,life.indexOf('  if (typeof tick119'))+'return api;})();ALVARO_LIFE16',env);
FAM.castId112='pc.founder';voice.reset();step(50);
function scratch(dt){step(dt);P.hp--;voice.plantHit(1);thorn.plantHurt('scratch','cardon');step(.05);step(.5);}
scratch(1);scratch(30);scratch(30);scratch(36);
assert.equal(voice.history.length,2);
assert.ok(voice.history.every(h=>h.key.startsWith('thorn')));
assert.notEqual(voice.history[0].key,voice.history[1].key);
console.log('PASS merged thorn recordings own the contact and only speak after separation');
