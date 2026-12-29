// Run from the repository root: node tests/lisuna-days.cjs
// Drives HH.lisunaDays (055zzzc) through every branch without a renderer: the fold kept or told, the long way kept,
// Asha left behind (both bites), the treeline with a balk and Oren's pace after three failures, the first strand found
// in the free interval, every checkpoint resumed, and the island remembering only after Mateo's clock passes the days.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const code=fs.readFileSync('source/main/055zzzc-lisuna-days.js','utf8');
assert.doesNotMatch(code,/new Array|\[\]\.concat/);
function world(){
  const hooks=[];
  const ctx={
    SX:256,SZ:256,SEA:17,dayCount:1,running:true,inMenu:false,paused:false,
    P:{x:100,y:20,z:100,vx:0,vz:0,yaw:0},
    C117:{cast:[],hid:[]},
    // A villager standing where Lisuna wakes: frozen by the paused day, she must not stand in the scene.
    ents:[{v:{name:'Ivo'},x:101,z:101},{v:{name:'Far'},x:160,z:160}],C117_POSE:{kneel(){},sit(){}},C117_BUILD:{},K117:{glass:[1,1,1]},
    treeCanopies:Array.from({length:40},(_,i)=>({x:60+i*3,z:150,felled:false})),
    // Asha's round house: its berm reaches 5.35 m from the centre (rebuildHouse81), and no scene camera may stand in it.
    // Dara's house is the same, its door to the north: she comes out onto the doorstep and Lisuna stands in front.
    VALE63:{structures:[{x:75,z:86,W:9,D:9,style81:'isl',removed:false},{x:116,z:86,W:9,D:9,style81:'isl',removed:false}]},BERMR81:5.35,N81:9,inside82:(u,v)=>Math.hypot(u-4,v-4)<=3.2,
    CAMP70:{homes:[{door:{x:100,z:96},residents:[1]},{door:{x:120,z:96},residents:[2]},{door:{x:80,z:96},residents:[3]}]},
    groundY:(x,z)=>19+Math.max(0,(150-z))*0+Math.floor(Math.max(0,z-100)/10),standOK:()=>true,waterAt:()=>false,
    findPath:()=>[1,2,3],nearGoal:()=>()=>true,lawLOS:()=>true,cameraBlocked63:()=>false,mbEll(){},floraPlan90:()=>[],
    c117Yaw:(x,z)=>Math.atan2(x,z),c117Gy:()=>20,coll:()=>false,c117Put(){},c117TRS:()=>0,c117Cast(who,x,y,z,yaw,pose,options){if(pose==='share16')ctx.offer={who,jar:options.held}},c117Light(){},
    mbBox(){},mbCyl(){},castDNA112:()=>({}),uid68:e=>e.uid,
    campaignPerson70:n=>({'Asha Wren':{uid:3,x:80,z:97,v:{}},'Dara Wren':{uid:2,x:120,z:97,v:{}},'Oren Clay':{uid:1,x:100,z:97,v:{}}})[n]||null,
    remember68:(e,k,t)=>{const key=e.uid+':'+k;assert.ok(!ctx.kinds.includes(key),'remember68 keeps one memory per person, kind and day: '+key);ctx.kinds.push(key);ctx.memories.push(t)},event71:(k,d)=>ctx.events.push([k,d]),
    islanderSay72:(e,id)=>(ctx.said.push(id),true),toast:(id,t)=>ctx.toasts.push(t),
    KEILAN72:{phrases:[]},memories:[],kinds:[],events:[],said:[],toasts:[],S118:{voice:{}},
    tone(){},setTimeout(){},setInterval:()=>0,clearInterval(){},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),S:{volume:1},Audio:function(){this.play=()=>Promise.resolve();this.pause=()=>{}},Math,JSON,Float32Array,Object,Set,Array,
    HH:{islandNight:{active:true},acted16:{lit(){},mark(){},page:'',by:new Map()},on:(e,f,o)=>hooks.push([e,f,o]),firstStrand:{check:s=>{if(s?.aulinai)s.aulinai.found=true}},
      shore18:{active:()=>true,state:()=>JSON.parse(JSON.stringify(ctx.shore))}},
    shore:{firstArrival:1,route:[{x:100,y:20,z:130}],lisuna:null,aulinai:{x:150,y:18,z:60,dna:{uid:4}}}
  };
  ctx.globalThis=ctx;
  vm.runInNewContext(code,ctx);
  for(const [,,o] of hooks)assert.ok(['claudeA','claudeB','sol','bea','codex','mantecas','claude1','claude2','lead'].includes(o.owner));
  ctx.hooks=hooks;
  return ctx;
}
// One playthrough. picks: label patterns chosen in order; legs: what each leg does (tick script or arrival).
function playthrough(picks,legs={},resume,listen="heard",preset={}){
  const w=world(),story={lamp:'shielded',...preset},log=[],cps=[],texts={};let finished=false,stageFn=null;
  const island={
    site:{start:{x:100,y:20,z:100},beach:{x:100,y:18,z:40},ridge:{x:90,y:22,z:60},land:{x:95,y:18,z:45},aulinai:w.shore.aulinai,sea:[0,-1]},
    place(q){Object.assign(w.P,{x:q.x,y:q.y??20,z:q.z})},
    setStage(fn){stageFn=fn},
    travelTo(){throw new Error('days must use ctx.travel')}
  };
  const cams=[],helpers={home:q=>({x:q.x,y:q.y||0,z:q.z,sx:0,sz:1,d:2.6,near:[]}),camera:(x,y,z)=>cams.push(x,z),light(){},beat:1,talk:()=>false,says:()=>({talk:false})};
  let options=[],frame;
  const ctx={story,island,
    perform(lines,v,done){
      Object.assign(v,{pan:0,pitch:0,lean:.2,low:false});
      for(const [speaker,,duration,shot] of lines){
        assert.ok(duration>=3);
        v.shot=shot;v.speaker=speaker;stageFn(helpers);
        if(listen!=='heard')break;
      }
      v.seen=listen==='heard';done(listen);
    },
    onFrame(fn){frame=fn},
    scene(title,speaker,text,mood,opts){frame=null;log.push(title);texts[title]=text;options=opts;stageFn?.(helpers)},
    knock(){},el:()=>({}),clock:()=>99,
    checkpoint:leg=>cps.push(leg),
    travel(id,dest,o,done){
      log.push('leg:'+id);
      const script=legs[id];
      const trail={hint:o.hint};
      if(script){
        for(const p of script){
          Object.assign(w.P,p);o.cast?.(helpers);
          const r=o.tick?.(p.dt||.1,w.P,trail);
          if(r!==undefined)return done(r);
        }
      }
      Object.assign(w.P,{x:dest.x,y:dest.y,z:dest.z,vx:0,vz:0});o.cast?.(helpers);done(false);
    },
    finish(){finished=true}
  };
  // The day-three test ends when control transfers to the required next mission.
  // tests/first-encounter.cjs plays from that checkpoint through the rewind.
  w.HH.firstEncounter={owns:()=>false,play(next){assert.equal(next,ctx);log.push('ambush');finished=true}};
  w.HH.lisunaDays.play(ctx,resume);
  for(const pick of picks){
    if(typeof pick==='number'){
      for(let i=0;i<pick&&frame;i++){frame(.1);stageFn?.(helpers)}
      continue;
    }
    const i=options.findIndex(([label])=>pick.test(label));
    assert.ok(i>=0,'no choice '+pick+' in '+options.map(o=>o[0]).join(' | ')+' after '+log.at(-1));
    options[i][1]();
  }
  return {w,story,log,cps,finished,cams,texts};
}
// Ralena's choice in her memory (055zzzl story.ralena16) is still with her on the third morning. Old saves have none.
{
  const picks=[/prints/,/over the wall/,/Keep his secret/,/Promise/,/long way/,/Mother/,/first landing/];
  const held=playthrough(picks,{},undefined,'heard',{ralena16:'fought'}).texts['The third morning'];
  const gave=playthrough(picks,{},undefined,'heard',{ralena16:'yielded'}).texts['The third morning'];
  const none=playthrough(picks).texts['The third morning'];
  assert.match(held,/^“Stay off the shore after dark\.”/);assert.doesNotMatch(held,/kicked/);
  assert.match(gave,/^“You kicked so hard, before you were born,”/);assert.doesNotMatch(gave,/shore after dark/);
  assert.doesNotMatch(none,/shore after dark|kicked so hard/);
  console.log('PASS the third morning remembers whether she let him go');
  // Aulinai: her mother moves the name herself when she was on the beach, or when the whole village was at the wall (055zzzzzzz4).
  const third=x=>playthrough(picks,{},undefined,'heard',x).texts['The third morning'];
  assert.match(third({strand:'cape',strandHeard:'ralena'}),/moved it before I was awake/);
  assert.match(third({strand:'home',grave16:{x:1,z:1,yaw:0,set:[0],on:'himal'}}),/moved it before I was awake/);
  assert.match(third({strand:'cape',strandHeard:''}),/I will move her name/);
  console.log('PASS the third morning: Aulinai’s name');
}
// Every scene camera stands outside both round houses' berms.
function assertOutside(cams){
  let near=1e9;for(let i=0;i<cams.length;i+=2)for(const [x,z] of [[79.5,90.5],[120.5,90.5]])near=Math.min(near,Math.hypot(cams[i]-x,cams[i+1]-z));
  assert.ok(cams.length&&near>=6.35-1e-9,'every scene camera stays outside the round house berms ('+near.toFixed(2)+' m)');
}
// Day two kept, the long way walked with Asha the whole way.
{
  const r=playthrough([/prints/,/over the wall/,/Keep his secret/,/Promise/,/long way/,/Mother/,/first landing/]);
  assert.ok(r.finished);assert.equal(r.log.at(-1),'ambush');assert.equal(r.story.fold,'kept');assert.equal(r.story.asha,'safe');
  assert.deepEqual(r.cps,['search','spring','escort','longway']);
  assert.ok(r.log.includes('Where the goats sleep')&&r.log.includes('The third morning'));
  assert.ok(r.w.memories.some(m=>/round the goat fold/.test(m)));
  assert.equal(r.w.events.at(-1)[0],'lisunaDays');
  assert.ok(r.w.C117.hid.some(e=>e.v.name==='Ivo'),'a bystander in a scene is hidden');
  assert.ok(!r.w.C117.hid.some(e=>e.v.name==='Far'),'villagers away from the scene stay');
  assertOutside(r.cams);
  // Kept: the peg comes out after moonrise some nights, so Oswin's voice still comes to both doors in Mateo's time.
  const tick=r.w.hooks.find(([e,,o])=>e==='tick:after'&&o.id==='lisuna-days/remember')[1];
  Object.assign(r.w,{dayCount:3,P:{x:100,y:20,z:97}});r.w.shore.lisuna={...r.story};tick(1.2);
  assert.deepEqual(r.w.S118.voice,{},'kept: nobody named him');
}
// Kept, Asha left behind on the long way: she takes the short way. Both outcomes of the bite.
for(const who of ['asha','lisuna']){
  const run=[];for(let i=0;i<60;i++)run.push({x:100,z:130+i*.6,vx:0,vz:5,dt:.1});
  const r=playthrough([/prints/,/Knock/,/Keep his secret/,/Promise/,/long way/,/Run/,who==='asha'?/Pull Asha/:/arm between/,/Asha/,/first landing/],{escort:run});
  assert.ok(r.finished);assert.equal(r.story.asha,who);assert.equal(r.story.foldKnock,true);
  assert.deepEqual(r.cps,['search','spring','escort','rescue']);
  assert.ok(r.w.memories.some(m=>who==='asha'?/bit me/.test(m):/arm between/.test(m)));
}
// Told: Dara with the right endings, three balks on the rope, then Oren's pace; the bowl at the trees.
{
  const fast=[{x:100,z:100,vx:4,vz:0,dt:.5},{x:102,z:100,vx:4,vz:0,dt:.5},{x:104,z:100,vx:4,vz:0,dt:.5},{x:106,z:100,vx:4,vz:0,dt:.5}];
  const w0=playthrough([/prints/,/over the wall/,/Dara has to know/,/Potter/,/right endings|-tha/,/Leave her/,/lamp/,/Retry/,/Retry/,/Oren set the pace/,/bowl/,/Mother/,/first landing/],{treeline:fast});
  assert.ok(w0.finished);assert.equal(w0.story.fold,'told');assert.equal(w0.story.account,'seen');
  assert.equal(w0.story.treeline,'bowl');assert.equal(w0.story.pace,'oren');
  assert.equal(w0.log.filter(t=>t==='Mission failed').length,3);
  assertOutside(w0.cams);
  assert.deepEqual(w0.cps,['search','dara','dusk','treeline','treeline','treeline']);
}
// Told kindly; walked at Oren's pace without a balk; Oren taken home; the strand found on the free day.
{
  const slow=[{x:100,z:100,vx:1,vz:0,dt:.5},{x:101,z:100,vx:1,vz:0,dt:.5}];
  const strand=[{x:150.5,y:18,z:62,dt:.1}];
  const r=playthrough([/prints/,/over the wall/,/Dara has to know/,/Potter/,/asked for you/,/Leave her/,/Turn her other hand/,/Cover her face/,/Get up/,/lamp/,/Take Oren home/,/Mother/,/first landing/],{treeline:slow,dusk:strand});
  assert.ok(r.finished);assert.equal(r.story.account,'kind');assert.equal(r.story.strand,'cape');assert.equal(r.story.strandBraid,true);assert.equal(r.story.treeline,'home');
  assert.ok(r.log.includes('The first strand'));
  assert.deepEqual(r.cps,['search','dara','dusk','dusk','treeline']);
  // Later, in Mateo's time: nothing on the landing day, Oren on the third; Aulinai's cape on the strand.
  const w=r.w,tick=w.hooks.find(([e,,o])=>e==='tick:after'&&o.id==='lisuna-days/remember')[1];
  w.shore.lisuna={...r.story};w.P={x:100,y:20,z:97};
  w.dayCount=2;tick(1.2);assert.deepEqual(w.said,[]);
  assert.deepEqual(w.S118.voice,{},'Oswin still calls at the doors before Mateo reaches the treeline morning');
  w.dayCount=3;tick(1.2);assert.deepEqual(w.said,['orenTold']);
  // Dara said his true name at the trees: his voice no longer comes to the Potter's House or the Reed House.
  for(const id of ['kin:oswin','kin:oswin2'])assert.ok(w.S118.voice[id].quiet&&w.S118.voice[id].by==='orig.dara-wren',id+' quiet');
  tick(1.2);assert.deepEqual(w.said,['orenTold'],'once a day');
  const shore={aulinai:{found:false},lisuna:{strand:'cape'}};w.HH.firstStrand.check(shore);
  assert.match(w.toasts.at(-1),/goatskin cape/);
}
// Stepped away from the wall, then called Oren by name and told: Oren keeps both memories (two notes on one day).
{
  const r=playthrough([/prints/,/over the wall/,/call Oren/,/Dara has to know/,/Potter/,/right endings|-tha/,/Leave her/,/lamp/,/Take Oren home/,/Mother/,/first landing/],{},undefined,'away');
  assert.ok(r.finished);assert.equal(r.story.listen,'called');assert.equal(r.story.fold,'told');
  assert.ok(r.w.memories.some(m=>/called out to me/.test(m))&&r.w.memories.some(m=>/told Dara about Oswin/.test(m)),'both of Oren\'s memories kept');
}
// A late reader can still inspect at the gate. Neither option reveals Aulinai's fate.
for(const [choice,value] of [[[/Tap our/,/Follow the sound/],'call'],[[/untouched/],'heel']]){
  const r=playthrough([/prints/,/Study the heel/,...choice,/over the wall/,]);
  assert.equal(r.story.track,value);assert.equal(r.story.strand,undefined);
  assert.ok(r.log.includes('One set of feet'));
  const pose={T1:[0,0],H1:[0,0],P0:[0,0]};
  for(const t of [0,1.2,2.8]){
    r.w.C117_POSE.trace16(pose,{},t,t);
    assert.ok([...pose.T1,...pose.H1,pose.ra,pose.rf].every(Number.isFinite));
    if(t===1.2)assert.ok(pose.T1[0]<-.7);
  }
  assert.ok(pose.H1[1]<-.3);
}
// Risk the ferry signal. Too early, just in time, and too late have distinct costs.
for(const [ticks,expected] of [[4,'lisuna'],[20,'clear'],[42,'asha']]){
  const run=Array.from({length:60},(_,i)=>({x:100,z:130+i*.6,vx:0,vz:5,dt:.1}));
  const r=playthrough([/prints/,/Study/,/Tap our/,/Follow the sound/,/Knock/,/Keep his secret/,/Promise/,/long way/,/Run/,/Risk the ferry/,ticks,
    ...(expected==='asha'?[]:[/Pull Asha/]),expected==='clear'?/Yes/:/Asha/,/first landing/],{escort:run});
  assert.ok(r.finished);assert.equal(r.story.asha,expected);
  assert.equal(r.w.events.at(-1)[1].asha,expected);
  if(expected==='clear')assert.ok(r.w.memories.some(m=>m.includes('saved my arm')));
}
for(const action of ['away','called','spotted']){
  const picks=action==='away'?[/Go straight/,/-tha/,/Leave her/]:[/Keep his secret/,/Promise/];
  const r=playthrough([/prints/,/over the wall/,...picks],{},null,action);
  assert.equal(r.story.listen,action);assert.equal(r.story.sawCloth,false);
  assert.equal(r.story.fold,action==='away'?'told':'kept');
}
for(const speed of [1.4,4]){
  const steps=Array.from({length:50},()=>({x:100,y:20,z:130,vx:speed,vz:0,dt:.1}));
  const r=playthrough([/prints/,/over the wall/,/Keep his secret/,/Promise/,/Take the jar/,/Mother/,/first landing/],{escort:steps});
  assert.equal(r.story.asha,'safe');
  assert.equal(r.w.offer.who,'Asha Wren');assert.equal(r.w.offer.jar.m,'workJug19');assert.ok(r.w.offer.jar.upright);
  assert.ok(Math.abs(r.story.waterLeft-(speed<2?100:60))<.01);
  assert.ok(r.w.memories.some(m=>speed<2?m.includes('first drink'):m.includes('another trip')));
}
// Every checkpoint resumes into its own leg, and only days legs are claimed.
{
  const w=world();
  for(const leg of ['search','dara','spring','dusk','escort','longway','rescue','treeline'])assert.ok(w.HH.lisunaDays.owns(leg));
  for(const leg of ['lamp','home','weaver','ridge'])assert.ok(!w.HH.lisunaDays.owns(leg));
  for(const leg of ['search','dara','spring','dusk','escort','longway','rescue','treeline']){
    const r=playthrough([],{},leg);assert.equal(r.log[0],'leg:'+leg,leg);
  }
  assert.equal(w.KEILAN72.phrases.length,5);
}
console.log('PASS kept, left behind (both bites), told with balks and skip, strand, resume and later memory');

// Asha must take the corner, even when Lisuna is already around it.
{
  const a=code.indexOf('  function walker()'),b=code.indexOf('  function play(ctx',a);
  const ctx={c117Yaw:(x,z)=>Math.atan2(-x,-z),c117Gy:()=>0};
  vm.runInNewContext(code.slice(a,b),ctx);
  const t=ctx.walker(),c={x:0,z:0,yaw:0,anim:0,mvf:0},P={x:0,z:0};
  t.reset(P);
  for(let i=0;i<12;i++){P.x+=.5;t.push(P)}
  for(let i=0;i<12;i++){P.z+=.5;t.push(P)}
  for(let i=0;i<120;i++){
    const oldX=c.x,oldZ=c.z;
    t.step(c,P,1.4,1.5,.1);
    assert.ok(c.z<.01||c.x>=5.99,'cutting the corner');
    assert.ok(Math.hypot(c.x-oldX,c.z-oldZ)<.151);
  }
  assert.ok(Math.abs(c.z-4.6)<.01);
  P.z+=4;t.push(P);
  for(let i=0;i<40;i++)t.step(c,P,1.4,1.5,.1);
  assert.ok(Math.abs(c.z-8.6)<.01,'recovery can never strand the companion beyond reach');
  for(let i=0;i<175;i++){P.z+=.5;t.push(P);t.step(c,P,1.4,1.5,.35)}
  assert.ok(Math.abs(c.z-(P.z-1.4))<.01,'trail ring wraps');
  console.log('PASS Asha follows corners, closing speed, recovery and wraparound');
}
