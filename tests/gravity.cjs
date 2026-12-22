// Exercise production movement against a single flat floor, without WebGL.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const dir = path.join(__dirname,'../source/main');
function section(id, from, to) {
  const src = fs.readFileSync(path.join(dir,fs.readdirSync(dir).find(f=>f.startsWith(id+'-'))),'utf8');
  const a=src.indexOf(from), b=src.indexOf(to,a);
  assert(a>=0 && b>a);
  return src.slice(a,b);
}
let floor=2, loss=0;
const ctx={SX:256,SZ:256,worldDrops:[],inp:{mx:0,mz:0},keys:{},S:{autojump:false},
  kbMove:()=>[0,0],body106Recovering:()=>false,riding:()=>false,waterAt:()=>false,
  mode:'survival',isCreative:()=>false,damagePlayer:d=>{loss+=d},sfx:{step(){}},
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),terrainPoint111:()=>floor,
  groundY:()=>1,bodyBlocked111:(x,y)=>y<2,BR119:{tk:false,gnd:false}};
vm.runInNewContext([
  'const WALK111={skin:.0001};',
  section('001','const stepAssist11410=', 'function updateEnt('),
  section('001','function moveBody(','if(typeof HH'),
  section('001','const GRAVITY1145','/* ===================== STATS'),
  section('000','function dropFloor1145','function collectNearbyDrop'),
  'this.api={npcTravel11410,moveBody,updatePlayer,npcStep1145,fallStep1145,updateWorldDrops,landingDamage1145};'
].join('\n'),ctx);
const {updatePlayer,npcStep1145,fallStep1145,updateWorldDrops,landingDamage1145}=ctx.api;
function player(height=0){
  loss=0;
  return ctx.P={x:12,y:2.0001+height,z:12,hw:.27,h:1.78,eye:1.62,
    vx:0,vy:0,vz:0,yaw:0,onGround:height===0,stam:100,bob:0,stepD:0};
}
function near(a,b,tol=1e-7){assert(Math.abs(a-b)<tol,a+' vs '+b)}
for(const fps of [15,30,60,90,120,144]){
  const dt=1/fps;
  let p=player(10), npc={vy:0}, y=0;
  for(let i=0;i<fps;i++){updatePlayer(dt);y+=npcStep1145(npc,dt,false)}
  near(p.y,12.0001-9.80665/2);near(y,-9.80665/2);
  for(let i=0;i<fps;i++)updatePlayer(dt);
  near(loss,(26*20-225)*.06);assert(p.onGround);
  p=player();let peak=0;
  for(let i=0;i<fps*2;i++){
    ctx.inp.jump=i===0;updatePlayer(dt);peak=Math.max(peak,p.y-2.0001);
  }
  near(peak,8.4**2/52,.006);assert(p.onGround);near(loss,0);
  p=player();ctx.inp.mx=1;
  for(let i=0;i<fps;i++)updatePlayer(dt);
  ctx.inp.mx=0;near(p.x,12+4.4*(1-(1-Math.exp(-14))/14));
  floor=2.38;
  const item={x:10,y:4,z:10,vy:0,vx:.5,vz:0,id:'log',bounces:0,rot:0,life:0};
  ctx.worldDrops.splice(0,ctx.worldDrops.length,item);
  for(let i=0;i<fps*3;i++)updateWorldDrops(dt);
  assert(item.settled);near(item.y,2.46);assert(item.bounces>0&&item.bounces<=2);
  floor=2;updateWorldDrops(dt);assert(!item.settled);
  for(let i=0;i<fps*2;i++)updateWorldDrops(dt);
  near(item.y,2.08);assert(item.settled);
}
near(landingDamage1145(0,4),0);
near(landingDamage1145(-42,1),(42**2-225)*.06);
const v={vy:-41};near(fallStep1145(v,.15,42),-42*.15+.5/9.80665);near(v.vy,-42);
ctx.terrainPoint111=()=>null;ctx.worldDrops[0].id='coal';updateWorldDrops(.1);
near(ctx.worldDrops[0].y,2.09);
// A horizontal sprint correction must neither cancel a jump nor invent ground.
const foot=player();
ctx.bodyBlocked111=(x,y)=>x<13&&y<2;
ctx.api.moveBody(foot,.09,0,0,foot.hw,foot.h);
assert(foot.onGround);
ctx.inp.jump=true;ctx.api.updatePlayer(1/60);
assert(!foot.onGround&&foot.vy>0);
ctx.inp.jump=false;
const ledge=player();
ctx.api.moveBody(ledge,1.1,0,0,ledge.hw,ledge.h);
assert(!ledge.onGround);
ctx.api.updatePlayer(1/60);
assert(ledge.vy<0);
console.log('PASS player, NPC, pickup and impact physics at 15–144 FPS');
// A built floor at 5m above lower terrain must not leave an air gap for a frame.
ctx.natCol=()=>true;
ctx.terrainSupport111=()=>2;
ctx.terrainPatch111=()=>({gy:1});
ctx.bodyBlocked111=(x,y)=>y<5;
const deck=player();
deck.y=5.117;deck.onGround=false;deck.vy=-7;
ctx.api.moveBody(deck,0,-.13,0,deck.hw,deck.h);
near(deck.y,5.0001);assert(deck.onGround);
for(let i=0;i<20;i++){
  ctx.api.moveBody(deck,0,ctx.api.fallStep1145(deck,1/120,42),0,deck.hw,deck.h);
  assert(deck.onGround);near(deck.y,5.0001);
}
console.log('PASS stable landing on a raised block over terrain');
// Same trajectory for a Pale or villager, independent of tick frequency.
for(const fps of [15,30,60,90,120,144]){
  const e={onGround:true,vx:0,vy:0,vz:0,dirx:1,dirz:0};
  let x=0;
  for(let i=0;i<fps;i++)x+=ctx.api.npcTravel11410(e,1.5,1/fps).x;
  near(x,1.5*(1-(1-Math.exp(-10))/10));
  const v=e.vx;e.onGround=false;e.dirx=-1;
  let y=0,z=0;
  for(let i=0;i<fps;i++){
    const d=ctx.api.npcTravel11410(e,1.5,1/fps);
    z+=d.x;y+=npcStep1145(e,1/fps,false);
  }
  near(z,v);near(e.vx,v);near(y,-9.80665/2);
}
console.log('PASS ground acceleration and unpowered horizontal flight at 15–144 FPS');
// Isolate the Verlet integrator for one tick, then re-enable all constraints
// for a drop onto a level floor. The player retains the previous setting.
vm.runInNewContext(section('040','const RAG119 =','function rag119Tick(')+
  'this.rig={step:rag119Step,K:RAG119,links:RAG119_LINKS,radii:RAG119_RAD};',ctx);
ctx.surfY=()=>0;ctx.solidAt=()=>false;
const rig=ctx.rig;
function body(e){
  const p=[[0,1,0],[0,1.38,0],[0,1.52,0],[0,1.62,0],[0,1.78,0]];
  for(const d of [-1,1])p.push([d*.19,1.43,0],[d*.24,1.15,0],[d*.25,.9,-.05]);
  for(const d of [-1,1])p.push([d*.1,1,0],[d*.1,.55,-.04],[d*.1,.1,0]);
  for(const a of p)a[1]+=2;
  return {e,p,q:p.map(a=>a.slice()),still:0,rest:rig.links.map(([i,j])=>Math.hypot(...p[i].map((n,k)=>n-p[j][k])))};
}
const it=rig.K.IT;rig.K.IT=0;
for(const e of [ctx.P,{type:'villager'},{type:'husk'}]){
  const r=body(e);rig.step(r,1/60);near(r.p[0][1],3-(e===ctx.P?12.5:9.80665)/3600);
}
rig.K.IT=it;
const dummy=body({type:'husk'});
for(let i=0;i<240;i++){
  rig.step(dummy,1/60);
  assert(dummy.p.every((a,k)=>a.every(Number.isFinite)&&a[1]>=rig.radii[k]-.00001));
}
assert(dummy.p[0][1]<1.2);
console.log('PASS Pale and villager ragdoll gravity and floor contact');
// Route the production entity tick across a raised deck, into a wall,
// and off a ledge. Supply intent only, leaving motion to the real solver.
vm.runInNewContext(section('001','function updateEnt(','function explode(')+
  section('024','const GAIT104 =','function gait104LegScale(')+
  'const npcReach11410=new WeakMap();this.tick=updateEnt;',ctx);
Object.assign(ctx,{skyDay:()=>.4,litAt:()=>false,faceTo(){},hop837(){},
  cbAI:e=>{e.dirx=1;e.wantSp=1.6;return true;}});
for(const type of ['villager','husk']){
  const e={type,def:{w:.3,h:1.8},t:0,x:10,y:5.0001,z:10,anim:0,
    vx:0,vy:0,vz:0,onGround:true};
  ctx.bodyBlocked111=(x,y)=>y<5;
  for(let i=0;i<60;i++)ctx.tick(e,1/60);
  assert(e.anim>0&&e.onGround);near(e.x,10+1.6*(1-(1-Math.exp(-10))/10));
  const phase=e.anim,wall=e.x;
  ctx.bodyBlocked111=(x,y)=>y<5||x>wall;
  for(let i=0;i<10;i++)ctx.tick(e,1/60);
  near(e.anim,phase);near(e.x,wall);
  ctx.bodyBlocked111=(x,y)=>y<2;
  e.vx=1.6;
  for(let i=0;i<24;i++)ctx.tick(e,1/60);
  near(e.anim,phase);near(e.y,5.0001-.5*9.80665*.4**2);assert(!e.onGround);
}
console.log('PASS no villager or Pale stride advance against a wall or in flight');
