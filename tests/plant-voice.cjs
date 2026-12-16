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
