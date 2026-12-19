// A cliff-top cell can have solid ground below and air above, but the
// triangle through its centre pitches straight into the sea.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=name=>fs.readFileSync('source/main/'+name+'.js','utf8');
const motion=source('040-anim-v119'),shore=source('052-homes-in-a-day-v1-6');
const lip={x:187.5,y:20.02,z:29.5},flat={x:187.5,y:20.02,z:30.5},boat={x:187.5,z:26.5};
const ctx={SEA:17,WALK111:{slope:1.5,skin:.0001},P:{...lip,onGround:true,hw:.28,h:1.6},
  PK119:{slide:0,stat:{slide:0}},props:[],groundY:()=>19,standOK:()=>true,accessColl63:()=>false,pk119Free:()=>true,
  pk119Blocked:()=>false,bodyBlocked111:()=>false,coll:()=>false,waterAt:()=>false,ol119Now:()=>1,
  terrainPoint111:(x,z)=>z<30?20-3*(x-187.5)+2*(z-29.5):20};
ctx.terrainSupport111=ctx.terrainPoint111;
vm.runInNewContext(motion.slice(motion.indexOf('function pk119Grade('),motion.indexOf('/* the movement itself:',motion.indexOf('function pk119Grade(')))+
  shore.slice(shore.indexOf('function bankRest18('),shore.indexOf('/* owner codex. New authored campaigns')),ctx);
const pick=(route,beds=[])=>ctx.firstBank18(lip,boat,route,beds);
assert.equal(pick([flat]),flat);
assert.equal(pick([{...flat,y:23.02}]),null,'cliff above disembark height');
ctx.props=[{cx:flat.x,cz:flat.z,t:{block:true}}];
assert.equal(pick([flat]),null);
ctx.props=[];
ctx.R={boat};
vm.runInNewContext(shore.slice(shore.indexOf(' function safeBank(radius=9)'),shore.indexOf(' function board(){',shore.indexOf(' function safeBank(radius=9)'))),ctx);
assert.equal(ctx.safeBank(3),null);
assert.equal(ctx.safeBank(9).d,4);
assert.equal(ctx.safeBank(9).z,flat.z);
assert.equal(pick([flat],[{x:187,z:31}]),null);
assert.equal(pick([{...flat,z:34.5}]),null);
ctx.pk119Slide(1/30);
assert.ok(ctx.P.x>lip.x&&ctx.P.z<lip.z,'real slopes still slide downhill');
Object.assign(ctx.P,flat);ctx.PK119.slide=0;
for(let i=0;i<180;i++)ctx.pk119Slide(1/30);
assert.equal(ctx.P.x,flat.x);assert.equal(ctx.P.z,flat.z);
ctx.terrainSupport111=()=>17.8;
assert.equal(pick([flat]),null);
ctx.terrainPoint111=()=>null;ctx.waterAt=()=>true;
assert.equal(pick([flat]),null);
ctx.waterAt=()=>false;
assert.equal(pick([flat]),lip,'level solid bank still allowed');
console.log('PASS stationary bank, real cliff slide, boat reach, crew beds, wet and solid banks');
