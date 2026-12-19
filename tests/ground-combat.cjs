// Run the island tackle and ground code at a fixed step with only the world boundary stubbed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('source/main/039-sea-v119.js','utf8');
const noop=()=>{},P={onGround:true,x:0,y:0,z:0,yaw:0,vx:0,vz:-6,stam:100};
let clear=true,blows=0;
const e={type:'husk',x:0,y:0,z:-1,hostile:true,hp:25},BR119={tk:null,gnd:null,stickMag:0,shake:0};
const w={P,ents:[e],BR119,CB:{},FIGHT106:{},CBS:{swish:noop,blunt:noop,grunt:noop,punch(){blows++}},
  cbWeapon:()=>null,cbHostile:x=>x.hostile,cbTarget:()=>e,cbClear111:()=>clear,cbReact:noop,skill:()=>0,
  br119Adult:x=>x.v?.age>=18,moveBody:(p,x,y,z)=>{p.x+=x;p.z+=z},cbKick:noop,isCreative:()=>false,VB:{},
  HH:{closeCombat:{pulse:noop}},addXP:noop,br119Now:()=>1,combatDiff104:()=>'normal',PAD:{},buzz:noop};
vm.createContext(w);
vm.runInContext(src.slice(src.indexOf('const GROUND16'),src.indexOf('/* the press itself:')),w);
const step=n=>{for(let i=0;i<n;i++){w.br119TackleTick(1/60);w.br119GroundTick(1/60)}};
function setup(){
  Object.assign(P,{x:0,z:0,stam:100});Object.assign(e,{knT:0,stunT:0,hp:25,hidden:false});BR119.tk=BR119.gnd=null;
}
function mount(){
  setup();assert.ok(w.br119TryTackle(false));assert.equal(P.stam,68);step(56);
  assert.equal(BR119.tk.ph,'mount');assert.ok(P.stam<64);
}
clear=false;assert.equal(w.br119TackleTarget(),null);clear=true;
e.type='villager';e.v={age:12};assert.equal(w.br119TackleTarget(),null);
e.v.age=29;assert.equal(w.br119TackleTarget(),e);
e.type='husk';e.hostile=false;assert.equal(w.br119TackleTarget(),null);e.hostile=true;
P.stam=31;assert.equal(w.br119TackleTarget(),null);
mount();w.br119MountPunch();step(12);w.br119MountPunch();step(13);
assert.equal(blows,1);assert.ok(P.stam<48);step(65);assert.equal(BR119.tk.ph,'rise');
step(60);assert.equal(BR119.tk,null);
mount();BR119.tk.wantUp=true;step(48);assert.equal(BR119.tk,null);assert.equal(blows,1);
mount();BR119.tk.wantUp=BR119.tk.kick=true;step(48);assert.equal(BR119.gnd.kick,true);
step(35);assert.ok(BR119.gnd.hit);step(20);assert.equal(BR119.gnd,null);
setup();e.knT=2;assert.ok(w.br119TryGround(false));assert.equal(BR119.gnd.kick,false);
const before=e._beat119.v;assert.equal(before,26);clear=false;step(42);assert.equal(e._beat119.v,before);clear=true;
mount();e.hidden=true;step(56);assert.equal(BR119.tk,null);
console.log('PASS tackle eligibility, hostile Pale, pin drain, punch contact, stand, kick, blocked hit, despawn');
setup();assert.ok(w.br119TryTackle(true));assert.ok(BR119.tk.sweep);
step(55);const prior=blows;
w.br119Press(BR119.tk,false);step(5);
for(let i=0;i<2;i++)w.br119Press(BR119.tk,false);
step(65);assert.equal(blows-prior,3,'three presses, three contacts');
mount();w.br119Press(BR119.tk,true);step(32);
assert.equal(BR119.tk.ph,'rise');w.br119Press(BR119.tk,true);step(30);
assert.ok(BR119.gnd?.kick);step(20);assert.ok(BR119.gnd?.quick&&BR119.gnd.kick);
step(38);assert.equal(BR119.gnd,null);
console.log('PASS low reap, three distinct punches and fast second kick');
// Exercise the exact physical press and release paths, before the logical pad remap.
const pad=fs.readFileSync('source/main/055zzz1-body-controls.js','utf8');
const sample=pad.slice(pad.indexOf('    const ground=BR119.tk'),pad.indexOf('    /* LT: left hand'));
Object.assign(w,{raw:[],prev:[],T:{x:-1,rt:-1},L:[],ACT:{},gp:{},carrying:()=>false,torchLit:()=>false,
  F:true,t:1,long:()=>false,pr:i=>w.raw[i]&&!w.prev[i],rl:i=>!w.raw[i]&&w.prev[i]});
vm.runInContext('function padFrame(){'+sample+'}',w);
function frame(id=-1){
  w.prev=w.raw;w.raw=[];w.raw[id]=true;w.L=[];w.padFrame();
  assert.ok(!w.L[0]&&!w.L[2],'no double fire on release');
}
setup();P.sprint=true;frame(7);
assert.equal(BR119.tk.ph,'lunge','running RT starts before release');frame(7);frame();
step(56);const initial=blows;
for(let i=0;i<12;i++){frame(7);step(1)}
frame();step(24);assert.equal(blows-initial,1,'holding gives just one hit');
frame(7);frame();frame(7);frame();step(50);
assert.equal(blows-initial,3,'one contact per separated press');
setup();frame(2);assert.ok(BR119.tk.sweep);frame();
console.log('PASS physical run + RT, no hold repeat, two more presses, run + X');
