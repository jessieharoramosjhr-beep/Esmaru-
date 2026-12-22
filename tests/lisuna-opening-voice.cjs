// Lisuna's voice in The Second Knock: every take under its own caption, the film as long as the cards,
// and the film playing in the game with sound, skipped with B and finished to the end.
// node tests/lisuna-opening-voice.cjs   (CHROME=/usr/bin/chromium optional)
const fs=require('fs'),{spawnSync}=require('child_process'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const sheet=JSON.parse(fs.readFileSync('tools/lisuna/opening-cuts.json','utf8'));
const pcm=f=>{const r=spawnSync('ffmpeg',['-v','error','-i',f,'-ac','1','-ar','32000','-f','f32le','-'],{maxBuffer:1<<28});
  assert.equal(r.status,0,'decode '+f);const b=r.stdout;return new Float32Array(b.buffer,b.byteOffset,b.length/4)};
// 1. The cards and the takes.
const {cuts,duration,takes}=sheet;
assert.equal(cuts.length,13,'twelve cards and the title');
for(let i=0;i<12;i++)assert.ok(cuts[i+1]-cuts[i]>=4.999,'card '+i+' is at least 5 s');
assert.ok(duration-cuts[12]>=5.9,'the title card keeps its 6 s');
const names=['01','02a','02b','02c','03a','03b','04a','04b','05a','05b','06a','06b','07a','07b','08a','08b','09','10','11','12'];
assert.deepEqual(takes.map(t=>t.take),names.map(n=>'lisuna_opening_'+n),'all twenty takes, in order');
const cue=fs.readFileSync('docs/scripts/lisuna/day-01/the-second-knock/elevenlabs.md','utf8');
takes.forEach((t,k)=>{
  assert.ok(fs.existsSync('tools/lisuna/voice/'+t.take+'.mp3'),t.take+' is in the repo');
  assert.ok(cue.includes('| '+t.take+' |'),t.take+' is on the cue sheet');
  assert.equal(t.card,+t.take.slice(15,17)-1,t.take+' is on its own card');
  assert.ok(t.at>=cuts[t.card]&&t.at+t.len<=cuts[t.card+1],t.take+' starts and ends inside its card');
  if(k)assert.ok(t.at>=takes[k-1].at+takes[k-1].len,t.take+' never talks over the take before');
});
// 2. The film: as long as the cards, with her voice where the sheet puts it.
const probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_name','-of','json','game/lisuna-opening.mp4']);
const info=JSON.parse(probe.stdout);
assert.ok(Math.abs(+info.format.duration-duration)<.15,'film length '+info.format.duration+' vs '+duration);
assert.deepEqual(info.streams.map(s=>s.codec_name).sort(),['aac','h264']);
const film=pcm('game/lisuna-opening.mp4');
const spoken=x=>{const n=x.length/320|0,on=[];for(let f=0;f<n;f++){let s=0;for(let j=f*320;j<f*320+320;j++)s+=x[j]*x[j];if(Math.sqrt(s/320)>10**(-45/20))on.push(f)}
  return x.subarray(Math.max(0,on[0]*320-1280),Math.min(x.length,(on[on.length-1]+1)*320+3840))};
const corr=(v,i)=>{let d=0,a=0,b=0;for(let j=0;j<v.length;j++){const s=film[i+j]||0;d+=s*v[j];a+=s*s;b+=v[j]*v[j]}return d/Math.sqrt(a*b+1e-12)};
for(const t of takes){
  const v=spoken(pcm('tools/lisuna/voice/'+t.take+'.mp3')),i=Math.round(t.at*32000);
  const here=corr(v,i),off=Math.abs(corr(v,i+16000));
  assert.equal(Math.round(v.length/32),Math.round(t.len*1000),t.take+' trimmed length');
  assert.ok(here>.5&&here>4*off,t.take+' is heard at '+t.at+' s ('+here.toFixed(2)+' vs '+off.toFixed(2)+' half a second later)');
}
console.log('PASS cue sheet: 20 takes inside their 12 cards, heard where the captions are; film '+duration.toFixed(2)+' s');
// 3. In the game: the opening plays with sound, B skips it, and the end hands over to the story.
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:800,height:450}});
    await pad.install(ctx);
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
    await p.route('**/lisuna-opening.mp4',r=>r.fulfill({contentType:'video/mp4',path:'game/lisuna-opening.mp4'}));
    await p.goto('http://127.0.0.1/index.html');
    await p.addScriptTag({path:'source/main/055zzz4-lisuna.js'});
    await p.evaluate(()=>{
      window.PAD={prev:[]};window.padGet=()=>navigator.getGamepads()[0];
      window.resumes=0;window.staged=[];
      window.HH={firstNight:{stage(s){staged.push(s)},play(){throw Error('no island here')}}};
      requestAnimationFrame(function frame(){lisunaOpening.poll?.();requestAnimationFrame(frame)});
    });
    const playing=()=>p.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused&&!v.hidden&&v.readyState>=2&&v.currentTime>.2},null,{timeout:15000});
    // Skip with B.
    await p.evaluate(()=>lisunaOpening(()=>resumes++));
    await playing();
    const [len,muted,src]=await p.locator('video').evaluate(v=>[v.duration,v.muted,v.currentSrc]);
    assert.ok(/lisuna-opening\.mp4$/.test(src));assert.ok(Math.abs(len-duration)<.15,'the game sees a '+len+' s film');assert.equal(muted,false,'with sound');
    await p.waitForTimeout(1500);await p.screenshot({path:'qa/lisuna/opening-voice-play.png'});
    await pad.press(p,pad.B);
    await p.waitForSelector('#secondKnock',{state:'detached',timeout:5000});
    assert.equal(await p.evaluate(()=>resumes),1,'B skips to the story');
    // Watch to the end: the last card, the title, then the story.
    await p.evaluate(()=>lisunaOpening(()=>resumes++));
    await playing();
    // Played through at 16x (the test's file server cannot seek), so 'ended' comes from the real file.
    await p.locator('video').evaluate(v=>{v.playbackRate=16});
    await p.waitForSelector('#secondKnock',{state:'detached',timeout:20000});
    assert.equal(await p.evaluate(()=>resumes),2,'the end hands over to the story');
    assert.deepEqual(await p.evaluate(()=>staged.at(-1)),{pending:true});
    assert.deepEqual(errors,[]);
    console.log('PASS in the game: the voiced opening plays with sound, B skips, the end hands over; no page errors');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
