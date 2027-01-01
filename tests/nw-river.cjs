// Run with node tests/nw-river.cjs. Load the shipping physics and procedural meshes without a GPU.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const read = name => fs.readFileSync('source/main/'+name,'utf8');
const src = read('030-buildbook-v113.js');
const models=new Map();
const game = {
  HH:{made16:{HAND:{}}}, ib82Def(name,build){models.set(name,build)}, scatterDraw82(){}, sfx:{}, IN:{on:false}, CAS:{on:false}, rig97GroundY:()=>17, SX:320,
  performance, SEA:17, IDX:(x,y,z)=>x+z*320+y*320*320, pcell:new Map()
};
function setProps(list) {
  game.pcell.clear();
  for(const p of list) game.pcell.set(game.IDX(p.x,p.y,p.z),p);
}
vm.createContext(game);
const core=read('000-start-hh-core-and-settings.js');
vm.runInContext(core.match(/function hash3[^\n]+/)[0],game);
vm.runInContext(src.slice(src.indexOf('function st116FordSupport'),src.indexOf('function st116Fords()')),game);
vm.runInContext(read('055zzzzzzzzv-river-banks.js'),game);
const {HH,st116FordSupport:height} = game;
let worst = 0;
for(const tid of Object.keys(HH.riverBank16.shapes)) {
  const verts=[];
  HH.made16.HAND[tid](null,{v(x,y,z,nx,ny,nz,rgb){
    assert.ok([x,y,z,nx,ny,nz,...rgb].every(Number.isFinite));
    if(ny>.4) verts.push([x,y,z]);
  }});
  assert.ok(verts.length>500);
  for(let rot=0;rot<4;rot++) {
    setProps([{x:10,z:20,cx:10.5,cz:20.5,y:17,rot,tid}]);
    assert.equal(height(10.02,20.02,0),null);
    assert.ok(height(10.5,20.5,0)>18);
    assert.equal(game.rig97GroundY(10.5,20.5,18),height(10.5,20.5,0));
    assert.equal(game.rig97GroundY(10.5,20.5,12),17);
    game.IN.on=true;
    assert.equal(game.rig97GroundY(10.5,20.5,18),17);
    game.IN.on=false;
    for(const [u,h,v] of verts) {
      const y=height(10.5+(rot&1?v:u),20.5+(rot&1?u:v),0);
      if(y===null) {assert.ok(h<.93); continue;}
      worst=Math.max(worst,Math.abs(y-17-h));
    }
  }
}
assert.ok(worst<.05, 'mesh versus walk height '+worst);
setProps(Array.from({length:9},(_,i)=>({x:i,z:20,cx:i+.5,cz:20.5,y:17,rot:i%4,tid:'ford116'+'abc'[i%3]})));
let prev=18, maxStep=0;
for(let i=0;i<=200;i++) {
  const y=height(.5+i*.04,20.5,.27);
  assert.ok(y>=18, 'continuous crossing at '+i);
  maxStep=Math.max(maxStep,Math.abs(y-prev)); prev=y;
}
assert.ok(maxStep<.08);
console.log('PASS · three ford shapes, four rotations, open corners, continuous crossing', {worst,maxStep});

// Use the game's body solver in both directions over a submerged flat bed.
const physics=read('001-physics.js');
Object.assign(game, {natCol(){}, terrainPatch111:()=>({a:17,b:17,c:17,d:17,gy:16}),solidAt:()=>false});
vm.runInContext(physics.slice(physics.indexOf('const WALK111='),physics.indexOf('function terrainPatch111'))+
  physics.slice(physics.indexOf('function terrainPoint111'),physics.indexOf("if(typeof HH!=='undefined')HH.traversal")),game);
for(const sign of [1,-1]) {
  const p={x:sign===1?.5:8.5,z:20.5,onGround:true};
  p.y=height(p.x,p.z,.27)+.0001;
  for(let i=0;i<200;i++){
    game.moveBody(p,sign*.04,-.012,0,.27,1.7);
    assert.ok(!p.hitX && p.onGround && p.y>18);
  }
  assert.ok(Math.abs(p.x-(sign===1?8.5:.5))<.001);
}
console.log('PASS · moveBody, 400 steps, no snag or lost footing');

setProps([{x:1,z:20,y:17,tid:'barrel'}]);
assert.equal(height(1.5,20.5,.27),null);
const look=read('012-v82-the-look-pass-owner-2-november.js');
game.hash81=game.hash3;
vm.runInContext(look.slice(look.indexOf('const mix82'),look.indexOf('function blade82')),game);
for (const [name, build] of models) {
  const s=game.sink82('ib');
  build(s);
  assert.ok(s.V.length && s.V.every(Number.isFinite) && s.V.length%27===0);
  console.log('PASS · '+name+' · '+s.V.length/27+' triangles');
}

// Follow two actual island splines on a controlled valley section.
const island=read('009-level-up-v25-talk-life-sky-games-outlaws-decor.js');
vm.runInContext(island.slice(island.indexOf('const RIV='),island.indexOf('function worldShape',island.indexOf('const RIV='))),game);
const seen=new Set();
Object.assign(game,{
  running:true,P:{x:0,y:0,z:0},IN:{on:false},rvOn113:()=>true, IB:{ext:true}, SZ:320,
  RH113:{cave:null},frusSphere:()=>true,roadG:new Uint8Array(320*320),sunFrac:()=>1,
  WEB16:{F:{green:[.76]},ci:()=>0}, worldVer:0, S:{quality:1},
  terrainPoint111(x,z) {
    const [d,t]=game.riverDist(x,z);
    return 18+d-(2.6+t*2.4);
  },
  ib82Add(name,x,y,z,...values){
    assert.ok([x,y,z,...values].every(Number.isFinite));
    if(name==='riverRush16') assert.ok(y>17.95);
    seen.add(name);
  }
});
for(const seed of [905357006,136008427]){
  game.SEED=seed;
  seen.clear();
  const line=game.riverPts();
  for(let j=4;j<=37;j+=3) {
    [game.camEx,game.camEz]=line[j];
    for(let k=0;k<6;k++) game.scatterDraw82();
  }
  assert.ok(seen.has('riverRush16') && seen.has('riverCobble16'));
  const built=HH.riverBank16.built;
  game.scatterDraw82();
  assert.equal(HH.riverBank16.built,built);
  console.log('PASS · lower bank and idle cache',seed);
}
// Roots follow the real overhang, and the cave's light changes at that vertex.
const cave={mx:130,mz:140,dx:0,dz:1,fallS:-4,fallTop:30};
game.RH113.cave=cave;
game.camEx=130; game.camEz=135;
const face={rock:true,c:cave,nU:80,U:new Float32Array(480),vis:new Float32Array(80).fill(.63)};
game.SC112={parts:[face]};
for(let i=0;i<80;i++) face.U.set([i<40?127:130,19+i*.06,139.5,0,.1,-.98],6*i);
const hits=[];
game.ib82Add=(name,x,y,z,yaw,sx,sy,sz,r,g,b,sun)=>{if(name==='riverFern16')hits.push([x,y,z,sun])};
game.scatterDraw82();
assert.ok(hits.length && hits.every(([x,y,z,sun])=>x===127 && z===139.5 && Math.abs(sun-.63)<.001));
face.vis.fill(0);
hits.length=0;
game.scatterDraw82();
assert.ok(hits.length && hits.every(hit=>hit[3]===0));
console.log('PASS · wet headwall roots and cave shadow');

// Check the new models with the production mesh sink, including the
// returned light, stem contact, flight response and weather gating.
let tick; game.meshChunk=()=>({});
game.HH.on=(id,fn)=>{assert.equal(id,'tick:filter');tick=dt=>fn(null,dt)};
const oldModels=new Set(models.keys());
vm.runInContext(read('055zzzzzzzzw-river-life.js'),game);
for(const [name,build] of models){
  if(oldModels.has(name))continue;
  const s=game.sink82('ib');
  build(s);
  assert.ok(s.V.length && s.V.every(Number.isFinite) && s.V.length%27===0);
  const range=axis=>{
    const a=s.V.filter((_,i)=>i%9===axis);
    return Math.max(...a)-Math.min(...a);
  };
  if(name==='darter16')assert.ok(range(2)>=43 && range(2)<=48);
  if(name==='darterWings16')assert.ok(range(0)>=58 && range(0)<=66);
  console.log('PASS · '+name+' · '+s.V.length/27+' triangles');
}
let hour=12,wind=.38;
Object.assign(game,{SEED:905357006,camEy:20,gameHour:()=>hour,windNow:()=>wind,
  paused:false,WX:{r:0},RH113:{cave:null},terrainPoint111(x,z){
    const [d,t]=game.riverDist(x,z);return 18+d-(2.6+t*2.4);
  }});
const life=HH.riverLife16,calls=[];
game.ib82Add=(...args)=>{calls.push(args)};
for(let i=0;i<36;i++)game.scatterDraw82();
const perch=life.sites.find(p=>p.fly&&p.wood);
assert.ok(perch);
game.camEx=perch.x;game.camEz=perch.z;
function visible(){
  calls.length=0;
  game.scatterDraw82();
  return calls.some(c=>c[0]==='darter16');
}
assert.ok(visible());
const start=life.clock;
game.paused=true;tick(.1);assert.equal(life.clock,start);game.paused=false;
Object.assign(game.P,{x:perch.x,y:perch.y,z:perch.z});
for(let i=0;i<20;i++)tick(1/60);
assert.ok(perch.press>.9 && perch.escape>.8);
game.P.y-=10;
for(let i=0;i<180;i++)tick(1/60);
assert.ok(perch.press<.01 && perch.escape<.05);
game.WX.r=.68;assert.ok(!visible());game.WX.r=0;
hour=21;assert.ok(!visible());hour=14;
wind=1.32;assert.ok(!visible());wind=.15;
assert.ok(visible());
game.worldVer++;
game.terrainPoint111=()=>null;
for(let i=0;i<60;i++)game.scatterDraw82();
assert.ok(!visible());
console.log('PASS · perch, weather, foot contact, recovery, ground edits');

// Adjacent water quads follow the same curve with no open edge. The
// surface pool, sump and a distant water block keep their own geometry.
const tube=read('055zzr-caves.js');
game.CAVES16={spring:{x:145,z:138,y0:8,y1:17},river:{end:{x:121.1,z:119.6,f:4}}};
game.CH=16; game.u32=true;
vm.runInContext(tube.slice(tube.indexOf('function riverWaterSkin16'),tube.lastIndexOf('const make=meshChunk')).trim().slice(0,-1),game);
function testSheet(x,y,z,dx,dz,chunk){
  const r={WV:[],WI:[0,1,2,0,2,3]};
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]])r.WV.push(x+a*dx,y+b,z+a*dz,a,b,.3,0,1);
  game.riverWaterSkin16({cx:chunk,cz:Math.floor(z/16)},r);
  assert.ok(r.WV.every(Number.isFinite)&&r.WI.every(i=>i>=0&&i*8<r.WV.length));
  return r;
}
const l=testSheet(144,11,137,1,0,8),r=testSheet(144,11,137,0,1,9);
assert.equal(l.WI.length,150);
for(let i=4;i<40;i+=6)assert.deepEqual(l.WV.slice(i*8,i*8+3),r.WV.slice(i*8,i*8+3));
assert.equal(testSheet(144,17,137,1,0,9).WI.length,6);
assert.equal(testSheet(12,4,12,1,0,0).WI.length,6);
assert.equal(testSheet(125,6,123,1,0,7).WI.length,6);
console.log('PASS · spring continuity, sump and surface exclusion');

game.RH113.cave={x:131,z:139,mx:131.5,mz:139.5,dx:0,dz:1,g:18};
game.AIR=0;game.world={};
function doorway(id,x=131,top=23){
  const r={V:[],I:[0,1,2,0,2,3]};
  for(const [X,Y] of [[x,18.71],[x+1,19.04],[x+1,top],[x,top]])r.V.push(X,Y,139,0,0,0,0,0);
  game.world[game.IDX(131,20,139)]=id;
  game.riverDoor16({cx:8,cz:8},r);return r.I.length;
}
assert.equal(doorway(0),0);
assert.equal(doorway(1),6);
assert.equal(doorway(0,132),6);
assert.equal(doorway(0,131,19.71),6);
console.log('PASS · stretched rock over open centre removed, built surfaces kept');
