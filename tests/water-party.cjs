// Deterministic close-range controller decisions on a straight spring path.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const route=Array.from({length:30},(_,x)=>({x,y:8,z:0}));
const HH={shore18:{state:()=>({route})}},P={...route[25]},CB={crouch:true};
let spills=0,saved,options,visible=true;
const ctx={scene(t,s,line,m,opts){options=opts},island:{mix:{hit(){},spill(){spills++}}}};
vm.runInNewContext(fs.readFileSync('source/main/055zzzt-water-party.js','utf8'),{
  HH,P,CB,C117_POSE:{},C117_BUILD:{},clamp:(a,l,h)=>Math.min(h,Math.max(l,a)),lawLOS:()=>visible,lisunaTrunkBetween:()=>false,
  c117Yaw:(x,z)=>Math.atan2(-x,-z),crouch111:c=>CB.crouch=c
});
let p={tod:.12,intel:{},items:[],flags:{},route:'water'};
const save=()=>saved=JSON.parse(JSON.stringify(p));
const start=(id='spring')=>HH.waterParty16.start(ctx,id,p,{spring:route.at(-1)},save);
let active=start();
assert.equal(start('night16'),undefined);
const leg={},run=(n,use=false)=>{
  for(let i=0;i<n;i++){const r=active.tick(.05,leg,use);if(r)return r}
};
const pick=(r,re)=>{
  active.resolve(r,()=>{},()=>{},save);
  options.find(([name])=>re.test(name))[1]();
};
p.water[2].age=24;
run(82);assert.deepEqual(saved.intel.words,['agua','cuerda','al alba']);
run(65);assert.equal(run(1,true),'bundle');
pick('bundle',/knife/);assert.deepEqual(saved.items,['knife']);
p=saved;active=start('dusk');assert.equal(run(2,true),undefined);
assert.equal(p.route,'');assert.equal(p.water[2].done,'knife');
active=start('hunt16');p.route='water';p.water[3].age=24;
CB.crouch=false;visible=false;assert.equal(run(26),undefined);visible=true;
for(let i=1;i<=3;i++){
  assert.equal(run(30),'caughtWater');
  assert.equal(saved.water[3].failures,i);
  pick('caughtWater',/Retry/);assert.ok(CB.crouch);
  assert.equal(options.some(([t])=>t==='Let them go'),i>=3);
  active=start('hunt16');CB.crouch=false;assert.equal(run(50),undefined);
}
CB.crouch=true;run(150);assert.equal(run(1,true),'bundle');
pick('bundle',/dirt/);assert.ok(saved.flags.waterSpoiled);assert.equal(spills,1);
assert.equal(options.some(([t])=>t.includes('knife')),false);
p.tod=.26;p.route='water';run(1);assert.equal(p.route,'');
console.log('PASS water party, sight, hearing, retries, saves, separate mornings and spoilage');
const at=(_,x,z)=>({x,y:0,z}),drop=HH.waterParty16.diversion;
assert.equal(drop(undefined,at,0,ctx.island.mix),undefined);
assert.equal(drop({items:['bread']},at,0,ctx.island.mix),undefined);
for(const [key,d,label] of [['knife',1,/Cut/],['cord',3,/Pull/],['flint',5,/Throw/]]){
  const prep={items:[key]},a=drop(prep,at,0,ctx.island.mix),far={x:18,y:0,z:0};
  const q={x:a.jar.x+d,y:0,z:a.jar.z},before=spills;
  assert.equal(a.hint(far),'');a.tick(.01,far,true);assert.equal(a.used,'');
  assert.match(a.hint(q),label);a.tick(.01,q,true);assert.equal(a.used,key);
  assert.equal(a.active(),false);a.tick(.8,q,false);
  assert.ok(a.active());assert.equal(a.turn(),1);assert.equal(spills,before+1);
  a.tick(6,q,true);assert.equal(a.active(),false);assert.equal(a.hint(q),'');
  assert.equal(spills,before+1);assert.deepEqual(prep.items,[key]);
}
console.log('PASS three tool ranges, delayed impact, single window and legacy approach');
