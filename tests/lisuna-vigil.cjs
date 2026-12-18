// Exercise the saved dawn objective against the real shore chapter without a renderer.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const code=fs.readFileSync('source/main/052-homes-in-a-day-v1-6.js','utf8');
const part=(start,end)=>{
  const i=code.indexOf(' function '+start+'('),j=code.indexOf(' function '+end+'(',i+1);
  assert.ok(i>=0&&j>i);
  return code.slice(i,j);
};
for(const post of [undefined,'guard','alone']){
  let saves=0,scene,regard=0;
  const ctx={
    SEA:17,waterAt:()=>false,P:{x:0,y:20,z:0},R:{land:{x:0,y:20,z:0},route:Array.from({length:18},(_,x)=>({x,y:20,z:0}))},
    saveGame:()=>++saves,checkpoint63(){},campaignEvent70(){},startGeneration105:1,setTimeout(){},
    early:()=>true,paused:false,inMenu:false,CINE84:{},CINE69:{},ACT:{},realFight837:()=>false,
    playStoryScene69:q=>scene=q,closePanel(){},NAV69:{},campaignPerson70:()=>({}),addFriend:(_,d)=>regard+=d,toast(){}
  };
  vm.runInNewContext(part('lookoutIndex','film')+part('watch16','unload')+code.slice(code.indexOf(' function landingMemory16('),code.indexOf(' HH.shore18={nightSave')),ctx);
  assert.equal(ctx.lookoutIndex(),12);
  ctx.R.lookout16=ctx.lookoutIndex();
  ctx.c117Gy=x=>x===12?18:20;
  assert.equal(ctx.lookoutIndex(),12,'The two viewpoints keep the saved mark');
  ctx.waterAt=x=>x===12;assert.equal(ctx.lookoutIndex(),13);
  ctx.waterAt=()=>false;delete ctx.R.lookout16;
  ctx.lisunaLensRoom=x=>x===13?-.5:2;
  assert.equal(ctx.lookoutIndex(),14);
  delete ctx.c117Gy;delete ctx.lisunaLensRoom;
  ctx.R.route[12].y=17.02;
  ctx.waterAt=x=>x===13;
  assert.equal(ctx.lookoutIndex(),14);
  ctx.R.route[12].y=20;ctx.waterAt=()=>false;
  if(post){
    ctx.R.lisuna={pending:true};
    ctx.nightSave({leg:'ridge',story:{cord:'wrist',trust:false}});
    ctx.R=JSON.parse(JSON.stringify(ctx.R));
    assert.equal(ctx.R.lisuna.leg,'ridge');
    ctx.R.lisuna={...ctx.R.lisuna.story,post};
  }
  ctx.dawn();ctx.watch16();
  assert.equal(scene,undefined);
  if(!post){assert.equal(ctx.R.watch16,undefined);continue}
  assert.equal(ctx.R.watch16.x,12);
  ctx.P.x=12;ctx.P.y=12;ctx.watch16();assert.equal(scene,undefined);
  ctx.P.y=20;ctx.watch16();assert.ok(scene.mission);
  assert.match(scene.line,post==='guard'?/Two sets/:/One set/);
  assert.match(scene.line,/ochre/);
  const i=Number(post==='guard');
  scene.choices[i].run();scene.choices[1-i].run();
  assert.equal(ctx.R.order16,i?'show':'hide');
  assert.equal(ctx.R.watch16,undefined);assert.equal(regard,i?1:-1);assert.equal(saves,3);
}
console.log('PASS pending leg, compatible old arrival, lookout distance and both irreversible answers');

const night=fs.readFileSync('source/main/055zzz6-lisuna-night.js','utf8');
assert.doesNotMatch(night,/on his shoulders|the night Father went missing/i);
assert.match(night,/how Father would know me/);

// A well can be reached early. The order of cards stays chronological, and
// repeat visits and reloaded milestones never start a second copy.
{
  const calls=[],ctx={R:{memories16:[]},saveGame(){calls.push('save')},
    lisunaOpening(done,island,index){assert.equal(island,false);calls.push(index);done()}};
  vm.runInNewContext(part('landingMemory16','nightSave'),ctx);
  for(const event of ['lookout','well','well','cargo','camp','camp']){
    ctx.landingMemory16(event,()=>calls.push('resume'));
    ctx.R=JSON.parse(JSON.stringify(ctx.R));
  }
  assert.deepEqual(calls,['save',1,'resume','save',2,'resume','save','resume','save',3,'resume','save',4,'resume','save','resume']);
}
// Reproduce the manual-save wrapper restoring the founder after the shore
// loader. The scene must borrow the restored founder only once that is done.
{
  const jobs=[],c={startGeneration105:10,R:{lisuna:{pending:true}},active:()=>true,queueMicrotask:f=>jobs.push(f),
    x:1,night(){c.founder=c.x;c.x=105}};
  vm.runInNewContext(part('resumeNight16','landingMemory16'),c);
  c.resumeNight16();c.x=119;jobs.shift()();
  assert.equal(c.founder,119);assert.equal(c.x,105);
  c.resumeNight16();c.startGeneration105++;c.x=56;jobs.shift()();assert.equal(c.x,56);
  c.resumeNight16();c.R={lisuna:{pending:true}};jobs.shift()();assert.equal(c.x,56);
  console.log('PASS restore founder before taking the lookout and ignore superseded loads');
}
