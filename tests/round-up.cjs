// Oren's round-up (055zzzv) on a small synthetic hillside: a rock face to the north, a grazing slope below it.
// Walking round behind the goats pens them; sprinting at them splits them. Both replies set Oren's trust.
// Run: node tests/round-up.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const SX=96,SZ=96,SEA=7;
const groundY=(x,z)=>z<20?14:10;
const env={SX,SZ,SEA,groundY,standOK:(x,y,z)=>y===groundY(x,z)+1,waterAt:()=>false,Math,
  C117_BUILD:{},C117_POSE:{},mbEll(){},mbCyl(){},ents:[],P:{x:0,y:0,z:0,vx:0,vz:0,sprint:false},
  c117Gy:(x,z)=>groundY(Math.floor(x),Math.floor(z))+1,c117Yaw:(dx,dz)=>Math.atan2(-dx,-dz),c117TRS:()=>0,
  put:[],cast:[],Audio:function(){this.play=()=>null},campaignPerson70:()=>({}),memo:[],HH:{}};
env.c117Put=m=>env.put.push(m);env.c117Cast=(who,x,y,z,yaw,pose)=>env.cast.push([who,pose]);
env.remember68=(e,k,t,v)=>env.memo.push([k,v]);
env.faceTo=(e,dx,dz)=>{e.yaw=Math.atan2(-dx,-dz)};
env.spawnMob=(type,x,y,z)=>{const e={type,x,y,z,vx:0,vz:0,yaw:0,anim:0};env.ents.push(e);return e};
env.updateEnt=()=> 'world';
vm.runInNewContext(fs.readFileSync('source/main/055zzzv-round-up.js','utf8'),env);
const {HH,P,ents}=env,R=HH.roundUp16;
const dry=(x,z)=>{x=Math.floor(x);z=Math.floor(z);if(x<4||z<4||x>=SX-4||z>=SZ-4)return null;return {x:x+.5,y:groundY(x,z)+1.02,z:z+.5}};
const L={start:{x:40.5,y:11,z:62.5},fold:{x:80,z:80},spring:{x:10,z:90},aulinai:{x:5,z:5}};
assert.equal(env.updateEnt({lisuna16:1}),undefined,'the world step leaves Oren’s goats alone');
assert.equal(env.updateEnt({}),'world');

function run(kind,style){
  const p={flags:{},family:{},tod:.3,focus:50},leg={};let opts,done=0;
  const ctx={story:{prep16:p},scene:(t,w,x,m,c)=>{opts=c},island:{mix:{add:()=>({}),remove(){}}}};
  assert.equal(R.setup(ctx,p,L,'hunt16',()=>true,dry),undefined);
  const g=R.setup(ctx,p,L,'spring',()=>true,dry),menu=[];
  g.menu(menu,()=>{});
  const pick=menu.find(c=>c[0].includes('goats'));assert.ok(pick,'Plans offers the goats');pick[1]();
  const q=p.goats16;assert.equal(p.route,'goats');
  assert.ok(groundY(Math.floor(q.x+Math.sin(q.a+Math.PI)*1.6),Math.floor(q.z+Math.cos(q.a+Math.PI)*1.6))+1-Math.floor(q.y)>=2,'rock face behind the pen');
  Object.assign(P,{x:L.start.x,z:L.start.z});assert.equal(g.tick(.05,leg,true),undefined);assert.equal(leg.target,q);
  Object.assign(P,{x:q.x+Math.sin(q.a)*2,y:q.y,z:q.z+Math.cos(q.a)*2});
  assert.equal(g.tick(.05,leg,true),'oren');
  R.talk(ctx,g,fn=>fn({talk:()=>false}),()=>{},()=>done++);opts[0][1]();assert.equal(done,1);
  const herd=g.herd;assert.equal(herd.goats.length,4);assert.equal(ents.length,4);
  const ox=Math.sin(q.a),oz=Math.cos(q.a),sx=oz,sz=-ox;
  // Go round wide, then walk in behind whichever goat is furthest from the pen.
  const way=[{x:q.x+sx*9+ox*4,z:q.z+sz*9+oz*4},{x:q.x+sx*9+ox*19,z:q.z+sz*9+oz*19},{x:q.x+ox*19,z:q.z+oz*19}];
  let w=0,r,t=0;
  for(;t<240&&!(r=g.tick(.05,leg,false));t+=.05){
    let tx,tz,speed=style==='walk'?2.3:5.2;
    if(style==='run'){P.sprint=true;const c=leg.target;tx=c.x;tz=c.z}
    else if(w<way.length){tx=way[w].x;tz=way[w].z;if(Math.hypot(tx-P.x,tz-P.z)<.6)w++}
    else{
      let far=null,best=-1;for(const e of herd.goats)if(!e.h16){const s=Math.hypot(e.x-q.x,e.z-q.z);if(s>best){best=s;far=e}}
      const ux=(far.x-q.x)/best,uz=(far.z-q.z)/best;tx=far.x+ux*3.6;tz=far.z+uz*3.6;
    }
    const dx=tx-P.x,dz=tz-P.z,l=Math.hypot(dx,dz);
    if(l>.2){P.vx=dx/l*speed;P.vz=dz/l*speed;P.x+=P.vx*.05;P.z+=P.vz*.05}else P.vx=P.vz=0;
  }
  P.sprint=false;
  const tr=g.trace();
  assert.equal(r,'herded',JSON.stringify(tr));
  R.finish(ctx,g,fn=>fn({talk:()=>false}),()=>{},()=>done++);
  opts[kind?0:1][1]();opts[0][1]();assert.equal(done,2);
  assert.equal(p.family.oren,kind?1:-1);assert.equal(p.flags.herded,true);assert.equal(p.route,'');
  assert.equal(ents.length,0,'the goats leave with the round-up');
  assert.equal(R.setup(ctx,p,L,'spring',()=>true,dry),undefined,'one round-up a day');
  return {t:+t.toFixed(1),...tr,goats:undefined};
}
const calm=run(true,'walk');
console.log('walked',JSON.stringify(calm));
assert.ok(calm.penned>=3,'walking behind them pens the herd');assert.equal(calm.scatter,0);
const rush=run(false,'run');
console.log('sprinted',JSON.stringify(rush));
assert.ok(rush.scatter>=2,'sprinting at them splits them');assert.ok(rush.penned<calm.penned||rush.lost>0);
assert.deepEqual(env.memo.map(m=>m[1]),[1,-1]);
console.log('PASS pen under the rock, Oren as the wing, walked herd penned, sprint scatters, both replies, goats removed');
