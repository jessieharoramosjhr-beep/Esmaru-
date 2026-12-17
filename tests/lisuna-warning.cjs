// Run the Valle dialogue hook against each saved first-night outcome.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const source = fs.readFileSync('source/main/055zzz9-lisuna-voice.js','utf8');
for (const [warning, expected, dayCount = 1] of [
  ['boat', 'lisunaTonight'], ['ship', 'lisunaShip'], ['silent'], [undefined], ['boat', undefined, 2]
]) {
  const hooks = {}, pos = {x:0,y:0,z:0};
  const ctx = {
    HH: {on:(name,fn)=>hooks[name]=fn, shore18:{state:()=>({firstArrival:1,lisuna:{warning}})}},
    LISUNA_HOME:{hidden:()=>true,entity:()=>({...pos,v:{name:'Lisuna'}}),mother:()=>({})},
    law:{rel:{}}, P:pos, dayCount, running:true, inMenu:false, paused:false,
    window:{}, extReset(){}, islanderSay72:()=>true
  };
  vm.runInNewContext(source, ctx);
  const tick = hooks['tick:after'];
  tick(1); assert.equal(ctx.window.LISUNA_VOICE.said.length,0);
  ctx.LISUNA_HOME.hidden = () => false;
  tick(1); tick(15); tick(1);
  const saved = hooks['extSave:filter']({});
  hooks['extLoad:after'](saved);
  tick(1); tick(15); tick(1);
  const lines = Array.from(ctx.window.LISUNA_VOICE.said);
  assert.equal(lines[0], 'lisunaAsk');
  assert.deepEqual(lines.filter(x=>['lisunaTonight','lisunaShip'].includes(x)),expected?[expected]:[]);
}
console.log('PASS landing dialogue, secrecy, save/load and late arrival');
