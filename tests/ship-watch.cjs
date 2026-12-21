// Ship watch outcomes on the real activity step. The in-engine pad route is PART=watch.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const HH={},P={x:10,z:10,y:21,yaw:0,pitch:0,vx:0,vz:0},CB={crouch:false,eagle:0};
const site={land:{x:10,z:4},sea:[0,-1],ridge:{...P}};
let saves=0,los=true;
const CORE={f:48};
const world={HH,P,CB,CORE,SEA:17,lawLOS:()=>los,clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),c117Yaw:()=>0,
  eagleEye(){CORE.f-=15;CB.eagle=8},document:{body:{classList:{remove(){}}}}};
vm.runInNewContext(fs.readFileSync('source/main/055zzzq-ship-watch.js','utf8'),world);
const p={tod:.3,intel:{},flags:{},route:'watch'},keys=new Set(),leg={},b=[];
const watch=()=>HH.shipWatch16.start({island:{site}},p,()=>saves++);
let w=watch();
function step(t){for(let i=0;i<30*t;i++){const result=w.tick(1/30,leg,b,keys);if(result)return result}}
assert.equal(step(1.5),'seen');assert.equal(p.flags.watchFails,1);
CB.crouch=true;w=watch();b[10]=b[11]=true;los=false;step(1.5);assert.deepEqual(p.intel,{});
los=true;step(1.5);assert.equal(p.intel.boats,1);assert.ok(leg.deck16.far>45&&leg.lens16<1);
b[10]=b[11]=false;step(6);assert.equal(p.intel.men,2);
b[10]=b[11]=true;step(7);assert.ok(p.intel.weapons&&p.intel.watchChange);assert.ok(!p.intel.mateoBerth);
w.stop();p.tod=.7;w=watch();CB.crouch=false;step(2);
assert.ok(p.intel.mateoBerth);assert.equal(p.route,'');assert.equal(saves,6);assert.equal(CORE.f,48);assert.equal(p.focus,55);
console.log('PASS skyline, crouch, occlusion, daytime counts, watch change, night berth and checkpoints');
