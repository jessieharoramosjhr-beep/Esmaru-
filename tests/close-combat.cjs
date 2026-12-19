// Exercise the real dodge, guard, start and resolve paths up to their contact decisions.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync('source/main/'+name+'.js','utf8');
const base=read('007-create-a-sim');
const cut=(a,b)=>base.slice(base.indexOf(a),base.indexOf(b,base.indexOf(a)+1));
const noop=()=>{},pulses=[];
const target={x:0,z:-1.2},other={x:1,z:-1};
let contact=target,time=5;
const P={x:0,z:0,yaw:0,stam:100},CB={lock:target,dodgeCd:0,side:1,breakT:0};
const w={P,CB,HH:{filter:(_,k)=>k},PAD:{on:true},S:{haptics:true},CBS:{swish:noop},cbMsg:noop,noiseHit:noop,
  rumble:(...a)=>pulses.push(a),cbClear111:()=>true,cbHostile:()=>true,cbFacing:()=>1,cbNow:()=>time,
  isCreative:()=>false,body106Recovering:()=>false,cbWeapon:()=>null,cbTarget:()=>contact,
  combatEv106:noop,kickKind112:()=>false,cbStartPre105:()=>false,skill:()=>0,WC:{fists:{cls:'fists',stam:5,wind:.2,rec:.24,reach:1.8}}};
vm.createContext(w);
const ground=read('039-sea-v119');
vm.runInContext(ground.slice(ground.indexOf('const GROUND16'),ground.indexOf('function br119PinCost')),w);
w.WC.kick={...w.WC.fists,stam:14};
vm.runInContext(cut('function cbDodge(','/* ---------- the bow')+
  cut('function cbDefend(','/* hits from the Pale')+cut('function cbStart(kind)','/* ---------- landing a hit')+
  cut('function cbResolve(sw)','const pf=cbProf(e);const b=e.brawl;ARENA104')+'}\n'+read('055zzzh-close-combat'),w);
function step(t,x=1,z=0,e=target){
  Object.assign(CB,{swing:null,rip:null,dodgeCd:0,dodge:null,breakT:0});P.stam=100;
  w.cbDodge(x,z);CB.dodge.t=t;
  assert.equal(w.cbDefend(e,7,'hit'),true);
  return !!CB.rip;
}
assert.equal(step(.28),false);
assert.equal(step(.07,0,1),false);
assert.equal(step(.12,1,0,other),false);
assert.equal(step(.12,-1),true);
assert.equal(pulses.length,1);assert.equal(CB.swing,null);
w.cbStart('punch');assert.equal(CB.swing.counterTarget,target);assert.equal(CB.swing.rip,true);
contact=other;w.cbResolve(CB.swing);assert.equal(CB._n,undefined);
assert.equal(step(.15),true);time+=1;w.cbStart('punch');assert.equal(CB.swing.rip,false);
contact=null;CB.swing=null;CB.dodge=null;CB.dodgeCd=0;
w.cbStart('heavy');CB.swing.t=CB.swing.wind;
w.cbResolve(CB.swing);assert.ok(CB.swing.overreach&&CB.breakT>.4);
P.stam=25;w.cbDodge(1,0);assert.ok(CB.swing);assert.equal(CB.dodge,null);
P.stam=50;w.cbDodge(1,0);assert.equal(P.stam,24);assert.equal(CB.swing,null);assert.ok(CB.breakT>0);
w.S.haptics=false;const n=pulses.length;assert.ok(step(.1));assert.equal(pulses.length,n);
console.log('PASS ordinary combat, timed sidestep, no cross-target riposte, miss recovery, emergency cost, Haptics off');
// Alternating press order survives recovery and is still bound to the first opponent.
Object.assign(CB,{swing:null,rip:null,block:false,dodge:null,breakT:0});contact=target;P.stam=100;
w.cbStart('punch');const first=CB.swing;
w.cbStart('kick');w.cbStart('punch');
assert.equal(first.taps.n,2);w.HH.closeCombat.follow(first);assert.equal(CB.swing,first);
first.hit=true;first.t=first.dur;w.HH.closeCombat.follow(first);
const second=CB.swing;assert.ok(second.kick);assert.equal(second.taps.n,1);
second.hit=true;second.t=second.dur;w.HH.closeCombat.follow(second);
assert.equal(CB.swing.kind,'punch');assert.equal(CB.swing.taps.n,0);
w.cbStart('punch');contact=other;CB.swing.hit=true;CB.swing.t=CB.swing.dur;
w.HH.closeCombat.follow(CB.swing);assert.equal(CB.swing.taps,null);
console.log('PASS punch, kick, punch cadence and cancellation on target change');
