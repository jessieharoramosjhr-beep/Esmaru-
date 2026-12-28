// Fast boundary tests alongside PART=music node tests/last-line.cjs (the actual controller run).
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
let plays = 0, muted = 0, ground = 2, now = 0;
const context = {
  HH: {}, window: { HearthSoundtrack: { hush: () => muted++ } }, setInterval() {},
  P: { x: 1, y: 4, z: 0 }, SEA: 0, SAND: 1, SX: 64, terrainHeights: new Uint8Array(64),
  get: () => ground, S: { music: true, volume: .6 }, performance: { now: () => now },
  SCORE16: { silentUntil: 45000 },
  NIGHT16: { on: true, sting(name) {
    assert.equal(name, 'two-taps');
    plays++;
    return { a: {}, p: { busy: true }, t: 1 };
  } }
};
vm.runInNewContext(fs.readFileSync('source/main/055zzzzzzz1-open-air.js','utf8'), context);
const air = context.HH.openAir16, site = {x:0,z:0}, q = {site};
function step(walk=q, stop=false) { now+=250; return air.walk(walk,.25,stop); }
air.near = 24;
for(let i=0;i<240;i++) assert.ok(step());
assert.ok(muted && context.SCORE16.silentUntil>now, 'still quiet a minute after getting up');
context.P.x = 20;
air.near = 9;
assert.ok(step());
air.near = 21;
ground = context.SAND;
assert.ok(step());
ground = 2;
air.acted = true;
assert.ok(step());
air.acted = false;
context.S.music = false;
assert.equal(step({site}),false);
context.S.music = true;
assert.equal(step({site},true),false);
assert.equal(plays,0);
for(let i=0;i<100;i++) assert.ok(step());
assert.equal(plays,1);
context.P.x = 6;
assert.equal(step(),false);
assert.equal(q.tapsCue.t,0);
context.P.x = 20;
for(const event of ['ended','error','blocked','interrupted','mute']) {
  const w = {site};
  assert.ok(step(w));
  if(event==='blocked') w.tapsCue.p.blocked=true;
  else if(event==='mute') context.S.music=false;
  else w.tapsCue.a[event]=true;
  assert.equal(step(w,event==='interrupted'),false);
  assert.equal(w.tapsCue.t,0);
  context.S.music=true;
}
assert.equal(air.err,null);
console.log('PASS waiting, sea, sand, scene, music off, one shot, return, end, errors and interruption');
