// Run with node tests/sisters-wood.cjs. Pure story rules alongside the real renderer fixture.
// Linear walk and controllable occlusion stand in for island terrain, never the dialogue state.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync('source/main/055zzzm-sisters-wood.js','utf8');
const point=(x,z=0)=>({x,y:20,z}),hand=point(15),seat=point(15,1),watch=point(80);
const site={hand,seat,watch,source:point(2),tree:point(16,2),landing:point(77)};
function test(state){
  const held=new Set(),buttons=[],leg={},P={...point(14),vx:0,vz:0,yaw:-Math.PI/2};
  const story={wood:state||{site,refugePlan:{},encounterState:'DORMANT',memories:{},failures:0}};
  let saved,cover=false,hits=0;
  const women=[1,2].map(uid=>({v:{dna:{uid,out:{everyday:{}},hair:{}}}}));
  const HH={woodStage:()=>({cue(){},prompt(){},close(){},foot(){},warn(){},answer(){},tick(){},follow(){},clue(){},smack(){hits++},blade(){}}),
    two1125:{find:()=>women}};
  const CB={crouch:false};
  vm.runInNewContext(src,{HH,P,CB,treeCanopies:[],SX:128,document:{hidden:false},IDX:x=>x,idxXYZ:i=>[i,20,0],coll:()=>false,
    lawLOS:()=>!cover,lisunaTrunkBetween:()=>false,lisunaLensRoom:()=>cover?-1:2,
    clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),c117Yaw:(x,z)=>Math.atan2(-x,-z),
    remember68(){},society72:()=>({enslaved:{1:{two1125:'hesa'},2:{two1125:'tavi'}}}),
    findPath:(x,y,z,end,g)=>Array.from({length:g-x},(_,i)=>x+1+i)});
  const s=HH.sistersWood.start({story,checkpoint:()=>saved=JSON.parse(JSON.stringify(story.wood))},'spring');
  const step=(n=1)=>{for(let j=0;j<n;j++)s.tick(1/30,leg,buttons,held)};
  const until=(phase,line)=>{for(let j=0;j<5000;j++){
    const q=s.trace();if(q.phase===phase&&(line==null||line===q.line))return;step();
  }throw Error(JSON.stringify({phase,line,actual:s.trace()}))};
  const press=(key,n)=>{buttons[key]=true;step(n);buttons[key]=false;step()};
  const talk=()=>{until('AMBIENT',-1);press(3);until('ACTIVE',6)};
  return {CB,P,s,step,press,talk,until,w:story.wood,get saved(){return saved},get hits(){return hits},hide(){CB.crouch=cover=true},leg};
}
{
  const a=test();a.step();a.P.x=-12;a.step();assert.equal(a.saved.encounterState,'MISSED');assert.equal(test(a.saved).s,null);
  const b=test();b.talk();b.P.x=-12;b.step(70);assert.equal(b.w.encounterState,'ACTIVE');
  b.until('FLED_MISSED');assert.equal(test(b.saved).s,null);
  console.log('PASS walk past, sustained departure and permanent outcomes');
}
{
  const a=test();a.talk();a.until('WARNING');a.press(3);a.press(3);const loaded=test(a.saved);
  loaded.step(45);assert.equal(loaded.s.trace().hesa[0],hand.x);assert.equal(loaded.w.encounterState,'NAMES');assert.equal(loaded.leg.freeze,false);assert.equal(loaded.hits,0);
  a.step(65);assert.equal(a.hits,1);assert.equal(a.leg.freeze,false);
  assert.ok(a.saved.memories['1'].pulled&&a.saved.memories['2'].danger);
  a.hide();a.until('ARRIVAL',29);a.until('RESOLVED');assert.equal(a.saved.terminalReason,'witnessed');
  console.log('PASS one contact, safe reload, two memories and concealment');
}
for(const lethal of [false,true]){
  const a=test();a.talk();a.until('NAMES');assert.equal(a.hits,0);assert.ok(!a.w.heardNames);
  a.CB.crouch=true;a.until('ARRIVAL',37);assert.ok(a.saved.heardNames);a.press(7,24);a.until('CONFRONT');a.step(30);if(lethal)a.press(7);
  a.until('FAILED');assert.equal(a.w.defeat,lethal?'death':'capture');
  a.s.retry();assert.equal(test(a.saved).s.trace().phase,'NAMES');
  console.log('PASS crouch in sight, no grab, challenge, retry',a.w.defeat);
}
{
  const a=test();a.talk();a.until('ESCORT');a.P.x=9;a.P.vx=-1.5;a.step(65);
  assert.equal(a.w.encounterState,'ESCORT');assert.ok(!a.w.observedRoute);
  console.log('PASS retreating while watching the group is not following');
}
for(const route of ['lost','holding','spotted']){
  const a=test();a.talk();a.until('ESCORT');a.P.x=9;a.P.vx=1.5;
  a.until('FOLLOWING');
  if(route==='holding')for(let i=0;i<1800&&!a.w.terminalReason;i++){
    a.P.x=a.s.trace().hesa[0]-8;a.step();
  }
  if(route==='spotted'){a.P.x=a.s.trace().guard[0]+1;a.step(45)}
  a.until('RESOLVED');assert.equal(a.saved.terminalReason,route);
  assert.equal(!!a.saved.holding,route==='holding');
  console.log('PASS following',route);
}
