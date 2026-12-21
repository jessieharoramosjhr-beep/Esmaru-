const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const HH={},P={x:0,z:0,y:10},S118={voice:{}},treeCanopies=[{x:0,z:0,y:9}];
const hits=[],memories=[],w={HH,P,S118,treeCanopies,dayCount:3,C117_BUILD:{},S118_KIN:{1:[{id:'kin:elin',to:'orig.amara-vale',lines:['Amara.']}]},
  document:{hidden:false},s118E:()=>({}),remember68:(e,key)=>memories.push(key),c117Yaw:()=>0};
vm.runInNewContext(fs.readFileSync('source/main/055zzzs-valley-voices.js','utf8'),w);
let panel,direction,returns=0;
const ctx={story:{},island:{ravine:[{x:0,z:0}],observeScene(){},mix:{hit(q,answer){hits.push(!!answer)}}},
  scene(...args){panel=args},el:()=>({}),direct:d=>direction=d};
const L={start:{x:50,z:50},dara:{x:15,z:15,y:10},aulinai:{x:33,z:35}};
function setup(){
  const p={tod:.7,flags:{},family:{}};
  return [p,HH.valley16.start(ctx,p,L,'night16',(x,z)=>({x,y:10,z}),()=>true)];
}
function choose(i=0){panel[4][i][1]()}
const args=[()=>{},()=>{},()=>returns++];
const [p,v]=setup();
assert.equal(v.tick({},true),'bark16');
v.bark(...args);choose();w.document.hidden=true;direction.tick(15);assert.equal(hits.length,0);
w.document.hidden=false;while(direction)direction.tick(.05);
assert.deepEqual(hits,[false,false,true,true]);choose();assert.equal(returns,1);
assert.equal(v.tick({},true),undefined);
Object.assign(P,L.dara);
assert.equal(v.tick({},true),'door16');v.door(...args);choose();
while(direction)direction.tick(.05);choose();
assert.equal(p.family.amara,1);assert.deepEqual(memories,['valleyName16']);
assert.equal(v.away(),false);assert.ok(!S118.voice['kin:elin']);
const [hide,other]=setup();other.door(...args);choose(1);choose();
HH.valley16.remember({prep16:hide});assert.ok(!S118.voice['kin:elin']);
HH.valley16.remember({prep16:p});assert.equal(S118.voice['kin:elin'].by,'orig.amara-vale');
assert.equal(S118.voice['kin:elin'].quiet,3);
assert.ok(!ctx.story.strand);
console.log('PASS two knocks, answer in the dark, private name, hiding and deferred household memory');
