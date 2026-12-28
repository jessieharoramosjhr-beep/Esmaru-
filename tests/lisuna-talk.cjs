/* Talk on the way (055zzze, HH.lisunaTalk), in a stubbed world: earshot and calling, cut-offs that remember why, resume
   lines, a topic dropped after two cuts, closeness gates, the X prompt (answer or silence), reactions (spill, wall,
   still, rope), place thoughts in the free afternoon, the scene codas, memories and the speaking head.
   Run: node tests/lisuna-talk.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'..','source/main/055zzze-lisuna-talk.js'),'utf8');
function el(){const e={textContent:'',className:'',hidden:false,style:{},innerHTML:'',onclick:null,
  classList:{set:new Set(),add(c){this.set.add(c)},remove(c){this.set.delete(c)},toggle(c,on){on?this.set.add(c):this.set.delete(c)},contains(c){return this.set.has(c)}},
  setAttribute(){},appendChild(){},querySelector(q){return e.kids[q]||(e.kids[q]=el())},kids:{}};return e}
function world(){
  const pad={buttons:[{pressed:false},{pressed:false},{pressed:false}]};
  const memories=[],events=[],keys=[];
  const ctx={P:{x:0,y:0,z:0,vx:1,vz:0,yaw:Math.PI},CB:{crouch:false},console,Math,Object,JSON,Array,
    navigator:{getGamepads:()=>[pad]},window:{addEventListener:(t,f)=>keys.push(f)},
    document:{body:{appendChild(){}},createElement:()=>el()},
    c117Yaw:(x,z)=>Math.atan2(-x,-z),campaignPerson70:name=>({name}),remember68:(e,kind,text)=>memories.push([e.name,kind,text]),
    event71:(k,d)=>events.push([k,d])};
  const L={start:{x:-40,z:0},fold:{x:0,z:-30},spring:{x:30,z:0},dara:{x:-30,z:30},asha:{x:0,z:40},gate:{x:0,z:-27}};
  const live={story:{fold:'kept'},L,pal:{x:0,y:0,z:1.5,yaw:0},pal2:{x:0,z:2,yaw:0},pal3:{x:0,z:4,yaw:0},tension:0};
  let leg=null;
  ctx.HH={lisunaDays:{play(c){leg=c},live:()=>live},shore18:{state:()=>({watch16:{x:60,z:60}})}};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const T=ctx.HH.lisunaTalk;
  const story=live.story;
  ctx.HH.lisunaDays.play({story,island:{site:{ridge:{x:60,z:60}}},travel(id,dest,o,done){leg.cur={id,o,done}},finish(){leg.finished=true}});
  return {ctx,T,live,story,pad,memories,events,keys,
    travel(id,o={}){leg.travel(id,{x:0,z:0},o,r=>{leg.result=r})},
    tick(s,dt=.1,i=0,n=100){for(let t=0;t<s;t+=dt)leg.cur.o.tick(dt,ctx.P,{},{length:n},i)},
    end(){leg.cur.done('ok')},finish(){leg.finish()},last(){return leg.cur.o}};
}
const until=(w,pred,s=30,dt=.1)=>{for(let t=0;t<s;t+=dt){w.tick(dt,dt);if(pred())return true}return false};
const text=w=>w.T.debug()?.cur?.[1];

// 1. The long way, Asha carries her own jar: the first line waits for earshot, then the prompt.
{
  const w=world();w.travel('escort');
  assert.ok(until(w,()=>text(w)==='Why are we going round by the stones?'),'Asha asks why');
  assert.ok(until(w,()=>w.T.debug().ask==='why'),'the prompt opens after her question');
  w.pad.buttons[2].pressed=true;w.tick(.1);w.pad.buttons[2].pressed=false;
  assert.equal(w.story.talk16.asks.why,'yes');
  assert.ok(until(w,()=>/washed out/.test(text(w)||'')),'Lisuna lies');
  assert.ok(until(w,()=>/didn’t hear any rain/.test(text(w)||'')),'Asha hears it');
  // A deep line needs closeness: she stays two and a half metres off and it does not come, she walks level and it does.
  w.live.pal.z=3.5;until(w,()=>false,25);
  assert.ok(!w.T.shown.some(l=>/ferry knot/.test(l[2])),'no ferry knot at arm’s length');
  w.live.pal.z=1.2;assert.ok(until(w,()=>/ferry knot/.test(text(w)||''),20),'the ferry knot when she walks beside');
  // Earshot: past 7 m the line is called, past 11 m it is cut mid-word.
  w.live.pal.z=8.5;w.tick(.2);assert.equal(w.T.debug().far,true,'called from 8.5 m');
  w.live.pal.z=12;w.tick(.2);
  assert.deepEqual(w.T.debug().cut?.[0],'ahead','cut because Lisuna went ahead');
  assert.ok(w.T.shown.some(l=>/short way/.test(l[2])),'Asha says she will take the short way');
  w.live.pal.z=1.5;assert.ok(until(w,()=>['There you are. As I was saying.','You didn’t hear a word of that, did you.','I’ll start again, since you were halfway up the hill.'].includes(text(w))),'resume line names it');
  assert.ok(until(w,()=>/ferry knot/.test(text(w)||'')),'then the line again');
  // Cut twice: dropped.
  w.live.pal.z=12;w.tick(.3);w.live.pal.z=1.5;
  assert.ok(until(w,()=>text(w)==='Never mind. It’ll keep.'),'a topic cut twice is dropped');
  assert.equal(w.story.talk16.dropped.length,1);
  assert.ok(w.story.talk16.cuts>=2);
  // Standing still.
  w.ctx.P.vx=0;assert.ok(until(w,()=>text(w)==='Are we waiting for something?',40),'standing still');
  // Staring at Oren's wall (the fold is at -z, which a yaw of 0 faces).
  w.ctx.P.yaw=0;assert.ok(until(w,()=>text(w)==='You keep looking up at Oren’s wall.',20),'the wall');
  assert.ok(until(w,()=>w.T.debug().ask==='wall'));
  assert.ok(until(w,()=>w.story.talk16.asks.wall==='silent',8),'silence when the prompt runs out');
  assert.ok(until(w,()=>/looked at me/.test(text(w)||'')),'and what silence costs');
  // The speaking head turns to Lisuna; Lisuna is at the origin, Asha at +z facing -z: Lisuna is straight ahead.
  until(w,()=>w.T.debug().cur?.[0]==='Asha',20);
  const f=w.T.face('Asha Wren',w.live.pal);assert.equal(f.talk,true);assert.ok(Math.abs(f.look)<.05,'looks straight at her');
  w.live.pal.x=3;const g=w.T.face('Asha Wren',w.live.pal);assert.ok(Math.abs(g.look)>.5&&Math.abs(g.look)<=.85,'turns, within the neck');w.live.pal.x=0;
  w.end();assert.equal(w.T.on,false,'off at the end of the leg');
  // The codas and the memories.
  assert.match(w.T.coda('home',w.story),/isn’t washed out/);
  assert.match(w.T.coda('ending',w.story),/lied to her about the path/);
  w.finish();
  const kinds=w.memories.map(m=>m[1]);
  assert.deepEqual(kinds,[...new Set(kinds)],'each memory has its own kind');
  assert.ok(w.memories.some(m=>/lied to me/.test(m[2]))&&w.memories.some(m=>/Oren’s wall/.test(m[2])));
  assert.equal(w.events[0][0],'lisunaTalk');
  console.log('PASS the long way: earshot, calling, cut and resume, dropped topic, closeness, lie, silence, still, wall, head, codas, memories');
}
// 2. Lisuna carries the jar: a spill cuts Asha off and she says so.
{
  const w=world();w.story.waterLeft=100;w.travel('escort');
  assert.ok(until(w,()=>/heavy end/.test(text(w)||'')));
  w.story.waterLeft=80;w.tick(.1);
  assert.equal(text(w),'Lisuna! That’s our water for tomorrow.');
  assert.ok(until(w,()=>['Anyway.','Where was I.'].includes(text(w))),'resumes after the spill');
  assert.ok(until(w,()=>/heavy end/.test(text(w)||'')),'and says it again');
  console.log('PASS the jar: the spill, the resume');
}
// 3. The longway: Aulinai, answered.
{
  const w=world();w.live.pal.z=1;w.travel('longway');
  assert.ok(until(w,()=>w.T.debug().ask==='aulinai',60),'the question about Aulinai');
  w.keys[0]({code:'KeyX',repeat:false,stopPropagation(){}});
  assert.equal(w.story.talk16.asks.aulinai,'yes');
  assert.ok(until(w,()=>/last line. Promise me/.test(text(w)||'')),'Asha asks for the promise');
  assert.match(w.T.coda('home',w.story),/harvest song/);
  assert.equal(w.T.coda('ending',w.story),'','no lie, nothing for Ralena');
  console.log('PASS the long way home: Aulinai, keyboard answer');
}
// 3c. She found Aulinai first and sang her the last line (055zzzzzzk): Asha asks for the promise, and there is a third answer.
for(const [strand,line] of [['cape',/Promise me/],['home',/Nobody gets the last line/]]){
  const w=world();Object.assign(w.story,{strandSong:true,strand});w.live.pal.z=1;w.travel('longway');
  assert.ok(until(w,()=>w.T.debug().ask==='sang',60),'the third answer opens: '+strand);
  assert.match(w.T.shown.at(-1)[2],line);assert.equal(w.T.shown.some(l=>/If you ever see her/.test(l[2])),strand!=='home','nobody who stood at the wall says "if you ever see her"');
  w.pad.buttons[2].pressed=true;w.tick(.1);w.pad.buttons[2].pressed=false;
  assert.ok(until(w,()=>text(w)==='I already did, Asha.'),'Lisuna says it');
  assert.ok(until(w,()=>text(w)==='Then you know what it’s for.'),'and Asha knows');
  w.finish();assert.ok(w.memories.some(m=>m[0]==='Asha Wren'&&/sang Aulinai the last line/.test(m[2])),'Asha remembers it');
}
console.log('PASS the third answer: “I already did, Asha.”');
// 3d. The evening her voice is gone (055zzzzzzzg): Jessie's seven recordings, in order, and cut off in sound when the line is cut off.
{
  const src2=fs.readFileSync(path.join(__dirname,'..','source/main/055zzzzzzzg-no-voice.js'),'utf8'),at=src2.indexOf('V.lines = (id, s) =>'),body=src2.slice(at+10,src2.indexOf('\n  };',at)+4);
  const takes=fs.readFileSync(path.join(__dirname,'..','source/main/055zzzzzzx-last-voice.js'),'utf8');
  const evening=(strand,answer)=>{const w=world(),V={cur:'',log:[],warmed:[],hushed:0,play(id){V.cur=id;V.log.push(id);return 2.2},hush(){V.cur='';V.hushed++},warm(k){V.warmed.push(k)},free(){V.freed=1}};
    w.ctx.HH.lastVoice16=V;w.ctx.HH.noVoice16={gone:()=>true,lines:vm.runInContext('(()=>{const V={gone:()=>true};return '+body+'})()',w.ctx)};if(strand)w.story.strand=strand;w.live.pal.z=1;w.travel('escort');
    if(answer!==undefined){assert.ok(until(w,()=>w.T.debug().ask==='voice',30),'she can answer');if(answer){w.pad.buttons[2].pressed=true;w.tick(.1);w.pad.buttons[2].pressed=false}}return{w,V}};
  const a=evening('',true);assert.ok(until(a.w,()=>text(a.w)==='Did it answer?'));assert.deepEqual(a.V.log,['asha_last_05','asha_last_06','lisuna_last_37','asha_last_07']);assert.deepEqual(a.V.warmed,['eve']);
  assert.equal(a.w.T.face('Asha Wren',a.w.live.pal).talk,true,'her mouth moves');a.w.tick(2.3);assert.equal(a.w.T.face('Asha Wren',a.w.live.pal).talk,false,'and stops when the recording has nothing more to say');
  const b=evening('',false);assert.ok(until(b.w,()=>/^All right/.test(text(b.w)||''),12));assert.deepEqual(b.V.log,['asha_last_05','asha_last_06','asha_last_08']);
  const c=evening('home');assert.ok(until(c.w,()=>/^Don’t talk/.test(text(c.w)||''),12));assert.deepEqual(c.V.log,['asha_last_09']);c.w.live.pal.z=12;c.w.tick(.2);assert.equal(c.V.hushed,1,'you run ahead: the line is cut off in sound too');
  const d=evening('home');d.w.end();d.w.travel('treeline');assert.ok(until(d.w,()=>/Hold the lamp/.test(text(d.w)||''),12));assert.equal(d.V.log.at(-1),'dara_last_02');d.w.finish();assert.equal(d.V.freed,1,'the recordings are let go at the end');
  const all=[...body.matchAll(/vo: '([a-z0-9_]+)'/g)].map(m=>m[1]).sort();assert.deepEqual(all,['asha_last_05','asha_last_06','asha_last_07','asha_last_08','asha_last_09','dara_last_02','lisuna_last_37']);
  for(const id of all){const m=takes.match(new RegExp('\\n    '+id+": \\['([a-z-]+)'"));assert.ok(m,id+' is in the table');assert.ok(fs.statSync(path.join(__dirname,'..','game/audio/voice',m[1],id+'.mp3')).size>2e4,id+' is a file')}
  console.log('PASS the evening without a voice: seven recordings, both answers, the wall, the fold; cut off in sound; let go at the end');
}
// 3b. Played on seed 905357006: the walk to the wide path ends before Asha's question opens. The talk carries across the
// join (her question is still open on the long way), and at Asha's door an open question holds the arrival.
{
  const w=world();w.travel('escort');
  assert.ok(until(w,()=>text(w)==='Why are we going round by the stones?'),'Asha asks why');
  w.end();
  assert.equal(w.T.on,false,'between the legs');
  w.travel('longway');
  assert.equal(w.T.debug().id,'longway');
  assert.ok(until(w,()=>w.T.debug().ask==='why',8),'her question is still open on the long way');
  assert.equal(w.T.debug().cur,null);
  assert.equal(w.T.leg,'longway');
  w.tick(.1);
  // The open question holds the door, but not for ever.
  const o=w.last();
  assert.equal(o.hold(),true,'the open question holds the arrival');
  w.pad.buttons[2].pressed=true;w.tick(.1);w.pad.buttons[2].pressed=false;
  assert.equal(w.story.talk16.asks.why,'yes','answered on the long way');
  assert.ok(until(w,()=>/washed out/.test(text(w)||''),4),'Lisuna lies');
  assert.equal(o.hold(),false,'Lisuna speaking does not hold the door');
  assert.ok(until(w,()=>/didn’t hear any rain/.test(text(w)||''),8),'and Asha answers it');
  assert.equal(o.hold(),true,'Asha speaking holds it');
  for(let i=0;i<400;i++)o.hold();
  assert.equal(o.hold(),false,'never longer than 9 s');
  // The escort join itself never holds.
  const v=world();v.travel('escort');until(v,()=>!!text(v));assert.equal(v.last().hold(),false,'no hold at the join');
  console.log('PASS the talk carries across the join; an open question holds the door');
}
// 4. The rope walk: Oren talks to Oswin, the rope pulls tight, Dara's line near the trees.
{
  const w=world();w.travel('treeline');
  assert.ok(until(w,()=>text(w)==='Here. Watch the light, Osi. That’s it.'));
  assert.equal(w.T.face('Oren Clay',w.live.pal2).talk,true);
  w.live.tension=1;w.tick(.1);
  assert.ok(/Easy|Slower/.test(text(w)),'the rope');
  w.live.tension=0;
  assert.ok(until(w,()=>/kept it dry/.test(text(w)||''),80),'I kept it dry');
  assert.ok(!w.T.shown.some(l=>/at the trees/.test(l[2])),'Dara waits for the trees');
  for(let t=0;t<20;t+=.1)w.tick(.1,.1,80,100);
  assert.ok(w.T.shown.some(l=>/at the trees/.test(l[2])));
  console.log('PASS the rope walk');
}
// 5. Alone: the search by progress, and the free afternoon by place and by idleness. Nothing at the strand.
{
  const w=world();w.travel('search');
  w.tick(4,.1,0);assert.match(text(w)||w.T.shown.at(-1)[2],/Outside edge/);
  for(let t=0;t<30;t+=.1)w.tick(.1,.1,90,100);
  assert.equal(w.T.shown.filter(l=>l[0]==='search').length,4,'four thoughts on the way up');
  w.end();
  const f=world();f.travel('spring');f.ctx.P.x=29;f.tick(10);
  assert.ok(f.T.shown.some(l=>/whole face in the spring/.test(l[2])),'the spring');
  f.ctx.P.x=100;f.ctx.P.z=100;for(let t=0;t<90;t+=.1)f.tick(.1);
  assert.ok(f.T.shown.some(l=>/Even the goats/.test(l[2])),'the quiet');
  assert.ok(!f.T.shown.some(l=>/Aulinai/.test(l[2])&&!/spring/.test(l[2])),'no hint of the strand');
  console.log('PASS alone: the search, the free afternoon');
}
// 5b. She watched Mother's hand at "Veiso si." (055zzzk story.belly16): one thought at home in the second day's free afternoon (about 15:00), only then.
{
  const seen=world();seen.story.belly16=true;seen.travel('spring');seen.ctx.P.x=-40;
  for(let t=0;t<40;t+=.1)seen.tick(.1);
  assert.ok(seen.T.shown.some(l=>/Like I was still in there/.test(l[2])),'the gesture, remembered');
  const not=world();not.travel('spring');not.ctx.P.x=-40;for(let t=0;t<40;t+=.1)not.tick(.1);
  assert.ok(!not.T.shown.some(l=>/still in there/.test(l[2])),'only if she watched');
  const dusk=world();dusk.story.belly16=true;dusk.travel('dusk');dusk.ctx.P.x=-40;for(let t=0;t<40;t+=.1)dusk.tick(.1);
  assert.ok(!dusk.T.shown.some(l=>/still in there/.test(l[2])),'once, in the free afternoon, not at dusk');
  console.log('PASS the second afternoon: her mother\'s hand, only if she watched');
}
// 6. A leg with no talk leaves nothing on.
{
  const w=world();w.travel('morning');assert.equal(w.T.on,false);w.tick(3);assert.equal(w.T.err,null);
}
console.log('ALL PASS');
