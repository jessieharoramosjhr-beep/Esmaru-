// Fallen trunks rest on the ground (055zzzzf, FALLEN16). Fake terrain, the module's real wrappers.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const SX=256,SZ=256,heights=new Int32Array(SX*SZ).fill(19);
let groundF=()=>20,samples=0;
const drawn=[],shadows=[];
const ctx={SX,SZ,terrainHeights:heights,Math,performance:{now:()=>0},worldVer:1,
  surfY:(x,z)=>{samples++;return groundF(x,z)},
  ib82Add:(name,x,y,z,yaw,sx,sy,sz)=>drawn.push({name,yaw,sx,sy,sz}),
  l116Add:(mesh,x,y,z,yaw,sx,sy,sz)=>shadows.push({mesh,yaw,sx,sy,sz})};
vm.runInNewContext(fs.readFileSync('source/main/055zzzzf-fallen-rest.js','utf8')+';this.FALLEN16=FALLEN16;',ctx);
const F=ctx.FALLEN16,TAU=Math.PI*2;
const dir=y=>[Math.cos(y),-Math.sin(y)]; // local +x in the world, as the instance shaders turn it
const ang=(a,b)=>{let d=((a-b)%TAU+TAU)%TAU;return Math.min(d,TAU-d)};
let id=0;
const log=(yaw,len=20.6,thick=2.5)=>{const x=100+(id%40)*3,z=100+Math.floor(id/40)*3;id++;F.M.clear();drawn.length=0;ctx.ib82Add('fall11L',x,20,z,yaw,len/5.5,thick,thick,.3,.2,.1,1,0);return{x,z,...drawn[0]}};

// 1. flat ground: as it fell
groundF=()=>20;
let r=log(1.1);
assert.equal(r.yaw,1.1,'flat ground keeps the fall direction');
assert.ok(Math.abs(r.sx-20.6/5.5)<1e-9,'flat ground keeps the whole trunk');

// 2. a slope that falls away along the fall direction, level across it: the trunk turns to lie along the contour
const y0=.3,[fx,fz]=dir(y0);
groundF=(x,z)=>20-Math.max(0,((x-r.x)*fx+(z-r.z)*fz))*.6; // ground drops 0.6 m per metre ahead of the stump
id=0;r=log(y0);
const along=Math.abs(Math.cos(r.yaw-y0));
assert.ok(along<.45,'on a falling slope the trunk turns toward the contour (cos to the fall line '+along.toFixed(2)+')');
assert.ok(Math.abs(r.sx-20.6/5.5)<1e-9,'and lies its whole length on the ground');

// 3. a narrow ridge: ground falls away 3 m from the stump in every direction
groundF=(x,z)=>{const d=Math.hypot(x-r.x,z-r.z);return d<3?20:20-(d-3)*2};
id=0;r=log(0);
const L=r.sx*5.5;
assert.ok(L>=1.5&&L<=6,'on a ridge only the part that rests is shown ('+L.toFixed(1)+' m of 20.6)');

// 4. a ditch 1 m deep and 3 m wide across the fall line, 6 m from the stump: bridged
const y4=2.0,[gx,gz]=dir(y4);
groundF=(x,z)=>{const a=(x-r.x)*gx+(z-r.z)*gz;return a>6&&a<9?19:20};
id=0;r=log(y4);
assert.equal(r.yaw,y4,'a trunk bridges a small ditch');
assert.ok(Math.abs(r.sx-20.6/5.5)<1e-9,'and keeps its length over it');

// 5. its shadow lies the same way
groundF=(x,z)=>20-Math.max(0,((x-200)*1+(z-200)*0))*.8;
F.M.clear();drawn.length=0;shadows.length=0;
ctx.ib82Add('fall11',200,20,200,0,3,2,2,.3,.2,.1,1,0);ctx.l116Add('fall11',200,20,200,0,3,2,2);
assert.equal(shadows[0].yaw,drawn[0].yaw,'shadow and trunk share a direction');
assert.equal(shadows[0].sx,drawn[0].sx,'and a length');
assert.ok(ang(drawn[0].yaw,0)>.3,'this one turned off the downhill line');

// 6. worked out once: the next frames read the map
samples=0;for(let i=0;i<30;i++)ctx.ib82Add('fall11',200,20,200,0,3,2,2,.3,.2,.1,1,0);
assert.equal(samples,0,'no ground samples once solved');
ctx.worldVer=2;ctx.ib82Add('fall11',200,20,200,0,3,2,2,.3,.2,.1,1,0);
assert.ok(samples>0,'a world edit solves it again');

// 7. other meshes pass through untouched
drawn.length=0;ctx.ib82Add('pine82L',200,20,200,.7,1,1,1,.3,.2,.1,1,0);
assert.equal(drawn[0].yaw,.7);assert.equal(drawn[0].sx,1);

console.log('PASS fallen trunks rest: flat kept, slope turned to the contour, ridge shortened, ditch bridged, shadow matches, solved once');
