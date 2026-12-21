// Compare one quarter of a simulated day at every supported speed.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=n=>fs.readFileSync('source/main/'+fs.readdirSync('source/main').find(f=>f.startsWith(n+'-')),'utf8');
const physics=source('001'),settings=source('000'),town=source('002');
const w={P:{},mode:'survival',S:{},isCreative:()=>false,gentleNow:()=>false,toast:()=>{}};
vm.runInNewContext(physics.slice(physics.indexOf('const warned='),physics.indexOf('function damagePlayer(')),w);
vm.runInNewContext(settings.slice(settings.indexOf('function worldDayMinutes16('),settings.indexOf('function saveSettings()')),w);
for(const len of [5,10,20,45]){
  assert.equal(w.worldDayMinutes16({dayMinutes16:len}),len);
  w.S.dayLen=len;
  for(const run of [false,true]){
    Object.assign(w.P,{hunger:100,thirst:100,hp:100,sprint:run});
    for(let t=0;t<len*15;t++)w.updateStats(1);
    const secs=150*(run?1.5:1);
    assert.ok(Math.abs(w.P.hunger-100+100*secs/780)<1e-8);
    assert.ok(Math.abs(w.P.thirst-100+100*secs/560)<1e-8);
  }
}
assert.equal(w.worldDayMinutes16(null),45);
assert.equal(w.worldDayMinutes16({}),10);
w.S.dayLen=20;w.localStorage={getItem:()=>JSON.stringify({dayLen:20})};
assert.equal(w.worldDayMinutes16({}),20);
assert.equal(w.worldDayMinutes16(null),45);
assert.equal(w.worldDayMinutes16({dayMinutes16:5}),5);
assert.match(physics,/dayMinutes16:S.dayLen/);
assert.match(town,/town.farmT=.*-calendarDt/);
console.log('PASS day lengths, legacy slots, sprint and rest, crop timer');
