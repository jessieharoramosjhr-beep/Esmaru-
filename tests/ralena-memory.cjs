// Silent and paused clocks, wardrobe provenance, continuity across all 15 camera
// setups. PART=memory in lisuna-cinema-play.cjs runs the actual audio and pad.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const SX=96,SZ=96,SEA=18,wet=new Uint8Array(SX*SZ),callbacks=new Map();
for(let z=0;z<32;z++)for(let x=0;x<SX;x++)wet[x+z*SX]=1;
const mum={uid:35,frame:.3,hair:{col:2},skinRGB:[.51,.3,.21],out:{everyday:{}}};
const ctx={clearTimeout,SX,SZ,SEA,HH:{shore18:{oceanMap:()=>wet},encounterTakes:{face(){}}},
  C117_POSE:{lie(a){a.prone=true},kneel(a){a.kneeling=true}},
  C117:{cast:[],hid:[]},groundY:(x,z)=>z<32?SEA-2:SEA+1,
  c117Gy:(x,z)=>z<32?SEA-1:SEA+2,c117Dna:()=>({dna:mum,age:40}),
  c117Put(){},c117TRS(){},c117Light(){},c117Yaw:(x,z)=>Math.atan2(-x,-z),standOK:(x,y,z)=>z>=32,
  villagers:()=>[],seeded112:()=>()=>.5,castDNA112:(id,sex)=>({id,sex}),
  originalWearPlainOutfits:()=>({}),culEuroOut:(dna,plate)=>({plate:plate[0]}),
  turnedDNA:p=>p.dna,treeCanopies:[{x:61,z:32}],lisunaLensRoom:()=>2,
  lisunaGrowthBetween:()=>false,lawLOS:()=>true,lisunaTrunkBetween:()=>false,
  audioInit(){},clamp:(t,a,b)=>Math.max(a,Math.min(t,b)),S:{volume:0},
  Audio:class{play(){return Promise.resolve()}pause(){}},
  document:{hidden:false,addEventListener:(k,f)=>callbacks.set(k,f),removeEventListener:k=>callbacks.delete(k)}};
vm.runInNewContext(fs.readFileSync('source/main/055zzzl-ralena-memory.js','utf8'),ctx);
const {clips,create}=ctx.HH.ralenaMemory;
const folder='game/audio/voice/ralena-ptsd/';
assert.equal(clips.length,7);
for(const [key,duration,,lines] of clips){
  assert.ok(fs.statSync(folder+key+'.mp3').size>10000);
  assert.ok(lines.every(([t,line],i)=>line&&t<duration&&(!i||t>lines[i-1][0])));
}
const stage={site:{land:{x:60,z:40},sea:[0,-1]},mix:{add:()=>({})}};
const before=JSON.stringify(mum),m=create(stage),shots=new Set(),actors=new Set();
const camera=(x,y,z,q)=>assert.ok([x,y,z,q.x,q.y,q.z].every(Number.isFinite));
m.begin();
ctx.document.hidden=true;callbacks.get('visibilitychange')();m.step(4);assert.equal(m.trace().clock,0);
ctx.document.hidden=false;callbacks.get('visibilitychange')();
let elapsed=0;
while(m.active&&elapsed<92){
  ctx.C117.cast.length=0;
  const light=m.frame({camera});
  assert.ok(light.fog>.9&&light.marine16.far<=30);
  const {clock:t,shot}=m.trace();shots.add(shot);
  const cast=ctx.C117.cast;assert.equal(cast[0].who,'Ralena');
  assert.equal(cast[1].who,'Husband');
  assert.ok(cast[1].z>=32&&cast[1].z<38);
  if(t>33)assert.equal(cast.filter(p=>p.pale).length,5);
  for(const a of cast){
    actors.add(a.who);
    if(a.who==='Raider')assert.equal(a.dna.out.plate,'castilian');
    else assert.ok(a.dna.islandBorn115);
    if(a.pose){
      const b={T1:[0,0,0],P0:[0,0,0],H1:[0,0,0]};
      ctx.C117_POSE[a.pose](b,{legLen:.8},a.k);
      assert.ok([...b.T1,...b.P0,...b.H1].every(Number.isFinite));
      if(t>8&&a.who==='Husband')assert.ok(b.prone);
    }
  }
  m.step(.05);elapsed+=.05;
}
assert.equal(shots.size,17);assert.equal(actors.size,10);
assert.equal(m.trace().index,7);assert.ok(Math.abs(m.trace().clock-82.05)<.01);
m.close();assert.equal(callbacks.size,0);assert.equal(JSON.stringify(mum),before);
console.log('PASS silent or hidden scene, 17 shots, 10 actors, coastal footing, seven cues, family continuity');

for(const fought of [false,true]){
  const scene=create(stage),pad={axes:[0,-1]};
  scene.begin();scene.step(6);
  for(let i=0;i<1800&&scene.active;i++){
    if(!fought&&scene.trace().clock>=31)pad.axes[1]=0;
    scene.step(.05,pad);
  }
  scene.whisperAtTable();
  const view=scene.trace();
  assert.equal(view.index,7);assert.equal(scene.result,fought?'fought':'yielded');
  assert.equal(view.whisper,fought?'bitter':'guilty');
  assert.ok(view.stride>100&&view.beats>12&&view.efforts===1);
  assert.equal(view.released<0,fought);scene.close();
}
const cut=create(stage);cut.begin();cut.skip();assert.equal(cut.result,'skipped');assert.ok(!cut.active);cut.close();
console.log('PASS active and released effort, both whispers and skipping');
// A visible phone can suspend Web Audio when its output device changes.
// Captions continue on the same shot. Resume partway through the same take.
(async()=>{
  const offsets=[];
  ctx.S.volume=.65;
  ctx.master={};
  ctx.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
  ctx.AC={currentTime:20,state:'running',decodeAudioData:async()=>({duration:12.51}),
    createBufferSource:()=>({connect(){},disconnect(){},stop(){},start(at,offset){offsets.push(offset)}})};
  const scene=create(stage);
  scene.begin();
  await new Promise(resolve=>setImmediate(resolve));
  scene.step(6);
  assert.deepEqual(offsets,[0]);
  ctx.AC.currentTime+=1;
  scene.step(.02);
  assert.equal(scene.trace().clock,1);
  ctx.AC.state='suspended';
  scene.step(1.25);
  assert.equal(scene.trace().clock,2.25);
  assert.equal(scene.text,'No. No…');
  ctx.AC.state='running';
  scene.step(.01);
  assert.deepEqual(offsets,[0,2.25]);
  ctx.AC.currentTime+=.5;scene.step(.01);
  assert.equal(scene.trace().clock,2.75);
  scene.close();
  assert.equal(callbacks.size,0);
  console.log('PASS interrupted audio, continuous captions and resuming at the right offset');
})().catch(error=>{console.error(error);process.exitCode=1});
