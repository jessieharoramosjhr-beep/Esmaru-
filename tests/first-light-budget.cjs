// Reproducible pacing inputs, not a benchmark. Run the live browser paths in
// lisuna-cinema-play.cjs as well. Both iPhones have the same logical viewport.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('source/main/055zzc-smooth-frame.js','utf8');
for(const [model,width,height,ratio] of [['iPhone 13',844,390,3],['iPhone 14',844,390,3],['CrOS',1366,768,1]]){
  let ticks=0,now=0;
  const ctx={S:{autoPerf:true,quality:1,phone1202:true},cv:{width:0,height:0},DR:{level:0,lowT:0,hiT:0},
    HH:{islandNight:{active:true}},running:false,inMenu:true,document:{hidden:false},lisunaOpening:{poll:true},
    performance:{now:()=>now},navigator:{userAgent:model},innerWidth:width,innerHeight:height,devicePixelRatio:ratio,
    resize(){},frame(){ticks++},perfTick(){},perfApply(){},postLvl(){return 1},render(){},updateEnt(){},rScale:0};
  ctx.window=ctx;
  vm.runInNewContext(src,ctx);
  const state=ctx.SMOOTH16.state;
  const advance=(count,ms)=>{for(let i=0;i<count;i++)ctx.frame(now+=ms)};
  assert.equal(state().canvas,width+'x'+height);
  assert.equal(state().post,0);
  advance(31,34);
  assert.ok(state().scale<1&&state().detail===0,'scale first in opening');
  assert.equal(ctx.cv.width,width,'no canvas clear on a poll without paint');
  ctx.render();
  assert.ok(ctx.cv.width<width,'apply the next size at paint');
  advance(320,34);
  assert.equal(state().scale,state().min);
  assert.equal(state().detail,2);
  assert.equal(state().pace30,true);
  assert.equal(ticks,351,'read input on every slow frame');
  advance(2700,16);
  assert.ok(!state().pace30&&state().scale>state().min&&state().scale<=1.5);
  const scale=state().scale;
  ctx.S.autoPerf=false;advance(220,49);
  assert.equal(state().scale,scale,'manual selection');
  ctx.S.autoPerf=true;ctx.HH.islandNight.active=false;advance(220,49);
  assert.equal(state().scale,scale,'leave movies alone');
  console.log('PASS',model,'cap, automatic scale and pacing, recovery, input and opt-out');
}
