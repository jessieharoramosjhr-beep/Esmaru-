// Use the island's actual pathfinder on a cliff with a walkable staircase beside it.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=name=>fs.readFileSync('source/main/'+name+'.js','utf8');
const core=read('000-start-hh-core-and-settings'),nav=read('002-props-furniture-services-workplaces');
const night=read('055zzzb-island-night');
const SX=10,SZ=10,SY=12,world=new Uint8Array(SX*SZ*SY);
const ctx={SX,SZ,SY,world,window:{},roadT:new Uint8Array(SX*SZ),roadG:new Uint8Array(SX*SZ),
  B:[{}, {solid:true}],BID:{},WATER:2,solidAt:(x,y,z)=>world[(y*SZ+z)*SX+x]===1};
vm.runInNewContext([
  core.match(/const IDX=.*$/m)[0],nav.match(/const idxXYZ=.*$/m)[0],
  nav.slice(nav.indexOf('function standOK('),nav.indexOf('const nearGoal=')),
  night.slice(night.indexOf('const dist='),night.indexOf('function begin('))
].join('\n'),ctx);
function stand(x,y,z){
  for(let h=0;h<y;h++)world[(h*SZ+z)*SX+x]=1;
  return {x:x+.5,y:y+.02,z:z+.5};
}
const bottom=stand(3,2,3),top=stand(4,5,3);
const descent=[top,bottom];
assert.equal(ctx.walkableLeg(descent),descent);
const climb=[bottom,top];
assert.equal(ctx.walkableLeg(climb),climb,'isolated destination retained');
const bySteps=[bottom,stand(3,3,4),stand(4,4,4),top];
const solved=ctx.walkableLeg(climb);
assert.deepEqual(Array.from(solved,p=>({...p})),bySteps);
assert.equal(ctx.walkableLeg(solved),solved);
console.log('PASS valid descent preserved, isolated fallback, reverse cliff routed up steps to original destination');

// Exercise the actual input and route tracking code at a sharp bend: neither
// the route nor a collision should produce unsolicited stick input.
const controls=night.slice(night.indexOf('      const right=dz(ax[2]'),night.indexOf('      // If forward movement cannot'));
const drive=vm.runInNewContext('(function tick(){'+controls+'})',Object.assign(ctx,{
  P:{x:1,y:2,z:2,yaw:.3,pitch:0,onGround:true},ax:[0,-.6,0,0],b:[],dt:1/30,
  inp:{},CB:{crouch:false},held:new Set(),drag:null,stop:'weaver',trail:{},
  route:[{x:1,y:2,z:2},{x:2,y:2,z:2},{x:2,y:3,z:1}],end:2,progress:0,furthest:0,stuck:0,
  STEP:{ax:1,az:2},dz:v=>v,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  lowStick16:()=>.7,updatePlayer(){}
}));
for(const trail of [{},{free:true},null]){
  ctx.trail=trail;
  for(const low of [false,true]){
    ctx.CB.crouch=low;
    for(let i=0;i<96;i++){
      drive();
      assert.equal(ctx.P.yaw,.3);assert.equal(ctx.inp.mx,0);
      assert.ok(ctx.inp.mz>0&&!ctx.inp.jump);
    }
    assert.ok(ctx.stuck>2.5);
    ctx.P.z-=.8;drive();assert.equal(ctx.stuck,0);
  }
}
ctx.ax=[-.7,-.5,.7,0];drive();
assert.ok(ctx.P.yaw<.3&&ctx.inp.mx<0);
ctx.ax=[0,0,0,0];ctx.drag={dx:-70,dy:0};drive();
assert.ok(Math.abs(ctx.P.yaw-.3)<1e-7&&ctx.inp.mx===0);
console.log('PASS manual heading, blocked prompt, walk, crouch, strafe, look and touch steering');

// The two paths via the ship lookout can double back over the same ground.
// The inward and outward cells are equally close even off the centre line.
const bend={x:251.5,y:26.02,z:108.5};
Object.assign(ctx,{drag:null,trail:{},progress:0,end:4,
  route:[{...bend,x:250.5},bend,{...bend,x:252.5},{...bend},{...bend,z:109.5}]});
Object.assign(ctx.P,{x:251.43,y:26.24,z:108.53});
for(let i=0;i<6;i++){
  drive();
  assert.equal(ctx.progress,3,'route must not reset to the inward branch');
  assert.equal(ctx.inp.mx,0);
  assert.equal(Math.abs(ctx.inp.mz),0);
}
ctx.P.z=109.4;drive();assert.equal(ctx.progress,4);
ctx.P.z=108.5;drive();assert.equal(ctx.progress,3,'real backtracking still works');
console.log('PASS doubled-back lookout, stationary heading and manual return');

// Use the production stick filter and per-device deadzone for a noisy pad.
// A held heading must stay exact while either stick wobbles inside its band.
const pad={connected:true,index:0};
Object.assign(ctx,{PAD:{idx:0},padListSafe:()=>[pad],controllerProfile71:()=>pad});
ctx.dz=vm.runInNewContext([
  read('011-phase-2c-v54-the-face-scan').match(/^function padDeadzone71.*$/m)[0],
  read('007-create-a-sim').match(/^const dz=\(v,d\).*$/m)[0],'dz'
].join('\n'),ctx);
for(const zone of [.08,.16,.28]){
  pad.deadzone=zone;
  for(const crouch of [true,false]){
    ctx.CB.crouch=crouch;
    const yaw=ctx.P.yaw;
    for(let i=0;i<180;i++){
      const offset=(i%2?1:-1)*(zone-.005);
      ctx.ax=[offset,-.65,-offset,0];drive();
      assert.equal(ctx.P.yaw,yaw);assert.equal(ctx.inp.mx,0);
      assert.ok(ctx.inp.mz>0&&!ctx.inp.jump);
    }
    ctx.ax=[zone+.05,-.65,-zone-.05,0];drive();
    assert.ok(ctx.inp.mx>0&&ctx.P.yaw>yaw,'intentional input outside the deadzone');
  }
}
console.log('PASS both sticks, three device deadzones, walking and crouching');
