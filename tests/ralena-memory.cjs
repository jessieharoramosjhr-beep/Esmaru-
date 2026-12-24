// Silent and paused clocks, wardrobe provenance, continuity across all 15 camera
// setups. PART=memory in lisuna-cinema-play.cjs runs the actual audio and pad.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const SX=96,SZ=96,SEA=18,wet=new Uint8Array(SX*SZ),callbacks=new Map();
for(let z=0;z<32;z++)for(let x=0;x<SX;x++)wet[x+z*SX]=1;
const mum={uid:35,frame:.3,hair:{col:2},skinRGB:[.51,.3,.21],out:{everyday:{}}};
const hooks={};
const ctx={clearTimeout,SX,SZ,SEA,performance,HH:{shore18:{oceanMap:()=>wet},encounterTakes:{face(){}},on(name,fn,opt){(hooks[name]=hooks[name]||[]).push({fn,order:opt.order,id:opt.id})}},
  C117_POSE:{lie(a){a.prone=true},kneel(a){a.kneeling=true},shove16(){}},
  C117:{cast:[],hid:[],LB:{sheer:()=>.5,pt:(u,v,side)=>[.92*side,.5,3.1-6.2*u]}},W117:()=>SEA+.88,mM:a=>a,mT(){},mRy(){},mRz(){},
  c117Pt:(M,p)=>[M.x,M.y+p[1],M.z],groundY:(x,z)=>z<32?SEA-2:SEA+1,
  c117Gy:(x,z)=>z<32?SEA-1:SEA+2,c117Dna:()=>({dna:mum,age:40}),
  c117Put(){},c117TRS:(x,y,z,yaw)=>({x,y,z,yaw}),c117Light(){},c117Yaw:(x,z)=>Math.atan2(-x,-z),standOK:(x,y,z)=>z>=32,
  villagers:()=>[],seeded112:()=>()=>.5,castDNA112:(id,sex)=>({id,sex}),
  originalWearPlainOutfits:()=>({}),culEuroOut:(dna,plate)=>({plate:plate[0]}),
  turnedDNA:p=>p.dna,treeCanopies:[{x:61,z:32}],lisunaLensRoom:()=>2,
  lisunaGrowthBetween:()=>false,lawLOS:()=>true,lisunaTrunkBetween:()=>false,
  audioInit(){},clamp:(t,a,b)=>Math.max(a,Math.min(t,b)),S:{volume:0},
  Audio:class{play(){return Promise.resolve()}pause(){}},
  document:{hidden:false,addEventListener:(k,f)=>callbacks.set(k,f),removeEventListener:k=>callbacks.delete(k),
    body:{appendChild(e){overlays.add(e)}},createElement:()=>({style:{},remove(){overlays.delete(this)}})}};
const overlays=new Set();
vm.runInNewContext(fs.readFileSync('source/main/055zzzl-ralena-memory.js','utf8'),ctx);
const {clips,create}=ctx.HH.ralenaMemory;
// Ralena's body (Jessie, 22 Dec: "improve animations for Ralena too"): the layer from the research, run through the same
// hooks the game runs. Freeze, the startle on its delays, a breath before each line, an 8-12 Hz tremor, sobbing, no snaps.
{
  const B=ctx.HH.ralenaMemory.body,st=B.state,P=ctx.C117_POSE,D={legLen:.8};
  const hs=(hooks['poseBones:pose']||[]).sort((p,q)=>p.order-q.order);
  assert.deepEqual(hs.map(h=>h.id),['claudeA-ralena16-snap','claudeA-ralena16-body'],'two hooks: snapshot before the poses (8990), body after (9100)');
  const dn={uid:991700},gait=()=>({la:.1,lf:.4,lz:0,ra:-.1,rf:.4,rz:0,T1:[-.05,0,0],H1:[.02,0,0],P0:[.8,0,0]});
  // one frame as the game draws it: the gait, the snapshot hook, the actor's pose (order 9000), the body hook
  const frame=(t,pose,base)=>{const A=base||gait();st.t=t;st.at=performance.now();st.prelude=false;st.stride=t*7;
    hs[0].fn(A,D,dn);if(pose)P[pose](A,D,t);hs[1].fn(A,D,dn);return A;};
  const poseAt=t=>t<11.65?'witness16':t<24.4?null:'wrench16';
  // freeze: nothing moves between "Avela?" and "No. No..."
  let lo=9,hi=-9;for(let t=1;t<1.9;t+=.02){const A=frame(t,'witness16');lo=Math.min(lo,A.T1[0]);hi=Math.max(hi,A.T1[0])}
  assert.ok(hi-lo<.004,'frozen: the chest stays still '+(hi-lo).toFixed(4));
  // the startle: the head ducks within a quarter second of the blade
  const before=frame(3.7,'witness16').H1[0];let duck=0,duckAt=0;
  for(let t=3.7;t<4.4;t+=.01){const d=before-frame(t,'witness16').H1[0];if(d>duck){duck=d;duckAt=t}}
  assert.ok(duck>.15&&duckAt>3.85&&duckAt<4.05,'she flinches at the blade: '+duck.toFixed(3)+' at '+duckAt.toFixed(2));
  // breath: in before "Avela!" (4.92), out through it
  assert.ok(B.lungs(4.9)>.9&&B.lungs(4.5)<.6&&B.lungs(6.4)<.4,'a gasp before the line, let out through it');
  // tremor: 8-12 Hz in her elbows after the blade
  let cross=0,prev=0;const base=frame(7,'witness16').lf;
  for(let t=7;t<8;t+=.002){const v=frame(t,'witness16').lf-base,sg=Math.sign(v);if(prev&&sg&&sg!==prev)cross++;if(sg)prev=sg}
  assert.ok(cross/2>=7&&cross/2<=13,'her hands shake at '+(cross/2)+' Hz');
  // her reaching arm shakes while they hold her
  let lo2=9,hi2=-9,c2=0,p2=0;const b2=frame(45,'wrench16').lf;
  for(let t=45;t<46;t+=.002){const v=frame(t,'wrench16').lf;lo2=Math.min(lo2,v);hi2=Math.max(hi2,v);const sg=Math.sign(v-b2);if(p2&&sg&&sg!==p2)c2++;if(sg)p2=sg}
  assert.ok(hi2-lo2>.03,'her reaching hand shakes: '+(hi2-lo2).toFixed(3));
  // sobbing: catches of breath on her last line
  let peaks=0,last=0,rise=false;for(let t=80.58;t<81.3;t+=.005){const v=frame(t,'wrench16').T1[0];if(v<last&&rise)peaks++;rise=v>last;last=v}
  assert.ok(peaks>=3,'she sobs: '+peaks+' catches of breath');
  // no snaps across the pose changes: the run starts at 11.65 s, they take hold at 24.4 s
  let worst=0;for(const edge of [11.65,24.4]){let A0=null;for(let t=edge-.2;t<edge+.6;t+=1/60){const A=frame(t,poseAt(t));
    if(A0)worst=Math.max(worst,Math.abs(A.la-A0.la),Math.abs(A.ra-A0.ra),Math.abs(A.lf-A0.lf),Math.abs(A.rf-A0.rf),Math.abs(A.T1[0]-A0.T1[0]));A0={la:A.la,ra:A.ra,lf:A.lf,rf:A.rf,T1:[A.T1[0]]}}}
  assert.ok(worst<.09,'no snap between poses: largest change in a frame '+worst.toFixed(3));
  // the canoe prelude is not hers to haunt
  st.prelude=true;const calm=gait();hs[1].fn(calm,D,dn);assert.deepEqual(calm.H1,[.02,0,0]);st.prelude=false;
  // Her mouth from her recording: a test line, silence for 1 s, then 2 s of a voice at 4 syllables a second.
  {
    const M=ctx.HH.ralenaMemory.mouth,sr=8000,x=new Float32Array(sr*3.5);
    for(let i=sr;i<sr*3;i++){const u=i/sr;x[i]=Math.sin(2*Math.PI*180*u)*.5*(1-Math.cos(2*Math.PI*4*(u-1)))*.5}
    const env=M.envelope({sampleRate:sr,length:x.length,getChannelData:()=>x});
    assert.ok(env&&Math.abs(env.length-210)<=1,'one value per 1/60 s: '+(env&&env.length));
    assert.equal(M.jaw(null,1),-1,'no track: the old wobble stays');
    assert.ok(M.jaw(env,.5)===0,'closed in the silence');
    // the face eases toward the target at 7 a second; follow it at 60 fps and compare with the loudness itself
    let c=0,c0=0,sum=0,sum0=0,peak=0,peak0=0,opened=-1;
    for(let t=0;t<3.4;t+=1/60){const k=Math.min(1,7/60),T=M.jaw(env,t);c+=(T-c)*k;
      const plain=env[Math.min(env.length-1,Math.max(0,Math.round((t+M.lead)*60)))];c0+=(plain-c0)*k;
      if(opened<0&&c>.05)opened=t;
      if(t>1.5&&t<2.9){const truth=env[Math.round((t+1/60+M.lead)*60)];/* after this step the jaw stands one frame on */sum+=Math.abs(c-truth);sum0+=Math.abs(c0-truth);peak=Math.max(peak,c);peak0=Math.max(peak0,c0)}}
    assert.ok(opened>.85&&opened<1.02,'the mouth opens just before the voice: '+opened.toFixed(3));
    assert.ok(sum<sum0*.35,'the eased jaw lands on the loudness: error '+sum.toFixed(2)+' against '+sum0.toFixed(2)+' uncorrected');
    if(process.env.DIAG)console.log('mouth',peak,peak0,sum,sum0,Math.max(...env));
    assert.ok(peak>.85&&peak0<peak,'syllables stay full: '+peak.toFixed(2)+' (uncorrected '+peak0.toFixed(2)+')');
    console.log('PASS Ralena\'s mouth: opens '+((1-opened)*1000).toFixed(0)+' ms before her voice, follows each syllable (error '+sum.toFixed(2)+' vs '+sum0.toFixed(2)+')');
  }
  console.log('PASS Ralena\'s body: frozen, flinches at '+duckAt.toFixed(2)+' s, breathes with her lines, hands shake at '+(cross/2)+' Hz, '+peaks+' sobs, no snap ('+worst.toFixed(3)+')');
}
const folder='game/audio/voice/ralena-ptsd/';
assert.equal(clips.length,7);
for(const [key,duration,,lines] of clips){
  assert.ok(fs.statSync(folder+key+'.mp3').size>10000);
  assert.ok(lines.every(([t,line],i)=>line&&t<duration&&(!i||t>lines[i-1][0])));
}
const stage={site:{land:{x:60,z:40},sea:[0,-1]},mix:{add:()=>({})}};
const before=JSON.stringify(mum),m=create(stage),shots=new Set(),actors=new Set();
const cam={x:0,y:0,z:0};
const camera=(x,y,z,q)=>{assert.ok([x,y,z,q.x,q.y,q.z].every(Number.isFinite));cam.x=x;cam.y=y;cam.z=z};
let preludeFrames=0;const props=new Set();ctx.c117Put=m=>{props.add(m)};
m.begin();
ctx.document.hidden=true;callbacks.get('visibilitychange')();m.step(4);assert.equal(m.trace().clock,0);
ctx.document.hidden=false;callbacks.get('visibilitychange')();
let elapsed=0;const seen=[],edgesSeen=new Set();
// Feet follow the ground (Jessie, 22 Dec: "they're sliding"): nobody's gait moves while they stand, and nobody's gait
// runs further than the ground they covered (2.6 rad of cycle per metre here, the rig's fallback stride).
const rowing=[],rowed={x:0,z:0};
const gaitWas=new Map();let gaitChecks=0,maxRalenaStep=0,ralenaWas=null;
while(m.active&&elapsed<92){
  ctx.C117.cast.length=0;props.clear();
  const light=m.frame({camera});
  assert.ok(light.fog>.9&&light.marine16.far<=30);
  // One night from the first frame to the last: the warm opening is lamplight, not afternoon sun.
  assert.equal(light.tod,.745,'the same night at '+m.trace().clock+' (prelude '+m.trace().prelude+')');
  if(m.trace().prelude>0)preludeFrames++;
  // The canoe and the lamp stay where they were left; nothing vanishes after the opening.
  assert.ok(props.has('canoe18')&&props.has('bowl16')&&props.has('glow'),'canoe and lamp in every frame');
  const {clock:t,shot,flash,edge,edgeBase}=m.trace();shots.add(shot);edgesSeen.add(flash==='blade'?edge:edgeBase);
  if(flash&&seen.at(-1)?.[0]!==flash)seen.push([flash,t]);
  if(flash==='blade')assert.ok(ctx.C117.cast.some(p=>p.who==='Raider'&&p.held),'the steel is back in the blade cut');
  // He never blinks out: from the blade to her last look he is there in every frame.
  const raider=ctx.C117.cast.find(p=>p.who==='Raider');
  if(t>=2.65&&!flash){if(t<73.2)assert.ok(raider,'he is still there at '+t.toFixed(2)+' s');else assert.ok(!raider,'nobody rows through the way back to the supper')}
  // Jessie, 24 Dec: "You should be able to see the man who killed avela rowing away as the pale ones come".
  if(t>0&&t<73.2&&!flash)assert.ok(props.has('longboat'),'his boat lies off the strand from the start, at '+t);
  if(raider&&raider.pose==='oars16'){
    const father=ctx.C117.cast.find(p=>p.who==='Husband'),away=Math.hypot(raider.x-father.x,raider.z-father.z);
    assert.ok(!raider.held,'the steel is put away');assert.ok(props.has('oar')&&props.has('lantern'));
    assert.ok(raider.z<32,'he is on the water');rowing.push([t,away,ctx.C117.cast.filter(p=>p.pale).length]);
    // He sits with his back to where he is going, so he looks at the strand he leaves.
    if(rowing.length>1&&t>20)assert.ok(-Math.sin(raider.yaw)*(raider.x-rowed.x)-Math.cos(raider.yaw)*(raider.z-rowed.z)<=1e-6,'he faces the stern');
    rowed.x=raider.x;rowed.z=raider.z;
  }
  if(shot==='oars')assert.ok(raider&&raider.pose==='oars16'&&ctx.C117.cast.filter(p=>p.pale).length===5&&Math.hypot(raider.x-cam.x,raider.z-cam.z)<22,'the shot has him, near enough to see, and the Pale');
  assert.equal(m.present,flash==='present');
  const cast=ctx.C117.cast;assert.equal(cast[0].who,'Ralena');
  for(const a of cast){
    const w=gaitWas.get(a);
    if(w&&t>w.t){
      const d=Math.hypot(a.x-w.x,a.z-w.z),da=Math.abs(a.anim-w.anim);
      if(d<1e-6)assert.ok(da<1e-9,a.who+' treads on the spot at '+t.toFixed(2));
      else if(d<1.2){assert.ok(da<=d*2.6*1.05+.02,a.who+' slides: '+da.toFixed(3)+' rad over '+d.toFixed(3)+' m at '+t.toFixed(2));gaitChecks++}
    }
    gaitWas.set(a,{x:a.x,z:a.z,anim:a.anim,t});
  }
  if(t>=11.65&&t<69&&!flash){if(ralenaWas)maxRalenaStep=Math.max(maxRalenaStep,Math.hypot(cast[0].x-ralenaWas.x,cast[0].z-ralenaWas.z));ralenaWas={x:cast[0].x,z:cast[0].z}}
  else ralenaWas=null;
  assert.equal(cast[1].who,'Husband');
  assert.ok(cast[1].z>=32&&cast[1].z<38);
  if(t>33&&flash!=='blade')assert.equal(cast.filter(p=>p.pale).length,5);
  if(flash==='blade')assert.equal(cast.filter(p=>p.pale).length,0,'nobody else in the hotspot');
  for(const a of cast){
    actors.add(a.who);
    if(a.who==='Raider')assert.equal(a.dna.out.plate,'castilian');
    else assert.ok(a.dna.islandBorn115);
    if(a.pose){
      const b={T1:[0,0,0],P0:[0,0,0],H1:[0,0,0]};
      ctx.C117_POSE[a.pose](b,{legLen:.8},a.k);
      assert.ok([...b.T1,...b.P0,...b.H1].every(Number.isFinite));
      if(a.k>8&&a.who==='Husband')assert.ok(b.prone);
    }
  }
  m.step(.05);elapsed+=.05;
}
assert.equal(shots.has('safe'),false,'she never let go, so no safe shot');assert.equal(shots.size,19);assert.ok(shots.has('freeze'),'her face while she freezes');assert.ok(shots.has('sand')&&shots.has('oars'),'the low shot on the sand, and him rowing away');
assert.ok(rowing.length>300&&rowing[0][0]<18&&rowing.at(-1)[0]>73,'he rows from '+rowing[0][0]+' to '+rowing.at(-1)[0]);assert.ok(rowing.at(-1)[1]>rowing[0][1]+40,'and gets away: '+rowing[0][1].toFixed(1)+' to '+rowing.at(-1)[1].toFixed(1)+' m');
assert.ok(rowing.filter(q=>q[2]===5).length>200,'while the Pale come');assert.equal(actors.size,10);
// Nobody pressed B, so she never let go: the blade comes back at 38.9 s, the present cuts in at 64.9 s.
assert.ok(preludeFrames>50,'the warm opening was played: '+preludeFrames);
assert.deepEqual(seen.map(f=>f[0]),['blade','present']);
assert.ok(Math.abs(seen[0][1]-38.9)<.06&&Math.abs(seen[1][1]-64.9)<.06,JSON.stringify(seen));
assert.equal(m.result,'fought','silence is not letting go');
assert.ok(gaitChecks>500,'gait checked '+gaitChecks);
assert.ok(maxRalenaStep<.08,'she never jumps: largest step '+maxRalenaStep.toFixed(3)+' m in 0.05 s');
assert.ok(m.trace().runDist>1.4&&m.trace().runDist<3,'without the stick she only stumbles on as they come: '+m.trace().runDist.toFixed(2));
assert.ok([0,.3,.48,.6,.78].every(v=>edgesSeen.has(v)),'edges darken with each cut: '+[...edgesSeen]);
assert.ok(Math.abs(m.trace().far-19.6)<1e-9,'the fog closed in');
assert.equal(overlays.size,0,'the edge overlay leaves with the memory');
assert.equal(m.trace().index,7);assert.ok(Math.abs(m.trace().clock-82.05)<.01);
m.close();assert.equal(callbacks.size,0);assert.equal(JSON.stringify(mum),before);
console.log('PASS silent or hidden scene, 19 shots (held on), 10 actors, coastal footing, seven cues, family continuity');

// The run is the stick; the struggle is A taps (about four a second). The choice from 29 s: B lets him go.
const rumbles=[];ctx.rumble=(strong,weak,ms)=>rumbles.push([strong,ms]);
for(const fought of [false,true]){
  const scene=create(stage),pad={axes:[0,-1],buttons:[{pressed:false},{pressed:false}]};
  scene.begin();scene.step(6);rumbles.length=0;let early=false;const back={surf:-1,insects:-1,clear:-1,muffled:false},pale=[];
  for(let i=0;i<1800&&scene.active;i++){
    const t=scene.trace().clock;
    pad.buttons[0].pressed=t>=25&&(fought||t<31)&&i%5<2;
    // B before the choice opens does nothing; at 31 s it lets him go.
    pad.buttons[1].pressed=!fought&&t>=26&&t<26.1;
    // At 31 s, one press of B on a step where the clock stands still: it must still count on the next step.
    if(!fought&&t>=31&&t<31.05){pad.buttons[1].pressed=true;scene.step(0,pad);pad.buttons[1].pressed=false}
    if(!fought&&t>=26.1&&t<27&&scene.trace().released>=0)early=true;
    if(t>=29.5&&t<30)assert.equal(scene.choosing,true,'the choice is open');
    // Surfacing: after she lets go (or at the last look) the surf comes back, then the insects, then clear voices.
    {const v=scene.trace(),from=fought?67.5:v.released;
      if(from>0&&t>from){if(back.surf<0&&v.surfVol>.05)back.surf=t;if(back.insects<0&&v.insects>.03)back.insects=t;
        if(!fought&&t<from+3&&v.hearing<=1000)back.muffled=true;if(!fought&&back.clear<0&&v.hearing>=20000&&t>from+1)back.clear=t}
      if(t>40&&t<40.05||t>64&&t<64.05||t>79&&t<79.05)pale.push([Math.round(t),v.drain]);}
    // The stick carries her: she covers ground from the first push, about 1.8 m/s at first, and never stands still.
    if(t>=13&&t<13.05)assert.ok(scene.trace().runV>1,'running at '+scene.trace().runV);
    if(t>=22.85&&t<22.9)assert.ok(scene.trace().runDist>8.8&&scene.trace().runV>.25,'she got near him and is still moving: '+scene.trace().runV.toFixed(2)+' m/s, '+scene.trace().runDist.toFixed(2));
    scene.step(.05,pad);
  }
  scene.whisperAtTable();
  const view=scene.trace();
  assert.equal(view.index,7);assert.equal(scene.result,fought?'fought':'yielded');
  assert.equal(view.whisper,fought?'bitter':'guilty');
  assert.ok(view.stride>20&&view.beats>12,'stride '+view.stride+' beats '+view.beats);
  assert.ok(view.runDist>9.2&&view.runDist<=9.28,'run '+view.runDist);
  assert.ok(fought?view.taps>150&&view.efforts>20:view.taps>=20&&view.taps<30,'taps '+view.taps+' efforts '+view.efforts);
  assert.equal(rumbles.filter(r=>r[0]===.62&&r[1]===150).length,view.taps,'every tap is felt in the hands');
  assert.ok(view.dolly>.9,'the strand stretched as she ran: '+view.dolly);
  if(!fought)assert.ok(!early&&view.released>=31&&view.released<31.2,'B lets him go, only once the choice is open: '+view.released);
  assert.equal(scene.choosing,false);
  assert.equal(view.level,3);
  assert.equal(view.released<0,fought);scene.close();
  assert.ok(back.surf>0&&back.insects>back.surf+1,(fought?'at the last look':'after she lets go')+' the surf comes back first, then the insects: '+back.surf.toFixed(1)+', '+back.insects.toFixed(1));
  if(!fought)assert.ok(back.muffled&&back.clear>back.insects,'the voices clear last: '+back.clear.toFixed(1));
  const d=Object.fromEntries(pale);
  assert.ok(fought?d[40]===1&&d[64]===1&&d[79]<=.45:d[40]<=.5&&d[79]<=.45,'the colour drains as she sags: '+JSON.stringify(d));
  if(fought)assert.equal(overlays.size,0,'edges and drain cleared');
  console.log('PASS surfacing ('+(fought?'fought':'let go')+'): surf '+back.surf.toFixed(1)+' s, insects '+back.insects.toFixed(1)+' s'+(fought?'':', voices clear '+back.clear.toFixed(1)+' s')+', colour '+JSON.stringify(d));
}
const cut=create(stage);cut.begin();cut.skip();assert.equal(cut.result,'skipped');assert.ok(!cut.active);cut.close();
console.log('PASS active and released effort, both whispers and skipping');
// A visible phone can suspend Web Audio when its output device changes.
// Captions continue on the same shot. Resume partway through the same take.
(async()=>{
  // The sound pass, on a recording audio graph: steps on shingle, an audible heartbeat, the blade twice, the
  // supper fire in and out, and the voices ducked while the blade cuts back in. She fights to the end here.
  {
    const started=[],gains=[];let scene=null;
    const gainNode=()=>{const n={gain:{value:1,setTargetAtTime(v){n.gain.value=v}},connect(){},disconnect(){}};gains.push(n);return n};
    Object.assign(ctx,{master:{},fetch:async u=>({ok:true,arrayBuffer:async()=>u}),
      AC:{currentTime:0,state:'running',sampleRate:8000,createGain:gainNode,
        createBuffer:(c,n)=>({name:'synthetic heart',duration:n/8000,getChannelData:()=>new Float32Array(n)}),
        decodeAudioData:async u=>({name:u,duration:99}),
        createBufferSource(){const node={playbackRate:{value:1},connect(){},disconnect(){},stop(){},
          start(at,off,len){started.push({name:node.buffer.name,off,len,t:scene.trace().clock,gain:gains.at(-1).gain.value})}};return node}}});
    ctx.S.volume=.65;
    const filters=[];
    ctx.AC.createBiquadFilter=()=>{const f={type:'',Q:{value:1},frequency:{value:20000,setTargetAtTime(v){f.frequency.value=v}},connect(){},disconnect(){}};filters.push(f);return f};
    scene=create(stage);const pad={axes:[0,-1],buttons:[{pressed:false}]};
    scene.begin();for(let k=0;k<5;k++)await new Promise(r=>setImmediate(r));
    let ducked=1,fireAt=0,dull=20000,clear=0,lensRush=[9,0],slow=[];
    for(let k=0;k<2400&&scene.active;k++){
      const t0=scene.trace().clock;pad.buttons[0].pressed=t0>=25&&k%5<2;
      ctx.AC.currentTime+=.05;scene.step(.05,pad);
      const v=scene.trace();
      if(v.index===5&&v.energy>.5)dull=Math.min(dull,filters[0].frequency.value);
      if(v.index===6)clear=filters[0].frequency.value;
      if(v.clock>18.7&&v.clock<22.8&&!v.flash){ctx.C117.cast.length=0;scene.frame({camera(){}});const L=scene.trace().lens;lensRush[0]=Math.min(lensRush[0],L);lensRush[1]=Math.max(lensRush[1],L)}
      if(v.flash==='blade'){ctx.C117.cast.length=0;scene.frame({camera(){}});slow.push(ctx.C117.cast.find(a=>a.who==='Husband').k)}
      if(v.flash==='blade')ducked=Math.min(ducked,gains[0].gain.value);
      if(v.clock>80&&!fireAt)fireAt=gains[1].gain.value;
      if(k%20===0)await new Promise(r=>setImmediate(r));
    }
    const of=n=>started.filter(e=>e.name.includes(n));
    const steps=of('step-sand'),blades=of('sfx/blade'),fire=of('amb/fire'),heart=of('sfx/heart'),wash=of('step-water').filter(e=>e.len===.32),dips=of('step-water').filter(e=>e.len===.3),creaks=of('leather-grab').filter(e=>e.len===.42),blows=of('fist-variants'),hide=of('leather-grab').filter(e=>e.len===.4);
    assert.equal(of('synthetic heart').length,0,'the recorded heartbeat, once it has loaded');
    assert.ok(hide.length===blows.length&&hide.every((e,i)=>e.gain>blows[i].gain),'their grip on her goatskin under every blow');
    assert.ok(wash.length>=9&&wash.every(e=>e.t>=5.9&&e.t<12.7),'his steps in the wash as he walks off: '+wash.length);
    assert.ok(wash.at(-1).gain<wash[0].gain/3,'fading as he goes');
    assert.ok(dips.length>=6&&dips.length===creaks.length&&dips[0].t>12&&dips.at(-1).t<38&&dips.at(-1).gain<dips[0].gain/4,'his oars, fainter with every pull: '+dips.length);
    assert.ok(blows.length>150&&blows.every(e=>e.t>=25&&e.t<69),'a blow for every tap: '+blows.length);
    assert.ok(dull<=1100&&clear===20000,'her sister goes dull while she fights, clear at the last look: '+dull+' '+clear);
    assert.ok(lensRush[0]<.5&&lensRush[1]>.78,'the dolly zoom widened the lens: '+lensRush);
    assert.ok(slow.length>=10&&slow[0]<4&&slow.at(-1)>4.15&&slow.at(-1)-slow[0]<.32,'the hotspot in slow motion: '+slow.map(k=>k.toFixed(2)));
    assert.ok(steps.length>6&&steps.every(e=>e.t>=11.6&&e.t<24.5&&e.len===.3),'footfalls only in the run: '+steps.length);
    assert.equal(blades.length,2,'one blade sound, then the hotspot');
    assert.ok(Math.abs(blades[0].t-3.86)<.06&&Math.abs(blades[1].t-38.9)<.06,JSON.stringify(blades));
    assert.ok(heart.length>12,'a heartbeat you can hear: '+heart.length);
    assert.ok(!started.some(e=>/ring/.test(e.name)),'no film ear-ring: there is no blast on this strand');
    assert.ok(fire.length>=1&&fire[0].t<.1,'the supper fire under the sea on the way in');
    assert.ok(ducked<.25,'the voices fall back while the blade cuts in: '+ducked);
    assert.ok(fireAt>.2,'the fire comes back on the way out: '+fireAt);
    assert.equal(scene.result,'fought');assert.equal(gains[0].gain.value,1,'the voice comes back for the whisper');
    scene.close();ctx.S.volume=0;
    console.log('PASS sound and lens: '+steps.length+' footfalls, '+heart.length+' recorded heartbeats, the blade twice, his steps in the wash, hide and fists in the struggle, fire in and out, voices ducked, sister muffled while she fights, dolly zoom, slow-motion hotspot');
  }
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
